import Link from 'next/link'
import { projectProductionAgentSystems as project } from '@/lib/academy-graph'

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

  const tiers = [
    {
      id: 'repository',
      kicker: '01 · open repository',
      title: 'Patterns, labs and modules',
      note: `${total} measured items below`,
      tone: '',
    },
    {
      id: 'spine',
      kicker: '02 · pathway',
      title: `${project.stages.length} stages, each with a check`,
      note: 'Diagrams further down this page',
      tone: 'is-spine',
    },
    {
      id: 'proof',
      kicker: '03 · worked examples',
      title: 'Agent-team run and decision record',
      note: 'A labelled fixture and a composite example',
      tone: 'is-proof',
    },
  ] as const

  return (
    <section
      className="bp-frame bp-corners bp-grid-bg mt-10 rounded-lg"
      aria-labelledby="curriculum-map-heading"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="eyebrow" id="curriculum-map-heading">
          How the material is organised · measured {measuredAt}
        </p>
        <p className="mono text-xs" style={{ color: 'var(--ink-2)' }}>
          {total} public items across {sections.length} directories
        </p>
      </div>

      {/* Three tiers as cards: the text wraps, so nothing is shrunken to fit a viewBox. */}
      <ol className="bp-tiers">
        {tiers.map((tier) => (
          <li key={tier.id} className={`bp-tier ${tier.tone}`.trim()}>
            <p className="eyebrow">{tier.kicker}</p>
            <p className="bp-tier-title">{tier.title}</p>
            <p className="bp-tier-note">{tier.note}</p>
          </li>
        ))}
      </ol>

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
