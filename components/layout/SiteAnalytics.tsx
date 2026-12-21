'use client';

import { Analytics } from '@vercel/analytics/next';

/**
 * Vercel Web Analytics: page views without cookies. The script and its data go through a path on our
 * own domain that Vercel picks per project, so the content security policy needs no extra host.
 *
 * Everything after the path is dropped before a view is sent. Newsletter links carry a signed
 * token with an email address in it, and searches carry what somebody typed.
 */
export function SiteAnalytics() {
  return <Analytics beforeSend={(event) => ({ ...event, url: event.url.split(/[?#]/)[0] })} />;
}
