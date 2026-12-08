'use client'

import { useState, type CSSProperties } from 'react'
import Link from 'next/link'

type StageLink =
  | { readonly kind: 'course'; readonly href: string }
  | { readonly kind: 'source' }

interface StageNode {
  readonly id: string
  readonly ordinal: string
  readonly label: string
  readonly artifact: string
  /**
   * Where this seam can be read in the course. `course` names the stage whose
   * artifact is the same file the plugin writes; `source` is the plugin's own
   * repository, used where the course has no stage of that name.
   */
  readonly link: StageLink
  readonly seam: 'shape' | 'decision' | 'boundary' | 'proof'
  readonly gateRule: string
  readonly irreversibleCost: string
}

const STAGE_SOURCE = 'https://github.com/frankxai/ai-architect'
const COURSE = (slug: string): StageLink => ({ kind: 'course', href: `/path/${slug}` })

const STAGES: readonly StageNode[] = [
  {
    id: 'frame',
    ordinal: '01',
    label: 'frame',
    artifact: '00-frame.md',
    link: COURSE('system-brief'),
    seam: 'shape',
    gateRule: 'Requires one job, explicit non-goals, and an observable kill criterion before any build starts.',
    irreversibleCost: 'Without a kill criterion, teams keep tuning prompts for a job that has no measurable failure bar.',
  },
  {
    id: 'discover',
    ordinal: '02',
    label: 'discover',
    artifact: '01-discovery.md',
    link: { kind: 'source' },
    seam: 'shape',
    gateRule: 'Red gate if assumptions remain unmarked or telemetry sources cannot be named.',
    irreversibleCost: 'Unverified data-freshness or volume assumptions invalidate retrieval and latency math downstream.',
  },
  {
    id: 'flow',
    ordinal: '03',
    label: 'flow',
    artifact: '02-user-flows.md',
    link: COURSE('tool-authority-model'),
    seam: 'boundary',
    gateRule: 'Requires refusal paths, escalation to a person, and bounded tool permissions.',
    irreversibleCost: 'Adding human approval after agents hold shared write credentials forces re-architecting every tool.',
  },
  {
    id: 'decide',
    ordinal: '04',
    label: 'decide',
    artifact: 'SYSTEM.md · adr/',
    link: COURSE('architecture-decision'),
    seam: 'decision',
    gateRule: 'Every expensive plane choice is MADE or OPEN with rejected alternatives and a dated revisit trigger.',
    irreversibleCost: 'Scattered model SDK imports and unowned planes cannot share budgets, fallbacks, or traces.',
  },
  {
    id: 'cost',
    ordinal: '05',
    label: 'cost',
    artifact: '04-roi.md',
    link: COURSE('cost-model'),
    seam: 'decision',
    gateRule: 'Red gate if per-unit inference cost or runaway-spend ceiling is missing or undated.',
    irreversibleCost: 'Monthly invoice alerts arrive days after an unbounded retry loop burns the budget.',
  },
  {
    id: 'secure',
    ordinal: '06',
    label: 'secure',
    artifact: '05-trust-boundary.md',
    link: COURSE('threat-model'),
    seam: 'boundary',
    gateRule: 'Red gate if untrusted retrieved text or tool output can enter system instructions.',
    irreversibleCost: 'Trust-boundary leaks require isolating every data-to-instruction seam across prompts and tools.',
  },
  {
    id: 'prove',
    ordinal: '07',
    label: 'prove',
    artifact: '06-evals/',
    link: COURSE('eval-harness'),
    seam: 'proof',
    gateRule: 'Golden, refusal, and injection suites run separately from prompts; a single regression stops release.',
    irreversibleCost: 'Shipping without locked refusal evals leaves regressions to be discovered by customers.',
  },
  {
    id: 'operate',
    ordinal: '08',
    label: 'operate',
    artifact: '07-runbook.md',
    link: COURSE('deployment'),
    seam: 'proof',
    gateRule: 'Red gate if rollback steps or restore commands have no recorded dry-run exit code.',
    irreversibleCost: 'Untested runbooks fail during live incidents when model providers or indexes degrade.',
  },
  {
    id: 'verify',
    ordinal: '09',
    label: 'verify',
    artifact: 'receipts/',
    link: COURSE('portfolio-proof'),
    seam: 'proof',
    gateRule: 'Fresh-context verifier re-derives every file:line pointer independently before release.',
    irreversibleCost: 'Self-attestation hides blind spots; independent verification catches ungrounded claims.',
  },
] as const

// Wide plate geometry, derived so the boxes and the spine can never disagree.
const BOX_W = 78
const BOX_H = 50
const X0 = 68
const X_STEP = 96
const SPINE_Y = 96
const WIDTH = X0 + X_STEP * (STAGES.length - 1) + X0
const HEIGHT = 206
const SPINE_LEN = X_STEP * (STAGES.length - 1)

const SEAM_LABELS: Record<StageNode['seam'], string> = {
  shape: 'Scope and discovery',
  decision: 'Irreversible decision seam',
  boundary: 'Authority and trust boundary',
  proof: 'Fail-closed verification',
}

