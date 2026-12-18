import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const salt = () => process.env.IP_HASH_SALT ?? 'dev-only-salt';
const signingSecret = () => {
  const s = process.env.TOKEN_SIGNING_SECRET;
  if (!s && process.env.NODE_ENV === 'production') throw new Error('TOKEN_SIGNING_SECRET is not set');
  return s ?? 'dev-only-signing-secret';
};

export const sha256 = (v: string) => createHash('sha256').update(v).digest('hex');

/** Daily rotating hash: the same visitor gets a new hash every day. Raw IPs are never kept. */
export function hashIp(ip: string, dateIso = new Date().toISOString().slice(0, 10)) {
  return sha256(`${ip}${salt()}${dateIso}`);
}

export const hashEmail = (email: string) => sha256(email.trim().toLowerCase());

const mac = (purpose: string, body: string) =>
  createHmac('sha256', signingSecret()).update(`${purpose}:${body}`).digest('base64url');

/**
 * Stateless signed token: base64url(json) + "." + hmac. No database needed.
 * The purpose is part of the signature, so a confirm token can never act as an unsubscribe token.
 */
export function signToken(purpose: string, payload: Record<string, string | number>) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${body}.${mac(purpose, body)}`;
}

export function verifyToken<T extends Record<string, unknown>>(purpose: string, token: string): T | null {
  try {
    if (!token || token.length > 2000) return null;
    const dot = token.lastIndexOf('.');
    if (dot < 1) return null;
    const body = token.slice(0, dot);
    const given = Buffer.from(token.slice(dot + 1));
    const expected = Buffer.from(mac(purpose, body));
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
    return JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as T;
  } catch {
    return null;
  }
}

/** The client IP from the trusted proxy header (first value of x-forwarded-for on Vercel). */
export function clientIp(headers: Headers): string {
  return headers.get('x-forwarded-for')?.split(',')[0]?.trim() || headers.get('x-real-ip') || '0.0.0.0';
}

/** Only internal paths are accepted as a consent source. */
export function safeInternalPath(p: string | null | undefined) {
  return p && p.startsWith('/') && !p.startsWith('//') ? p.slice(0, 300) : '/';
}
