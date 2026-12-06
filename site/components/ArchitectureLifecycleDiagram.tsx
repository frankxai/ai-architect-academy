'use client'

import { useState, type CSSProperties } from 'react'
import Link from 'next/link'

interface StageNode {
  readonly id: string
  readonly ordinal: string
  readonly label: string
  readonly artifact: string
  readonly pathSlug: string
  readonly seam: 'shape' | 'decision' | 'boundary' | 'proof'
  readonly gateRule: string
  readonly irreversibleCost: string
  readonly x: number
}

const STAGES: readonly StageNode[] = [
  {
    id: 'frame',
    ordinal: '01',
    label: 'frame',
    artifact: '00-frame.md',
    pathSlug: 'system-brief',
    seam: 'shape',
    gateRule: 'Requires one job, explicit non-goals, and an observable kill criterion before any build starts.',
    irreversibleCost: 'Without a kill criterion, teams keep tuning prompts for a job that has no measurable failure bar.',
    x: 68,
  },
  {
    id: 'discover',
    ordinal: '02',
    label: 'discover',
    artifact: '01-discovery.md',
    pathSlug: 'incident-simulation',
    seam: 'shape',
    gateRule: 'Red gate if assumptions remain unmarked or telemetry sources cannot be named.',
    irreversibleCost: 'Unverified data-freshness or volume assumptions invalidate retrieval and latency math downstream.',
    x: 164,
  },
  {
    id: 'flow',
    ordinal: '03',
    label: 'flow',
    artifact: '02-user-flows.md',
    pathSlug: 'tool-authority-model',
    seam: 'boundary',
    gateRule: 'Requires refusal paths, escalation to a person, and bounded tool permissions.',
    irreversibleCost: 'Adding human approval after agents hold shared write credentials forces re-architecting every tool.',
    x: 260,
  },
  {
    id: 'decide',
    ordinal: '04',
    label: 'decide',
    artifact: 'SYSTEM.md · adr/',
    pathSlug: 'architecture-decision',
    seam: 'decision',
    gateRule: 'Every expensive plane choice is MADE or OPEN with rejected alternatives and a dated revisit trigger.',
    irreversibleCost: 'Scattered model SDK imports and unowned planes cannot share budgets, fallbacks, or traces.',
    x: 356,
  },
  {
    id: 'cost',
    ordinal: '05',
    label: 'cost',
    artifact: '04-roi.md',
    pathSlug: 'cost-model',
    seam: 'decision',
    gateRule: 'Red gate if per-unit inference cost or runaway-spend ceiling is missing or undated.',
    irreversibleCost: 'Monthly invoice alerts arrive days after an unbounded retry loop burns the budget.',
    x: 452,
  },
  {
    id: 'secure',
    ordinal: '06',
    label: 'secure',
    artifact: '05-trust-boundary.md',
    pathSlug: 'threat-model',
    seam: 'boundary',
    gateRule: 'Red gate if untrusted retrieved text or tool output can enter system instructions.',
    irreversibleCost: 'Trust-boundary leaks require isolating every data-to-instruction seam across prompts and tools.',
    x: 548,
  },
  {
    id: 'prove',
    ordinal: '07',
    label: 'prove',
    artifact: '06-evals/',
    pathSlug: 'eval-harness',
    seam: 'proof',
    gateRule: 'Golden, refusal, and injection suites run separately from prompts; a single regression stops release.',
    irreversibleCost: 'Shipping without locked refusal evals leaves regressions to be discovered by customers.',
    x: 644,
  },
  {
    id: 'operate',
    ordinal: '08',
    label: 'operate',
    artifact: '07-runbook.md',
    pathSlug: 'deployment',
    seam: 'proof',
    gateRule: 'Red gate if rollback steps or restore commands have no recorded dry-run exit code.',
    irreversibleCost: 'Untested runbooks fail during live incidents when model providers or indexes degrade.',
    x: 740,
  },
  {
    id: 'verify',
    ordinal: '09',
    label: 'verify',
    artifact: 'receipts/',
    pathSlug: 'portfolio-proof',
    seam: 'proof',
    gateRule: 'Fresh-context verifier re-derives every file:line pointer independently before release.',
    irreversibleCost: 'Self-attestation hides blind spots; independent verification catches ungrounded claims.',
    x: 836,
  },
] as const

const SEAM_LABELS: Record<StageNode['seam'], string> = {
  shape: 'Scope & discovery',
  decision: 'Irreversible decision seam',
  boundary: 'Authority & trust boundary',
  proof: 'Fail-closed verification',
}

