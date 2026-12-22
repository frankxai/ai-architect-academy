// from starlight/packages/demand-capture/test/store.test.mjs@c412c895a03d, paths adapted on 2026-12-22
//
// Store and handler tests. Plain node:test, no dependencies, Node 24 type stripping.
//
//   node --test lib/demand-capture/store.test.mjs
//
// The default suite runs against an in-memory fake of the Upstash REST API. Set
// DEMAND_CAPTURE_TEST_KV_URL and DEMAND_CAPTURE_TEST_KV_TOKEN to also run the live suite against a
// real Upstash-compatible store: it executes the real Lua claim script, writes only keys under
// waitlist:dc-test-<random>:*, and deletes them afterwards. Never point it at a production store.

import { registerHooks } from 'node:module'
import { after, afterEach, beforeEach, describe, test } from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { format } from 'node:util'

// handler.ts imports './store' without an extension, as the bundlers that consume it expect.
// Node's resolver does not add one, so extensionless relative imports resolve to .ts here.
registerHooks({
  resolve(specifier, context, nextResolve) {
    try {
      return nextResolve(specifier, context)
    } catch (err) {
      if (specifier.startsWith('.') && !/\.[cm]?[jt]sx?$/.test(specifier)) return nextResolve(`${specifier}.ts`, context)
      throw err
    }
  },
})

const store = await import('./store.ts')
const handler = await import('./handler.ts')

const ENV_NAMES = [
  'KV_REST_API_URL',
  'KV_REST_API_TOKEN',
  'UPSTASH_REDIS_REST_URL',
  'UPSTASH_REDIS_REST_TOKEN',
  'RESEND_API_KEY',
  'RESEND_AUDIENCE_ID',
]
const savedEnv = Object.fromEntries(ENV_NAMES.map((n) => [n, process.env[n]]))
const realFetch = globalThis.fetch

function setEnv(values) {
  for (const n of ENV_NAMES) delete process.env[n]
  Object.assign(process.env, values)
}

after(() => {
  for (const [n, v] of Object.entries(savedEnv)) {
    if (v === undefined) delete process.env[n]
    else process.env[n] = v
  }
  globalThis.fetch = realFetch
})

const product = (id, extra = {}) => ({
  id,
  stage: 'concept',
  waitlist: { enabled: true, publicCountThreshold: 3, foundingCohort: 50 },
  ...extra,
})

const joinRequest = (query = '', headers = {}) => new Request(`https://site.example/api/waitlist${query}`, { method: 'POST', headers })

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * In-memory fake of the Upstash REST API: POST a JSON command array, get `{ result }` or `{ error }`.
 * Each command executes synchronously, so one command is atomic, as in Redis. A random delay before
 * each command lets concurrent callers interleave between commands, which is what exposes a
 * check-then-act race. EVAL runs a JavaScript rendering of the claim script; the live suite runs
 * the real Lua.
 */
function installFakeUpstash({ url = 'https://kv.example', token = 'test-token', jitterMs = 4 } = {}) {
  const strings = new Map()
  const hashes = new Map()
  const calls = []
  const fake = { strings, hashes, calls, respond: null }
  const hash = (k) => {
    if (!hashes.has(k)) hashes.set(k, new Map())
    return hashes.get(k)
  }

  function exec([name, ...args]) {
    switch (String(name).toUpperCase()) {
      case 'GET':
        return strings.get(args[0]) ?? null
      case 'INCR': {
        const next = Number(strings.get(args[0]) ?? 0) + 1
        strings.set(args[0], String(next))
        return next
      }
      case 'HGET':
        return hash(args[0]).get(args[1]) ?? null
      case 'HSET': {
        const h = hash(args[0])
        const created = !h.has(args[1])
        h.set(args[1], String(args[2]))
        return created ? 1 : 0
      }
      case 'HGETALL':
        return [...hash(args[0])].flat()
      case 'EVAL': {
        const [script, numkeys, positionsKey, countKey, email] = args
        if (script !== store.CLAIM_POSITION_SCRIPT || numkeys !== '2') throw new Error('ERR unexpected script')
        const stored = hash(positionsKey).get(email)
        if (stored != null && /^-?\d+$/.test(stored)) return Number(stored)
        const position = exec(['INCR', countKey])
        exec(['HSET', positionsKey, email, position])
        return position
      }
      default:
        throw new Error(`ERR unknown command '${name}'`)
    }
  }

  globalThis.fetch = async (input, init = {}) => {
    const target = String(input)
    const command = JSON.parse(init.body)
    calls.push({ target, auth: init.headers?.Authorization, command })
    if (target !== url) return new Response(JSON.stringify({ error: 'wrong url' }), { status: 404 })
    if (init.headers?.Authorization !== `Bearer ${token}`) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })
    }
    if (jitterMs) await sleep(Math.random() * jitterMs)
    const custom = fake.respond?.(command)
    if (custom) return custom
    try {
      return new Response(JSON.stringify({ result: exec(command) }), { status: 200 })
    } catch (err) {
      return new Response(JSON.stringify({ error: err.message }), { status: 400 })
    }
  }
  return fake
}

