import 'server-only';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { isPlaceholder, site, siteName, siteUrl } from '@/site.config';

type Mail = { to: string; subject: string; html: string; text: string; headers?: Record<string, string>; replyTo?: string };

/**
 * Sends email through Resend, or writes it to .emails/ when EMAIL_TRANSPORT=console
 * (the default outside production) so links can be opened and tested locally.
 */
export async function sendEmail(mail: Mail) {
  const transport = process.env.EMAIL_TRANSPORT ?? (process.env.NODE_ENV === 'production' ? 'resend' : 'console');
  if (transport === 'console') {
    const dir = path.join(process.cwd(), '.emails');
    mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `${Date.now()}-${mail.subject.replace(/[^a-z0-9]+/gi, '_').slice(0, 40)}.html`);
    writeFileSync(file, `<!-- to: ${mail.to} -->\n<!-- headers: ${JSON.stringify(mail.headers ?? {})} -->\n${mail.html}`);
    console.log(`[email] ${mail.subject} -> ${mail.to}\n        saved to ${file}`);
    return;
  }
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) throw new Error('RESEND_API_KEY and EMAIL_FROM must be set to send email');
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [mail.to], subject: mail.subject, html: mail.html, text: mail.text, headers: mail.headers, reply_to: mail.replyTo }),
  });
  if (!res.ok) throw new Error(`Resend failed with ${res.status}`);
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** A white card email in the site style. Inline CSS, no images, no tracking pixels. */
export function emailLayout({ heading, body, button, footerReason, unsubscribeUrl }: {
  heading: string; body: string; button?: { label: string; url: string }; footerReason: string; unsubscribeUrl?: string;
}) {
  const address = isPlaceholder(site.mailingAddress) ? '[mailing address missing: set site.mailingAddress]' : site.mailingAddress;
  const btn = button
    ? `<p style="margin:28px 0"><a href="${esc(button.url)}" style="display:inline-block;padding:14px 26px;border-radius:999px;background:#14E25B;background-image:linear-gradient(180deg,#74F4A1,#14E25B 52%,#10C94F);border:1px solid #0B9E3E;color:#06240F;font-weight:600;text-decoration:none;font-family:Inter,Arial,sans-serif">${esc(button.label)}</a></p>`
    : '';
  const unsub = unsubscribeUrl ? ` <a href="${esc(unsubscribeUrl)}" style="color:#3A3A3A">Unsubscribe</a>.` : '';
  const html = `<!doctype html><html><body style="margin:0;background:#F1F1F1;padding:24px 12px;font-family:Inter,Arial,sans-serif;color:#3A3A3A">
<div style="max-width:560px;margin:0 auto;background:#fff;border-radius:24px;padding:36px 32px">
<p style="margin:0 0 24px;font:600 18px 'Google Sans',Arial,sans-serif;color:#111">${esc(siteName)}</p>
<h1 style="margin:0 0 16px;font:600 28px/1.15 'Google Sans',Arial,sans-serif;color:#111;letter-spacing:-0.02em">${esc(heading)}</h1>
<div style="font-size:16px;line-height:1.6">${body}</div>${btn}
</div>
<p style="max-width:560px;margin:18px auto 0;font-size:12px;line-height:1.6;color:#6B6B6B;text-align:center">${esc(footerReason)}${unsub}<br>${esc(siteName)} · ${esc(address)} · <a href="${siteUrl}/privacy" style="color:#6B6B6B">Privacy</a></p>
</body></html>`;
  return html;
}
