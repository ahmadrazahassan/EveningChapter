'use server';

import { headers } from 'next/headers';
import { z } from 'zod';
import { emailLayout, sendEmail } from '@/lib/email';
import { allow } from '@/lib/rate-limit';
import { ContactInput } from '@/lib/schemas';
import { clientIp, hashIp } from '@/lib/security';
import { isPlaceholder, site } from '@/site.config';

export type ContactState = { ok: boolean; message?: string; errors?: Partial<Record<'name' | 'email' | 'message', string>> };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Sends the message to the site inbox by email. Nothing is stored on the server. */
export async function sendContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  // Honeypot filled: act as if it worked, send nothing.
  if (formData.get('website')) return { ok: true };
  const parsed = ContactInput.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    topic: formData.get('topic'),
    message: formData.get('message'),
  });
  if (!parsed.success) {
    const f = z.flattenError(parsed.error).fieldErrors;
    return { ok: false, errors: { name: f.name?.[0], email: f.email?.[0], message: f.message?.[0] } };
  }
  const ipHash = hashIp(clientIp(await headers()));
  if (!(await allow(`contact:${ipHash}`, 3, 3600))) {
    return { ok: false, message: 'Too many messages in a short time. Please try again in an hour.' };
  }

  const inbox = process.env.CONTACT_INBOX_EMAIL || (isPlaceholder(site.contactEmail) ? '' : site.contactEmail);
  const { name, email, topic, message } = parsed.data;
  if (!inbox) {
    console.log(`[contact] ${topic} message from ${name} (no CONTACT_INBOX_EMAIL set, not sent)`);
    return { ok: true };
  }
  try {
    await sendEmail({
      to: inbox,
      subject: `Contact form: ${topic} from ${name}`,
      text: `From: ${name} <${email}>\nTopic: ${topic}\n\n${message}`,
      html: emailLayout({
        heading: `New ${topic} message`,
        body: `<p style="margin:0 0 12px"><strong>${esc(name)}</strong> &lt;${esc(email)}&gt;</p><p style="margin:0;white-space:pre-wrap">${esc(message)}</p>`,
        footerReason: 'You receive this because this address is the site contact inbox.',
      }),
      replyTo: email,
    });
  } catch (e) {
    console.error('[contact] send failed', e);
    return { ok: false, message: 'Something went wrong on our side. Please email us instead.' };
  }
  return { ok: true };
}