const kvCalls = (fake, name) => fake.calls.filter((c) => String(c.command[0]).toUpperCase() === name)

describe('env: a complete pair, KV_REST_API_* first, never mixed', () => {
  afterEach(() => {
    globalThis.fetch = realFetch
  })

  test('KV_REST_API_* alone is used', async () => {
    setEnv({ KV_REST_API_URL: 'https://kv.example', KV_REST_API_TOKEN: 'kv-token' })
    const fake = installFakeUpstash({ url: 'https://kv.example', token: 'kv-token' })
    assert.equal(store.isKvConfigured(), true)
    assert.equal(await store.getCount('p'), 0)
    assert.equal(fake.calls[0].auth, 'Bearer kv-token')
  })

  test('UPSTASH_REDIS_REST_* alone is used (the legacy integration)', async () => {
    setEnv({ UPSTASH_REDIS_REST_URL: 'https://up.example', UPSTASH_REDIS_REST_TOKEN: 'up-token' })
    const fake = installFakeUpstash({ url: 'https://up.example', token: 'up-token' })
    assert.equal(store.isKvConfigured(), true)
    assert.equal(await store.getCount('p'), 0)
    assert.equal(fake.calls[0].target, 'https://up.example')
  })

  test('both complete: KV_REST_API_* wins', async () => {
    setEnv({
      KV_REST_API_URL: 'https://kv.example',
      KV_REST_API_TOKEN: 'kv-token',
      UPSTASH_REDIS_REST_URL: 'https://up.example',
      UPSTASH_REDIS_REST_TOKEN: 'up-token',
    })
    const fake = installFakeUpstash({ url: 'https://kv.example', token: 'kv-token' })
    await store.getCount('p')
    assert.equal(fake.calls[0].target, 'https://kv.example')
  })

  test('a half-set KV pair is skipped, not mixed with the Upstash pair', async () => {
    setEnv({ KV_REST_API_URL: 'https://kv.example', UPSTASH_REDIS_REST_URL: 'https://up.example', UPSTASH_REDIS_REST_TOKEN: 'up-token' })
    const fake = installFakeUpstash({ url: 'https://up.example', token: 'up-token' })
    await store.getCount('p')
    assert.equal(fake.calls[0].target, 'https://up.example')
    assert.equal(fake.calls[0].auth, 'Bearer up-token')
  })

  test('one name from each pair is not a configuration', async () => {
    setEnv({ KV_REST_API_URL: 'https://kv.example', UPSTASH_REDIS_REST_TOKEN: 'up-token' })
    const fake = installFakeUpstash()
    assert.equal(store.isKvConfigured(), false)
    await assert.rejects(store.getCount('p'), (err) => err instanceof store.KvNotConfiguredError && err.message === 'KV not configured')
    assert.equal(fake.calls.length, 0, 'no request is made without a complete pair')
  })

  test('blank values count as missing', () => {
    setEnv({ KV_REST_API_URL: '  ', KV_REST_API_TOKEN: 'kv-token' })
    assert.equal(store.isKvConfigured(), false)
  })

  test('env is read on every call, not cached at import', async () => {
    setEnv({})
    await assert.rejects(store.getCount('p'), store.KvNotConfiguredError)
    setEnv({ UPSTASH_REDIS_REST_URL: 'https://kv.example', UPSTASH_REDIS_REST_TOKEN: 'test-token' })
    installFakeUpstash()
    assert.equal(await store.getCount('p'), 0)
  })
})

