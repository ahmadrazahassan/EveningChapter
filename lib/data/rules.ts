import { STALE_PRICE_DAYS } from '../env';
import type { BookReview, Plan, PlanView, Service } from '../schemas';

/** A review is live when it is marked published and its facts carry a check date. */
export function servicePublishable(s: Service): boolean {
  return s.status === 'published' && Boolean(s.factsVerifiedAt);
}

export function reviewPublishable(r: BookReview): boolean {
  return r.status === 'published' && Boolean(r.verdict);
}

export function isPriceStale(verifiedAt: string | null, nowMs: number): boolean {
  if (!verifiedAt) return true;
  const age = (nowMs - Date.parse(verifiedAt.slice(0, 10))) / 86_400_000;
  return age > STALE_PRICE_DAYS;
}

export function toPlanView(plan: Plan, nowMs: number): PlanView {
  const isStale = isPriceStale(plan.verifiedAt, nowMs);
  return { ...plan, isStale, displayPriceCents: isStale ? null : plan.priceCents };
}

export function readingMinutes(md: string | null | undefined): number | null {
  if (!md) return null;
  const words = md.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 230));
}
