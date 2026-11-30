// Run with: npm test  (node --test; Node 22.18+ strips the TypeScript types on import)
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { guardPaidRoute, resetRateLimits } from '../src/lib/paid-route-guard.ts';

const SECRET = 'test-only-not-a-real-secret';
const env = { AGENT_API_SECRET: SECRET, AGENT_API_RATE_LIMIT_PER_MINUTE: '3' };

function req(headers = {}) {
  return new Request('http://localhost/api/agents/chat', { method: 'POST', headers });
}
const authed = (ip = '203.0.113.7') => req({ authorization: `Bearer ${SECRET}`, 'x-forwarded-for': ip });

beforeEach(() => resetRateLimits());

test('fails closed with 503 when AGENT_API_SECRET is unset', () => {
  const res = guardPaidRoute(authed(), {});
  assert.equal(res?.status, 503);
});

test('rejects a request with no Authorization header', () => {
  assert.equal(guardPaidRoute(req(), env)?.status, 401);
});

test('rejects a wrong or prefix-matching secret', () => {
  assert.equal(guardPaidRoute(req({ authorization: 'Bearer wrong' }), env)?.status, 401);
  assert.equal(guardPaidRoute(req({ authorization: `Bearer ${SECRET.slice(0, -1)}` }), env)?.status, 401);
  assert.equal(guardPaidRoute(req({ authorization: `Bearer ${SECRET}x` }), env)?.status, 401);
  assert.equal(guardPaidRoute(req({ authorization: SECRET }), env)?.status, 401);
});

test('allows the correct secret', () => {
  assert.equal(guardPaidRoute(authed(), env), null);
});

test('rate limits per client and resets after the window', () => {
  const t0 = 1_000_000;
  for (let i = 0; i < 3; i++) assert.equal(guardPaidRoute(authed(), env, t0 + i), null);
  const limited = guardPaidRoute(authed(), env, t0 + 10);
  assert.equal(limited?.status, 429);
  assert.ok(Number(limited.headers.get('retry-after')) > 0);
  assert.equal(guardPaidRoute(authed('198.51.100.9'), env, t0 + 10), null, 'other clients unaffected');
  assert.equal(guardPaidRoute(authed(), env, t0 + 60_000), null, 'new window');
});

test('every route that spends a paid model key calls the guard before doing work', () => {
  const routes = [
    'src/app/api/ai/route.ts',
    'src/app/api/agents/chat/route.ts',
    'src/app/api/agents/execute/route.ts',
    'src/app/api/agents/stream/route.ts',
    'src/app/api/agents/workflow/route.ts',
  ];
  for (const r of routes) {
    const src = readFileSync(new URL(`../${r}`, import.meta.url), 'utf8');
    const post = src.slice(src.indexOf('export async function POST'));
    const guardAt = post.indexOf('guardPaidRoute(');
    assert.ok(guardAt > 0, `${r} POST does not call guardPaidRoute`);
    assert.ok(guardAt < post.indexOf('await '), `${r} awaits work before the guard`);
  }
});
