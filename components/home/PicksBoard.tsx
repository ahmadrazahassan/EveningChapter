import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check, X } from '@phosphor-icons/react/dist/ssr';
import { AffiliateButton } from '@/components/content/AffiliateButton';
import { ServiceLogo } from '@/components/content/Cards';
import { Illustration } from '@/components/illustrations/Illustration';
import { ButtonLink } from '@/components/ui/Button';
import { Score } from '@/components/ui/Score';
import { isAffiliateLink } from '@/lib/affiliate';
import { formatDate, formatMoney, periodLabel } from '@/lib/format';
import type { PlanView, Service } from '@/lib/schemas';

type Row = { service: Service; plan: PlanView | null };

/** One honest price line per app: the dated price, "Free", or why there is none. */
function priceLine({ service, plan }: Row): string {
  if (!service.regions.includes('US')) return 'Not sold in the US';
  if (plan?.displayPriceCents == null) return 'Check current price';
  if (plan.displayPriceCents === 0) return 'Free';
  return `${formatMoney(plan.displayPriceCents, plan.currency)} ${periodLabel(plan.billingPeriod)}`;
}

/** The second quick fact: trial length, or the main thing to know when there is no trial. */
function secondFact({ service, plan }: Row): string {
  if (service.freeTrialDays) return `${service.freeTrialDays} day free trial`;
  if (plan?.displayPriceCents === 0) return 'No subscription and no late fees';
  if (plan?.listeningHours) return `${plan.listeningHours} hours of audiobooks a month`;
  if (service.model === 'credits') return 'Credits never expire';
  return 'Plans differ by country';
}

/** Plain language needs mapped to the app that fits them. Slugs must exist in services.json. */
const quickAnswers: [need: string, slug: string][] = [
  ['I finish one or two books a month', 'audiobooks-com'],
  ['I want Audible Originals', 'audible'],
  ['I already pay for Spotify Premium', 'spotify'],
  ['I want to listen for free', 'libby'],
];

/** Small tile order, top right first. Storytel goes last because it is not sold in the US. */
const tileOrder = ['audible', 'spotify', 'libro-fm', 'libby', 'everand', 'storytel'];
const orderOf = (slug: string) => {
  const i = tileOrder.indexOf(slug);
  return i === -1 ? tileOrder.length : i;
};

/**
 * "Our picks": every app we review on one board, no scrolling. A large tile for the
 * featured app, compact tiles for the rest, and a quick answers tile that routes by need.
 */
