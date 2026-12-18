import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PersonPage } from '@/components/content/PersonPage';
import { getPeople, getPersonBySlug } from '@/lib/data';
import { pageMeta } from '@/lib/seo';
import { withPlaceholder } from '@/lib/static-params';

export async function generateStaticParams() {
  return withPlaceholder((await getPeople('author')).map((p) => ({ slug: p.slug })), 'slug');
}

export async function generateMetadata({ params }: PageProps<'/authors/[slug]'>): Promise<Metadata> {
  const p = await getPersonBySlug('author', (await params).slug);
  return p ? pageMeta({ title: `${p.name} audiobooks: where to start`, description: `${p.headline} ${p.books.length} audiobooks reviewed, with lengths, listener ratings and the one to hear first.`, path: `/authors/${p.slug}` }) : {};
}

export default async function Page({ params }: PageProps<'/authors/[slug]'>) {
  const person = await getPersonBySlug('author', (await params).slug);
  if (!person) notFound();
  return <PersonPage person={person} />;
}

/** Unknown slugs may block while they render; every known slug is prerendered. */
export const instant = false;
