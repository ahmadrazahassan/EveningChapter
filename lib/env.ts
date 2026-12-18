/**
 * Preview mode also shows content marked "draft" in content/seed, with a visible label.
 * It is off everywhere, development included, unless SHOW_DRAFTS=true, so local pages match
 * the live site. Never set SHOW_DRAFTS in production.
 */
export const previewMode = process.env.SHOW_DRAFTS === 'true';

/** Prices older than this are hidden and shown as "Check current price". */
export const STALE_PRICE_DAYS = 45;
