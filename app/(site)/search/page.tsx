import { Suspense } from 'react';
import { SearchBox, type SearchItem } from '@/components/content/SearchBox';
import { Illustration } from '@/components/illustrations/Illustration';
import { SectionHeader } from '@/components/layout/Section';
import { TopSheet } from '@/components/layout/TopSheet';
import { getBooks, getComparisons, getGuides, getPeople, getPosts, getServices } from '@/lib/data';
import { articleHref, personHref } from '@/lib/links';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Search',
  description: 'Search our audiobook app reviews, book reviews and guides.',
  path: '/search',
  index: false,
});

export default async function SearchPage() {
  const [services, books, guides, posts, people, comparisons] = await Promise.all([getServices(), getBooks(), getGuides(), getPosts(), getPeople(), getComparisons()]);
  const items: SearchItem[] = [
    ...services.map((s) => ({ type: 'App review' as const, title: `${s.name} review`, text: `${s.tagline} ${s.verdict ?? ''}`, href: `/reviews/${s.slug}` })),
    ...books.map((b) => ({ type: 'Book' as const, title: b.title, text: `${b.authors.join(' ')} narrated by ${b.narrators.join(' ')}. ${b.review?.verdict ?? ''}`, href: `/books/${b.slug}` })),
    ...guides.map((g) => ({ type: 'Guide' as const, title: g.title, text: g.dek, href: articleHref(g) })),
    ...posts.map((p) => ({ type: 'Blog' as const, title: p.title, text: p.dek, href: articleHref(p) })),
    ...people.map((p) => ({ type: p.role === 'narrator' ? ('Narrator' as const) : ('Author' as const), title: p.name, text: p.headline, href: personHref(p) })),
    ...comparisons.map((c) => ({ type: 'Comparison' as const, title: c.title, text: c.dek, href: `/compare/${c.slug}` })),
  ];
  return (
    <TopSheet className="min-h-[70vh]">
      <SectionHeader as="h1" title="Search" intro="App reviews, book reviews, comparisons and guides." className="!mb-10" />
      <Suspense fallback={<p className="text-center text-muted">Loading search</p>}>
      <SearchBox
        items={items}
        empty={
          <>
            <Illustration src="/images/empty-search.png" className="mx-auto h-[150px] w-auto" sizes="160px" fallback={{ kind: 'cloud', color: 'lilac', size: 130 }} />
            <p className="mt-4 text-ink">Nothing matched that search.</p>
            <p className="t-small mt-1 text-muted">Try a service name, an author or a narrator.</p>
          </>
        }
      />
      </Suspense>
    </TopSheet>
  );
}
