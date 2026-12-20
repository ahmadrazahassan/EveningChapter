/**
 * Preview mode also shows content marked "draft" in content/seed, with a visible label.
 * It is off everywhere, development included, unless SHOW_DRAFTS=true, so local pages match
 * the live site. Never set SHOW_DRAFTS in production.
 */
export const previewMode = process.env.SHOW_DRAFTS === 'true';

const env = process.env;
const consoleMail = (env.EMAIL_TRANSPORT ?? (env.NODE_ENV === 'production' ? 'resend' : 'console')) === 'console';

/** True when the site can really send email. Forms that need it are hidden until then. */
export const emailReady = consoleMail || Boolean(env.RESEND_API_KEY && env.EMAIL_FROM);

/** The newsletter also needs signed links and a Resend audience to keep confirmed subscribers in. */
export const newsletterReady = consoleMail || Boolean(emailReady && env.TOKEN_SIGNING_SECRET && env.RESEND_AUDIENCE_ID);

/** Prices older than this are hidden and shown as "Check current price". */
export const STALE_PRICE_DAYS = 45;
