import type { CSSProperties } from 'react'
import Link from 'next/link'

interface CurriculumSectionSummary {
  readonly id: string
  readonly label: string
  readonly count: number
}

export function CurriculumArchitectureStrip({
  sections,
  measuredAt,
}: {
  readonly sections: readonly CurriculumSectionSummary[]
  readonly measuredAt: string
}) {
  const total = sections.reduce((sum, s) => sum + s.count, 0)

  return (
    <section
      className="bp-frame bp-corners bp-grid-bg mt-10 rounded-lg"
      aria-labelledby="curriculum-map-heading"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="eyebrow" id="curriculum-map-heading">
          Repository architecture · measured {measuredAt}
        </p>
        <p className="mono text-xs" style={{ color: 'var(--ink-3)' }}>
          {total} public items across {sections.length} directories
        </p>
      </div>

      {/* Authored SVG 3-Tier Curriculum Flow */}
      <div className="mt-4 overflow-hidden rounded border bg-[#f6f3ec]" style={{ borderColor: 'var(--rule)' }}>
        <svg
          viewBox="0 0 860 132"
          className="block h-auto w-full"
          role="img"
          aria-label="Three-layer curriculum flow connecting open repository modules to production spine blueprints and independent verification proofs"
        >
          {/* Hairline spine connecting 3 pillars */}
          <line
            x1="150"
            y1="66"
            x2="710"
            y2="66"
            stroke="#16171d"
            strokeWidth="1.5"
            className="bp-svg-draw"
            style={{ '--bp-len': 560 } as CSSProperties}
          />
          <polygon points="402,66 393,61 393,71" fill="#1f3bd6" />
          <polygon points="602,66 593,61 593,71" fill="#1f3bd6" />

          {/* Tier 1 */}
          <g transform="translate(24, 24)">
            <rect width="236" height="84" rx="6" fill="#ffffff" stroke="rgba(22,23,29,0.28)" />
            <text x="16" y="25" fontFamily="ui-monospace, monospace" fontSize="10" fill="#6b6e7a">
              01 · OPEN REPOSITORY
            </text>
            <text x="16" y="48" fontFamily="Georgia, serif" fontSize="16" fill="#16171d">
              Patterns, labs &amp; modules
            </text>
            <text x="16" y="69" fontFamily="ui-monospace, monospace" fontSize="10.5" fill="#14287f">
              {total} measured items below
            </text>
          </g>

          {/* Tier 2 */}
          <g transform="translate(312, 24)">
            <rect width="236" height="84" rx="6" fill="#14287f" stroke="#1f3bd6" strokeWidth="1.5" />
            <text x="16" y="25" fontFamily="ui-monospace, monospace" fontSize="10" fill="#c9d3ff">
              02 · PRODUCTION SPINE
            </text>
            <text x="16" y="48" fontFamily="Georgia, serif" fontSize="16" fill="#ffffff">
              9-stage gated sequence
            </text>
            <text x="16" y="69" fontFamily="ui-monospace, monospace" fontSize="10.5" fill="#5ee6cf">
              Blueprints &amp; trust firewall
            </text>
          </g>

          {/* Tier 3 */}
          <g transform="translate(600, 24)">
            <rect width="236" height="84" rx="6" fill="#ffffff" stroke="rgba(22,23,29,0.28)" />
            <text x="16" y="25" fontFamily="ui-monospace, monospace" fontSize="10" fill="#6b6e7a">
              03 · PROVENANCE PROOF
            </text>
            <text x="16" y="48" fontFamily="Georgia, serif" fontSize="16" fill="#16171d">
              Worked runs &amp; ADR-0001
            </text>
            <text x="16" y="69" fontFamily="ui-monospace, monospace" fontSize="10.5" fill="#1d6b44">
              Verified receipts &amp; red gates
            </text>
          </g>
        </svg>
      </div>

      {/* Quick-jump directory chips */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {sections.map((s) => (
          <a
            key={s.id}
            href={`#sec-${s.id}`}
            className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs hover:border-[#16171d]"
            style={{ borderColor: 'var(--rule)', background: 'var(--paper)', color: 'var(--ink)' }}
          >
            <span>{s.label}</span>
            <span className="mono" style={{ color: 'var(--cobalt-ink)' }}>
              {s.count}
            </span>
          </a>
        ))}
        <Link href="/worked-run" className="link ml-auto text-xs">
          Inspect worked run →
        </Link>
      </div>
    </section>
  )
}
