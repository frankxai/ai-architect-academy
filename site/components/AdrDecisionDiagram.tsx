'use client'

import { useState, type CSSProperties } from 'react'

interface AdrOption {
  readonly id: string
  readonly label: string
  readonly verdict: 'ACCEPTED' | 'REJECTED'
  readonly reversal: string
  readonly verifiability: string
  readonly reason: string
  readonly winCondition: string
  readonly x: number
  readonly y: number
}

const OPTIONS: readonly AdrOption[] = [
  {
    id: 'retrieval',
    label: 'Retrieval-only (RAG)',
    verdict: 'ACCEPTED',
    reversal: 'Low (~5 weeks; leaves an eval dataset behind)',
    verifiability: 'High — every answer cites the exact retrieved passage',
    reason: 'Weekly-changing 1,000+ page docs stay current without retraining, and support agents can verify every citation.',
    winCondition: 'Revisit at 300 reviewed eval questions or 2 weeks above human-macro error rate.',
    x: 685,
    y: 72,
  },
  {
    id: 'ft-plus-rag',
    label: 'Fine-tune + retrieve',
    verdict: 'REJECTED',
    reversal: 'Medium-High (doubles evaluation surface)',
    verifiability: 'Medium — retrieval cites, fine-tuning shifts phrasing',
    reason: 'Doubles the surface to evaluate before the team has an evaluation baseline at all.',
    winCondition: 'Worth testing only after retrieval alone establishes a measured wrong-answer baseline.',
    x: 520,
    y: 122,
  },
  {
    id: 'long-context',
    label: 'Whole docs in prompt',
    verdict: 'REJECTED',
    reversal: 'Low structurally, prohibitive per-query spend',
    verifiability: 'Low — reviewer cannot see which page produced the claim',
    reason: 'Exceeds 1,000+ page per-question cost budgets and hides provenance inside massive context.',
    winCondition: 'Wins when total documentation stays under a few dozen stable pages.',
    x: 245,
    y: 162,
  },
  {
    id: 'fine-tune',
    label: 'Fine-tune alone',
    verdict: 'REJECTED',
    reversal: 'High (requires labelled QA dataset + weekly retrains)',
    verifiability: 'Low — cannot cite the source passage',
    reason: 'No labelled QA dataset exists, weekly doc edits stale every training run, and answers cannot be cited.',
    winCondition: 'Wins if docs stay stable for months and the goal is tone or format rather than facts.',
    x: 185,
    y: 204,
  },
  {
    id: 'hosted-bot',
    label: 'Hosted support bot',
    verdict: 'REJECTED',
    reversal: 'Trust-blocked (vendor residency unconfirmed)',
    verifiability: 'Unknown — fails non-negotiable data-handling constraint',
    reason: 'Rejected on boundary compliance: vendor would not confirm in writing where customer transcripts are stored.',
    winCondition: 'Reopen if a vendor answers the data-handling requirement in writing.',
    x: 345,
    y: 214,
  },
] as const

const TEMPLATE_FIELDS = [
  '01 Title',
  '02 Status',
  '03 Context',
  '04 Decision',
  '05 Options rejected',
  '06 Cost of being wrong',
  '07 Revisit when',
] as const

