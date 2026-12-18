/**
 * Downloads book covers from the Open Library Covers API into public/covers/{isbn13}.jpg.
 * Files are saved byte for byte (no resizing or recompression). Existing files are skipped.
 * A missing cover is reported, never replaced with another edition.
 *
 * Run: npm run covers
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { site, isPlaceholder, siteName } from '../site.config';

const root = process.cwd();
const outDir = path.join(root, 'public', 'covers');
mkdirSync(outDir, { recursive: true });

const books: { isbn13: string; title: string }[] = JSON.parse(
  readFileSync(path.join(root, 'content', 'seed', 'books.json'), 'utf8'),
);

const contact = isPlaceholder(site.contactEmail) ? '' : `; ${site.contactEmail}`;
const userAgent = `${siteName.replace(/\s+/g, '')}CoverFetcher/1.0 (book review site${contact})`;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const missing: string[] = [];
  let saved = 0;
  for (const book of books) {
    const file = path.join(outDir, `${book.isbn13}.jpg`);
    if (existsSync(file)) continue;
    const url = `https://covers.openlibrary.org/b/isbn/${book.isbn13}-L.jpg?default=false`;
    const res = await fetch(url, { headers: { 'User-Agent': userAgent }, redirect: 'follow' });
    if (!res.ok) {
      missing.push(`${book.title} (${book.isbn13}): HTTP ${res.status}`);
    } else {
      writeFileSync(file, Buffer.from(await res.arrayBuffer()));
      saved++;
      console.log(`saved ${book.isbn13}  ${book.title}`);
    }
    await sleep(1500); // the covers API rate limits ISBN lookups
  }
  console.log(`\n${saved} new covers saved.`);
  if (missing.length) {
    console.log('\nMissing covers (find another ISBN for the same edition, do not substitute silently):');
    for (const m of missing) console.log(`  ${m}`);
    process.exitCode = 1;
  }
}

main();
