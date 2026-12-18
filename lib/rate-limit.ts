import 'server-only';

const memory = new Map<string, { count: number; resetAt: number }>();

/**
 * Returns true when the request is allowed. A per instance memory window: enough to stop
 * a single script hammering the forms. Put a WAF rule in front for anything heavier.
 */
export async function allow(bucket: string, limit: number, windowSeconds: number): Promise<boolean> {
  const now = Date.now();
  if (memory.size > 5000) for (const [k, v] of memory) if (v.resetAt < now) memory.delete(k);
  const entry = memory.get(bucket);
  if (!entry || entry.resetAt < now) {
    memory.set(bucket, { count: 1, resetAt: now + windowSeconds * 1000 });
    return true;
  }
  entry.count += 1;
  return entry.count <= limit;
}
