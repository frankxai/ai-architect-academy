import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import test from 'node:test'
import { callRoute, fromExport, PUBLIC_HTML, redirectFor, withSiteHeaders } from '../../cloudflare/respond.ts'
import config from '../../next.config.ts'

const redirect = async (address) => {
  const response = await redirectFor(new URL(address), config)
  return response && [response.status, response.headers.get('location')]
}

test('hosts and slashes redirect with 308 and keep the path and query', async () => {
  assert.deepEqual(await redirect('https://www.aiarchitectacademy.com/adr?a=1'), [308, 'https://aiarchitectacademy.com/adr?a=1'])
  assert.deepEqual(await redirect('https://www.aiarchitect.community/'), [308, 'https://aiarchitectacademy.com/'])
  assert.deepEqual(await redirect('https://aiarchitect.community/path/x'), [308, 'https://aiarchitectacademy.com/path/x'])
  assert.deepEqual(await redirect('https://aiarchitectacademy.com/api/waitlist/?a=1'), [308, '/api/waitlist?a=1'])
  assert.deepEqual(await redirect('https://aiarchitectacademy.com//evil.test/'), [308, '/evil.test'])
  for (const address of ['https://aiarchitectacademy.com/', 'https://aiarchitectacademy.com/adr', 'https://aiarchitect.community.evil.test/']) {
    assert.equal(await redirect(address), null)
  }
})

test('every answer carries the headers from next.config.ts and HSTS', async () => {
  const { headers, status } = await withSiteHeaders(new Response('x', { status: 404 }), config)
  assert.equal(status, 404)
  for (const rule of await config.headers()) for (const { key, value } of rule.headers) assert.equal(headers.get(key), value)
  assert.equal(headers.get('strict-transport-security'), 'max-age=63072000')
})

test('a route answers other methods as Next does', async () => {
  const call = (route, method) => callRoute(route, new Request('https://a.test/', { method }))
  const GET = () => new Response('body', { headers: { 'x-a': '1' } })
  const head = await call({ GET }, 'HEAD')
  assert.deepEqual([head.status, head.headers.get('x-a'), await head.text()], [200, '1', ''])
  assert.equal((await call({ GET, fixed: true }, 'OPTIONS')).status, 405)
  const options = await call({ GET, POST: GET }, 'OPTIONS')
  assert.deepEqual([options.status, options.headers.get('allow')], [204, 'GET, HEAD, OPTIONS, POST'])
  assert.equal((await call({ GET }, 'POST')).status, 405)
})

test('pages, files and the 404 page come from the export', async () => {
  const files = { '/index.html': 'home', '/adr.html': 'adr', '/404.html': 'missing', '/solution-kit/index.html': 'kit', '/opengraph-image': 'png' }
  const assets = { fetch: async (request) => {
    const text = files[new URL(request.url).pathname]
    return new Response(text ?? null, { status: text ? 200 : 404 })
  } }
  const get = async (path, method = 'GET') => {
    const response = await fromExport(new Request(`https://a.test${path}`, { method }), new URL(`https://a.test${path}`), assets)
    return [response.status, await response.text()]
  }
  assert.deepEqual(await get('/'), [200, 'home'])
  assert.deepEqual(await get('/adr'), [200, 'adr'])
  assert.deepEqual(await get('/solution-kit/index.html'), [200, 'kit'])
  for (const path of ['/nope', '/adr.html', '/404', '/404.html', '/_not-found', '/index']) assert.deepEqual(await get(path), [404, 'missing'])
  assert.equal((await get('/adr', 'POST'))[0], 405)
  assert.equal((await get('/nope', 'POST'))[0], 404)
})

test('every HTML document in public/ is one the Worker serves by its full name', () => {
  const documents = readdirSync(new URL('../../public', import.meta.url), { recursive: true }).filter((file) => file.endsWith('.html'))
  assert.ok(documents.length > 0)
  for (const file of documents) assert.match(`/${file.replaceAll('\\', '/')}`, PUBLIC_HTML)
})
