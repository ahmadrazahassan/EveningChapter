/**
 * SEO check: visits every page in the sitemap of a running site and reports what a search
 * engine would trip over. Start the site first, then run:
 *
 *   npm run seo:check                      (http://localhost:3000)
 *   npm run seo:check -- https://example.com
 */
const base = (process.argv[2] ?? 'http://localhost:3000').replace(/\/$/, '');
const WORKERS = 6;

type Page = { path: string; title: string; description: string; links: string[] };
const problems: string[] = [];
const notes: string[] = [];
const pages: Page[] = [];

const get = (p: string) => fetch(base + p, { redirect: 'manual', signal: AbortSignal.timeout(60_000) });
const decode = (s: string) => s.replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const attr = (html: string, re: RegExp) => decode(html.match(re)?.[1] ?? '');

async function pool<T>(items: T[], fn: (item: T) => Promise<void>) {
  const queue = [...items];
  await Promise.all(Array.from({ length: WORKERS }, async () => {
    for (let item = queue.shift(); item !== undefined; item = queue.shift()) await fn(item);
  }));
}

async function visit(path: string) {
  const res = await get(path);
  const html = await res.text();
  if (res.status !== 200) return void problems.push(`${path}: status ${res.status}`);
  const body = html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ');
  const title = attr(html, /<title>([^<]*)<\/title>/);
  const description = attr(html, /<meta name="description" content="([^"]*)"/);
  const canonical = attr(html, /<link rel="canonical" href="([^"]*)"/);
  const og = attr(html, /<meta property="og:image" content="([^"]*)"/);
  if (!title) problems.push(`${path}: no title`);
  else if (title.length > 75) notes.push(`${path}: title has ${title.length} characters`);
  if (!description) problems.push(`${path}: no description`);
  else if (description.length < 60 || description.length > 165) notes.push(`${path}: description has ${description.length} characters`);
  if (!canonical) problems.push(`${path}: no canonical address`);
  else if (new URL(canonical).pathname !== path) problems.push(`${path}: canonical points to ${new URL(canonical).pathname}`);
  if (/<meta name="robots" content="[^"]*noindex/.test(html)) problems.push(`${path}: in the sitemap but marked noindex`);
  const h1 = (body.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) problems.push(`${path}: ${h1} main headings`);
  if (!og) problems.push(`${path}: no share image`);
  else shareImages.add(new URL(og).pathname + new URL(og).search);
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(m[1], (key, value) => {
        if (key === 'image' || key === 'logo') for (const u of [value].flat()) if (typeof u === 'string') dataImages.add(new URL(u).pathname);
        return value;
      });
    } catch { problems.push(`${path}: structured data is not valid JSON`); }
  }
  for (const m of body.matchAll(/<img\b[^>]*>/g)) if (!/\salt=/.test(m[0])) problems.push(`${path}: image without alt text`);
  const text = body.replace(/<[^>]+>/g, ' ');
  const leftover = text.match(/.{0,40}(\bundefined\b|\bNaN\b|\[object Object\]|\{\{|TODO_).{0,40}/);
  if (leftover) problems.push(`${path}: leftover text "${leftover[0].trim()}"`);
  const words = body.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  if (words < 250) notes.push(`${path}: only ${words} words`);
  if (Buffer.byteLength(html) > 1_800_000) problems.push(`${path}: page is close to the 2 MB that Google reads`);
  pages.push({ path, title, description, links: [...new Set([...body.matchAll(/href="(\/[^"#]*)/g)].map((m) => decode(m[1])))] });
}

const shareImages = new Set<string>();
const dataImages = new Set<string>();
/** Filtered views are not in the sitemap, but they have to work. */
const filters = ['/books?year=2026', '/books?year=2026&page=2', '/books?genre=romance', '/books?sort=score', '/search'];
async function main() {
  const started = Date.now();
  const xml = await (await get('/sitemap.xml')).text();
  const paths = [...new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname))];
  await pool(paths, visit);

  for (const key of ['title', 'description'] as const) {
    const seen = new Map<string, string[]>();
    for (const p of pages) if (p[key]) seen.set(p[key], [...(seen.get(p[key]) ?? []), p.path]);
    for (const [, list] of seen) if (list.length > 1) problems.push(`same ${key}: ${list.join(', ')}`);
  }

  // A page nobody links to is hard to find, for people and for crawlers.
  const inbound = new Map<string, number>(paths.map((p) => [p, 0]));
  for (const p of pages) for (const l of p.links) { const t = l.split('?')[0]; if (t !== p.path && inbound.has(t)) inbound.set(t, inbound.get(t)! + 1); }
  for (const [p, n] of inbound) if (n === 0 && p !== '/') problems.push(`${p}: no other page links to it`);

  const targets = [...new Set([...pages.flatMap((p) => p.links), ...shareImages, ...dataImages, ...filters, '/robots.txt', '/feed.xml', '/indexnow.txt'])].filter((u) => !paths.includes(u) && !u.startsWith('/_next/static'));
  await pool(targets, async (u) => {
    const res = await get(u);
    await res.arrayBuffer();
    const ok = u.startsWith('/go/') ? res.status >= 300 && res.status < 400 : res.status === 200;
    if (!ok) problems.push(`${u}: status ${res.status}, linked from ${pages.find((p) => p.links.includes(u))?.path ?? 'a share tag'}`);
    if (shareImages.has(u) && !res.headers.get('content-type')?.startsWith('image/')) problems.push(`${u}: share image is not an image`);
  });

  const weakest = [...inbound].filter(([p]) => p !== '/').sort((a, b) => a[1] - b[1]).slice(0, 5).map(([p, n]) => `${p} (${n})`).join(', ');
  console.log(`${pages.length} pages, ${targets.length} other addresses, ${shareImages.size} share images in ${Math.round((Date.now() - started) / 1000)} seconds`);
  console.log(`fewest links in: ${weakest}`);
  console.log(notes.length ? `\nworth a look (${notes.length}):\n${notes.slice(0, 40).join('\n')}` : '\nnothing worth a second look');
  console.log(problems.length ? `\nproblems (${problems.length}):\n${problems.slice(0, 60).join('\n')}` : '\nno problems found');
  process.exit(problems.length ? 1 : 0);
}

void main();

export {};
