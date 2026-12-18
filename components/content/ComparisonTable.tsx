import Link from 'next/link';
import { ServiceLogo } from './Cards';
import { Check, X } from '@phosphor-icons/react/dist/ssr';
import { Score } from '@/components/ui/Score';
import { formatDate, formatMoney, periodLabel } from '@/lib/format';
import type { PlanView, Service } from '@/lib/schemas';

const modelLabel: Record<Service['model'], string> = {
  credits: 'Credits', unlimited: 'Unlimited', hours: 'Hours', library: 'Library', deals: 'Deals', mixed: 'Mixed',
};

export type ComparisonRow = { service: Service; plan: PlanView | null };

function YesNo({ value }: { value: boolean | null }) {
  if (value == null) return <span className="text-muted">Unclear</span>;
  return value ? (
    <span className="inline-flex items-center gap-1.5 text-ink"><Check size={18} weight="bold" aria-hidden /><span className="sr-only">Yes</span><span aria-hidden>Yes</span></span>
  ) : (
    <span className="inline-flex items-center gap-1.5 text-muted"><X size={18} aria-hidden /><span className="sr-only">No</span><span aria-hidden>No</span></span>
  );
}

function Price({ plan, service }: ComparisonRow) {
  if (!plan) return <span className="text-muted">Varies by country</span>;
  if (plan.displayPriceCents == null) {
    return <a href={plan.sourceUrl} target="_blank" rel="noopener" className="link text-sm">Check current price on {service.name}</a>;
  }
  return (
    <span>
      <span className="font-display text-lg font-semibold text-ink">{formatMoney(plan.displayPriceCents, plan.currency)}</span>
      <span className="text-sm text-muted"> {periodLabel(plan.billingPeriod)}</span>
      <span className="t-micro mt-0.5 block text-muted">Checked {formatDate(plan.verifiedAt)}</span>
    </span>
  );
}

const trial = (s: Service) => (s.freeTrialDays ? `${s.freeTrialDays} days` : s.model === 'library' ? 'Always free' : 'Varies');

export function ComparisonTable({ rows }: { rows: ComparisonRow[] }) {
  return (
    <>
      {/* Desktop and tablet: a table with a sticky first column */}
      <div className="hidden overflow-x-auto rounded-[24px] border border-line-soft bg-white md:block">
        <table className="w-full min-w-[920px] border-collapse text-left">
          <caption className="sr-only">Audiobook services compared</caption>
          <thead>
            <tr className="border-b border-line">
              {['Service', 'Price', 'Free trial', 'How it works', 'Keep books if you cancel', 'Offline', 'Our score'].map((h, i) => (
                <th key={h} scope="col" className={`t-micro px-5 py-4 text-muted ${i === 0 ? 'sticky left-0 bg-white' : ''}`}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.service.id} className="border-b border-line-soft last:border-0">
                <th scope="row" className="sticky left-0 bg-white px-5 py-5 align-top">
                  <Link href={`/reviews/${row.service.slug}`} className="flex items-center gap-3 font-display text-[17px] font-semibold text-ink hover:underline hover:decoration-primary hover:decoration-2 hover:underline-offset-4">
                    <ServiceLogo service={row.service} size={28} />
                    {row.service.name}
                  </Link>
                  {!row.service.regions.includes('US') && <span className="t-micro mt-1 block text-muted">Not in the US</span>}
                </th>
                <td className="px-5 py-5 align-top"><Price {...row} /></td>
                <td className="px-5 py-5 align-top text-ink-2">{trial(row.service)}</td>
                <td className="px-5 py-5 align-top text-ink-2">{modelLabel[row.service.model]}</td>
                <td className="px-5 py-5 align-top"><YesNo value={row.service.keepsBooksAfterCancel} /></td>
                <td className="px-5 py-5 align-top"><YesNo value={row.service.offlineListening} /></td>
                <td className="px-5 py-5 align-top"><Score value={row.service.overallScore} size="sm" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: stacked service cards with the same rows */}
      <ul className="space-y-4 md:hidden">
        {rows.map((row) => (
          <li key={row.service.id} className="rounded-[24px] border border-line-soft bg-white p-6">
            <div className="flex items-center justify-between gap-4">
              <Link href={`/reviews/${row.service.slug}`} className="flex items-center gap-3 font-display text-xl font-semibold text-ink"><ServiceLogo service={row.service} size={30} />{row.service.name}</Link>
              <Score value={row.service.overallScore} size="sm" />
            </div>
            <dl className="mt-4 divide-y divide-line-soft text-[15px]">
              {[
                ['Price', <Price key="p" {...row} />],
                ['Free trial', trial(row.service)],
                ['How it works', modelLabel[row.service.model]],
                ['Keep books', <YesNo key="k" value={row.service.keepsBooksAfterCancel} />],
                ['Offline', <YesNo key="o" value={row.service.offlineListening} />],
              ].map(([k, v]) => (
                <div key={String(k)} className="flex items-start justify-between gap-4 py-3">
                  <dt className="t-micro pt-1 text-muted">{k}</dt>
                  <dd className="text-right">{v}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}
