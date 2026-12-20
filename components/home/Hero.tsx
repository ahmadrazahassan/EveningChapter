import Link from 'next/link';
import type { ReactNode } from 'react';
import { Disclosure } from '@/components/content/AffiliateButton';
import { AudibleButton, AudibleNote } from '@/components/content/AudibleCta';
import { Cover } from '@/components/content/Cover';
import { ButtonLink } from '@/components/ui/Button';
import type { BookWithReview } from '@/lib/schemas';

/**
 * The covers in the poster, by row. Picked by eye for color and drawing, so swap them by eye too.
 * A pair sits where the poster needs a wide picture; on phones only the first of a pair shows.
 */
const covers = {
  row1: { pair: ['yesteryear', 'the-midnight-train'], single: 'circe' },
  row2: { pair: ['the-calamity-club', 'mad-mabel'], single: 'dune' },
  row3: { pair: ['murder-at-the-grand-alpine-hotel', 'strangers'] },
};
/** The year on the round badge and the shelf it opens. Same year as the filter on /books. */
const NEW_YEAR = '2026';

/** A headline set like a poster: three rows where big words and real book covers share the space. */
export function Hero({ books, trialCta }: { books: BookWithReview[]; trialCta?: ReactNode }) {
  const bySlug = new Map(books.map((b) => [b.slug, b]));
  const cover = (slug: string, className = '') => {
    const book = bySlug.get(slug);
    if (!book) return null;
    return (
      <Link key={slug} href={`/books/${slug}`} aria-label={`${book.title}, audiobook review`} className={`poster-cover ${className}`}>
        <Cover book={book} height={190} fluid="1.76em" decorative eager sizes="(min-width: 768px) 190px, 100px" />
      </Link>
    );
  };
  const pair = (slugs: string[]) => slugs.map((s, i) => cover(s, i > 0 ? 'max-md:hidden' : ''));

  return (
    <div className="text-center">
      <div className="poster">
        <h1 className="contents">
          <span className="poster-words row-start-1 justify-self-start text-left">Your next{' '}<br />chapter</span>{' '}
          <span className="poster-words row-start-2 justify-self-end text-right md:mr-[1.42em]">isn&rsquo;t{' '}<br />a guess.</span>{' '}
          <span className="poster-words row-start-3 justify-self-start text-left">It&rsquo;s{' '}<br />reviewed.</span>
        </h1>
        <div className="poster-group row-start-1 justify-self-end md:mr-[1.6em]">{pair(covers.row1.pair)}</div>
        <div className="poster-group row-start-1 justify-self-end max-md:hidden">{cover(covers.row1.single)}</div>
        <div className="poster-group row-start-2 justify-self-start">{pair(covers.row2.pair)}</div>
        <div className="poster-group row-start-2 justify-self-end max-md:hidden">{cover(covers.row2.single)}</div>
        <div className="poster-group row-start-3 justify-self-end md:mr-[0.95em]">{pair(covers.row3.pair)}</div>
        <Link href={`/books?year=${NEW_YEAR}`} aria-label={`New audiobooks of ${NEW_YEAR}`} className="poster-year row-start-3 justify-self-end max-md:hidden">
          <span />
          <span>{NEW_YEAR.slice(0, 2)}</span>
          <span>{NEW_YEAR.slice(2)}</span>
          <span />
        </Link>
      </div>

      <p className="mx-auto mt-9 max-w-[40ch] text-[17px] leading-snug text-ink md:mt-10 md:max-w-none md:text-lg">
        <strong className="font-semibold">Honest reviews</strong> of audiobooks and the apps that play them, <strong className="font-semibold">every price dated</strong>.
      </p>
      {trialCta ? (
        <>
          {/* Once the Audiobooks.com program is live, its free trial leads and Audible follows. */}
          <div className="mt-6 flex justify-center">{trialCta}</div>
          <div className="mt-4 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <AudibleButton placement="home_hero" variant="light" />
            <ButtonLink href="/compare" variant="light">Compare audiobook apps</ButtonLink>
          </div>
        </>
      ) : (
        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <AudibleButton placement="home_hero" size="lg" />
          <ButtonLink href="/compare" variant="light" size="lg">Compare audiobook apps</ButtonLink>
        </div>
      )}
      <AudibleNote className="mt-4 text-muted" />
      <Disclosure className="mx-auto mt-1.5 max-w-[46ch] md:max-w-none" />
    </div>
  );
}
