import type { NextRequest } from 'next/server';
import { abcAffiliateId, allowedHosts, audiobooksComDestination, buildDestination, SLUG_RE } from '@/lib/affiliate';
import { getAffiliateLinks, getBookBySlug } from '@/lib/data';
import { siteUrl } from '@/site.config';

const noStore = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' };

function redirect(location: string) {
  return new Response(null, { status: 302, headers: { Location: location, ...noStore } });
}

/**
 * Affiliate redirect. Only ever reached by a real click on an <a> that is never prefetched.
 * Sets no cookies, stores nothing, and answers with a 302. Count clicks in the partner dashboard.
 */
export async function GET(request: NextRequest, ctx: RouteContext<'/go/[slug]'>) {
  const { slug } = await ctx.params;
  if (!SLUG_RE.test(slug)) return redirect(`${siteUrl}/reviews`);
  const link = (await getAffiliateLinks()).find((l) => l.slug === slug && l.active);
  if (!link) return redirect(`${siteUrl}/reviews`);

  const bookSlug = request.nextUrl.searchParams.get('b') ?? '';
  const book = SLUG_RE.test(bookSlug) && link.serviceSlug === 'audiobooks-com' ? await getBookBySlug(bookSlug) : null;

  if (link.serviceSlug === 'audiobooks-com') {
    return redirect(audiobooksComDestination({
      bookUrl: book?.audiobooksComUrl ?? null,
      fallbackUrl: link.destinationUrl,
      affiliateId: abcAffiliateId(),
    }));
  }

  return redirect(
    buildDestination({
      destinationUrl: link.destinationUrl,
      deepLinkTemplate: link.deepLinkTemplate,
      bookUrl: book?.audiobooksComUrl ?? null,
      hosts: allowedHosts(),
    }),
  );
}
