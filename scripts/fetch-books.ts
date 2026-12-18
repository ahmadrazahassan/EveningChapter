/**
 * Adds the books listed in content/book-queue.json and refreshes facts for every book.
 *
 *   npm run books:fetch              add queued books, refresh all
 *   npm run books:fetch -- --only=slug1,slug2
 *
 * Sources, all public pages or catalogs, nothing behind a login:
 *   Audible US catalog   narrators, runtime, audio publisher, series, US cover art
 *   Audiobooks.com       is a US edition in the catalog (matched through the public sitemap)
 *   Open Library         first publication year and a print ISBN when nothing else has one
 *
 * Narrators and runtimes are taken from the US audio edition. Review text is never written
 * by this script; it only fills facts and writes a report to content/book-fetch-report.json.
 */
/* eslint-disable @typescript-eslint/no-explicit-any -- parses untyped JSON from public catalogs */
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { Book } from '../lib/schemas';

const root = process.cwd();
const booksFile = path.join(root, 'content/seed/books.json');
const queueFile = path.join(root, 'content/book-queue.json');
const dimsFile = path.join(root, 'content/cover-dimensions.json');
const reportFile = path.join(root, 'content/book-fetch-report.json');
const today = new Date().toISOString().slice(0, 10);
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

type Queued = { slug: string; title: string; author: string; genres: string[]; keywords?: string; isbn?: string; isCollection?: boolean };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const norm = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, ' ').trim();
const lastName = (a: string) => norm(a).split(' ').at(-1)!;

async function get(url: string, tries = 3): Promise<Response | null> {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'en-US,en' }, redirect: 'follow' });
      if (res.ok) return res;
      if (res.status === 404) return null;
    } catch {}
    await sleep(1500 * (i + 1));
  }
  return null;
}

/* ---------- Audible US catalog ---------- */
type AudibleHit = {
  asin: string; title: string; narrators: string[]; authors: string[]; publisher: string | null;
  releaseDate: string | null; runtimeMinutes: number | null; series: { title: string; sequence: string | null } | null;
  image: string | null; ratings: number; average: number | null; narration: number | null;
};
async function audible(q: Queued): Promise<AudibleHit | null> {
  const kw = encodeURIComponent(q.keywords ?? `${q.title} ${q.author}`);
  const url = `https://api.audible.com/1.0/catalog/products?keywords=${kw}&num_results=20&products_sort_by=Relevance&image_sizes=500,1000&response_groups=contributors,product_attrs,media,series,rating`;
  const res = await get(url);
  if (!res) return null;
  const data = (await res.json()) as { products?: any[] };
  const want = norm(q.title);
  const bad = /summary|dramati[sz]ed|box set|collection|trilogy|boxed|bundle|books 1|spanish|espanol|edicion|study guide|workbook/i;
  const hits = (data.products ?? []).filter((p) => {
    const t = norm(p.title ?? '');
    const authorOk = (p.authors ?? []).some((a: any) => norm(a.name).includes(lastName(q.author)));
    return authorOk && (t === want || t.startsWith(`${want} `)) && (q.isCollection || !bad.test(`${p.title} ${p.subtitle ?? ''}`)) && p.format_type !== 'abridged' && (p.language ?? 'english') === 'english';
  });
  hits.sort((a, b) => {
    const exact = Number(norm(b.title) === want) - Number(norm(a.title) === want);
    if (exact) return exact;
    return (b.rating?.num_reviews ?? b.rating?.overall_distribution?.num_ratings ?? 0) - (a.rating?.num_reviews ?? a.rating?.overall_distribution?.num_ratings ?? 0);
  });
  const p = hits[0];
  if (!p) return null;
  const s = (p.series ?? [])[0];
  return {
    asin: p.asin,
    title: p.title,
    narrators: (p.narrators ?? []).map((n: any) => n.name),
    authors: (p.authors ?? []).map((a: any) => a.name),
    publisher: p.publisher_name ?? null,
    releaseDate: p.release_date ?? p.issue_date ?? null,
    runtimeMinutes: p.runtime_length_min ?? null,
    series: s ? { title: s.title, sequence: s.sequence ?? null } : null,
    image: p.product_images?.['1000'] ?? p.product_images?.['500'] ?? null,
    ratings: p.rating?.overall_distribution?.num_ratings ?? 0,
    average: p.rating?.overall_distribution?.average_rating ?? null,
    narration: p.rating?.performance_distribution?.average_rating ?? null,
  };
}

