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

test('forwardWaitlistFallback relays validated entry cleanly and fails closed on upstream outage', async () => {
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
  assert.equal(okRes.body.forwarded, true)
  assert.match(capturedBody ?? '', /ada@example\.com/)

  const failRes = await forwardWaitlistFallback(
    'ai-architect-academy',
    { email: 'ada@example.com', consent: true },
    {
      endpoint: 'https://www.frankx.ai/api/waitlist',
      fetchImpl: async () => new Response('down', { status: 500 }),
    },
  )
  assert.equal(failRes.status, 502)
})
