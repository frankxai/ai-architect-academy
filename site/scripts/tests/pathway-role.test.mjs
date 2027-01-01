import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PATHWAY_ROLE, PATHWAY_SUMMARY } from '../../lib/pathway-role.ts'

const json = (path) => JSON.parse(readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8'))

test('the JSON surfaces word the academy role as lib/pathway-role.ts does', () => {
  const site = json('ax/site.json')
  assert.equal(site.oneLiner, `${PATHWAY_SUMMARY}.`)
  assert.ok(site.answer.what.startsWith(PATHWAY_ROLE))
  assert.ok(json('public/.well-known/agent.json').description.startsWith(PATHWAY_SUMMARY))
})