/* ---------- Audiobooks.com ---------- */
type AbcHit = { url: string; isbn: string | null; readBy: string[]; minutes: number | null; usEdition: boolean };
const cacheDir = path.join(root, '.cache');
/** Same rules as Audiobooks.com addresses: apostrophes vanish, everything else becomes a hyphen. */
const slugify = (s: string) => norm(s.replace(/['’]/g, '')).replace(/ /g, '-');

/**
 * Every title page listed in the public Audiobooks.com sitemap (about 700,000 URLs).
 * Their search page refuses scripts, so we match slugs here instead. Cached for 7 days.
 */
let sitemapUrls: { slug: string; url: string }[] | null = null;
async function abcSitemap(): Promise<{ slug: string; url: string }[] | null> {
  if (sitemapUrls) return sitemapUrls;
  const file = path.join(cacheDir, 'audiobooks-com-urls.txt');
  let lines: string[] = [];
  if (existsSync(file) && Date.now() - statSync(file).mtimeMs < 7 * 86_400_000) {
    lines = readFileSync(file, 'utf8').split('\n').filter(Boolean);
  } else {
    const index = await get('https://www.audiobooks.com/sitemap.xml');
    if (!index) return null;
    const maps = [...(await index.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    for (const map of maps) {
      console.log(`reading ${map}`);
      const res = await get(map);
      if (!res) return null;
      for (const m of (await res.text()).matchAll(/<loc>(https:\/\/www\.audiobooks\.com\/audiobook\/[^<]+)<\/loc>/g)) lines.push(m[1]);
      await sleep(1000);
    }
    mkdirSync(cacheDir, { recursive: true });
    writeFileSync(file, lines.join('\n'));
  }
  sitemapUrls = lines.map((url) => ({ url, slug: url.split('/')[4] ?? '' }));
  return sitemapUrls;
}

/** null = checked and not found; 'error' = the check could not run, keep the old answer. */
async function audiobooksCom(q: Queued, narrators: string[] = []): Promise<AbcHit | null | 'error'> {
  if (process.argv.includes('--skip-abc')) return 'error';
  const urls = await abcSitemap();
  if (!urls) return 'error';
  // Audiobooks.com drops a leading "The", "A" or "An" from its page addresses.
  const base = slugify(q.keywords ?? q.title);
  const keys = [...new Set([base, base.replace(/^(the|a|an)-/, '')])];
  const rank = (slug: string) => (keys.includes(slug) || keys.some((k) => slug === `${k}-a-novel`) ? 0 : 1);
  const candidates = urls
    .filter((u) => keys.some((k) => u.slug === k || u.slug.startsWith(`${k}-`)))
    // Exact titles and "a novel" pages first, then the shortest slugs.
    .sort((a, b) => rank(a.slug) - rank(b.slug) || a.slug.length - b.slug.length)
    .slice(0, 25);
  const want = norm(q.title);
  let fallback: AbcHit | null = null;
  let usHit: AbcHit | null = null;
  const ours = narrators.map(lastName);
  for (const c of candidates) {
    await sleep(500);
    const page = await get(c.url, 2);
    if (!page) continue;
    const ld = (await page.text()).match(/<script type="application\/ld\+json">([^<]+)<\/script>/);
    if (!ld) continue;
    let j: any;
    try { j = JSON.parse(ld[1]); } catch { continue; }
    if (j['@type'] !== 'Audiobook' || (j.inLanguage && j.inLanguage !== 'en')) continue;
    const name = norm(String(j.name ?? '').split(/[;:]/)[0]).replace(/^(the|a|an) /, '');
    const authors = [j.author].flat().map((a: any) => norm(a?.name ?? ''));
    const target = want.replace(/^(the|a|an) /, '');
    const fullName = norm(String(j.name ?? '')).replace(/^(the|a|an) /, '');
    const titleOk = [name, fullName].some((n) => n === target || n.startsWith(`${target} `));
    if (!titleOk || !authors.some((a) => a.includes(lastName(q.author)))) continue;
    if (/summary|analysis|study guide|dramati[sz]ed/i.test(j.name)) continue;
    const dur = String(j.timeRequired ?? '').match(/(\d+)H(\d+)M/);
    const regions = (j.workExample?.potentialAction?.expectsAcceptanceOf ?? [])
      .flatMap((o: any) => o.eligibleRegion ?? []).map((r: any) => r.name);
    const hit: AbcHit = {
      url: c.url,
      isbn: /^97[89]\d{10}$/.test(j.workExample?.isbn ?? '') ? j.workExample.isbn : null,
      readBy: [j.workExample?.readBy ?? []].flat().map((p: any) => p.name).filter(Boolean),
      minutes: dur ? Number(dur[1]) * 60 + Number(dur[2]) : null,
      usEdition: regions.includes('US'),
    };
    // Prefer the US edition read by the narrators we list; many classics have several recordings.
    const sameReader = ours.length > 0 && hit.readBy.some((r) => ours.includes(lastName(r)));
    if (hit.usEdition && (sameReader || ours.length === 0)) return hit;
    if (hit.usEdition) usHit ??= hit;
    fallback ??= hit;
  }
  if (usHit) return usHit;
  // Found only editions sold outside the US: report it, but the site treats it as unavailable.
  return fallback;
}

/* ---------- Open Library ---------- */
async function openLibrary(q: Queued): Promise<{ year: number | null; isbn: string | null; key: string | null }> {
  const url = `https://openlibrary.org/search.json?title=${encodeURIComponent(q.title)}&author=${encodeURIComponent(q.author)}&limit=3&fields=key,first_publish_year,isbn,language`;
  const res = await get(url);
  if (!res) return { year: null, isbn: null, key: null };
  const doc = ((await res.json()) as { docs?: any[] }).docs?.[0];
  const all: string[] = doc?.isbn ?? [];
  // English language group first (978 0 and 978 1), so the edition is an English one.
  const isbn = all.find((i) => /^978[01]\d{9}$/.test(i)) ?? null;
  return { year: doc?.first_publish_year ?? null, isbn, key: doc?.key ?? null };
}

async function saveCover(url: string, isbn: string, dims: Record<string, { w: number; h: number; bytes: number }>) {
  const res = await get(url);
  if (!res) return false;
  const buf = Buffer.from(await res.arrayBuffer());
  const out = path.join(root, 'public/covers', `${isbn}.jpg`);
  const img = sharp(buf).resize({ width: 600, height: 600, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 86, mozjpeg: true });
  const info = await img.toFile(out);
  dims[isbn] = { w: info.width, h: info.height, bytes: info.size };
  return true;
}

async function main() {
  const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7).split(',');
  const books: any[] = JSON.parse(readFileSync(booksFile, 'utf8'));
  const queue: Queued[] = existsSync(queueFile) ? JSON.parse(readFileSync(queueFile, 'utf8')) : [];
  const dims = JSON.parse(readFileSync(dimsFile, 'utf8'));
  mkdirSync(path.join(root, 'public/covers'), { recursive: true });
  const report: any[] = [];

  const work: Queued[] = [
    // Queue entries keep their search hints (keywords, isCollection) after the book has been added.
    ...books.map((b) => ({ ...queue.find((q) => q.slug === b.slug), slug: b.slug, title: b.title, author: b.authors[0], genres: b.genres })),
    ...queue.filter((q) => !books.some((b) => b.slug === q.slug)),
  ].filter((q) => !only || only.includes(q.slug));

  for (const q of work) {
    const known = books.find((b) => b.slug === q.slug);
    const [a, abcRaw, ol] = [await audible(q), await audiobooksCom(q, known?.narrators ?? []), await openLibrary(q)];
    const abc = abcRaw === 'error' ? null : abcRaw;
    let book = books.find((b) => b.slug === q.slug);
    const isNew = !book;
    if (!book) {
      const isbn = q.isbn ?? abc?.isbn ?? ol.isbn;
      if (!isbn || !a) {
        report.push({ slug: q.slug, status: 'skipped', reason: !a ? 'not found in the Audible US catalog' : 'no ISBN found' });
        console.log(`skip ${q.slug}`);
        continue;
      }
      book = {
        id: `book-${q.slug}`, slug: q.slug, title: q.title, subtitle: null, authors: a.authors.slice(0, 3),
        narrators: a.narrators, isbn13: isbn, runtimeMinutes: a.runtimeMinutes, audioPublisher: a.publisher,
        releaseYear: ol.year ?? (a.releaseDate ? Number(a.releaseDate.slice(0, 4)) : null),
        seriesName: a.series?.title ?? null,
        seriesNumber: a.series?.sequence && /^\d+(\.\d+)?$/.test(a.series.sequence) ? Number(a.series.sequence) : null,
        genres: q.genres, coverPath: null, coverSource: null, coverCredit: null,
        availableOnAudiobooksCom: false, audiobooksComCheckedAt: null, audiobooksComUrl: null,
        factSourceUrls: [`https://www.audible.com/pd/${a.asin}`, ...(ol.key ? [`https://openlibrary.org${ol.key}`] : [])],
      };
      books.push(book);
    }
    // Facts refreshed on every run.
    if (a?.releaseDate) book.audioReleaseDate = a.releaseDate.slice(0, 10);
    // Fewer than 20 ratings says very little, so it is left out.
    if (a?.average && a.ratings >= 20) {
      // Rounded to one decimal, but never up to a perfect 5.
      const r1 = (n: number) => Math.min(Math.round(n * 10) / 10, n < 5 ? 4.9 : 5);
      book.listenerRating = { source: 'Audible', average: r1(a.average), count: a.ratings, narration: a.narration ? r1(a.narration) : null, checkedAt: today };
    }
    if (a?.runtimeMinutes && !book.runtimeMinutes) book.runtimeMinutes = a.runtimeMinutes;
    if (a?.publisher && !book.audioPublisher) book.audioPublisher = a.publisher;
    if (abcRaw !== 'error') {
      // Only an edition sold in the United States counts, and the button links straight to it.
      book.availableOnAudiobooksCom = Boolean(abc?.usEdition);
      book.audiobooksComCheckedAt = today;
      book.audiobooksComUrl = abc?.usEdition ? abc.url : null;
    }
    if (!book.coverPath && a?.image && (await saveCover(a.image, book.isbn13, dims))) {
      book.coverPath = `/covers/${book.isbn13}.jpg`;
      book.coverSource = 'publisher';
      book.coverCredit = 'Audiobook cover art from the publisher';
    }
    report.push({
      slug: q.slug, status: isNew ? 'added' : 'refreshed', audibleTitle: a?.title, narrators: a?.narrators,
      runtime: a?.runtimeMinutes, publisher: a?.publisher, released: a?.releaseDate, olYear: ol.year,
      abc: abcRaw === 'error' ? 'not checked' : abc ? { readBy: abc.readBy, minutes: abc.minutes, usEdition: abc.usEdition, page: abc.url } : 'not found',
    });
    console.log(`${isNew ? 'add' : 'ok '} ${q.slug.padEnd(40)} abc=${abcRaw === 'error' ? '?  ' : abc ? 'yes' : 'NO '} runtime=${book.runtimeMinutes} narr=${(a?.narrators ?? []).join(', ')}`);
    await sleep(400);
  }

  for (const b of books) Book.parse(b);
  writeFileSync(booksFile, `${JSON.stringify(books, null, 2)}\n`);
  writeFileSync(dimsFile, `${JSON.stringify(dims, null, 2)}\n`);
  writeFileSync(reportFile, `${JSON.stringify({ checkedAt: today, books: report }, null, 2)}\n`);
  console.log(`\n${books.length} books saved. Report: content/book-fetch-report.json`);
}

main().catch((e) => { console.error(e); process.exit(1); });
