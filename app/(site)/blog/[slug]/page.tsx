import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArticleShell } from '@/components/content/ArticleShell';
import { JsonLd } from '@/components/content/JsonLd';
import { Markdown, tocFromMarkdown } from '@/components/content/Markdown';
import { getBooks, getGuideBySlug, getPosts } from '@/lib/data';
import { articleLd, breadcrumbLd } from '@/lib/jsonld';
import { pageMeta } from '@/lib/seo';
import { withPlaceholder } from '@/lib/static-params';

export async function generateStaticParams() {
  return withPlaceholder((await getPosts()).map((p) => ({ slug: p.slug })), 'slug');
}

export async function generateMetadata({ params }: PageProps<'/blog/[slug]'>): Promise<Metadata> {
  const p = await getGuideBySlug((await params).slug);
  if (!p) return {};
  return pageMeta({
    title: p.seoTitle ?? p.title, description: p.dek, path: `/blog/${p.slug}`, type: 'article', image: null,
    published: p.publishedAt, modified: p.updatedAt, index: p.status !== 'draft',
  });
}

export default async function BlogPost({ params }: PageProps<'/blog/[slug]'>) {
  const { slug } = await params;
  const post = await getGuideBySlug(slug);
  if (!post || post.kind !== 'post') notFound();
  const covers = (await getBooks()).filter((b) => post.bookSlugs.includes(b.slug)).flatMap((b) => b.coverPath ?? []);
  return (
    <>
      <JsonLd data={[
        articleLd(post, covers),
        breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }, { name: post.title, path: `/blog/${post.slug}` }]),
      ]} />
      <ArticleShell guide={post} toc={tocFromMarkdown(post.bodyMd)}>
        <Markdown>{post.bodyMd}</Markdown>
      </ArticleShell>
    </>
  );
}

/** Unknown slugs may block while they render; every known slug is prerendered. */
export const instant = false;
