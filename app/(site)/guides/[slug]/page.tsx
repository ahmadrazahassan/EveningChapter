import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArticleShell } from '@/components/content/ArticleShell';
import { JsonLd } from '@/components/content/JsonLd';
import { Markdown, tocFromMarkdown } from '@/components/content/Markdown';
import { getGuideBySlug, getGuides } from '@/lib/data';
import { articleLd, breadcrumbLd } from '@/lib/jsonld';
import { withPlaceholder } from '@/lib/static-params';
import { pageMeta } from '@/lib/seo';

export async function generateStaticParams() {
  return withPlaceholder((await getGuides({ kind: 'guide' })).map((g) => ({ slug: g.slug })), 'slug');
}

export async function generateMetadata({ params }: PageProps<'/guides/[slug]'>): Promise<Metadata> {
  const g = await getGuideBySlug((await params).slug);
  return g ? pageMeta({ title: g.seoTitle ?? g.title, description: g.dek, path: `/guides/${g.slug}`, type: 'article', published: g.publishedAt, modified: g.updatedAt, index: g.status !== 'draft' }) : {};
}

export default async function GuidePage({ params }: PageProps<'/guides/[slug]'>) {
  const { slug } = await params;
  const guide = await getGuideBySlug(slug);
  if (!guide || guide.kind !== 'guide') notFound();
  return (
    <>
      <JsonLd data={[
        articleLd(guide),
        breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Guides', path: '/guides' }, { name: guide.title, path: `/guides/${guide.slug}` }]),
      ]} />
      <ArticleShell guide={guide} toc={tocFromMarkdown(guide.bodyMd)}>
        <Markdown>{guide.bodyMd}</Markdown>
      </ArticleShell>
    </>
  );
}

/** Unknown slugs may block while they render; every known slug is prerendered. */
export const instant = false;