export function PicksBoard({ rows, featuredSlug }: { rows: Row[]; featuredSlug: string }) {
  const featured = rows.find((r) => r.service.slug === featuredSlug);
  const others = rows
    .filter((r) => r.service.slug !== featuredSlug)
    .sort((a, b) => orderOf(a.service.slug) - orderOf(b.service.slug));
  const bySlug = new Map(rows.map((r) => [r.service.slug, r.service]));

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
      {featured && <FeaturedTile row={featured} />}

      {others.map((row) => <AppTile key={row.service.id} row={row} />)}

      {/* Quick answers: the whole board in four sentences */}
      <div className="col-span-2 flex flex-col rounded-[28px] bg-night p-6 text-white sm:p-8">
        <p className="t-micro text-white/60">Quick answers</p>
        <h3 className="mt-2 text-[26px] font-semibold leading-tight text-white">Not sure where to start?</h3>
        <ul className="mt-5 divide-y divide-white/15 border-y border-white/15">
          {quickAnswers.map(([need, slug]) => {
            const s = bySlug.get(slug);
            if (!s) return null;
            return (
              <li key={slug}>
                <Link href={`/reviews/${slug}`} className="group flex items-center justify-between gap-4 py-3.5">
                  <span className="text-[15px] text-white/85 group-hover:text-white">{need}</span>
                  <span className="flex shrink-0 items-center gap-2.5 font-display text-[15px] font-semibold text-white">
                    <ServiceLogo service={s} size={22} />
                    <span className="hidden sm:inline">{s.name}</span>
                    <ArrowRight size={16} weight="bold" className="transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <ButtonLink href="/compare" variant="light" size="sm">Compare apps side by side</ButtonLink>
          <Link href="/reviews" className="text-sm text-white/75 underline underline-offset-4 hover:text-white">All app reviews</Link>
        </div>
      </div>
    </div>
  );
}

function FeaturedTile({ row }: { row: Row }) {
  const { service, plan } = row;
  const thenPrice =
    service.freeTrialDays && plan?.displayPriceCents
      ? `Then ${formatMoney(plan.displayPriceCents, plan.currency)} ${periodLabel(plan.billingPeriod)} unless you cancel. `
      : '';
  return (
    <article className={`bg-pastel-${service.pastel} relative col-span-2 flex flex-col overflow-hidden rounded-[28px] p-6 sm:p-8 lg:row-span-2`}>
      <div className="relative z-10 flex flex-1 flex-col lg:max-w-[76%]">
        {service.bestFor && <span className="chip w-fit border-ink/25">{service.bestFor}</span>}
        <div className="mt-5 flex items-center gap-4">
          <ServiceLogo service={service} size={56} />
          <h3 className="text-[30px] font-semibold leading-none tracking-[-0.02em] sm:text-[36px]">{service.name}</h3>
        </div>
        <p className="mt-4 max-w-[52ch] text-[16px] leading-relaxed text-ink-2">{service.tagline}</p>

        <ul className="mt-5 space-y-2.5">
          {service.pros.slice(0, 3).map((p) => (
            <li key={p} className="flex gap-2.5 text-[15px] leading-snug text-ink">
              <Check size={18} weight="bold" className="mt-0.5 shrink-0 text-primary-deep" aria-hidden />
              <span>{p}</span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap items-end gap-x-6 gap-y-2">
          <Score value={service.overallScore} size="md" />
          <p className="pb-1 text-ink">
            <span className="font-display text-[20px] font-semibold">{priceLine(row)}</span>
            {plan?.verifiedAt && !plan.isStale && <span className="t-small text-ink-2">, checked {formatDate(plan.verifiedAt)}</span>}
          </p>
        </div>

        <div className="mt-auto pt-6">
          <div className="flex flex-wrap items-center gap-3">
            <AffiliateButton service={service} plan={plan} placement="home_picks" align="left" showTerms={false} />
            <Link href={`/reviews/${service.slug}`} className="btn btn-light">
              Read the review <ArrowRight size={18} weight="bold" aria-hidden />
            </Link>
          </div>
          <p className="mt-2.5 text-[12px] leading-snug text-ink-2">
            {thenPrice}
            {isAffiliateLink(service.affiliateLinkSlug)
              ? <><Link href="/affiliate-disclosure" prefetch={false} className="underline underline-offset-2 hover:text-ink">Affiliate link</Link>. </>
              : `Opens ${service.name}. `}
            Trial terms are set by {service.name}.
          </p>
        </div>
      </div>
      <div className="pointer-events-none absolute right-6 top-6 hidden lg:block" aria-hidden>
        <Illustration
          src={service.illustrationPath}
          className="h-[140px] w-auto"
          sizes="150px"
          fallback={{ kind: 'star', color: 'orange', headphones: true, book: true, size: 170 }}
        />
      </div>
    </article>
  );
}

function AppTile({ row }: { row: Row }) {
  const { service } = row;
  const usOnly = !service.regions.includes('US');
  const keeps = service.keepsBooksAfterCancel;
  return (
    <Link
      href={`/reviews/${service.slug}`}
      className="card card-lift group flex flex-col p-4 sm:p-5"
      aria-label={`${service.name} review`}
    >
      <div className="flex items-start justify-between gap-3">
        <ServiceLogo service={service} size={40} />
        <span className="icon-btn !h-8 !w-8 group-hover:border-ink" aria-hidden>
          <ArrowUpRight size={14} />
        </span>
      </div>
      <h3 className="mt-4 text-[20px] font-semibold leading-tight sm:text-[22px]">{service.name}</h3>
      <p className="t-small mt-1 line-clamp-2 text-muted">{service.bestFor}</p>
      <ul className="mt-4 space-y-1.5 text-[13px] leading-snug">
        <li className={`flex gap-2 ${keeps ? 'text-ink' : 'text-muted'}`}>
          {keeps
            ? <Check size={15} weight="bold" className="mt-px shrink-0 text-primary-deep" aria-hidden />
            : <X size={15} weight="bold" className="mt-px shrink-0" aria-hidden />}
          {keeps ? 'Books stay yours if you cancel' : 'Nothing to keep after you cancel'}
        </li>
        <li className="flex gap-2 text-ink">
          <Check size={15} weight="bold" className="mt-px shrink-0 text-primary-deep" aria-hidden />
          {secondFact(row)}
        </li>
      </ul>
      <div className="min-h-5 flex-1" aria-hidden />
      <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-1 border-t border-line-soft pt-4">
        <Score value={service.overallScore} size="sm" />
        <span className={`pb-1 text-[13px] font-medium ${usOnly ? 'text-muted' : 'text-ink'}`}>{priceLine(row)}</span>
      </div>
    </Link>
  );
}
