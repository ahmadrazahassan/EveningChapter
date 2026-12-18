import 'server-only';
import { siteUrl } from '@/site.config';
import { signToken } from './security';

/**
 * The newsletter needs no database. Confirmed subscribers are stored as contacts in a
 * Resend audience (RESEND_API_KEY + RESEND_AUDIENCE_ID). Without those, each step is
 * logged to the console so the flow can still be clicked through locally.
 */
const audience = () => {
  const key = process.env.RESEND_API_KEY;
  const id = process.env.RESEND_AUDIENCE_ID;
  return key && id ? { key, id } : null;
};

async function resend(path: string, method: 'POST' | 'PATCH', body: object) {
  const a = audience();
  if (!a) {
    console.log(`[newsletter] ${method} ${path}`, JSON.stringify(body));
    return;
  }
  const res = await fetch(`https://api.resend.com/audiences/${a.id}/contacts${path}`, {
    method,
    headers: { Authorization: `Bearer ${a.key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok && res.status !== 409) throw new Error(`Resend contacts failed with ${res.status}`);
}

/** Called only after a valid, unexpired confirm token was posted from the confirm page. */
export async function addConfirmedContact(email: string, firstName: string) {
  await resend('', 'POST', { email, first_name: firstName, unsubscribed: false });
}

/** Not a Server Action on purpose: callers verify a signed token first. */
export async function unsubscribeEmail(email: string) {
  await resend(`/${encodeURIComponent(email)}`, 'PATCH', { unsubscribed: true });
}

/**
 * For any future issue sender: the unsubscribe link and RFC 8058 one click headers.
 * Only email contacts that are not marked unsubscribed in the audience.
 */
export function unsubscribeHeaders(email: string) {
  const t = signToken('unsubscribe', { e: email.toLowerCase() });
  return {
    url: `${siteUrl}/newsletter/unsubscribe?t=${t}`,
    headers: {
      'List-Unsubscribe': `<${siteUrl}/api/newsletter/unsubscribe?t=${t}>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    },
  };
}
