import test from 'node:test'
import assert from 'node:assert/strict'
import { estimateArchitecturePlan } from './readiness-estimator.ts'

test('estimateArchitecturePlan produces grounded ADR Markdown and JSON across workloads', () => {
  const swarm = estimateArchitecturePlan({
    workload: 'code-worker-swarm',
    latencyTier: 'async-batch',
    compliance: 'strict-human-gate',
    monthlyRequests: 2500,
  })

  assert.equal(swarm.schema, 'ai_architect_academy.adr_estimate.v1')
  assert.equal(swarm.monthlyRequests, 2500)
  assert.ok(swarm.estimatedTokenEnvelope.monthlyTokens > 0)
  assert.match(swarm.authorityModel, /human approval gate/i)
  assert.match(swarm.markdownAdr, /Architecture Decision Record Draft:/)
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
