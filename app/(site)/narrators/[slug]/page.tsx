import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PersonPage } from '@/components/content/PersonPage';
import { getPeople, getPersonBySlug } from '@/lib/data';
import { pageMeta } from '@/lib/seo';
import { withPlaceholder } from '@/lib/static-params';

export async function generateStaticParams() {
  return withPlaceholder((await getPeople('narrator')).map((p) => ({ slug: p.slug })), 'slug');
}

export async function generateMetadata({ params }: PageProps<'/narrators/[slug]'>): Promise<Metadata> {
  const p = await getPersonBySlug('narrator', (await params).slug);
  return p ? pageMeta({ title: `Audiobooks narrated by ${p.name}`, description: `${p.headline} ${p.books.length} recordings reviewed, with lengths, listener ratings and the one to hear first.`, path: `/narrators/${p.slug}` }) : {};
}

export default async function Page({ params }: PageProps<'/narrators/[slug]'>) {
  const person = await getPersonBySlug('narrator', (await params).slug);
  if (!person) notFound();
  return <PersonPage person={person} />;
}

/** Unknown slugs may block while they render; every known slug is prerendered. */
export const instant = false;
