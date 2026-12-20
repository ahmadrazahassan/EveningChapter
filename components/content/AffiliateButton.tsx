import Link from 'next/link';
import { ArrowUpRight } from '@phosphor-icons/react/dist/ssr';
import { directLink, isAffiliateLink } from '@/lib/affiliate';
import { formatMoney, periodLabel } from '@/lib/format';
import type { PlanView, Service } from '@/lib/schemas';

/**
 * A partner button for any service. Goes through /go/{slug}, or straight to the partner when
 * its program asks for that (Audible, through Amazon). Fires only on a real click (plain <a>,
 * never prefetched) and carries the disclosure line.
 */
export function AffiliateButton({
  service, placement, plan, book, label, size = 'md', variant = 'primary', showTerms = true, align = 'center', onDark = false,
}: {
  service: Pick<Service, 'name' | 'affiliateLinkSlug' | 'freeTrialDays' | 'websiteUrl'>;
  placement: string;
  plan?: PlanView | null;
  book?: string;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'dark' | 'light';
  showTerms?: boolean;
  align?: 'center' | 'left';
  onDark?: boolean;
}) {
  const slug = service.affiliateLinkSlug;
  const params = new URLSearchParams({ p: placement });
  if (book) params.set('b', book);
  const direct = directLink(slug);
  // Only a link that pays us is called an affiliate link and marked sponsored.
  const paid = isAffiliateLink(slug);
  const href = direct ?? (slug ? `/go/${slug}?${params}` : service.websiteUrl);
  // A direct link opens a shop page, not a sign up page, so it never promises a trial.
  const hasTrial = service.freeTrialDays != null && !direct;
  const text = label ?? (direct ? `Browse ${service.name}` : hasTrial ? 'Start free trial' : `Visit ${service.name}`);
  const thenPrice =
    hasTrial && plan?.displayPriceCents ? `Then ${formatMoney(plan.displayPriceCents, plan.currency)} ${periodLabel(plan.billingPeriod)} unless you cancel.` : null;
  const muted = onDark ? 'text-white/65' : 'text-muted';
  return (
    <div className={`flex flex-col gap-2 ${align === 'center' ? 'items-center text-center' : 'items-start text-left'}`}>
      <a
        href={href}
        target="_blank"
        rel={paid ? 'sponsored nofollow noopener' : 'nofollow noopener'}
        className={`btn btn-${variant} ${size !== 'md' ? `btn-${size}` : ''}`}
        data-placement={placement}
      >
        {text}
        <ArrowUpRight size={18} weight="bold" aria-hidden />
      </a>
      {showTerms && (
        <p className={`text-[12px] leading-snug ${muted}`}>
          {thenPrice && <span className="block">{thenPrice}</span>}
          {paid ? (
            <>
              <Link href="/affiliate-disclosure" prefetch={false} className={`underline underline-offset-2 ${onDark ? 'hover:text-white' : 'hover:text-ink'}`}>
                Affiliate link
              </Link>
              {direct ? ', opens Amazon. ' : '. '}
            </>
          ) : (
            `Opens ${service.name}. `
          )}
          {hasTrial ? `Trial terms are set by ${service.name}.` : `Prices are set by ${service.name}.`}
        </p>
      )}
    </div>
  );
}

/** Small "how we make money" line used near groups of links. */
export function Disclosure({ className = '' }: { className?: string }) {
  return (
    <p className={`text-[13px] leading-snug text-muted ${className}`}>
      We may earn a commission when you buy or start a trial through our links. It never changes our verdicts.{' '}
      <Link href="/affiliate-disclosure" className="link">How we make money</Link>
    </p>
  );
}
