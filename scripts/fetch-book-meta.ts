/**
 * Checks seed book data against Open Library (Google Books as a fallback) by ISBN and
 * prints mismatches. It never overwrites human verified fields.
 *
 * Run: npm run books:check
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';

type SeedBook = { title: string; authors: string[]; isbn13: string };
const books: SeedBook[] = JSON.parse(readFileSync(path.join(process.cwd(), 'content', 'seed', 'books.json'), 'utf8'));
const ua = 'AudiobookReviewSiteMetaCheck/1.0';
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

async function json(url: string) {
  const res = await fetch(url, { headers: { 'User-Agent': ua } });
  return res.ok ? res.json() : null;
}

async function main() {
  let issues = 0;
  for (const b of books) {
    let title: string | null = null;
    let authors: string[] = [];
    let source = 'Open Library';
    const ed = await json(`https://openlibrary.org/isbn/${b.isbn13}.json`);
    if (ed) {
      title = ed.title;
      authors = (await Promise.all((ed.authors ?? []).map((a: { key: string }) => json(`https://openlibrary.org${a.key}.json`)))).map((a) => a?.name).filter(Boolean);
      if (!authors.length && ed.works?.[0]?.key) {
        const work = await json(`https://openlibrary.org${ed.works[0].key}.json`);
        authors = (await Promise.all((work?.authors ?? []).map((a: { author: { key: string } }) => json(`https://openlibrary.org${a.author.key}.json`)))).map((a) => a?.name).filter(Boolean);
      }
    } else {
      source = 'Google Books';
      const gb = await json(`https://www.googleapis.com/books/v1/volumes?q=isbn:${b.isbn13}`);
      title = gb?.items?.[0]?.volumeInfo?.title ?? null;
      authors = gb?.items?.[0]?.volumeInfo?.authors ?? [];
    }
    const problems: string[] = [];
    if (!title) problems.push('not found in Open Library or Google Books');
    else if (!norm(title).startsWith(norm(b.title).slice(0, 12))) problems.push(`title differs: "${title}"`);
    if (authors.length && !b.authors.some((a) => authors.some((x) => norm(x).includes(norm(a).slice(-6))))) problems.push(`authors differ: ${authors.join(', ')}`);
    console.log(`${problems.length ? 'CHECK' : 'ok   '} ${b.title} (${b.isbn13}) via ${source}${problems.length ? `\n      ${problems.join('\n      ')}` : ''}`);
    issues += problems.length;
    await sleep(600);
  }
  console.log(`\n${issues} possible mismatch${issues === 1 ? '' : 'es'}. Narrators and runtimes are not in these sources: confirm them on the audio publisher's page.`);
}

main();
