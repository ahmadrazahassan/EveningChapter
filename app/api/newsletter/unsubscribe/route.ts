import type { NextRequest } from 'next/server';
import { unsubscribeEmail } from '@/lib/newsletter';
import { verifyToken } from '@/lib/security';

/** RFC 8058 one click unsubscribe: mail clients POST here directly. */
export async function POST(request: NextRequest) {
  const data = verifyToken<{ e: string }>('unsubscribe', request.nextUrl.searchParams.get('t') ?? '');
  if (!data) return new Response('Invalid token', { status: 400 });
  await unsubscribeEmail(data.e);
  return new Response('Unsubscribed', { status: 200, headers: { 'Cache-Control': 'no-store' } });
}
