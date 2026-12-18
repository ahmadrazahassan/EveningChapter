import { getBookBySlug, getBooks } from '@/lib/data';
import { listJoin, narratorLine } from '@/lib/format';
import { ogCard, ogSize } from '@/lib/og';
import { withPlaceholder } from '@/lib/static-params';

export const alt = 'Audiobook review card with the book cover';
export const size = ogSize;
export const contentType = 'image/png';

export async function generateStaticParams() {
  return withPlaceholder((await getBooks()).map((b) => ({ slug: b.slug })), 'slug');
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const b = await getBookBySlug((await params).slug);
  if (!b) return ogCard({ eyebrow: 'Audiobook review', title: 'Audiobook reviews', coverPath: null });
  return ogCard({
    eyebrow: 'Audiobook review',
    title: b.title,
    note: `by ${listJoin(b.authors)}, read by ${narratorLine(b.narrators)}`,
    coverPath: b.coverPath,
  });
}
