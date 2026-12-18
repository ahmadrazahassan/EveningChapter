import Image from 'next/image';
import dims from '@/content/cover-dimensions.json';
import type { Book, Pastel } from '@/lib/schemas';

const dimensions = dims as Record<string, { w: number; h: number }>;

export function coverAlt(book: Pick<Book, 'title' | 'authors'>) {
  return `Cover of ${book.title} by ${book.authors.join(' and ')}`;
}

/**
 * A book cover exactly as supplied: never cropped, recolored, filtered or overlaid.
 * Height is fixed and width follows the native aspect ratio.
 */
export function Cover({
  book, height, priority = false, eager = false, className = '', decorative = false, sizes, fluid,
}: {
  book: Pick<Book, 'title' | 'authors' | 'coverPath' | 'isbn13'>;
  /** Use eager for several covers at the top of a page, priority for the one big cover. */
  height: number; priority?: boolean; eager?: boolean; className?: string; decorative?: boolean; sizes?: string;
  /** CSS height (for example a clamp()) used instead of the fixed height; width follows. */
  fluid?: string;
}) {
  const d = dimensions[book.isbn13] ?? { w: 2, h: 3 };
  const width = Math.round((height * d.w) / d.h);
  if (!book.coverPath) {
    return (
      <span
        style={{ width, height }}
        className={`inline-flex items-center justify-center rounded-[6px] border border-line bg-white p-2 text-center font-display text-sm text-ink ${className}`}
      >
        {book.title}
      </span>
    );
  }
  return (
    <Image
      src={book.coverPath}
      alt={decorative ? '' : coverAlt(book)}
      width={width}
      height={height}
      priority={priority}
      loading={eager ? 'eager' : undefined}
      sizes={sizes ?? `${width}px`}
      className={`cover-img ${className}`}
      style={fluid ? { height: fluid, width: 'auto' } : { width, height }}
    />
  );
}

/** A square pastel tile with the portrait cover centered inside it. */
export function CoverTile({
  book, pastel = 'sand', size = 'md', priority = false,
}: { book: Pick<Book, 'title' | 'authors' | 'coverPath' | 'isbn13'>; pastel?: Pastel; size?: 'md' | 'lg'; priority?: boolean }) {
  const h = size === 'lg' ? 300 : 190;
  return (
    <div className={`bg-pastel-${pastel} flex aspect-square w-full items-center justify-center rounded-[20px] p-6`}>
      {/* fluid keeps the width on auto, so the frame shrinks with the cover when max-h applies */}
      <Cover
        book={book}
        height={h}
        fluid={`${h}px`}
        priority={priority}
        className="max-h-[78%]"
        sizes={size === 'lg' ? '(min-width: 1024px) 300px, 60vw' : '(min-width: 1024px) 200px, 40vw'}
      />
    </div>
  );
}

const genrePastel: Record<string, Pastel> = {
  mystery: 'mint', memoir: 'butter', fantasy: 'lavender', 'literary-fiction': 'sky', history: 'peach',
  comedy: 'pink', 'science-fiction': 'mint', 'self-improvement': 'sand',
  romance: 'pink', horror: 'peach',
};
export const pastelForBook = (book: Pick<Book, 'genres'>): Pastel => genrePastel[book.genres[0]] ?? 'sand';
