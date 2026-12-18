import { ServiceCard } from '@/components/content/Cards';
import { ComparisonTable } from '@/components/content/ComparisonTable';
import { Disclosure } from '@/components/content/AffiliateButton';
import { JsonLd } from '@/components/content/JsonLd';
import { Section, SectionHeader } from '@/components/layout/Section';
import { TopSheet } from '@/components/layout/TopSheet';
import { getHeadlinePlan, getServices } from '@/lib/data';
import { breadcrumbLd } from '@/lib/jsonld';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Audiobook app reviews',
  description: 'Honest reviews of Audiobooks.com, Audible, Spotify, Libro.fm, Storytel, Everand and Libby, with checked prices and real downsides.',
  path: '/reviews',
});

export default async function ReviewsIndex() {
  const services = await getServices();
  const rows = await Promise.all(services.map(async (s) => ({ service: s, plan: await getHeadlinePlan(s.id) })));
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'App reviews', path: '/reviews' }])} />
      <TopSheet>
        <SectionHeader
          as="h1"
          eyebrow="App reviews"
          title="Every audiobook app we review"
          intro="Fair verdicts for each service, including the ones that pay us nothing. Prices are for the United States."
          className="!mb-0"
        >
          <Disclosure className="mx-auto mt-6 max-w-[46ch]" />
        </SectionHeader>
      </TopSheet>
      <Section>
        <ul className="grid justify-items-center gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 [&_a]:w-full">
          {services.map((s) => <li key={s.id} className="w-full max-w-[320px]"><ServiceCard service={s} headingLevel="h2" /></li>)}
        </ul>
      </Section>
      <Section sheet labelledBy="table-title">
        <SectionHeader id="table-title" title="Side by side" intro="The same facts for every service, each price with the day we checked it." />
        <ComparisonTable rows={rows} />
      </Section>
    </>
  );
}
