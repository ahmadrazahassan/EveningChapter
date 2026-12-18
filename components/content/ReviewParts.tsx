import Link from 'next/link';
import { Minus, Plus, NotePencil } from '@phosphor-icons/react/dist/ssr';
import { ScoreBar } from '@/components/ui/Score';
import { formatDate, formatMoney, periodLabel } from '@/lib/format';
import { criterionWeights } from '@/lib/score';
import type { PlanView, Service } from '@/lib/schemas';
import { isPlaceholder, site } from '@/site.config';

export function Byline({ updated, pricesChecked }: { updated: string; pricesChecked?: string | null }) {
  const name = isPlaceholder(site.author.name) ? 'The editor' : site.author.name;
  return (
    <p className="t-small text-muted">
      By{' '}
      <Link href="/about" className="font-medium text-ink hover:underline hover:decoration-primary hover:decoration-2 hover:underline-offset-4">{name}</Link>
      <span aria-hidden> · </span>Updated {formatDate(updated)}
      {pricesChecked && <><span aria-hidden> · </span>Prices checked {formatDate(pricesChecked)}</>}
    </p>
  );
}

export function ProsCons({ pros, cons }: { pros: string[]; cons: string[] }) {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div className="rounded-[24px] bg-mint p-7">
        <h3 className="text-xl font-semibold">What we like</h3>
        <ul className="mt-5 space-y-3">
          {pros.map((p) => (
            <li key={p} className="flex gap-3 text-ink"><Plus size={20} weight="bold" className="mt-0.5 shrink-0" aria-hidden /><span>{p}</span></li>
          ))}
        </ul>
      </div>
      <div className="rounded-[24px] bg-sand p-7">
        <h3 className="text-xl font-semibold">What to watch for</h3>
        <ul className="mt-5 space-y-3">
          {cons.map((c) => (
            <li key={c} className="flex gap-3 text-ink"><Minus size={20} weight="bold" className="mt-0.5 shrink-0" aria-hidden /><span>{c}</span></li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function ScoreBreakdown({ scores }: { scores: Service['scores'] }) {
  return (
    <div className="divide-y divide-line-soft">
      {scores.map((s) => (
        <ScoreBar key={s.criterion} label={criterionWeights[s.criterion].label} weight={criterionWeights[s.criterion].weight} score={s.score} note={s.note} />
      ))}
      <p className="t-small pt-4 text-muted">
        Weights match <Link href="/how-we-review" className="link">our published method</Link>. The overall score is calculated, never typed in.
      </p>
    </div>
  );
}

export function PriceTable({ plans, service }: { plans: PlanView[]; service: Service }) {
  if (!plans.length) {
    return (
      <p className="rounded-[24px] bg-sand p-6 text-ink">
        {service.name} prices differ by country, so we do not list them.{' '}
        <a href={service.websiteUrl} target="_blank" rel="noopener" className="link">Check current price on {service.name}</a>
      </p>
    );
  }
  return (
    <div className="overflow-x-auto rounded-[24px] border border-line-soft bg-white">
      <table className="w-full min-w-[640px] border-collapse text-left">
        <caption className="sr-only">{service.name} plans and prices</caption>
        <thead>
          <tr className="border-b border-line">
            {['Plan', 'Price', 'What is included', 'Checked'].map((h) => <th key={h} scope="col" className="t-micro px-5 py-4 text-muted">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {plans.map((p) => (
            <tr key={p.id} className="border-b border-line-soft align-top last:border-0">
              <th scope="row" className="px-5 py-5 font-display text-[17px] font-semibold text-ink">
                {p.name}
                <span className="t-micro mt-1 block font-sans font-medium text-muted">{p.region}</span>
              </th>
              <td className="px-5 py-5">
                {p.displayPriceCents == null ? (
                  <a href={p.sourceUrl} target="_blank" rel="noopener" className="link text-sm">Check current price on {service.name}</a>
                ) : (
                  <span className="whitespace-nowrap"><span className="font-display text-lg font-semibold text-ink">{formatMoney(p.displayPriceCents, p.currency)}</span> <span className="text-sm text-muted">{periodLabel(p.billingPeriod)}</span></span>
                )}
              </td>
              <td className="px-5 py-5 text-[15px] text-ink-2">
                <ul className="space-y-1">{p.includes.map((x) => <li key={x}>{x}</li>)}</ul>
              </td>
              <td className="px-5 py-5 text-sm text-muted">
                {p.verifiedAt && !p.isStale ? formatDate(p.verifiedAt) : 'Not confirmed'}
                <a href={p.sourceUrl} target="_blank" rel="noopener" className="mt-1 block underline underline-offset-2 hover:text-ink">Source</a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** First hand notes box. In preview it says plainly that notes are still missing. */
/** First hand notes from the editor. Renders nothing until there are notes to show. */
export function NotesBox({ title, notes, updated }: { title: string; notes: string | null; updated: string }) {
  if (!notes?.trim()) return null;
  return (
    <aside className="rounded-[24px] border border-line bg-white p-7">
      <div className="flex items-center gap-3">
        <NotePencil size={24} className="text-ink" aria-hidden />
        <h2 className="text-[22px] font-semibold">{title}</h2>
      </div>
      <p className="t-micro mt-2 text-muted">Written {formatDate(updated)}</p>
      <p className="mt-4 whitespace-pre-line text-ink-2">{notes}</p>
    </aside>
  );
}
