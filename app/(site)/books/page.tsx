import Link from 'next/link';
import { Suspense } from 'react';
import { AudibleBand } from '@/components/content/AudibleCta';
import { BookCard } from '@/components/content/Cards';
import { JsonLd } from '@/components/content/JsonLd';
import { Section, SectionHeader } from '@/components/layout/Section';
import { TopSheet } from '@/components/layout/TopSheet';
import { getBooks, getGenres } from '@/lib/data';
import { breadcrumbLd } from '@/lib/jsonld';
import type { BookWithReview, GenreWithCount } from '@/lib/schemas';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Audiobook reviews',
  description: 'In depth audiobook reviews, new releases first, with critic and listener reactions, narrators, length and what each book costs on a credit.',
  path: '/books',
});

const PER_PAGE = 12;
const sorts = [
  { id: 'newest', label: 'Newest' },
  { id: 'score', label: 'Listener rating' },
  { id: 'shortest', label: 'Shortest' },
] as const;
type SortId = (typeof sorts)[number]['id'];
/** The year offered as a filter. Raise it when the next year's releases are reviewed. */
const NEW_YEAR = 2026;

export default async function BooksIndex({ searchParams }: PageProps<'/books'>) {
  const [books, genres] = await Promise.all([getBooks(), getGenres({ withCounts: true })]);
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Books', path: '/books' }])} />
      <TopSheet>
        <SectionHeader
          as="h1"
          eyebrow="Book reviews"
          title="Audiobooks worth your hours"
          intro="New releases first. Each review covers the story, what critics and listeners made of it, and whether it deserves a credit."
          className="!mb-0"
        />
      </TopSheet>
      <Section>
        <Suspense fallback={<Browser books={books} genres={genres} genre={null} year={null} sort="newest" page={1} />}>
          {searchParams.then((sp) => {
            const genre = typeof sp.genre === 'string' ? sp.genre : null;
            const year = sp.year === String(NEW_YEAR) ? NEW_YEAR : null;
            const sort = (sorts.find((s) => s.id === sp.sort)?.id ?? 'newest') as SortId;
            const page = Math.max(1, Number(sp.page) || 1);
            return <Filtered genre={genre} year={year} sort={sort} page={page} genres={genres} />;
          })}
        </Suspense>
      </Section>
      <AudibleBand placement="books_band" title="Found one you like?" text="Look it up on Audible, read what it costs and hear a sample before you decide." />
    </>
  );
}

async function Filtered({ genre, year, sort, page, genres }: { genre: string | null; year: number | null; sort: SortId; page: number; genres: GenreWithCount[] }) {
  const books = await getBooks({ genre: genre ?? undefined, year: year ?? undefined, sort });
  return <Browser books={books} genres={genres} genre={genre} year={year} sort={sort} page={page} />;
}

function href(params: { genre?: string | null; year?: number | null; sort?: string; page?: number }) {
  const q = new URLSearchParams();
  if (params.genre) q.set('genre', params.genre);
  if (params.year) q.set('year', String(params.year));
  if (params.sort && params.sort !== 'newest') q.set('sort', params.sort);
  if (params.page && params.page > 1) q.set('page', String(params.page));
  const s = q.toString();
  return s ? `/books?${s}` : '/books';
}

function Browser({ books, genres, genre, year, sort, page }: { books: BookWithReview[]; genres: GenreWithCount[]; genre: string | null; year: number | null; sort: SortId; page: number }) {
  const pages = Math.max(1, Math.ceil(books.length / PER_PAGE));
  const shown = books.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  return (
    <>
      <nav aria-label="Filter by genre" className="flex flex-wrap justify-center gap-2">
        <Link href={href({ sort })} className="chip chip-white" aria-current={!genre && !year ? 'true' : undefined}>All</Link>
        <Link href={href({ year: NEW_YEAR, sort })} className="chip chip-white" aria-current={year ? 'true' : undefined}>New in {NEW_YEAR}</Link>
        {genres.map((g) => (
          <Link key={g.id} href={href({ genre: g.slug, sort })} className="chip chip-white" aria-current={genre === g.slug ? 'true' : undefined}>
            {g.name} <span className="opacity-60">{g.count}</span>
          </Link>
        ))}
      </nav>
      <div className="mt-6 flex items-center justify-center gap-3 text-sm">
        <span className="t-micro text-muted">Sort</span>
        {sorts.map((s) => (
          <Link key={s.id} href={href({ genre, year, sort: s.id })} aria-current={sort === s.id ? 'true' : undefined} className={`rounded-full px-3 py-1.5 font-medium ${sort === s.id ? 'bg-ink text-white' : 'text-ink-2 hover:text-ink'}`}>
            {s.label}
          </Link>
        ))}
      </div>
      {shown.length ? (
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((b) => <li key={b.id}><BookCard book={b} headingLevel="h2" /></li>)}
        </ul>
      ) : (
        <p className="mt-16 text-center text-muted">No reviews in this genre yet.</p>
      )}
      {pages > 1 && (
        <nav aria-label="Pagination" className="mt-12 flex justify-center gap-2">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <Link key={n} href={href({ genre, year, sort, page: n })} aria-current={n === page ? 'page' : undefined} className={`icon-btn ${n === page ? '!border-ink font-semibold' : ''}`}>{n}</Link>
          ))}
        </nav>
      )}
    </>
  );
}
