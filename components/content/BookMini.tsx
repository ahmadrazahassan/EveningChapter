import Link from 'next/link';
import { Headphones } from '@phosphor-icons/react/dist/ssr';
import { Cover, pastelForBook } from '@/components/content/Cover';
import { formatRuntime, listJoin } from '@/lib/format';
import type { BookWithReview } from '@/lib/schemas';

/** Small book card for shelves that show many books at once. */
export function BookMini({ book, headingLevel = 'h3' }: { book: BookWithReview; headingLevel?: 'h3' | 'h4' }) {
  const H = headingLevel;
  return (
    <article className="group relative flex h-full flex-col">
      <div className={`bg-pastel-${pastelForBook(book)} flex aspect-square items-center justify-center rounded-[20px] p-3 transition-transform duration-200 group-hover:-translate-y-1 motion-reduce:transition-none`}>
        <Cover book={book} height={150} fluid="150px" className="max-h-[84%]" sizes="(min-width: 1024px) 150px, 38vw" />
      </div>
      <H className="mt-3 line-clamp-2 text-[16px] font-semibold leading-snug">
        <Link href={`/books/${book.slug}`} className="after:absolute after:inset-0 after:content-[''] group-hover:underline group-hover:decoration-primary group-hover:decoration-2 group-hover:underline-offset-4">
          {book.title}
        </Link>
      </H>
      <p className="mt-1 line-clamp-1 text-[13px] text-muted">{listJoin(book.authors)}</p>
      <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] text-ink-2">
        {book.listenerRating && (
          <span className="inline-flex items-center gap-1">
            <Headphones size={14} className="text-ink" aria-hidden />
            <span className="sr-only">Listener average </span>
            <span className="font-semibold text-ink">{book.listenerRating.average.toFixed(1)}</span>
          </span>
        )}
        {book.runtimeMinutes && <span>{formatRuntime(book.runtimeMinutes)}</span>}
      </p>
    </article>
  );
}

export function BookShelf({ books, headingLevel }: { books: BookWithReview[]; headingLevel?: 'h3' | 'h4' }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 md:gap-x-5 lg:grid-cols-6">
      {books.map((b) => <li key={b.id}><BookMini book={b} headingLevel={headingLevel} /></li>)}
    </ul>
  );
}
