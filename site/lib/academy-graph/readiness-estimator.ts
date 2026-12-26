import { projectProductionAgentSystems } from './production-agent-systems.ts'

export type ArchitectureWorkload = 'copilot-rag' | 'code-worker-swarm' | 'regulated-workflow'
export type LatencyTier = 'interactive-under-2s' | 'async-batch'
export type ComplianceBoundary = 'standard' | 'eu-residency-pii' | 'strict-human-gate'

export interface ArchitectureEstimateInput {
  workload?: ArchitectureWorkload
  latencyTier?: LatencyTier
  compliance?: ComplianceBoundary
  monthlyRequests?: number
}

export interface StudioTransition {
  label: string
  href: string
  purpose: string
}

export interface ArchitectureEstimate {
  schema: 'ai_architect_academy.adr_estimate.v1'
  workload: ArchitectureWorkload
  latencyTier: LatencyTier
  compliance: ComplianceBoundary
  patternName: string
  authorityModel: string
  evalGate: string
  recommendedTrack: string
  monthlyRequests: number
  estimatedTokenEnvelope: {
    avgTokensPerRequest: number
    monthlyTokens: number
  }
  tradeoffs: string[]
  planningAssumptions: string[]
  studioTransitions: StudioTransition[]
  risks: string[]
  markdownAdr: string
  json: string
}

function canonicalStageLabel(stageId: string): string {
  const stage = projectProductionAgentSystems.stages.find((s) => s.id === stageId)
  if (!stage) {
    throw new Error(`Missing canonical academy stage: ${stageId}`)
  }
  return `Stage ${String(stage.ordinal).padStart(2, '0')} ${stage.title}`
}

const PATTERN_BY_WORKLOAD: Record<
  ArchitectureWorkload,
  {
    patternName: string
    recommendedTrack: string
    avgTokensPerRequest: number
    tradeoffs: string[]
    risks: string[]
  }
> = {
  'copilot-rag': {
    patternName: 'Bounded Retrieval + Citation-Locked Synthesizer',
    recommendedTrack: `${canonicalStageLabel('stage:system-brief')} -> ${canonicalStageLabel('stage:architecture-decision')}`,
    avgTokensPerRequest: 4200,
    tradeoffs: [
      'Lower retrieval top-k improves determinism and token predictability at the cost of narrower multi-hop recall.',
      'Requiring source-span citations rejects ungrounded answers early instead of allowing fluent guesswork.',
    ],
    risks: [
      'Unbounded vector chunks bloat context cost without improving citation accuracy.',
      'Missing source-span attribution turns retrieval errors into silent product regressions.',
    ],
  },
  'code-worker-swarm': {
    patternName: 'Scoped Maker Worker + Cross-Vendor Checker Gate',
    recommendedTrack: `${canonicalStageLabel('stage:tool-authority-model')} -> ${canonicalStageLabel('stage:eval-harness')}`,
    avgTokensPerRequest: 14500,
    tradeoffs: [
      'Cross-vendor verification roughly doubles pre-merge inference calls but breaks single-model blind spots.',
      'Isolated worktree leases prevent concurrent branch collisions at the expense of serialized PR integration.',
    ],
    risks: [
      'Self-reviewing workers approve style-matched defects unless an isolated checker verifies the exact SHA.',
      'Unbounded tool schemas inflate per-turn tokens; group tools behind scoped meta-tools.',
    ],
  },
  'regulated-workflow': {
    patternName: 'Deterministic Policy Pre-Check + Auditable State Ledger',
    recommendedTrack: `${canonicalStageLabel('stage:architecture-decision')} -> ${canonicalStageLabel('stage:eval-harness')}`,
    avgTokensPerRequest: 6800,
    tradeoffs: [
      'Deterministic policy gates add sub-50ms pre-flight checks in exchange for blocking unverified external mutations.',
      'Hashing PII before telemetry logging protects residency compliance while keeping aggregate debugging possible.',
    ],
    risks: [
      'Side-effecting actions executed before schema validation cannot be rolled back cleanly.',
      'PII logged in unredacted traces leaks across debugging and eval datasets.',
    ],
  },
}

export const MIN_MONTHLY_REQUESTS = 100
export const MAX_MONTHLY_REQUESTS = 10_000_000

/** The typed text as a number, or null while it is not a whole number in range. Never corrects the text. */
export function parseMonthlyRequests(text: string): number | null {
  if (!/^\d+$/.test(text.trim())) return null
  const value = Number(text)
  return value >= MIN_MONTHLY_REQUESTS && value <= MAX_MONTHLY_REQUESTS ? value : null
}

function clampRequests(raw: number | undefined): number {
  if (typeof raw !== 'number' || !Number.isFinite(raw) || raw <= 0) return 1000
  return Math.min(MAX_MONTHLY_REQUESTS, Math.floor(raw))
}

