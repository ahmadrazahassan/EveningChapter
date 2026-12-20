'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { emailLayout, sendEmail } from '@/lib/email';
import { addConfirmedContact, unsubscribeEmail } from '@/lib/newsletter';
import { allow } from '@/lib/rate-limit';
import { NewsletterInput } from '@/lib/schemas';
import { clientIp, hashEmail, hashIp, safeInternalPath, signToken, verifyToken } from '@/lib/security';
import { siteName, siteUrl } from '@/site.config';

export type FormState = { ok: boolean; message?: string; errors?: Partial<Record<'firstName' | 'email', string>> };

/** Must match the text shown under the form, word for word. */
const CONSENT_TEXT = 'We will email you a link to confirm. By subscribing you agree to our Privacy Policy.';
const CONFIRM_HOURS = 48;

type ConfirmPayload = { e: string; n: string; t: number; s: string };

export async function subscribe(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = NewsletterInput.safeParse({
    firstName: formData.get('firstName'),
    email: formData.get('email'),
    sourcePath: formData.get('sourcePath') ?? '/',
    company: formData.get('company') ?? '',
  });
  if (!parsed.success) {
    // A filled honeypot means a bot: pretend it worked.
    if (formData.get('company')) redirect('/newsletter/check-email');
    const flat = z.flattenError(parsed.error).fieldErrors;
    return { ok: false, errors: { firstName: flat.firstName?.[0], email: flat.email?.[0] } };
  }
  const { firstName, email } = parsed.data;
  const ipHash = hashIp(clientIp(await headers()));
  if (!(await allow(`nl:ip:${ipHash}`, 5, 3600)) || !(await allow(`nl:email:${hashEmail(email)}`, 3, 86400))) {
    return { ok: false, message: 'Too many attempts. Please try again later.' };
  }

  const token = signToken('confirm', {
    e: email.toLowerCase(), n: firstName, t: Date.now(), s: safeInternalPath(parsed.data.sourcePath),
  });
  const confirmUrl = `${siteUrl}/newsletter/confirm?token=${token}`;
  try {
    await sendEmail({
    to: email,
    subject: `Confirm your ${siteName} subscription`,
    text: `Hi ${firstName}, please confirm your subscription: ${confirmUrl}\nIf you did not sign up, ignore this email.`,
    html: emailLayout({
      heading: `Hi ${firstName}, one quick click`,
      body: '<p style="margin:0">Please confirm that you want our newsletter. If you did not sign up, you can ignore this email and nothing will happen.</p>',
      button: { label: 'Confirm my subscription', url: confirmUrl },
      footerReason: `You are receiving this because someone entered this address on ${siteName}. ${CONSENT_TEXT}`,
    }),
    });
  } catch (e) {
    console.error('[newsletter] confirmation email failed', e);
    return { ok: false, message: 'We could not send the confirmation email just now. Please try again later.' };
  }
  redirect('/newsletter/check-email');
}

/** Confirm happens only on a POST from the confirm page, never on a GET (mail scanners follow links). */
export async function confirmSubscription(formData: FormData) {
  const data = verifyToken<ConfirmPayload>('confirm', String(formData.get('token') ?? ''));
  if (!data) redirect('/newsletter/confirm?error=invalid');
  if (Date.now() - data.t > CONFIRM_HOURS * 3600 * 1000) redirect('/newsletter/confirm?error=expired');
  await addConfirmedContact(data.e, data.n);
  console.log(`[newsletter] confirmed ${hashEmail(data.e).slice(0, 12)} source=${data.s} consented=${new Date(data.t).toISOString()}`);
  redirect('/newsletter/confirmed');
}

export async function unsubscribeAction(formData: FormData) {
  const data = verifyToken<{ e: string }>('unsubscribe', String(formData.get('t') ?? ''));
  if (!data) redirect('/newsletter/unsubscribe?error=invalid');
  await unsubscribeEmail(data.e);
  redirect('/newsletter/unsubscribed');
}