describe('Redis error envelopes fail the call', () => {
  let fake
  beforeEach(() => {
    setEnv({ KV_REST_API_URL: 'https://kv.example', KV_REST_API_TOKEN: 'test-token' })
    fake = installFakeUpstash({ jitterMs: 0 })
  })
  afterEach(() => {
    globalThis.fetch = realFetch
  })

  test('HTTP 200 with { error } throws, naming the command but not the address', async () => {
    fake.respond = (cmd) => (cmd[0] === 'hset' ? new Response(JSON.stringify({ error: 'ERR something failed' }), { status: 200 }) : null)
    const signal = { productId: 'p', email: 'secret@example.com', source: '/', position: 1, createdAt: 'x', consent: true }
    await assert.rejects(store.saveSignal(signal), (err) => {
      assert.match(err.message, /^KV 200 on HSET: ERR$/)
      assert.doesNotMatch(err.message, /secret@example\.com/)
      return true
    })
  })

  test('HTTP 400 with { error } throws with the Redis error code', async () => {
    fake.respond = () => new Response(JSON.stringify({ error: 'WRONGTYPE Operation against a key holding the wrong kind of value' }), { status: 400 })
    await assert.rejects(store.getCount('p'), /KV 400 on GET: WRONGTYPE/)
  })

  test('a reply with neither result nor error throws instead of reading as "not found"', async () => {
    fake.respond = () => new Response('{}', { status: 200 })
    await assert.rejects(store.getCount('p'), /reply carried no result/)
  })

  test('a non-JSON error page throws with the status', async () => {
    fake.respond = () => new Response('<html>bad gateway</html>', { status: 502 })
    await assert.rejects(store.getCount('p'), /^Error: KV 502 on GET$/)
  })

  test('{ result: null } is a real answer, not an error', async () => {
    assert.equal(await store.getCount('never-written'), 0)
    assert.equal(await store.getSignal('p', 'nobody@example.com'), null)
  })

  test('a failed signal write fails the join instead of returning a position', async () => {
    fake.respond = (cmd) =>
      cmd[0] === 'hset' && String(cmd[1]).endsWith(':signals') ? new Response(JSON.stringify({ error: 'OOM command not allowed' }), { status: 200 }) : null
    await assert.rejects(
      handler.handleJoin(product('p'), { email: 'a@example.com', consent: true }, joinRequest()),
      /KV 200 on HSET: OOM/,
    )
  })
})

describe('position claim is atomic', () => {
  let fake
  beforeEach(() => {
    setEnv({ KV_REST_API_URL: 'https://kv.example', KV_REST_API_TOKEN: 'test-token' })
    fake = installFakeUpstash()
  })
  afterEach(() => {
    globalThis.fetch = realFetch
  })

  test('one round trip: a single EVAL', async () => {
    assert.equal(await store.claimPosition('p', 'a@example.com'), 1)
    assert.equal(fake.calls.length, 1)
    assert.equal(kvCalls(fake, 'EVAL').length, 1)
  })

  test('the same address keeps its position', async () => {
    assert.equal(await store.claimPosition('p', 'a@example.com'), 1)
    assert.equal(await store.claimPosition('p', 'b@example.com'), 2)
    assert.equal(await store.claimPosition('p', 'a@example.com'), 1)
    assert.equal(await store.getCount('p'), 2)
  })

  test('25 concurrent joins for one address take one position and count once', async () => {
    const positions = await Promise.all(Array.from({ length: 25 }, () => store.claimPosition('p', 'same@example.com')))
    assert.deepEqual(new Set(positions), new Set([1]))
    assert.equal(await store.getCount('p'), 1)
    assert.equal(fake.hashes.get('waitlist:p:positions').size, 1)
  })

  test('30 concurrent joins for different addresses get exactly 1..30', async () => {
    const emails = Array.from({ length: 30 }, (_, i) => `u${i}@example.com`)
    const positions = await Promise.all(emails.map((e) => store.claimPosition('p', e)))
    assert.deepEqual([...positions].sort((a, b) => a - b), Array.from({ length: 30 }, (_, i) => i + 1))
    assert.equal(await store.getCount('p'), 30)
  })

  test('a stored non-number (an older placeholder) is replaced, never reported', async () => {
    fake.strings.set('waitlist:p:count', '4')
    fake.hashes.set('waitlist:p:positions', new Map([['a@example.com', 'pending']]))
    assert.equal(await store.claimPosition('p', 'a@example.com'), 5)
    assert.equal(fake.hashes.get('waitlist:p:positions').get('a@example.com'), '5')
  })

  test('no position from the store is an error, not a made-up number', async () => {
    fake.respond = (cmd) => (cmd[0] === 'eval' ? new Response(JSON.stringify({ result: 'pending' }), { status: 200 }) : null)
    await assert.rejects(store.claimPosition('p', 'a@example.com'), /claim returned no position/)
    fake.respond = (cmd) => (cmd[0] === 'eval' ? new Response(JSON.stringify({ result: 0 }), { status: 200 }) : null)
    await assert.rejects(store.claimPosition('p', 'a@example.com'), /claim returned no position/)
  })
})