export function ArchitectureLifecycleDiagram() {
  const [selectedId, setSelectedId] = useState<string>('decide')
  const active = STAGES.find((s) => s.id === selectedId) ?? STAGES[3]
  const activeIndex = STAGES.indexOf(active)
  const activeX = X0 + activeIndex * X_STEP
  const activeLink = active.link

  return (
    <div
      className="bp-frame bp-corners bp-grid-bg mt-10 rounded-lg"
      role="region"
      aria-label={`${STAGES.length}-stage AI architecture decision and verification diagram`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="eyebrow">
          System diagram · <span className="mono">/architect</span> {STAGES.length}-stage gate sequence
        </p>
        <p className="mono text-xs" style={{ color: 'var(--ink-2)' }}>
          A red gate stops release; select a stage below
        </p>
      </div>

      {/* Wide authored plate. Labels are 12 and 16.5 user units, which is 12.7px and up at 64rem. */}
      <div className="bp-wide mt-4 overflow-hidden rounded border bg-[#f6f3ec]" style={{ borderColor: 'var(--rule)' }}>
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="block h-auto w-full"
          role="img"
          focusable="false"
          aria-label={`${STAGES.length}-stage architecture flow from ${STAGES.map((s) => s.label).join(', ')}, with a fail-closed red gate return path`}
        >
          {/* Drafting register border ticks */}
          <g stroke="rgba(22,23,29,0.16)" strokeWidth="1">
            <line x1="20" y1="18" x2={WIDTH - 20} y2="18" strokeDasharray="3 5" />
            <line x1="20" y1="188" x2={WIDTH - 20} y2="188" strokeDasharray="3 5" />
          </g>

          {/* Upper classification brackets */}
          <g fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="12.5" fill="#3a3c46">
            <text x={X0} y="34" textAnchor="middle">
              I. Shape
            </text>
            <text x={X0 + X_STEP * 3} y="34" textAnchor="middle" fill="#14287f" fontWeight="600">
              II. Decide and bound
            </text>
            <text x={X0 + X_STEP * 7} y="34" textAnchor="middle">
              III. Prove and verify
            </text>
          </g>

          {/* Main continuous spine hairline (CSS stroke-dashoffset reveal, first load only) */}
          <line
            x1={X0}
            y1={SPINE_Y}
            x2={X0 + SPINE_LEN}
            y2={SPINE_Y}
            stroke="#16171d"
            strokeWidth="1.75"
            className="bp-svg-draw"
            style={{ '--bp-len': SPINE_LEN } as CSSProperties}
          />

          {/* Fail-closed return arc: verify (09) and prove (07) back to decide (04) */}
          <path
            d={`M ${X0 + SPINE_LEN} 126 C ${X0 + SPINE_LEN} 172, ${X0 + X_STEP * 3} 172, ${X0 + X_STEP * 3} 126`}
            fill="none"
            stroke="#9b2c1f"
            strokeWidth="1.35"
            strokeDasharray="5 4"
            className="bp-svg-fade bp-svg-delay-1"
          />
          <polygon points={`${X0 + X_STEP * 3 - 5},135 ${X0 + X_STEP * 3 + 5},135 ${X0 + X_STEP * 3},125`} fill="#9b2c1f" />
          <rect x="491" y="166" width="210" height="18" rx="3" fill="#f5d9d3" />
          <text
            x="596"
            y="179"
            textAnchor="middle"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            fontSize="12.5"
            fontWeight="600"
            fill="#9b2c1f"
          >
            A red gate stops release
          </text>

          {/* Active seam indicator: moves with a 180ms transition, never a 680ms redraw */}
          <g style={{ transform: `translateX(${activeX}px)`, transition: 'transform 180ms ease' }}>
            <line x1="0" y1="44" x2="0" y2={SPINE_Y - BOX_H / 2} stroke="#1f3bd6" strokeWidth="1.75" />
          </g>

          {/* Stage nodes */}
          {STAGES.map((stage, index) => {
            const isSelected = stage.id === active.id
            const isDecisionSeam = stage.seam === 'decision' || stage.seam === 'boundary'
            return (
              <g key={stage.id} transform={`translate(${X0 + index * X_STEP}, ${SPINE_Y})`}>
                <rect
                  x={-BOX_W / 2}
                  y={-BOX_H / 2}
                  width={BOX_W}
                  height={BOX_H}
                  rx="6"
                  fill={isSelected ? '#14287f' : '#ffffff'}
                  stroke={isSelected ? '#1f3bd6' : isDecisionSeam ? '#14287f' : 'rgba(22,23,29,0.28)'}
                  strokeWidth={isSelected ? '2' : '1.25'}
                  className="bp-wire"
                />
                <text
                  x="0"
                  y="-6"
                  textAnchor="middle"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  fontSize="12.5"
                  fill={isSelected ? '#b9c8ff' : '#3a3c46'}
                >
                  {stage.ordinal}
                </text>
                <text
                  x="0"
                  y="13"
                  textAnchor="middle"
                  fontFamily="Georgia, serif"
                  fontStyle="italic"
                  fontSize="16.5"
                  fill={isSelected ? '#ece9e1' : '#16171d'}
                >
                  {stage.label}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      <p className="bp-narrow mono mt-4 text-xs" style={{ color: 'var(--ink-2)' }}>
        A red gate stops release: prove and verify send the run back to decide.
      </p>

      {/* The stage run: nine columns where there is room, one labelled column below 64rem. */}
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
              <span className="mono text-xs" style={{ color: 'var(--ink-2)' }}>
                {stage.ordinal}
              </span>
              <span className="display italic text-sm leading-tight" style={{ color: 'var(--ink)' }}>
                {stage.label}
              </span>
            </button>
          )
        })}
      </div>

      {/* Live readout panel */}
      <div
        className="bp-readout mt-3 rounded border p-4"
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
              {activeLink.kind === 'course' ? (
                <Link className="link text-sm" href={activeLink.href}>
                  Open this seam in the course path
                </Link>
              ) : (
                <a className="link text-sm" href={STAGE_SOURCE} target="_blank" rel="noreferrer">
                  Read the discovery stage in /architect
                </a>
              )}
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
