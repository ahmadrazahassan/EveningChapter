/**
 * Preflight: lists everything that must be done before applying to affiliate programs.
 * Reads the same content the site uses (content/seed).
 *
 * Run: npm run preflight        (exits non zero while anything is outstanding)
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { loadSeedBundle } from '../lib/data/seed';
import { isPriceStale } from '../lib/data/rules';
import { site, isPlaceholder } from '../site.config';

const root = process.cwd();
const problems: string[] = [];
const warn = (section: string, msg: string) => problems.push(`[${section}] ${msg}`);

// 1. Owner placeholders in config and pages
for (const [k, v] of Object.entries({
  'site.name': site.name, 'site.domain (the hello@ email follows it)': site.domain,
  'site.mailingAddress': site.mailingAddress, 'site.author.name': site.author.name, 'site.author.bio': site.author.bio,
  'site.newsletterSchedule': site.newsletterSchedule, 'site.replyTime': site.replyTime,
})) if (isPlaceholder(v)) warn('owner', `${k} is still TODO_OWNER`);
// US email law needs a full postal address in every newsletter: a street (or PO box) and a ZIP code.
if (!isPlaceholder(site.mailingAddress) && !/\d{5}/.test(site.mailingAddress)) {
  warn('owner', `site.mailingAddress "${site.mailingAddress}" needs a full postal address with street or PO box, city, state and ZIP before you send any newsletter`);
}
if (!site.author.photo) warn('owner', 'site.author.photo: add a real photo of the editor (never an AI face)');
if (site.affiliatePrograms.length === 0) warn('owner', 'site.affiliatePrograms is empty (fine before approval; update it after you join)');

const walk = (dir: string, out: string[] = []): string[] => {
  for (const n of readdirSync(dir)) {
    const p = path.join(dir, n);
    if (statSync(p).isDirectory()) walk(p, out); else if (p.endsWith('.md')) out.push(p);
  }
  return out;
};
for (const f of walk(path.join(root, 'content'))) {
  const n = (readFileSync(f, 'utf8').match(/TODO_OWNER/g) ?? []).length;
  if (n) warn('owner', `${path.relative(root, f)} has ${n} TODO_OWNER note${n > 1 ? 's' : ''}`);
}

// 2. Content readiness
const b = loadSeedBundle();
const now = Date.now();
const published = b.services.filter((s) => s.status === 'published');
for (const s of b.services) {
  if (s.status !== 'published') warn('services', `${s.name}: still a draft`);
  if (!s.factsVerifiedAt) warn('services', `${s.name}: facts not verified`);
}
for (const p of b.plans) {
  const svc = b.services.find((s) => s.id === p.serviceId);
  if (p.priceCents != null && isPriceStale(p.verifiedAt, now)) warn('prices', `${svc?.name} ${p.name}: price is older than 45 days`);
  if (p.priceCents == null) warn('prices', `${svc?.name} ${p.name}: price not confirmed (shown as "Check current price")`);
}
for (const r of b.reviews) {
  const book = b.books.find((x) => x.id === r.bookId)!;
  if (r.status !== 'published') warn('books', `${book.title}: still a draft`);
  if (!book.availableOnAudiobooksCom) warn('books', `${book.title}: not found on Audiobooks.com (no Audiobooks.com button is shown)`);
  if (!book.runtimeMinutes) warn('books', `${book.title}: runtime missing`);
  if (book.audiobooksComCheckedAt && isPriceStale(book.audiobooksComCheckedAt, now)) warn('books', `${book.title}: Audiobooks.com check is older than 45 days (run npm run books:fetch)`);
}

// 3. Approval thresholds
const pubReviews = b.reviews.filter((r) => r.status === 'published').length;
const pubGuides = b.guides.filter((g) => g.status === 'published').length;
const pubCmp = b.comparisons.filter((c) => c.status === 'published').length;
if (published.length < 7) warn('approval', `${published.length}/7 service reviews published`);
if (pubReviews < 12) warn('approval', `${pubReviews}/12 book reviews published`);
if (pubGuides < 5) warn('approval', `${pubGuides}/5 guides published`);
if (pubCmp < 3) warn('approval', `${pubCmp}/3 comparisons published`);

// 4. Image files
const images = ['hero-peek', 'service-audiobooks-com', 'service-audible', 'service-spotify', 'service-librofm', 'service-storytel',
  'service-everand', 'service-libby', 'listen-credits', 'listen-unlimited', 'listen-free', 'spotlight', 'guide-credits', 'guide-cancel',
  'guide-library', 'guide-compare', 'guide-hours', 'guide-roadtrip', 'newsletter', 'about-desk', 'contact', '404-shelf', 'empty-search'];
const missing = images.filter((i) => !existsSync(path.join(root, 'public', 'images', `${i}.png`)));
if (missing.length) warn('images', `${missing.length} illustrations missing in public/images: ${missing.join(', ')}`);
for (const book of b.books) if (book.coverPath && !existsSync(path.join(root, 'public', book.coverPath))) warn('images', `cover missing for ${book.title} (run npm run covers)`);
for (const s of b.services) if (!s.logoPath) warn('images', `${s.name}: no official logo yet (the name is shown in text)`);

// 5. Environment for production
if (!process.env.TOKEN_SIGNING_SECRET) warn('backend', 'TOKEN_SIGNING_SECRET is not set (needed for newsletter links in production)');
if (process.env.SHOW_DRAFTS === 'true') warn('backend', 'SHOW_DRAFTS is on: never deploy with it');

const order = ['owner', 'services', 'prices', 'books', 'approval', 'images', 'backend'];
problems.sort((a, b2) => order.indexOf(a.slice(1, a.indexOf(']'))) - order.indexOf(b2.slice(1, b2.indexOf(']'))));
if (problems.length) {
  console.log(problems.join('\n'));
  console.log(`\nPreflight: ${problems.length} item${problems.length === 1 ? '' : 's'} to do before applying.`);
  process.exit(1);
}
console.log('Preflight passed. The site is ready for affiliate review.');
