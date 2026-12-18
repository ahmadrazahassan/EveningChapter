import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from '@phosphor-icons/react/dist/ssr';
import { Illustration } from '@/components/illustrations/Illustration';
import { Score } from '@/components/ui/Score';
import { formatRuntime, listJoin, narratorLine } from '@/lib/format';
import type { BookWithReview, Service } from '@/lib/schemas';
import { ListenerRating } from './BookFacts';
import { CoverTile, pastelForBook } from './Cover';

const serviceFallback: Record<string, Parameters<typeof Illustration>[0]['fallback']> = {
  'audiobooks-com': { kind: 'star', color: 'orange', headphones: true, book: true },
  audible: { kind: 'flower', color: 'coral', book: true },
  spotify: { kind: 'round', color: 'blue', headphones: true },
  'libro-fm': { kind: 'square', color: 'yellow', book: true },
  storytel: { kind: 'cloud', color: 'lilac', headphones: true },
  everand: { kind: 'bean', color: 'deep', headphones: true, book: true },
  libby: { kind: 'star', color: 'orange', book: true },
};

/**
 * The company's own app mark from public/logos, shown unmodified next to its name.
 * Decorative (alt=""), because the name is always written beside it.
 */
export function ServiceLogo({ service, size = 36, className = '' }: { service: Pick<Service, 'logoPath'>; size?: number; className?: string }) {
  if (!service.logoPath) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={service.logoPath} alt="" width={size} height={size} loading="lazy" className={`shrink-0 rounded-[22%] object-contain ${className}`} style={{ width: size, height: size }} />
  );
}

/** Ref 1 card: white top with chip, title and tagline, pastel bottom with a character. */
export function ServiceCard({ service, headingLevel = 'h3' }: { service: Service; headingLevel?: 'h2' | 'h3' }) {
  const H = headingLevel;
  return (
    <Link
      href={`/reviews/${service.slug}`}
      className="card card-lift group flex h-full w-[290px] flex-col overflow-hidden p-2 md:w-[285px]"
    >
      <div className="flex flex-1 flex-col p-4 pb-5">
        <div className="flex items-start justify-between gap-3">
          {service.bestFor ? <span className="chip whitespace-normal py-1 text-left leading-tight" style={{ height: 'auto', minHeight: 28 }}>{service.bestFor}</span> : <span />}
          <span className="icon-btn !h-9 !w-9 group-hover:border-ink" aria-hidden>
            <ArrowUpRight size={16} />
          </span>
        </div>
        <div className="mt-5 flex items-center gap-3">
          <ServiceLogo service={service} size={34} />
          <H className="text-[24px] font-semibold">{service.name}</H>
        </div>
        <p className="t-small mt-2 line-clamp-2 text-muted">{service.tagline}</p>
        <div className="mt-auto flex items-center justify-between pt-5">
          <Score value={service.overallScore} size="sm" />
          {service.status === 'draft' && <span className="chip chip-filled">Draft</span>}
        </div>
      </div>
      <div className={`bg-pastel-${service.pastel} flex h-[200px] items-end justify-center overflow-hidden rounded-[20px]`}>
        <Illustration
          src={service.illustrationPath}
          className="h-[190px] w-auto"
          sizes="260px"
          fallback={{ ...serviceFallback[service.slug], size: 150 }}
        />
      </div>
    </Link>
  );
}

export function BookCard({ book, headingLevel = 'h3', priority = false }: { book: BookWithReview; headingLevel?: 'h2' | 'h3'; priority?: boolean }) {
  const H = headingLevel;
  const review = book.review;
  return (
    <article className="card card-lift group relative flex flex-col p-2">
      <CoverTile book={book} pastel={pastelForBook(book)} priority={priority} />
      <div className="flex flex-1 flex-col px-3 pb-4 pt-5">
        <div className="flex flex-wrap gap-2">
          <span className="chip">{genreLabel(book.genres[0])}</span>
          {review?.status === 'draft' && <span className="chip chip-filled">Draft</span>}
        </div>
        <H className="mt-4 text-[22px] font-semibold leading-tight">
          <Link href={`/books/${book.slug}`} className="after:absolute after:inset-0 after:content-['']">
            {book.title}
          </Link>
        </H>
        <p className="t-small mt-2 text-ink-2">
          by {listJoin(book.authors)}
          <br />
          <span className="text-muted">Narrated by {narratorLine(book.narrators)}</span>
        </p>
        {book.runtimeMinutes && <p className="t-micro mt-3 text-muted">{formatRuntime(book.runtimeMinutes)}</p>}
        <div className="mt-4 space-y-2">
          {review?.overallScore != null && <Score value={review.overallScore} size="sm" />}
          <ListenerRating book={book} compact />
        </div>
        {review?.verdict && <p className="t-small mt-3 line-clamp-3 text-ink-2">{review.verdict}</p>}
        <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-ink">
          Read review <ArrowRight size={16} weight="bold" className="transition-transform group-hover:translate-x-0.5" aria-hidden />
        </span>
      </div>
    </article>
  );
}

const genreNames: Record<string, string> = {
  mystery: 'Mystery', memoir: 'Memoir', fantasy: 'Fantasy', 'literary-fiction': 'Literary fiction', history: 'History',
  comedy: 'Comedy', 'science-fiction': 'Science fiction', 'self-improvement': 'Self improvement',
  romance: 'Romance', horror: 'Horror',
};
export const genreLabel = (slug: string) => genreNames[slug] ?? slug;