describe('a known address updates in place', () => {
  let fake
  const p = product('p')
  const stored = (email) => JSON.parse(fake.hashes.get('waitlist:p:signals').get(email))
  beforeEach(() => {
    setEnv({ KV_REST_API_URL: 'https://kv.example', KV_REST_API_TOKEN: 'test-token' })
    fake = installFakeUpstash({ jitterMs: 0 })
  })
  afterEach(() => {
    globalThis.fetch = realFetch
  })

  test('the answers post keeps first-touch source, referrer, utm and createdAt', async () => {
    await handler.handleJoin(p, { email: 'A@Example.com', consent: true, source: '/audit' }, joinRequest('?utm_source=newsletter', { referer: 'https://ref.example/post' }))
    const first = stored('a@example.com')
    assert.equal(first.source, '/audit')
    assert.deepEqual(first.utm, { utm_source: 'newsletter' })
    assert.equal(first.updatedAt, undefined)

    await sleep(5)
    const res = await handler.handleJoin(p, { email: 'a@example.com', consent: true, role: 'Engineer', priceBand: '100-299', urgency: 'now', pain: 'Too many domains' }, joinRequest())
    assert.equal(res.status, 200)
    const second = stored('a@example.com')
    assert.equal(second.source, '/audit', 'the answers post no longer rewrites source to the API path')
    assert.equal(second.referrer, 'https://ref.example/post')
    assert.deepEqual(second.utm, { utm_source: 'newsletter' })
    assert.equal(second.createdAt, first.createdAt)
    assert.ok(second.updatedAt > first.createdAt)
    assert.equal(second.role, 'Engineer')
    assert.equal(second.priceBand, '100-299')
    assert.equal(second.position, 1)
  })

  test('a later re-join without answers erases nothing and writes nothing', async () => {
    await handler.handleJoin(p, { email: 'a@example.com', consent: true, source: '/audit' }, joinRequest())
    await handler.handleJoin(p, { email: 'a@example.com', consent: true, priceBand: '25-99', role: 'Founder' }, joinRequest())
    const before = fake.hashes.get('waitlist:p:signals').get('a@example.com')
    const writesBefore = kvCalls(fake, 'HSET').length

    const res = await handler.handleJoin(p, { email: 'a@example.com', consent: true, source: '/pricing' }, joinRequest())
    assert.equal(res.status, 200)
    assert.equal(res.body.position, 1)
    assert.equal(fake.hashes.get('waitlist:p:signals').get('a@example.com'), before)
    assert.equal(kvCalls(fake, 'HSET').length, writesBefore)
  })

  test('a partial update keeps the rest; blank and invalid values do not erase', async () => {
    await handler.handleJoin(p, { email: 'a@example.com', consent: true, role: 'Engineer', pain: 'Renewals', priceBand: '100-299' }, joinRequest())
    await handler.handleJoin(p, { email: 'a@example.com', consent: true, urgency: 'this-quarter', pain: '   ', priceBand: 'a million' }, joinRequest())
    const s = stored('a@example.com')
    assert.equal(s.urgency, 'this-quarter')
    assert.equal(s.role, 'Engineer')
    assert.equal(s.pain, 'Renewals')
    assert.equal(s.priceBand, '100-299')
  })

  test('a new answer replaces the stored one', async () => {
    await handler.handleJoin(p, { email: 'a@example.com', consent: true, priceBand: 'free-only' }, joinRequest())
    await handler.handleJoin(p, { email: 'a@example.com', consent: true, priceBand: '25-99' }, joinRequest())
    assert.equal(stored('a@example.com').priceBand, '25-99')
  })

  test('a re-join racing the answers post cannot put the older record back', async () => {
    await handler.handleJoin(p, { email: 'a@example.com', consent: true, source: '/audit' }, joinRequest())
    fake.respond = null
    globalThis.fetch = ((inner) => async (input, init) => {
      await sleep(Math.random() * 6)
      return inner(input, init)
    })(globalThis.fetch)
    await Promise.all([
      handler.handleJoin(p, { email: 'a@example.com', consent: true }, joinRequest()),
      handler.handleJoin(p, { email: 'a@example.com', consent: true, role: 'Engineer', priceBand: '100-299' }, joinRequest()),
      handler.handleJoin(p, { email: 'a@example.com', consent: true }, joinRequest()),
    ])
    const s = stored('a@example.com')
    assert.equal(s.role, 'Engineer')
    assert.equal(s.priceBand, '100-299')
    assert.equal(await store.getCount('p'), 1)
  })

  test('mergeSignal is a pure field-by-field merge', () => {
    const existing = { productId: 'p', email: 'a@example.com', role: 'Engineer', pain: 'x', source: '/audit', position: 3, createdAt: '2026-01-01T00:00:00.000Z', consent: true }
    const merged = handler.mergeSignal(existing, { priceBand: '300-999', role: undefined }, 3, '2026-02-01T00:00:00.000Z')
    assert.deepEqual(merged, { ...existing, name: undefined, urgency: undefined, alternative: undefined, priceBand: '300-999', updatedAt: '2026-02-01T00:00:00.000Z' })
  })
})

