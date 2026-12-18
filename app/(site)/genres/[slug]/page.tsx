import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AudibleBand } from '@/components/content/AudibleCta';
import { BookCard } from '@/components/content/Cards';
import { JsonLd } from '@/components/content/JsonLd';
import { GenreShape } from '@/components/illustrations/GenreShape';
import { Breadcrumbs, Section } from '@/components/layout/Section';
import { TopSheet } from '@/components/layout/TopSheet';
import { getBooks, getGenreBySlug, getGenres } from '@/lib/data';
import { breadcrumbLd } from '@/lib/jsonld';
import { withPlaceholder } from '@/lib/static-params';
import { pageMeta } from '@/lib/seo';

export async function generateStaticParams() {
  return withPlaceholder((await getGenres({ withCounts: true })).map((g) => ({ slug: g.slug })), 'slug');
}

export async function generateMetadata({ params }: PageProps<'/genres/[slug]'>): Promise<Metadata> {
  const g = await getGenreBySlug((await params).slug);
  return g ? pageMeta({ title: `${g.name} audiobooks, reviewed`, description: g.intro, path: `/genres/${g.slug}` }) : {};
}

export default async function GenrePage({ params }: PageProps<'/genres/[slug]'>) {
  const { slug } = await params;
  const genre = await getGenreBySlug(slug);
  if (!genre || genre.count === 0) notFound();
  const books = await getBooks({ genre: genre.slug, sort: 'score' });
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Books', path: '/books' }, { name: genre.name, path: `/genres/${genre.slug}` }])} />
      <TopSheet>
        <div className="text-center">
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Books', href: '/books' }, { label: genre.name }]} />
          <div className="mt-10 flex flex-col items-center">
            <GenreShape shape={genre.shape} color={genre.color} size={120} />
            <span className="hairline w-[160px] bg-ink" aria-hidden />
          </div>
          <h1 className="t-h1 mt-8">{genre.name} audiobooks</h1>
          <p className="mx-auto mt-5 max-w-[50ch] text-[17px] text-muted md:text-lg">{genre.intro}</p>
        </div>
      </TopSheet>
      <Section>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{books.map((b) => <li key={b.id}><BookCard book={b} headingLevel="h2" /></li>)}</ul>
      </Section>
      <AudibleBand placement="genre_band" title={`More ${genre.name.toLowerCase()} on Audible`} text="Our reviews are a short list. Audible has the widest choice we know of, plus its own Originals." />
    </>
  );
}

/** Unknown slugs may block while they render; every known slug is prerendered. */
export const instant = false;
