import test from 'node:test'
import assert from 'node:assert/strict'
import { forwardWaitlistFallback, validateFallbackPayload } from './fallback.ts'

test('validateFallbackPayload enforces valid email and explicit consent', () => {
  const badEmail = validateFallbackPayload('ai-architect-academy', {
    email: 'invalid',
    consent: true,
  })
  assert.equal(badEmail.ok, false)

  const noConsent = validateFallbackPayload('ai-architect-academy', {
    email: 'builder@example.com',
    consent: false,
  })
  assert.equal(noConsent.ok, false)

  const ok = validateFallbackPayload('ai-architect-academy', {
    email: ' Builder@Example.COM ',
    consent: true,
    name: 'Ada',
    pain: 'Need deterministic eval gates',
  })
  assert.equal(ok.ok, true)
  if (!ok.ok) return
  assert.equal(ok.payload.email, 'builder@example.com')
  assert.equal(ok.payload.productId, 'ai-architect-academy')
  assert.equal(ok.payload.source, 'aiarchitectacademy.com/waitlist')
})

test('forwardWaitlistFallback relays validated entry cleanly and handles timeouts/4xx/5xx fail-closed', async () => {
  let capturedBody: string | undefined
  const okRes = await forwardWaitlistFallback(
    'ai-architect-academy',
    { email: 'ada@example.com', consent: true, role: 'engineer' },
    {
      endpoint: 'https://www.frankx.ai/api/waitlist',
      fetchImpl: async (_url, init) => {
        capturedBody = String(init?.body ?? '')
        return new Response(JSON.stringify({ success: true, position: 42 }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      },
    },
  )

  assert.equal(okRes.status, 200)
  assert.equal(okRes.body.position, 42)
  assert.equal(okRes.body.count, null)
  assert.equal(okRes.body.foundingSeatsLeft, null)
  assert.equal(okRes.body.forwarded, true)
  assert.match(capturedBody ?? '', /ada@example\.com/)

  const html200 = await forwardWaitlistFallback(
    'ai-architect-academy',
    { email: 'ada@example.com', consent: true },
    {
      endpoint: 'https://www.frankx.ai/api/waitlist',
      fetchImpl: async () => new Response('<html>bad</html>', { status: 200 }),
    },
  )
  assert.equal(html200.status, 502)

  const emptyAck = await forwardWaitlistFallback(
    'ai-architect-academy',
    { email: 'ada@example.com', consent: true },
    {
      endpoint: 'https://www.frankx.ai/api/waitlist',
      fetchImpl: async () => Response.json({}),
    },
  )
  assert.equal(emptyAck.status, 502, 'a 200 that acknowledges nothing is not a sign-up')

  const falseAck = await forwardWaitlistFallback(
    'ai-architect-academy',
    { email: 'ada@example.com', consent: true },
    {
      endpoint: 'https://www.frankx.ai/api/waitlist',
      fetchImpl: async () =>
        new Response(JSON.stringify({ success: false, error: 'Not saved' }), { status: 200 }),
    },
  )
  assert.equal(falseAck.status, 502)

  const clientErr = await forwardWaitlistFallback(
    'ai-architect-academy',
    { email: 'bad', consent: true },
  )
  assert.equal(clientErr.status, 400)

  const failRes = await forwardWaitlistFallback(
    'ai-architect-academy',
    { email: 'ada@example.com', consent: true },
    {
      endpoint: 'https://www.frankx.ai/api/waitlist',
      fetchImpl: async () => new Response('down', { status: 500 }),
    },
  )
  assert.equal(failRes.status, 502)

  const networkTimeout = await forwardWaitlistFallback(
    'ai-architect-academy',
    { email: 'ada@example.com', consent: true },
    {
      endpoint: 'https://www.frankx.ai/api/waitlist',
      fetchImpl: async () => {
        throw new Error('network timeout')
      },
    },
  )
  assert.equal(networkTimeout.status, 503)
})
