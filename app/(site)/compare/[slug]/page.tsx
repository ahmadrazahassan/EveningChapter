import type { Metadata } from 'next';
import { ServiceLogo } from '@/components/content/Cards';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Check, Equals } from '@phosphor-icons/react/dist/ssr';
import { AffiliateButton } from '@/components/content/AffiliateButton';
import { JsonLd } from '@/components/content/JsonLd';
import { Markdown } from '@/components/content/Markdown';
import { Byline } from '@/components/content/ReviewParts';
import { Breadcrumbs, Section } from '@/components/layout/Section';
import { TopSheet } from '@/components/layout/TopSheet';
import { Score } from '@/components/ui/Score';
import { getComparisonBySlug, getComparisons, getHeadlinePlan, getServiceBySlug } from '@/lib/data';
import { formatDate, formatMoney, periodLabel } from '@/lib/format';
import { breadcrumbLd } from '@/lib/jsonld';
import { withPlaceholder } from '@/lib/static-params';
import { pageMeta } from '@/lib/seo';

export async function generateStaticParams() {
  return withPlaceholder((await getComparisons()).map((c) => ({ slug: c.slug })), 'slug');
}

export async function generateMetadata({ params }: PageProps<'/compare/[slug]'>): Promise<Metadata> {
  const c = await getComparisonBySlug((await params).slug);
  return c ? pageMeta({ title: c.title, description: c.dek, path: `/compare/${c.slug}`, type: 'article', modified: c.updatedAt, index: c.status !== 'draft' }) : {};
}

export default async function ComparisonPage({ params }: PageProps<'/compare/[slug]'>) {
  const { slug } = await params;
  const cmp = await getComparisonBySlug(slug);
  if (!cmp) notFound();
  const [a, b] = await Promise.all([getServiceBySlug(cmp.serviceA), getServiceBySlug(cmp.serviceB)]);
  if (!a || !b) notFound();
  const [planA, planB] = await Promise.all([getHeadlinePlan(a.id), getHeadlinePlan(b.id)]);
  const sides = [
    { s: a, plan: planA, pick: cmp.pickA, key: 'a' as const },
    { s: b, plan: planB, pick: cmp.pickB, key: 'b' as const },
  ];

  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Compare', path: '/compare' }, { name: cmp.title, path: `/compare/${cmp.slug}` }])} />
      <TopSheet>
        <div className="text-center">
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Compare', href: '/compare' }, { label: cmp.title }]} />
          {cmp.status === 'draft' && <span className="chip chip-filled mt-8">Draft preview</span>}
          <h1 className="t-h1 mt-6">{cmp.title}</h1>
          <p className="mx-auto mt-5 max-w-[48ch] text-[17px] text-muted md:text-lg">{cmp.dek}</p>
          <div className="mt-6 flex justify-center"><Byline updated={cmp.updatedAt} /></div>
        </div>
        <div className="mx-auto mt-12 grid max-w-[920px] gap-5 md:grid-cols-2">
          {sides.map(({ s, plan }, i) => (
            <div key={s.id} className={`rounded-[24px] p-7 text-center ${i === 0 ? 'bg-butter' : 'bg-night text-white'}`}>
              <ServiceLogo service={s} size={48} className="mx-auto mb-3" />
              <p className={`font-display text-2xl font-semibold ${i === 0 ? 'text-ink' : 'text-white'}`}>{s.name}</p>
              <div className="mt-4 flex justify-center"><Score value={s.overallScore} size="md" onDark={i === 1} /></div>
              <p className={`mt-4 ${i === 0 ? 'text-ink-2' : 'text-white/80'}`}>
                {plan?.displayPriceCents != null
                  ? <>{formatMoney(plan.displayPriceCents)} {periodLabel(plan.billingPeriod)}, checked {formatDate(plan.verifiedAt)}</>
                  : 'Check the current price on the official site'}
              </p>
              <Link href={`/reviews/${s.slug}`} className={`mt-3 inline-block text-sm underline underline-offset-4 ${i === 0 ? 'text-ink' : 'text-white'}`}>Full review</Link>
            </div>
          ))}
        </div>
      </TopSheet>

      <Section tight labelledBy="winners-title">
        <div className="mx-auto max-w-[920px]">
          <h2 id="winners-title" className="t-h3 text-center">Winner by category</h2>
          <div className="mt-8 overflow-x-auto rounded-[24px] border border-line-soft bg-white">
            <table className="w-full min-w-[600px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line">
                  <th scope="col" className="t-micro px-5 py-4 text-muted">Category</th>
                  <th scope="col" className="t-micro px-5 py-4 text-muted">Winner</th>
                  <th scope="col" className="t-micro px-5 py-4 text-muted">Why</th>
                </tr>
              </thead>
              <tbody>
                {cmp.categories.map((row) => (
                  <tr key={row.label} className="border-b border-line-soft align-top last:border-0">
                    <th scope="row" className="px-5 py-5 font-medium text-ink">{row.label}</th>
                    <td className="px-5 py-5">
                      <span className="inline-flex items-center gap-2 font-display font-semibold text-ink">
                        {row.winner === 'tie' ? <Equals size={18} aria-hidden /> : <Check size={18} weight="bold" aria-hidden />}
                        {row.winner === 'tie' ? 'Tie' : row.winner === 'a' ? a.name : b.name}
                      </span>
                    </td>
                    <td className="px-5 py-5 text-ink-2">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Section>

      <Section sheet tight>
        <div className="mx-auto max-w-[760px] text-center">
          <h2 className="t-h3">Our verdict</h2>
          <p className="mt-5 text-[19px] leading-relaxed text-ink">{cmp.verdict}</p>
        </div>
        <div className="mx-auto mt-10 grid max-w-[920px] gap-5 md:grid-cols-2">
          {sides.map(({ s, plan, pick, key }) => (
            <div key={s.id} className={`flex flex-col items-center rounded-[24px] p-7 text-center ${key === 'a' ? 'bg-mint' : 'bg-lavender'}`}>
              <p className="t-micro text-ink/60">Pick {s.name} if</p>
              <p className="mt-3 text-[17px] text-ink">{pick}</p>
              <div className="mt-6"><AffiliateButton service={s} plan={plan} placement={`compare_${key}`} /></div>
            </div>
          ))}
        </div>
        {cmp.bodyMd && <div className="mt-14"><Markdown>{cmp.bodyMd}</Markdown></div>}
      </Section>
    </>
  );
}

/** Unknown slugs may block while they render; every known slug is prerendered. */
export const instant = false;
