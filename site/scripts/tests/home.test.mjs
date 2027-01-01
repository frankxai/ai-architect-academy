import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { answerBlock, answerDataModule, jsonLdGraph, renderAiCatalog } from '../../ax/render/index.mjs'

const read = path => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8')
const academy = JSON.parse(read('ax/site.json'))
const home = read('app/page.tsx')
const hero = home.slice(home.indexOf('<section'), home.indexOf('</section>'))

test('the first screen gives the audience, outcome, published terms and two working destinations', () => {
  const { html, text } = answerBlock(academy)
  assert.match(hero.replace(/<[^>]+>/g, ''), /Learn to design AI systems for production/)
  assert.equal(hero.match(/<AxAnswerBlock\b/g)?.length, 1)
  assert.equal(home.match(/<AxAnswerBlock\b/g)?.length, 1)
  assert.match(text, /six-week live course for software engineers who already call a model API/i)
  assert.match(text, /one agent system.*ready to deploy/i)
  assert.match(text, /founding cohort.*25 seats.*€1,450.*standard price.*€2,250/i)
  assert.match(text, /Dates are not set\./)
  assert.match(html, /id="agent-answer"/)
  for (const phrase of ['€1,450', '€2,250', '25 seats']) {
    assert.equal((home + text).split(phrase).length - 1, 1, phrase)
  }
  assert.match(hero, /href="#waitlist" className="btn btn-primary">\s*Join the cohort waitlist/)
  assert.match(home, /id="waitlist"[^]*<Waitlist\b/)
  assert.match(hero, /href="\/adr#worked" className="btn btn-quiet">\s*Read a sample architecture decision/)
  assert.match(read('app/adr/page.tsx'), /id="worked"/)
})

test('the example comes before the stages, free resources, live course, terms and waitlist', () => {
  const order = ['hero', 'outcome', 'gift', 'shape', 'today', 'team-title', 'who', 'faq', 'waitlist-title']
  assert.deepEqual([...home.matchAll(/<section\b[^>]*aria-labelledby="([^"]+)"/g)].map(m => m[1]), order)
  assert.match(home, /project\.stages\.map/)
  assert.match(home, /href="\/curriculum#sec-labs"/)
  assert.match(home, /href="\/curriculum#sec-patterns"/)
  assert.match(home, /href="#agent-answer"/)
  assert.match(home, /academy\.faq\.map/)
  assert.match(academy.faq.map(f => f.a).join(' '), /prompting.*certification/)
})

test('metadata, discovery routes and generated files agree with the course facts', () => {
  assert.equal(read('ax/answer.html').trim(), answerBlock(academy).html)
  assert.equal(read('components/ax/ax-data.ts').trim(), answerDataModule(academy).trim())
  assert.deepEqual(JSON.parse(read('ax/jsonld.json')), jsonLdGraph(academy))
  assert.deepEqual(JSON.parse(read('public/.well-known/ai-catalog.json')), renderAiCatalog(academy))
  assert.match(read('app/layout.tsx'), /description: academy\.oneLiner/)
  assert.match(read('app/llms.txt/route.ts'), /academy\.answer\.what.*academy\.pricing\.note.*academy\.answer\.limits/)
  for (const path of [
    'app/page.tsx', 'app/layout.tsx', 'app/start/page.tsx', 'app/adr/page.tsx',
    'app/agents.md/route.ts', 'app/llms.txt/route.ts', 'public/.well-known/agent.json',
    'ax/site.json', 'ax/answer.html', 'ax/jsonld.json', 'components/ax/ax-data.ts',
    'public/.well-known/ai-catalog.json', 'components/Waitlist.tsx', 'lib/demand-capture/WaitlistForm.tsx',
  ]) {
    assert.doesNotMatch(read(path).replace(/\s+/g, ' '),
      /nobody teaches|no (?:public )?(?:checkout, )?price\b|(?:founding|first) fifty|decide both|set the price|one competency granted|Q1 2027/i, path)
  }
})
