import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'
import { GET, HEAD, OPTIONS } from '../../app/.well-known/api-catalog/route.ts'

const read = (rel) => fs.readFileSync(new URL(`../../${rel}`, import.meta.url), 'utf8')
const readPattern = () =>
  fs.readFileSync(new URL('../../../01-design-patterns/agentic-web-architecture-pattern.md', import.meta.url), 'utf8')

function githubHeadingSlug(headingLine) {
  return (
    '#' +
    headingLine
      .replace(/^#+\s+/, '')
      .replace(/`/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/ /g, '-')
  )
}

test('RFC 9727 /.well-known/api-catalog serves GET, HEAD, and OPTIONS with API item links and anchors', async () => {
  const getRes = GET()
  assert.equal(getRes.status, 200)
  assert.equal(
    getRes.headers.get('content-type'),
    'application/linkset+json; charset=utf-8; profile="https://www.rfc-editor.org/info/rfc9727"',
  )
  assert.equal(getRes.headers.get('x-content-type-options'), 'nosniff')
  assert.match(getRes.headers.get('link') ?? '', /rel="api-catalog"/)
  assert.match(getRes.headers.get('link') ?? '', /rel="item"/)
  assert.match(getRes.headers.get('allow') ?? '', /GET, HEAD, OPTIONS/)

  const body = await getRes.json()
  assert.ok(Array.isArray(body.linkset) && body.linkset.length >= 2)
  const catalogEntry = body.linkset[0]
  const itemHrefs = (catalogEntry.item ?? []).map((x) => x.href)
  assert.ok(itemHrefs.some((h) => h.endsWith('/.well-known/academy.json')), 'missing /.well-known/academy.json item')
  assert.ok(itemHrefs.some((h) => h.endsWith('/.well-known/academy-sources.json')), 'missing /.well-known/academy-sources.json item')
  assert.ok(itemHrefs.some((h) => h.endsWith('/api/waitlist')), 'missing /api/waitlist item')

  const anchors = body.linkset.map((entry) => entry.anchor)
  assert.ok(anchors.some((a) => a.endsWith('/.well-known/academy.json')), 'missing API-specific anchor for /.well-known/academy.json')

  const headRes = HEAD()
  assert.equal(headRes.status, 200)
  assert.equal(await headRes.text(), '')

  const optRes = OPTIONS()
  assert.equal(optRes.status, 204)
  assert.equal(optRes.headers.get('allow'), 'GET, HEAD, OPTIONS')
})

test('/agentic-web links to canonical pattern source, obeys vocabulary rules, and resolves all 6 GitHub heading slugs', () => {
  const page = read('app/agentic-web/page.tsx')
  const checklist = read('components/AgenticWebChecklist.tsx')
  const md = readPattern()
  const combined = `${page}\n${checklist}`

  assert.doesNotMatch(combined, /\b(?:crew|lane|harness|gate|swarm)\b/i)
  assert.match(combined, /01-design-patterns\/agentic-web-architecture-pattern\.md/)
  assert.doesNotMatch(combined, /\b96\/100\b/, 'no artificial 96/100 score cap')

  const mdSlugs = new Set(
    md
      .split(/\r?\n/)
      .filter((line) => /^###\s+Pillar\s+\d/.test(line))
      .map(githubHeadingSlug),
  )
  assert.equal(mdSlugs.size, 6, 'expected 6 Pillar headings in pattern markdown')

  const checklistAnchors = [...checklist.matchAll(/sectionAnchor:\s*\r?\n?\s*'([^']+)'/g)].map((m) => m[1])
  assert.equal(checklistAnchors.length, 6, 'expected 6 sectionAnchors in AgenticWebChecklist.tsx')
  for (const anchor of checklistAnchors) {
    assert.ok(mdSlugs.has(anchor), `sectionAnchor ${anchor} does not match any Pillar heading slug in pattern markdown (${[...mdSlugs].join(', ')})`)
  }

  // Pillars 3 and 5 are not deployed on aiarchitectacademy.com and must be marked implementedOnThisSite: false
  assert.match(checklist, /id:\s*'sep2127-mcp-card'[\s\S]*?implementedOnThisSite:\s*false/)
  assert.match(checklist, /id:\s*'composable-registry'[\s\S]*?implementedOnThisSite:\s*false/)
})

test('/agentic-web is registered in sitemap.ts and llms.txt', () => {
  const sitemap = read('app/sitemap.ts')
  const llms = read('app/llms.txt/route.ts')
  assert.match(sitemap, /\/agentic-web/)
  assert.match(llms, /\/agentic-web/)
  assert.match(llms, /\/\.well-known\/api-catalog/)
})

test('canonical pattern doc labels synthetic fixture honestly and enforces RFC 9110 wildcard specificity & plain-JSON state', () => {
  const md = readPattern()
  assert.match(md, /synthetic rubric walkthrough/i)
  assert.doesNotMatch(md, /typically around \*\*28\/100\*\*/i)
  assert.match(md, /resolveMediaQuality/)
  assert.match(md, /prefersMarkdown/)
  assert.match(md, /assertPlainJsonValue/)
  assert.match(md, /Promise\.allSettled\(pending\)/)
  assert.doesNotMatch(md, /https:\/\/aiarchitectacademy\.com\/agentic-web\b/)

  const mcpDescMatch = md.match(/"description":\s*"(Read-only[^"]+)"/)
  assert.ok(mcpDescMatch, 'missing MCP Server Card description in pattern markdown')
  assert.ok(mcpDescMatch[1].length <= 90, `MCP card description exceeds 90 chars: ${mcpDescMatch[1].length}`)
})
