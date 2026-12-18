import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import {
  AffiliateLink, Book, BookReview, Comparison, Faq, Genre, Guide, ListenStyle, Person, Plan, Service,
} from '../schemas';
import type { ContentBundle } from './source';

const seedDir = path.join(process.cwd(), 'content', 'seed');

function readJson<T extends z.ZodType>(file: string, schema: T): z.infer<T>[] {
  const raw = JSON.parse(readFileSync(path.join(seedDir, file), 'utf8'));
  const parsed = z.array(schema).safeParse(raw);
  if (!parsed.success) {
    throw new Error(`content/seed/${file} is invalid:\n${z.prettifyError(parsed.error)}`);
  }
  return parsed.data;
}

/** Long form bodies live in content/seed/bodies/{kind}/{slug}.md so they are easy to edit. */
export function readBody(kind: string, slug: string, suffix = ''): string | null {
  const file = path.join(seedDir, 'bodies', kind, `${slug}${suffix}.md`);
  return existsSync(file) ? readFileSync(file, 'utf8').trim() : null;
}

export function loadSeedBundle(): ContentBundle {
  const services = readJson('services.json', Service).map((s) => ({
    ...s,
    bodyMd: s.bodyMd ?? readBody('services', s.slug),
  }));
  const books = readJson('books.json', Book);
  const bookSlugById = new Map(books.map((b) => [b.id, b.slug]));
  const reviews = readJson('book-reviews.json', BookReview).map((r) => {
    const slug = bookSlugById.get(r.bookId) ?? '';
    return {
      ...r,
      bodyMd: r.bodyMd ?? readBody('books', slug),
      spoilersMd: r.spoilersMd ?? readBody('books', slug, '.spoilers'),
    };
  });
  const guides = [...readJson('guides.json', Guide), ...readJson('posts.json', Guide)].map((g) => ({
    ...g,
    bodyMd: g.bodyMd ?? readBody(g.kind === 'post' ? 'posts' : 'guides', g.slug),
  }));
  const comparisons = readJson('comparisons.json', Comparison).map((c) => ({
    ...c,
    bodyMd: c.bodyMd ?? readBody('comparisons', c.slug),
  }));

  return {
    services,
    plans: readJson('plans.json', Plan),
    books,
    reviews,
    genres: readJson('genres.json', Genre),
    guides,
    people: readJson('people.json', Person),
    comparisons,
    faqs: readJson('faqs.json', Faq),
    listenStyles: readJson('listen-styles.json', ListenStyle),
    affiliateLinks: readJson('affiliate-links.json', AffiliateLink),
  };
}
