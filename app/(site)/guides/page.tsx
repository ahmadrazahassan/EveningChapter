import { ArticleCard } from '@/components/content/ArticleCard';
import { JsonLd } from '@/components/content/JsonLd';
import { Section, SectionHeader } from '@/components/layout/Section';
import { TopSheet } from '@/components/layout/TopSheet';
import { getGuides } from '@/lib/data';
import { breadcrumbLd } from '@/lib/jsonld';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Audiobook guides',
  description: 'How credits work, how to cancel without losing books, free audiobooks with Libby and more. Plain answers with checked facts.',
  path: '/guides',
});

export default async function GuidesIndex() {
  const guides = await getGuides();
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Guides', path: '/guides' }])} />
      <TopSheet>
        <SectionHeader as="h1" eyebrow="Guides" title="Guides that save you money and time" intro="Short, practical answers to the questions people ask before they subscribe." className="!mb-0" />
      </TopSheet>
      <Section>
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {guides.map((g) => <li key={g.id}><ArticleCard guide={g} headingLevel="h2" /></li>)}
        </ul>
      </Section>
    </>
  );
}
