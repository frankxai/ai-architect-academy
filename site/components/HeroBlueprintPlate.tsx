import type { CSSProperties } from 'react'
import Link from 'next/link'

export function HeroBlueprintPlate() {
  return (
    <aside
      className="bp-frame-dark bp-corners rounded-xl"
      aria-label="Reference specimen: worked ADR and 9-stage verification gate"
    >
      <div className="flex items-center justify-between gap-3 border-b border-[#262a3a] pb-3">
        <span className="mono text-[11px] uppercase tracking-[0.14em]" style={{ color: '#a9b8ff' }}>
          SPECIMEN · ADR-0001 / 9-GATE RUN
        </span>
        <span className="mono text-[11px]" style={{ color: 'rgba(236,233,225,0.65)' }}>
          docs/architecture/
        </span>
      </div>

      {/* Authored SVG: Four-seam decision schematic */}
      <div className="mt-4 rounded-lg border border-[#262a3a] bg-[#0a0b10] p-3">
        <svg
          viewBox="0 0 380 184"
          className="block h-auto w-full"
          role="img"
          aria-label="Schematic showing how context feeds an architecture decision record, trust boundary, eval gate, and independent receipt"
        >
          {/* Subtle coordinate grid */}
          <g stroke="rgba(169,184,255,0.08)" strokeWidth="1">
            <line x1="0" y1="46" x2="380" y2="46" />
            <line x1="0" y1="92" x2="380" y2="92" />
            <line x1="0" y1="138" x2="380" y2="138" />
            <line x1="95" y1="0" x2="95" y2="184" />
            <line x1="190" y1="0" x2="190" y2="184" />
            <line x1="285" y1="0" x2="285" y2="184" />
          </g>

          {/* Animated SVG hairline connectors (static under prefers-reduced-motion) */}
          <path
            d="M 102 42 L 154 42 L 154 88 L 196 88"
            fill="none"
            stroke="#7c93ff"
            strokeWidth="1.5"
            className="bp-svg-draw"
            style={{ '--bp-len': 160 } as CSSProperties}
          />
          <path
            d="M 278 88 L 314 88 L 314 134 L 278 134"
            fill="none"
            stroke="#5ee6cf"
            strokeWidth="1.5"
            className="bp-svg-draw bp-svg-draw-delay-1"
            style={{ '--bp-len': 130 } as CSSProperties}
          />
          <path
            d="M 196 134 L 94 134"
            fill="none"
            stroke="#f3b5a8"
            strokeWidth="1.35"
            strokeDasharray="4 3"
            className="bp-svg-draw bp-svg-draw-delay-2"
            style={{ '--bp-len': 110 } as CSSProperties}
          />

          {/* Node 1: Context & Kill Criterion */}
          <g transform="translate(16, 22)">
            <rect width="86" height="40" rx="5" fill="#151824" stroke="#3a4058" />
            <text x="10" y="16" fontFamily="ui-monospace, monospace" fontSize="8.5" fill="#8b90a0">
              01 · FRAME
            </text>
            <text x="10" y="31" fontFamily="Georgia, serif" fontSize="11.5" fill="#ece9e1">
              Kill criterion
            </text>
          </g>

          {/* Node 2: ADR / Options Rejected */}
          <g transform="translate(196, 66)">
            <rect width="128" height="44" rx="5" fill="#14287f" stroke="#7c93ff" strokeWidth="1.4" />
            <text x="10" y="17" fontFamily="ui-monospace, monospace" fontSize="8.5" fill="#c9d3ff">
              04 · DECIDE · ADR
            </text>
            <text x="10" y="33" fontFamily="Georgia, serif" fontSize="12" fill="#ffffff">
              Options rejected
            </text>
          </g>

          {/* Node 3: Trust & Eval Gate */}
          <g transform="translate(196, 114)">
            <rect width="128" height="42" rx="5" fill="#151824" stroke="#5ee6cf" />
            <text x="10" y="16" fontFamily="ui-monospace, monospace" fontSize="8.5" fill="#5ee6cf">
              06–07 · PROVE
            </text>
            <text x="10" y="31" fontFamily="Georgia, serif" fontSize="11.5" fill="#ece9e1">
              Trust &amp; eval gate
            </text>
          </g>

          {/* Node 4: Fail-closed Red Gate */}
          <g transform="translate(16, 114)">
            <rect width="86" height="42" rx="5" fill="#2a1618" stroke="#f3b5a8" />
            <text x="10" y="16" fontFamily="ui-monospace, monospace" fontSize="8.5" fill="#f3b5a8">
              09 · VERIFY
            </text>
            <text x="10" y="31" fontFamily="Georgia, serif" fontSize="11.5" fill="#ece9e1">
              Red gate stop
            </text>
          </g>
        </svg>
      </div>

      <dl className="mt-4 space-y-2.5 text-sm">
        <div className="flex items-baseline justify-between gap-4 border-b border-[#262a3a] pb-2">
          <dt className="mono text-xs" style={{ color: 'rgba(236,233,225,0.62)' }}>
            Free template + record
          </dt>
          <dd>
            <Link href="/adr" className="studio-link text-sm">
              Read ADR-0001 →
            </Link>
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 border-b border-[#262a3a] pb-2">
          <dt className="mono text-xs" style={{ color: 'rgba(236,233,225,0.62)' }}>
            Plugin fixture run
          </dt>
          <dd>
            <Link href="/worked-run" className="studio-link text-sm">
              Inspect red gates →
            </Link>
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4">
          <dt className="mono text-xs" style={{ color: 'rgba(236,233,225,0.62)' }}>
            Cohort status
          </dt>
          <dd className="mono text-xs" style={{ color: '#5ee6cf' }}>
            Waitlist open · unscheduled
          </dd>
        </div>
      </dl>
    </aside>
  )
}
