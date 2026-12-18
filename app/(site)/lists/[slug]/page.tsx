import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AffiliateButton } from '@/components/content/AffiliateButton';
import { AudibleBand } from '@/components/content/AudibleCta';
import { ArticleShell } from '@/components/content/ArticleShell';
import { CoverTile, pastelForBook } from '@/components/content/Cover';
import { JsonLd } from '@/components/content/JsonLd';
import { getBooks, getGuideBySlug, getGuides, getHeadlinePlan, getServiceBySlug } from '@/lib/data';
import { previewMode } from '@/lib/env';
import { formatRuntime, listJoin, narratorLine } from '@/lib/format';
import { articleLd, bookListLd, breadcrumbLd } from '@/lib/jsonld';
import { Markdown } from '@/components/content/Markdown';
import { withPlaceholder } from '@/lib/static-params';
import { pageMeta } from '@/lib/seo';

export async function generateStaticParams() {
  return withPlaceholder((await getGuides({ kind: 'list' })).map((g) => ({ slug: g.slug })), 'slug');
}

export async function generateMetadata({ params }: PageProps<'/lists/[slug]'>): Promise<Metadata> {
  const g = await getGuideBySlug((await params).slug);
  return g ? pageMeta({ title: g.seoTitle ?? g.title, description: g.dek, path: `/lists/${g.slug}`, type: 'article', published: g.publishedAt, modified: g.updatedAt, index: g.status !== 'draft' }) : {};
}

export default async function ListPage({ params }: PageProps<'/lists/[slug]'>) {
  const { slug } = await params;
  const list = await getGuideBySlug(slug);
  if (!list || list.kind !== 'list') notFound();
  const [books, abc] = await Promise.all([getBooks(), getServiceBySlug('audiobooks-com')]);
  const abcPlan = abc ? await getHeadlinePlan(abc.id) : null;
  // Lists only include books verified on Audiobooks.com (preview shows all, labeled).
  const entries = list.listItems
    .map((item) => ({ item, book: books.find((b) => b.slug === item.bookSlug) }))
    .filter((e) => e.book && (previewMode || e.book.availableOnAudiobooksCom));

  return (
    <>
      <JsonLd data={[
        articleLd(list, entries.flatMap((e) => e.book!.coverPath ?? [])),
        bookListLd(list.title, entries.map((e) => e.book!)),
        breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Guides', path: '/guides' }, { name: list.title, path: `/lists/${list.slug}` }]),
      ]} />
      <ArticleShell guide={{ ...list, relatedServiceSlugs: [] }}>
        {list.bodyMd && <Markdown className="prose-site mb-14">{list.bodyMd}</Markdown>}
        <ol className="prose-site !list-none !pl-0 space-y-12">
          {entries.map(({ item, book }, i) => (
            <li key={book!.id} className="grid gap-6 sm:grid-cols-[180px_1fr]">
              <div className="w-[180px]"><CoverTile book={book!} pastel={pastelForBook(book!)} /></div>
              <div>
                <p className="t-micro !mt-0 text-muted">No. {i + 1}</p>
                <h2 className="!mt-1 !text-[26px]"><Link href={`/books/${book!.slug}`} className="!no-underline hover:!underline">{book!.title}</Link></h2>
                <p className="!mt-1 text-[15px] text-muted">by {listJoin(book!.authors)} · narrated by {narratorLine(book!.narrators)}{book!.runtimeMinutes ? ` · ${formatRuntime(book!.runtimeMinutes)}` : ''}</p>
                {previewMode && !book!.availableOnAudiobooksCom && <span className="chip chip-filled !mt-3">Not yet checked on Audiobooks.com</span>}
                <p>{item.blurb}</p>
                {abc && book!.availableOnAudiobooksCom && (
                  <div className="!mt-5"><AffiliateButton service={abc} plan={abcPlan} book={book!.slug} placement="list_entry" size="sm" align="left" label="Find it on Audiobooks.com" /></div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </ArticleShell>
      <AudibleBand placement="list_band" title="Want more to pick from?" text="Audible has the widest choice we know of, plus Originals you will not find elsewhere." />
    </>
  );
}

/** Unknown slugs may block while they render; every known slug is prerendered. */
export const instant = false;
