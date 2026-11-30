/**
 * Guard for routes that spend a paid model API key.
 *
 * Fails closed: if AGENT_API_SECRET is not set, every request is refused.
 * Callers must send `Authorization: Bearer <AGENT_API_SECRET>`.
 * Authorized callers are then rate limited per client IP (fixed window).
 *
 * The rate limiter is in-memory, so it is per server instance. It caps a leaked
 * secret's blast radius on one instance; it is not a global quota.
 *
 * No Next.js imports, so it runs on both the Node and Edge runtimes and under `node --test`.
 */

export const SECRET_ENV = 'AGENT_API_SECRET';
export const RATE_LIMIT_ENV = 'AGENT_API_RATE_LIMIT_PER_MINUTE';
const DEFAULT_LIMIT_PER_MINUTE = 20;
const WINDOW_MS = 60_000;

type Bucket = { windowStart: number; count: number };
const buckets = new Map<string, Bucket>();

export function resetRateLimits(): void {
  buckets.clear();
}

function timingSafeEqual(a: string, b: string): boolean {
  // Compare every position up to the longer length so time does not leak the match prefix.
  const len = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < len; i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

function clientKey(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.headers.get('x-real-ip') ?? 'unknown';
}

function limitPerMinute(env: Record<string, string | undefined>): number {
  const parsed = Number.parseInt(env[RATE_LIMIT_ENV] ?? '', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_LIMIT_PER_MINUTE;
}

function json(status: number, error: string, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify({ error }), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}

/**
 * Returns a Response to send back when the request must be refused, or null when it may proceed.
 */
export function guardPaidRoute(
  req: Request,
  env: Record<string, string | undefined> = process.env,
  now: number = Date.now(),
): Response | null {
  const secret = env[SECRET_ENV];
  if (!secret) {
    return json(503, 'Paid model routes are disabled: server auth is not configured');
  }

  const auth = req.headers.get('authorization') ?? '';
  const token = auth.startsWith('Bearer ') ? auth.slice('Bearer '.length) : '';
  if (!token || !timingSafeEqual(token, secret)) {
    return json(401, 'Unauthorized', { 'WWW-Authenticate': 'Bearer' });
  }

  const key = clientKey(req);
  const limit = limitPerMinute(env);
  const bucket = buckets.get(key);
  if (!bucket || now - bucket.windowStart >= WINDOW_MS) {
    buckets.set(key, { windowStart: now, count: 1 });
    return null;
  }
  if (bucket.count >= limit) {
    const retryAfter = Math.ceil((bucket.windowStart + WINDOW_MS - now) / 1000);
    return json(429, 'Rate limit exceeded', { 'Retry-After': String(retryAfter) });
  }
  bucket.count += 1;
  return null;
}