describe('personal data stays out of errors and logs', () => {
  const EMAIL = 'secret.person@example.com'
  const PAIN = 'my private reason'
  const realError = console.error
  let lines
  beforeEach(() => {
    lines = []
    // Render as the platform's log does: inspect() prints an Error with its stack, cause and own fields.
    console.error = (...args) => lines.push(format(...args))
    setEnv({ KV_REST_API_URL: 'https://kv.example', KV_REST_API_TOKEN: 'test-token', RESEND_API_KEY: 'resend-secret', RESEND_AUDIENCE_ID: 'aud' })
  })
  afterEach(() => {
    console.error = realError
    globalThis.fetch = realFetch
  })
  const clean = (text) => {
    for (const secret of [EMAIL, 'secret.person', PAIN, 'resend-secret', 'test-token']) assert.ok(!text.includes(secret), `"${secret}" leaked in: ${text}`)
  }
  const withResend = (respond) => {
    installFakeUpstash({ jitterMs: 0 })
    const kvFetch = globalThis.fetch
    globalThis.fetch = async (input, init) => (String(input).startsWith('https://api.resend.com/') ? respond() : kvFetch(input, init))
  }
  const join = () => handler.handleJoin(product('p'), { email: EMAIL, consent: true, pain: PAIN }, joinRequest())

  test('a Resend error is logged as status and error name, never its message', async () => {
    withResend(() => Response.json({ statusCode: 422, name: 'validation_error', message: `Invalid \`to\` field: ${EMAIL}` }, { status: 422 }))
    assert.equal((await join()).status, 200, 'the stored sign-up still succeeds')
    assert.deepEqual(lines, ['demand-capture: audience sync 422 for p: validation_error'])
  })

  test('a Resend reply that is not JSON, or puts the address in the name, is not repeated', async () => {
    for (const reply of [() => new Response(`<p>${EMAIL}</p>`, { status: 500 }), () => Response.json({ name: EMAIL }, { status: 400 })]) withResend(reply), await join()
    assert.equal(lines.length, 2)
    for (const line of lines) assert.match(line, /unnamed error$/)
    clean(lines.join('\n'))
  })

  test('a network failure is logged by kind, not by message', async () => {
    withResend(() => {
      throw new TypeError(`request for ${EMAIL} failed`, { cause: Object.assign(new Error(EMAIL), { code: 'ECONNRESET' }) })
    })
    await join()
    assert.deepEqual(lines, ['demand-capture: audience sync failed for p: TypeError ECONNRESET'])
  })

  test('a Redis error that quotes its arguments reaches a route log as its code only', async () => {
    for (const status of [200, 400]) {
      const fake = installFakeUpstash({ jitterMs: 0 })
      fake.respond = (cmd) => (cmd[0] === 'hset' ? Response.json({ error: `ERR unknown command, with args beginning with: '${EMAIL}' '${cmd[3]}'` }, { status }) : null)
      await assert.rejects(join(), (err) => {
        console.error('[waitlist] join failed', err) // what every route does with it
        assert.equal(err.message, `KV ${status} on HSET: ERR`)
        return true
      })
    }
    assert.equal(lines.length, 2)
    clean(lines.join('\n'))
  })

  test('Redis text with no code of the usual shape is dropped whole', async () => {
    installFakeUpstash({ jitterMs: 0 }).respond = () => Response.json({ error: EMAIL }, { status: 400 })
    await assert.rejects(store.getCount('p'), /^Error: KV 400 on GET: unnamed error$/)
  })
})

