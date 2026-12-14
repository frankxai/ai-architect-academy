import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'
import { GET, HEAD, OPTIONS } from '../../app/.well-known/api-catalog/route.ts'

const read = (rel) => fs.readFileSync(new URL(`../../${rel}`, import.meta.url), 'utf8')

test('RFC 9727 /.well-known/api-catalog serves GET, HEAD, and OPTIONS with required headers and targets', async () => {
  const getRes = GET()
  assert.equal(getRes.status, 200)
  assert.equal(
    getRes.headers.get('content-type'),
    'application/linkset+json; charset=utf-8; profile="https://www.rfc-editor.org/info/rfc9727"',
  )
  assert.equal(getRes.headers.get('x-content-type-options'), 'nosniff')
  assert.match(getRes.headers.get('link') ?? '', /rel="api-catalog"/)
  assert.match(getRes.headers.get('allow') ?? '', /GET, HEAD, OPTIONS/)

  const body = await getRes.json()
  assert.ok(Array.isArray(body.linkset) && body.linkset.length >= 1)
  const entry = body.linkset[0]
  const hrefs = [
    ...(entry['service-doc'] ?? []).map((x) => x.href),
    ...(entry['service-meta'] ?? []).map((x) => x.href),
    ...(entry.describedby ?? []).map((x) => x.href),
  ]
  assert.ok(hrefs.some((h) => h.endsWith('/llms.txt')), 'missing /llms.txt')
  assert.ok(hrefs.some((h) => h.endsWith('/sitemap.xml')), 'missing /sitemap.xml')
  assert.ok(hrefs.some((h) => h.endsWith('/agentic-web')), 'missing /agentic-web')

  const headRes = HEAD()
  assert.equal(headRes.status, 200)
  assert.equal(headRes.headers.get('content-type'), getRes.headers.get('content-type'))
  assert.equal(headRes.headers.get('x-content-type-options'), 'nosniff')
  assert.equal(await headRes.text(), '')

  const optRes = OPTIONS()
  assert.equal(optRes.status, 204)
  assert.equal(optRes.headers.get('allow'), 'GET, HEAD, OPTIONS')
  assert.equal(optRes.headers.get('x-content-type-options'), 'nosniff')
  assert.match(optRes.headers.get('link') ?? '', /rel="api-catalog"/)
})

test('/agentic-web public copy enforces guardrail vocabulary, WebMCP detection, and MCP card length', () => {
  const page = read('app/agentic-web/page.tsx')
  const checklist = read('components/AgenticWebChecklist.tsx')
  const combined = `${page}\n${checklist}`

  assert.doesNotMatch(combined, /\b(?:crew|lane|harness|gate|swarm)\b/i)
  assert.match(combined, /document\.modelContext \?\? navigator\.modelContext/)
  assert.match(combined, /href="\/worked-run"/)
  assert.match(combined, /href="\/adr"/)
  assert.match(combined, /href="\/curriculum"/)

  const mcpDescMatch = checklist.match(/"description":\s*"([^"]+)"/)
  assert.ok(mcpDescMatch, 'missing MCP Server Card description example')
  assert.ok(mcpDescMatch[1].length <= 90, `MCP card description exceeds 90 chars: ${mcpDescMatch[1].length}`)
})

test('/agentic-web is registered in sitemap.ts and llms.txt', () => {
  const sitemap = read('app/sitemap.ts')
  const llms = read('app/llms.txt/route.ts')
  assert.match(sitemap, /\/agentic-web/)
  assert.match(llms, /\/agentic-web/)
  assert.match(llms, /\/\.well-known\/api-catalog/)
})

test('AgenticWebChecklist baseline fails Vary: Accept and sums to 28/100', () => {
  const checklist = read('components/AgenticWebChecklist.tsx')
  const items = [...checklist.matchAll(/id:\s*'([^']+)'[\s\S]*?points:\s*(\d+)[\s\S]*?baselinePassed:\s*(true|false)/g)]
  assert.equal(items.length, 6, 'expected 6 pillars in AgenticWebChecklist.tsx')

  const byId = Object.fromEntries(items.map(([, id, pts, base]) => [id, { points: Number(pts), baseline: base === 'true' }]))
  assert.equal(byId['vary-accept']?.baseline, false, 'vary-accept must fail in baseline preset')

  const totalPoints = Object.values(byId).reduce((sum, x) => sum + x.points, 0)
  const baselineScore = Object.values(byId).reduce((sum, x) => sum + (x.baseline ? x.points : 0), 0)
  assert.equal(totalPoints, 100)
  assert.equal(baselineScore, 28)

  assert.match(checklist, /qMarkdown > 0 && qMarkdown >= qHtml/)
})

test('pattern doc Accept ;q= quality negotiation helper honors q=0 and q preferences', () => {
  const md = fs.readFileSync(new URL('../../../01-design-patterns/agentic-web-architecture-pattern.md', import.meta.url), 'utf8')
  assert.match(md, /qMarkdown > 0 && qMarkdown >= qHtml/)
  assert.doesNotMatch(md, /https:\/\/aiarchitectacademy\.com\/agentic-web\b/)
})
