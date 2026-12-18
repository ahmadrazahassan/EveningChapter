import Link from 'next/link';
import { ArrowRight } from '@phosphor-icons/react/dist/ssr';
import { CompareBuilder } from '@/components/content/CompareBuilder';
import { ComparisonTable } from '@/components/content/ComparisonTable';
import { JsonLd } from '@/components/content/JsonLd';
import { Section, SectionHeader } from '@/components/layout/Section';
import { TopSheet } from '@/components/layout/TopSheet';
import { getComparisons, getHeadlinePlan, getServices } from '@/lib/data';
import { breadcrumbLd } from '@/lib/jsonld';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Compare audiobook apps',
  description: 'Audiobooks.com vs Audible, Audible vs Spotify and more: winners by category, checked prices and who should pick which.',
  path: '/compare',
});

const pastels = ['bg-mint', 'bg-butter', 'bg-lavender', 'bg-peach', 'bg-sky', 'bg-pink'];

export default async function CompareIndex() {
  const [comparisons, services] = await Promise.all([getComparisons(), getServices()]);
  const rows = await Promise.all(services.map(async (s) => ({ service: s, plan: await getHeadlinePlan(s.id) })));
  const name = (slug: string) => services.find((s) => s.slug === slug)?.name ?? slug;
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Compare', path: '/compare' }])} />
      <TopSheet>
        <SectionHeader as="h1" eyebrow="Compare" title="Two apps, side by side" intro="Pick two services, or start with the comparisons readers ask about most." className="!mb-10" />
        <CompareBuilder services={services.map((s) => ({ slug: s.slug, name: s.name }))} pairs={comparisons.map((c) => c.slug)} />
      </TopSheet>
      <Section labelledBy="cmp-list">
        <h2 id="cmp-list" className="sr-only">All comparisons</h2>
        <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {comparisons.map((c, i) => (
            <li key={c.id}>
              <Link href={`/compare/${c.slug}`} className="card card-lift group flex h-full flex-col p-2">
                <div className={`${pastels[i % pastels.length]} flex h-[150px] items-center justify-center gap-4 rounded-[20px] px-6 text-center`}>
                  <span className="font-display text-xl font-semibold text-ink">{name(c.serviceA)}</span>
                  <span className="t-micro text-ink/60">vs</span>
                  <span className="font-display text-xl font-semibold text-ink">{name(c.serviceB)}</span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  {c.status === 'draft' && <span className="chip chip-filled mb-3 w-fit">Draft</span>}
                  <h3 className="text-[21px] font-semibold">{c.title}</h3>
                  <p className="t-small mt-2 text-muted">{c.dek}</p>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-ink">Read the comparison <ArrowRight size={16} weight="bold" aria-hidden /></span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      <Section sheet labelledBy="all-table">
        <SectionHeader id="all-table" title="Every app at a glance" intro="Prices are for the United States, each with the day we checked it." />
        <ComparisonTable rows={rows} />
      </Section>
    </>
  );
}