export function AdrTemplateStrip() {
  return (
    <div
      className="bp-frame bp-corners mt-8 rounded-lg"
      role="region"
      aria-label="Seven required fields of the architecture decision record"
    >
      <p className="eyebrow">ADR anatomy · seven fields, zero filler</p>
      <ol className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
        {TEMPLATE_FIELDS.map((field, idx) => (
          <li
            key={field}
            className="rounded border px-2.5 py-2 text-xs"
            style={{
              borderColor: idx === 4 || idx === 5 ? 'var(--cobalt)' : 'var(--rule)',
              background: idx === 4 || idx === 5 ? '#edf0fb' : 'var(--paper)',
              color: 'var(--ink)',
            }}
          >
            <span className="mono block font-medium">{field}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

export function AdrDecisionDiagram() {
  const [selectedId, setSelectedId] = useState<string>('retrieval')
  const active = OPTIONS.find((o) => o.id === selectedId) ?? OPTIONS[0]

  return (
    <div
      className="bp-frame bp-corners bp-grid-bg mt-8 rounded-lg"
      role="region"
      aria-label="ADR-0001 evaluated options mapped by verifiability and reversal safety"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="eyebrow">Decision map · ADR-0001 option trade-offs</p>
        <p className="mono text-xs" style={{ color: 'var(--ink-3)' }}>
          Select an option to inspect why it won or lost
        </p>
      </div>

      <div className="mt-4 overflow-hidden rounded border bg-[#f6f3ec]" style={{ borderColor: 'var(--rule)' }}>
        <div
          className="bp-pan"
          role="group"
          tabIndex={0}
          aria-label="Decision map by verifiability and reversal safety; scroll sideways to see every option"
        >
          <svg
            viewBox="0 0 840 258"
            className="block"
            role="img"
            focusable="false"
            aria-label="Two-axis decision chart plotting Retrieval-only accepted in the high-verifiability low-reversal-cost quadrant against four rejected alternatives"
          >
            {/* Axes */}
            <line
              x1="84"
              y1="226"
              x2="804"
              y2="226"
              stroke="#16171d"
              strokeWidth="1.5"
              className="bp-svg-draw"
              style={{ '--bp-len': 720 } as CSSProperties}
            />
            <line
              x1="84"
              y1="226"
              x2="84"
              y2="24"
              stroke="#16171d"
              strokeWidth="1.5"
              className="bp-svg-draw"
              style={{ '--bp-len': 210 } as CSSProperties}
            />

            {/* Quadrant threshold hairlines (dashed, so they fade rather than draw) */}
            <line
              x1="444"
              y1="24"
              x2="444"
              y2="226"
              stroke="rgba(22,23,29,0.16)"
              strokeDasharray="4 4"
              className="bp-svg-fade bp-svg-delay-1"
            />
            <line
              x1="84"
              y1="125"
              x2="804"
              y2="125"
              stroke="rgba(22,23,29,0.16)"
              strokeDasharray="4 4"
              className="bp-svg-fade bp-svg-delay-1"
            />

            {/* Target zone highlight */}
            <rect
              x="448"
              y="26"
              width="354"
              height="96"
              rx="6"
              fill="rgba(31,59,214,0.06)"
              stroke="rgba(31,59,214,0.22)"
              strokeDasharray="3 3"
            />
            <text
              x="792"
              y="42"
              textAnchor="end"
              fontFamily="ui-monospace, monospace"
              fontSize="12"
              fill="#14287f"
            >
              Target zone: cheap to reverse, cited
            </text>

            {/* Axis labels */}
            <text
              x="444"
              y="246"
              textAnchor="middle"
              fontFamily="ui-monospace, monospace"
              fontSize="12"
              fill="#3a3c46"
            >
              Reversal safety and weekly freshness (low to high)
            </text>
            <text
              x="24"
              y="125"
              textAnchor="middle"
              transform="rotate(-90 24 125)"
              fontFamily="ui-monospace, monospace"
              fontSize="12"
              fill="#3a3c46"
            >
              Passage verifiability
            </text>

            {/* Connector lines from retrieval to rejected options */}
            {OPTIONS.filter((o) => o.id !== 'retrieval').map((opt) => (
              <line
                key={`line-${opt.id}`}
                x1={OPTIONS[0].x}
                y1={OPTIONS[0].y}
                x2={opt.x}
                y2={opt.y}
                stroke={opt.id === active.id ? '#1f3bd6' : 'rgba(22,23,29,0.16)'}
                strokeWidth={opt.id === active.id ? '1.6' : '1'}
                strokeDasharray="3 3"
                className="bp-svg-fade bp-svg-delay-2 bp-wire"
              />
            ))}

            {/* Option points. The map is a picture; selection is the chip row below. */}
            {OPTIONS.map((opt) => {
              const isSelected = opt.id === active.id
              const isAccepted = opt.verdict === 'ACCEPTED'
              return (
                <g key={opt.id} transform={`translate(${opt.x}, ${opt.y})`}>
                  <circle
                    r={isSelected ? 11 : 8}
                    fill={isAccepted ? '#1d6b44' : isSelected ? '#14287f' : '#ffffff'}
                    stroke={isAccepted ? '#1d6b44' : isSelected ? '#1f3bd6' : '#9b2c1f'}
                    strokeWidth="2"
                  />
                  <rect
                    x="-88"
                    y="-30"
                    width="176"
                    height="16"
                    rx="3"
                    fill={isSelected ? '#16171d' : '#f6f3ec'}
                    stroke={isSelected ? '#16171d' : 'rgba(22,23,29,0.16)'}
                  />
                  <text
                    x="0"
                    y="-19"
                    textAnchor="middle"
                    fontFamily="ui-monospace, monospace"
                    fontSize="12"
                    fontWeight="600"
                    fill={isSelected ? '#ece9e1' : '#16171d'}
                  >
                    {opt.label}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>
      </div>
      <p className="bp-pan-hint mono text-xs">Scroll the map sideways; every option is also listed below.</p>

      {/* Option chips */}
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Select ADR option">
        {OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            aria-pressed={opt.id === active.id}
            onClick={() => setSelectedId(opt.id)}
            className="wr-chip"
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Live readout */}
      <div
        className="bp-readout mt-3 rounded border p-4"
        style={{ borderColor: 'var(--rule)', background: 'var(--paper-2)' }}
        aria-live="polite"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="display text-xl">{active.label}</p>
          <span className={`verdict ${active.verdict === 'ACCEPTED' ? 'v-pass' : 'v-fail'}`}>
            {active.verdict}
          </span>
        </div>
        <p className="mt-2 text-sm" style={{ color: 'var(--ink-2)' }}>
          {active.reason}
        </p>
        <dl className="mt-3 grid gap-2 text-xs sm:grid-cols-3">
          <div>
            <dt className="mono uppercase" style={{ color: 'var(--ink-2)' }}>
              Reversal cost
            </dt>
            <dd className="mt-0.5" style={{ color: 'var(--ink)' }}>
              {active.reversal}
            </dd>
          </div>
          <div>
            <dt className="mono uppercase" style={{ color: 'var(--ink-2)' }}>
              Verification
            </dt>
            <dd className="mt-0.5" style={{ color: 'var(--ink)' }}>
              {active.verifiability}
            </dd>
          </div>
          <div>
            <dt className="mono uppercase" style={{ color: 'var(--ink-2)' }}>
              Reopen trigger
            </dt>
            <dd className="mt-0.5" style={{ color: 'var(--ink)' }}>
              {active.winCondition}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  )
}
