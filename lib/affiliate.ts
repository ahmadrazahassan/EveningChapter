/** Pure helpers for partner links, kept separate so they are easy to unit test. */
import links from '@/content/seed/affiliate-links.json';

/**
 * Amazon's program policies forbid hiding where a link leads, so its links sit on the page
 * as they are. Returns the address for such a program, or null when the link goes through /go.
 */
export function directLink(slug: string | null): string | null {
  return links.find((l) => l.slug === slug && l.active && l.direct)?.destinationUrl ?? null;
}

/** True only for links that pay us: those, and only those, carry the words "affiliate link". */
export function isAffiliateLink(slug: string | null): boolean {
  return links.some((l) => l.slug === slug && l.active && l.isAffiliate);
}

export const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const PLACEMENT_RE = /^[a-z_]{1,40}$/;

export function allowedHosts(env = process.env.AFFILIATE_ALLOWED_HOSTS ?? ''): string[] {
  return env.split(',').map((h) => h.trim().toLowerCase()).filter(Boolean);
}

/** True when the URL is https and its host (or a parent domain) is on the allowlist. */
export function isAllowedUrl(url: string, hosts: string[]): boolean {
  try {
    const u = new URL(url);
    if (u.protocol !== 'https:') return false;
    const host = u.hostname.toLowerCase();
    return hosts.some((h) => host === h || host.endsWith(`.${h}`));
  } catch {
    return false;
  }
}

/**
 * Picks the final destination. Deep links are used only when the program supports them
 * (a template exists), the book has a human entered URL, and the result is allowlisted.
 */
export function buildDestination(opts: {
  destinationUrl: string;
  deepLinkTemplate: string | null;
  bookUrl: string | null;
  hosts: string[];
}): string {
  const { destinationUrl, deepLinkTemplate, bookUrl, hosts } = opts;
  if (deepLinkTemplate && bookUrl) {
    const deep = deepLinkTemplate.replace('{url}', encodeURIComponent(bookUrl));
    if (isAllowedUrl(deep, hosts)) return deep;
  }
  // No affiliate deep link yet: still take the reader to the book itself, never a random page.
  if (!deepLinkTemplate && bookUrl && isAllowedUrl(bookUrl, ['audiobooks.com'])) return bookUrl;
  return destinationUrl;
}