describe('honest counts', () => {
  afterEach(() => {
    globalThis.fetch = realFetch
  })

  test('below the threshold neither the count nor the seats left leave the server', async () => {
    setEnv({ KV_REST_API_URL: 'https://kv.example', KV_REST_API_TOKEN: 'test-token' })
    installFakeUpstash({ jitterMs: 0 })
    const p = product('p')
    await handler.handleJoin(p, { email: 'a@example.com', consent: true }, joinRequest())
    const joined = (await handler.handleJoin(p, { email: 'b@example.com', consent: true }, joinRequest())).body
    assert.equal(joined.position, 2, 'the person who joined still sees their own position')
    for (const body of [joined, (await handler.handleState(p)).body]) {
      assert.equal(body.count, null)
      assert.equal(body.publicCount, null)
      assert.equal(body.foundingSeatsLeft, null)
    }
  })

  test('at the threshold all three are real', async () => {
    setEnv({ KV_REST_API_URL: 'https://kv.example', KV_REST_API_TOKEN: 'test-token' })
    installFakeUpstash({ jitterMs: 0 })
    const p = product('p')
    for (const n of ['a', 'b', 'c']) await handler.handleJoin(p, { email: `${n}@example.com`, consent: true }, joinRequest())
    const state = (await handler.handleState(p)).body
    assert.equal(state.count, 3)
    assert.equal(state.publicCount, 3)
    assert.equal(state.foundingSeatsLeft, 47)
  })
})

const LIVE_URL = process.env.DEMAND_CAPTURE_TEST_KV_URL
const LIVE_TOKEN = process.env.DEMAND_CAPTURE_TEST_KV_TOKEN

describe('live store (real Lua)', { skip: !(LIVE_URL && LIVE_TOKEN) && 'set DEMAND_CAPTURE_TEST_KV_URL and _TOKEN to run' }, () => {
  const id = `dc-test-${randomBytes(4).toString('hex')}`
  const raw = async (command) => {
    const res = await realFetch(LIVE_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${LIVE_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(command),
    })
    return res.json()
  }
  beforeEach(() => {
    globalThis.fetch = realFetch
    setEnv({ UPSTASH_REDIS_REST_URL: LIVE_URL, UPSTASH_REDIS_REST_TOKEN: LIVE_TOKEN })
  })
  after(async () => {
    for (const suffix of ['count', 'positions', 'signals']) await raw(['del', `waitlist:${id}:${suffix}`])
    for (const suffix of ['count', 'positions', 'signals']) await raw(['del', `waitlist:${id}-legacy:${suffix}`])
  })

  test('concurrent joins: one position per address, count matches', async () => {
    const emails = Array.from({ length: 20 }, (_, i) => `u${i}@example.com`)
    const attempts = [...emails, ...emails, ...emails]
    const positions = await Promise.all(attempts.map((e) => store.claimPosition(id, e)))
    const byEmail = new Map()
    attempts.forEach((e, i) => {
      if (byEmail.has(e)) assert.equal(byEmail.get(e), positions[i], `${e} got two positions`)
      byEmail.set(e, positions[i])
    })
    assert.deepEqual([...byEmail.values()].sort((a, b) => a - b), Array.from({ length: 20 }, (_, i) => i + 1))
    assert.equal(await store.getCount(id), 20)
  })

  test('a legacy placeholder is replaced by the real script', async () => {
    await raw(['set', `waitlist:${id}-legacy:count`, '7'])
    await raw(['hset', `waitlist:${id}-legacy:positions`, 'a@example.com', 'pending'])
    assert.equal(await store.claimPosition(`${id}-legacy`, 'a@example.com'), 8)
    assert.equal(await store.claimPosition(`${id}-legacy`, 'a@example.com'), 8)
  })

  test('a real WRONGTYPE error envelope fails the call', async () => {
    await raw(['hset', `waitlist:${id}-wt:count`, 'f', 'v'])
    try {
      await assert.rejects(store.getCount(`${id}-wt`), /on GET: WRONGTYPE/)
    } finally {
      await raw(['del', `waitlist:${id}-wt:count`])
    }
  })

  test('merge round trip against the real store', async () => {
    const p = product(id)
    await handler.handleJoin(p, { email: 'm@example.com', consent: true, source: '/audit' }, joinRequest())
    await handler.handleJoin(p, { email: 'm@example.com', consent: true, priceBand: '100-299' }, joinRequest())
    await handler.handleJoin(p, { email: 'm@example.com', consent: true }, joinRequest())
    const s = await store.getSignal(id, 'm@example.com')
    assert.equal(s.source, '/audit')
    assert.equal(s.priceBand, '100-299')
  })
})