export function estimateArchitecturePlan(
  input: ArchitectureEstimateInput,
): ArchitectureEstimate {
  const workload: ArchitectureWorkload =
    input.workload && input.workload in PATTERN_BY_WORKLOAD ? input.workload : 'copilot-rag'
  const latencyTier: LatencyTier =
    input.latencyTier === 'async-batch' ? 'async-batch' : 'interactive-under-2s'
  const compliance: ComplianceBoundary =
    input.compliance &&
    (input.compliance === 'standard' ||
      input.compliance === 'eu-residency-pii' ||
      input.compliance === 'strict-human-gate')
      ? input.compliance
      : 'standard'

  const monthlyRequests = clampRequests(input.monthlyRequests)
  const spec = PATTERN_BY_WORKLOAD[workload]

  const authorityModel =
    compliance === 'strict-human-gate'
      ? 'Read-only autonomous preparation; explicit human approval gate required before external writes or spend.'
      : compliance === 'eu-residency-pii'
        ? 'Regional tenant isolation with hashed buyer identifiers and zero raw PII in model evals.'
        : 'Least-privilege scoped tokens per job with hard per-run cost and iteration ceilings.'

  const evalGate =
    latencyTier === 'interactive-under-2s'
      ? 'Fast pre-merge deterministic regression suite + latency budget probe (benchmark on staging hardware).'
      : 'Offline cross-model rubric evaluation + SHA-256 artifact checksum verification before release.'

  const monthlyTokens = monthlyRequests * spec.avgTokensPerRequest

  const planningAssumptions = [
    `Order-of-magnitude planning envelope (~${spec.avgTokensPerRequest.toLocaleString('en-US')} avg tokens/request), not a vendor pricing quote or latency SLA.`,
    'Benchmark actual prompt cache hit ratios and model p95 latency inside /studio before committing production traffic.',
    latencyTier === 'interactive-under-2s'
      ? 'Interactive path assumes streaming first token + deterministic schema validation outside the critical render loop.'
      : 'Async path decouples multi-step evals onto queued workers with hard per-job spend caps.',
  ]

  const studioTransitions: StudioTransition[] = [
    {
      label: 'Open Architecture Studio',
      href: '/studio',
      purpose: 'Map authority boundaries and component contracts visually.',
    },
    {
      label: 'Enter Practice Rooms',
      href: '/rooms',
      purpose: 'Draft the system brief and pressure-test failure scenarios.',
    },
    {
      label: 'Follow Curriculum Path',
      href: '/path',
      purpose: 'Step through the 9 evidence-gated architecture stages.',
    },
  ]

  const markdownAdr = [
    `# Architecture Decision Record Draft: ${spec.patternName}`,
    ``,
    `- **Schema:** \`ai_architect_academy.adr_estimate.v1\``,
    `- **Workload Profile:** ${workload}`,
    `- **Latency Target:** ${latencyTier}`,
    `- **Compliance Boundary:** ${compliance}`,
    `- **Estimated Token Envelope:** ${monthlyRequests.toLocaleString('en-US')} req/mo x ~${spec.avgTokensPerRequest.toLocaleString('en-US')} tokens = ~${monthlyTokens.toLocaleString('en-US')} tokens/mo`,
    ``,
    `## Authority & Control Model`,
    authorityModel,
    ``,
    `## Release Evaluation Gate`,
    evalGate,
    ``,
    `## Architectural Trade-offs`,
    ...spec.tradeoffs.map((t) => `- ${t}`),
    ``,
    `## Planning Assumptions`,
    ...planningAssumptions.map((a) => `- ${a}`),
    ``,
    `## Key Failure Modes to Guard First`,
    ...spec.risks.map((risk) => `- ${risk}`),
    ``,
    `## Academy Track & Studio Transitions`,
    `- **Recommended track:** ${spec.recommendedTrack}`,
    ...studioTransitions.map((s) => `- **${s.label}** (\`${s.href}\`): ${s.purpose}`),
    ``,
  ].join('\n')

  const payload = {
    schema: 'ai_architect_academy.adr_estimate.v1' as const,
    workload,
    latencyTier,
    compliance,
    patternName: spec.patternName,
    authorityModel,
    evalGate,
    recommendedTrack: spec.recommendedTrack,
    monthlyRequests,
    estimatedTokenEnvelope: {
      avgTokensPerRequest: spec.avgTokensPerRequest,
      monthlyTokens,
    },
    tradeoffs: spec.tradeoffs,
    planningAssumptions,
    studioTransitions,
    risks: spec.risks,
  }

  return {
    ...payload,
    markdownAdr,
    json: JSON.stringify(payload, null, 2),
  }
}