export function ArchitectureLifecycleDiagram() {
  const [selectedId, setSelectedId] = useState<string>('decide')
  const active = STAGES.find((s) => s.id === selectedId) ?? STAGES[3]

  return (
    <div
      className="bp-frame bp-corners bp-grid-bg mt-10 rounded-lg"
      role="region"
      aria-label="Nine-stage AI architecture decision and verification diagram"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="eyebrow">
          System diagram · <span className="mono">/architect</span> 9-stage gate sequence
        </p>
        <p className="mono text-xs" style={{ color: 'var(--ink-3)' }}>
          Red gate = fail-closed stop · click any stage
        </p>
      </div>

      {/* Authored SVG Diagram */}
      <div className="mt-4 overflow-hidden rounded border bg-[#f6f3ec]" style={{ borderColor: 'var(--rule)' }}>
        <svg
          viewBox="0 0 904 205"
          className="block h-auto w-full"
          role="img"
          aria-label="Nine-stage architecture flow from frame through discover, flow, decide, cost, secure, prove, operate, and verify, with fail-closed red gate return path"
        >
          {/* Drafting register border ticks */}
          <g stroke="rgba(22,23,29,0.16)" strokeWidth="1">
            <line x1="20" y1="20" x2="884" y2="20" strokeDasharray="3 5" />
            <line x1="20" y1="184" x2="884" y2="184" strokeDasharray="3 5" />
          </g>

          {/* Upper classification brackets */}
          <g fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="9.5" fill="#6b6e7a">
            <text x="68" y="36" textAnchor="middle">I. SHAPE</text>
            <text x="356" y="36" textAnchor="middle" fill="#14287f" fontWeight="600">II. DECIDE &amp; BOUND</text>
            <text x="740" y="36" textAnchor="middle">III. PROVE &amp; VERIFY</text>
          </g>

          {/* Main continuous spine hairline (CSS stroke-dashoffset reveal) */}
          <line
            x1="68"
            y1="96"
            x2="836"
            y2="96"
            stroke="#16171d"
            strokeWidth="1.75"
            className="bp-svg-draw"
            style={{ '--bp-len': 780 } as CSSProperties}
          />

          {/* Fail-closed return arc from verify (09) & prove (07) back to decide (04) */}
          <path
            d="M 836 126 C 836 168, 356 168, 356 126"
            fill="none"
            stroke="#9b2c1f"
            strokeWidth="1.35"
            strokeDasharray="5 4"
            className="bp-svg-draw bp-svg-draw-delay-1"
            style={{ '--bp-len': 560 } as CSSProperties}
          />
          <polygon points="356,122 351,131 361,131" fill="#9b2c1f" />
          <rect x="520" y="149" width="152" height="16" rx="3" fill="#f5d9d3" />
          <text
            x="596"
            y="160"
            textAnchor="middle"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            fontSize="9.5"
            fontWeight="600"
            fill="#9b2c1f"
          >
            RED GATE STOPS RELEASE
          </text>

          {/* Active stage drop indicator */}
          <line
            x1={active.x}
            y1="44"
            x2={active.x}
            y2="74"
            stroke="#1f3bd6"
            strokeWidth="1.75"
            className="bp-svg-draw bp-svg-draw-delay-2"
            style={{ '--bp-len': 32 } as CSSProperties}
          />

          {/* 9 Stage Nodes */}
          {STAGES.map((stage) => {
            const isSelected = stage.id === active.id
            const isDecisionSeam = stage.seam === 'decision' || stage.seam === 'boundary'
            return (
              <g
                key={stage.id}
                transform={`translate(${stage.x}, 96)`}
                onClick={() => setSelectedId(stage.id)}
                style={{ cursor: 'pointer' }}
              >
                <rect
                  x="-38"
                  y="-22"
                  width="76"
                  height="44"
                  rx="6"
                  fill={isSelected ? '#14287f' : '#ffffff'}
                  stroke={isSelected ? '#1f3bd6' : isDecisionSeam ? '#14287f' : 'rgba(22,23,29,0.28)'}
                  strokeWidth={isSelected ? '2' : '1.25'}
                />
                <text
                  x="0"
                  y="-5"
                  textAnchor="middle"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  fontSize="9.5"
                  fill={isSelected ? '#b9c8ff' : '#6b6e7a'}
                >
                  {stage.ordinal}
                </text>
                <text
                  x="0"
                  y="11"
                  textAnchor="middle"
                  fontFamily="Georgia, serif"
                  fontStyle="italic"
                  fontSize="13.5"
                  fill={isSelected ? '#ece9e1' : '#16171d'}
                >
                  {stage.label}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      {/* Accessible Stage Selector Strip */}
      <div className="bp-stage-chips mt-3" role="group" aria-label="Select a lifecycle stage to inspect">
        {STAGES.map((stage) => {
          const isSelected = stage.id === active.id
          return (
            <button
              key={stage.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelectedId(stage.id)}
              className={`bp-stage-btn ${stage.seam === 'decision' ? 'is-gate-seam' : ''}`}
            >
              <span className="mono text-[11px]" style={{ color: 'var(--ink-3)' }}>
                {stage.ordinal}
              </span>
              <span className="display italic text-sm leading-tight" style={{ color: 'var(--ink)' }}>
                {stage.label}
              </span>
            </button>
          )
        })}
      </div>

      {/* Live Readout Panel */}
      <div
        className="mt-3 rounded border p-4"
        style={{ borderColor: 'var(--rule)', background: 'var(--paper-2)' }}
        aria-live="polite"
      >
        <div className="grid gap-4 md:grid-cols-[1.35fr_1fr]">
          <div>
            <p className="eyebrow">
              Stage {active.ordinal} · {SEAM_LABELS[active.seam]} · <code className="mono">{active.artifact}</code>
            </p>
            <h3 className="mt-1 text-xl leading-snug">
              <span className="italic">{active.label}</span> — {active.gateRule}
            </h3>
          </div>
          <div className="space-y-2 text-sm" style={{ color: 'var(--ink-2)' }}>
            <p>
              <strong style={{ color: 'var(--ink)' }}>Cost if skipped:</strong> {active.irreversibleCost}
            </p>
            <p className="flex flex-wrap gap-4 pt-1">
              <Link className="link text-sm" href={`/path/${active.pathSlug}`}>
                Inspect stage specification
              </Link>
              <Link className="link text-sm" href="/worked-run">
                See red gates in a worked run
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
