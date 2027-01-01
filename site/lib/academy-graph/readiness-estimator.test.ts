import test from 'node:test'
import assert from 'node:assert/strict'
import { estimateArchitecturePlan, parseMonthlyRequests } from './readiness-estimator.ts'

test('estimateArchitecturePlan produces grounded ADR Markdown, tradeoffs, assumptions, and studio transitions', () => {
  const swarm = estimateArchitecturePlan({
    workload: 'code-worker-swarm',
    latencyTier: 'async-batch',
    compliance: 'strict-human-gate',
    monthlyRequests: 2500,
  })

  assert.equal(swarm.schema, 'ai_architect_academy.adr_estimate.v1')
  assert.equal(swarm.recommendedTrack, 'Stage 03 Tool and authority model -> Stage 04 Eval harness')
  assert.equal(swarm.monthlyRequests, 2500)
  assert.ok(swarm.estimatedTokenEnvelope.monthlyTokens > 0)
  assert.match(swarm.authorityModel, /human approval gate/i)
  assert.ok(swarm.tradeoffs.length >= 2)
  assert.ok(swarm.planningAssumptions.length >= 3)
  assert.equal(swarm.studioTransitions.some((s) => s.href === '/studio'), true)
  assert.equal(swarm.studioTransitions.some((s) => s.href === '/rooms'), true)
  assert.match(swarm.markdownAdr, /## Architectural Trade-offs/)
  const parsed = JSON.parse(swarm.json)
  assert.equal(parsed.workload, 'code-worker-swarm')
  assert.equal(parsed.risks.length, 2)
})

test('estimateArchitecturePlan clamps invalid or negative request counts safely', () => {
  const clamped = estimateArchitecturePlan({
    workload: 'copilot-rag',
    monthlyRequests: -50,
  })
  assert.equal(clamped.monthlyRequests, 1000)
  assert.equal(clamped.estimatedTokenEnvelope.monthlyTokens, 1000 * 4200)
})

test('typing 20000 digit by digit ends at 20000, and unfinished or out-of-range text is never corrected', () => {
  const typed = [...'20000'].map((_, i, all) => parseMonthlyRequests(all.slice(0, i + 1).join('')))
  assert.deepEqual(typed, [null, null, 200, 2000, 20000])
  assert.equal(parseMonthlyRequests('250'), 250)
  assert.equal(parseMonthlyRequests('10000000'), 10_000_000)
  for (const text of ['', '99', '10000001', '1e5', '100.5', '-500']) assert.equal(parseMonthlyRequests(text), null, text)
})
