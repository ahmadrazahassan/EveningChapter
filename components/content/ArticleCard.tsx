import Link from 'next/link';
import { Cover } from '@/components/content/Cover';
import { Illustration } from '@/components/illustrations/Illustration';
import { getBooks } from '@/lib/data';
import { formatDate } from '@/lib/format';
import { articleHref } from '@/lib/links';
import type { Guide } from '@/lib/schemas';

const fallbacks: Record<string, Parameters<typeof Illustration>[0]['fallback']> = {
  butter: { kind: 'bean', color: 'deep', book: true },
  peach: { kind: 'flower', color: 'coral', book: true },
  sky: { kind: 'round', color: 'green', headphones: true },
  lavender: { kind: 'square', color: 'yellow' },
  mint: { kind: 'cloud', color: 'lilac', headphones: true },
  pink: { kind: 'star', color: 'orange', headphones: true },
  sand: { kind: 'round', color: 'green', book: true },
};

/** Card for a guide, a list or a blog post. Without an illustration it shows real covers from the piece. */
export async function ArticleCard({ guide, headingLevel = 'h3' }: { guide: Guide; headingLevel?: 'h2' | 'h3' }) {
  const H = headingLevel;
  const slugs = guide.bookSlugs.length ? guide.bookSlugs : guide.listItems.map((i) => i.bookSlug);
  const books = guide.illustrationPath ? [] : (await getBooks()).filter((b) => slugs.slice(0, 3).includes(b.slug));
  return (
    <article className="card card-lift group relative flex h-full flex-col p-2">
      <div className={`bg-pastel-${guide.pastel} flex aspect-[3/2] justify-center overflow-hidden rounded-[20px] ${books.length ? 'items-center gap-3 px-4' : 'items-end'}`}>
        {books.length ? (
          books.map((b) => <Cover key={b.id} book={b} height={104} decorative className="!h-auto !w-[28%]" sizes="120px" />)
        ) : (
          <Illustration
            src={guide.illustrationPath}
            width={1536}
            height={1024}
            className="h-[88%] w-auto"
            sizes="(min-width: 1024px) 360px, 90vw"
            fallback={{ ...fallbacks[guide.pastel], size: 130 }}
          />
        )}
      </div>
      <div className="flex flex-1 flex-col px-3 pb-4 pt-5">
        <div className="flex flex-wrap gap-2">
          <span className="chip">{guide.category}</span>
          {guide.status === 'draft' && <span className="chip chip-filled">Draft</span>}
        </div>
        <H className="mt-4 text-[21px] font-semibold leading-snug">
          <Link href={articleHref(guide)} className="after:absolute after:inset-0 after:content-['']">{guide.title}</Link>
        </H>
        <p className="t-small mt-2 line-clamp-2 text-muted">{guide.dek}</p>
        <p className="t-micro mt-auto pt-4 text-muted">
          {guide.kind === 'post' && guide.publishedAt ? formatDate(guide.publishedAt) : null}
          {guide.kind === 'post' && guide.readingMinutes ? ', ' : null}
          {guide.readingMinutes ? `${guide.readingMinutes} min read` : null}
          {guide.kind === 'list' ? `${guide.listItems.length} audiobooks` : null}
        </p>
      </div>
    </article>
  );
}
