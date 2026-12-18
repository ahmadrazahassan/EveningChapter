import { getBooks, getGuideBySlug, getPosts } from '@/lib/data';
import { ogCard, ogSize } from '@/lib/og';
import { withPlaceholder } from '@/lib/static-params';

export const alt = 'Blog post title card';
export const size = ogSize;
export const contentType = 'image/png';

export async function generateStaticParams() {
  return withPlaceholder((await getPosts()).map((p) => ({ slug: p.slug })), 'slug');
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = await getGuideBySlug((await params).slug);
  const cover = post ? (await getBooks()).find((b) => b.slug === post.bookSlugs[0]) : null;
  return ogCard({ eyebrow: post?.category ?? 'Blog', title: post?.title ?? 'The audiobook blog', coverPath: cover?.coverPath ?? null });
}
