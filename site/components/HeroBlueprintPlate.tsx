import Link from 'next/link'
import { projectProductionAgentSystems as project } from '@/lib/academy-graph'

const STEPS = [
  { kicker: '01 · frame', label: 'Kill criterion', tone: 'plain' },
  { kicker: '04 · decide · ADR', label: 'Options rejected', tone: 'decide' },
  { kicker: '06–07 · prove', label: 'Trust and eval gate', tone: 'prove' },
  { kicker: '09 · verify', label: 'Red gate stop', tone: 'verify' },
] as const

export function HeroBlueprintPlate() {
  return (
    <aside
      className="bp-frame-dark bp-corners rounded-xl"
      aria-label={`Reference specimen: worked ADR and ${project.stages.length}-stage verification gate`}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-[#262a3a] pb-3">
        <span className="mono text-xs" style={{ color: '#a9b8ff' }}>
          Specimen · ADR-0001 / {project.stages.length}-gate run
        </span>
        <span className="mono text-xs" style={{ color: 'rgba(236,233,225,0.72)' }}>
          docs/architecture/
        </span>
      </div>

      {/* Four seams, read top to bottom: true at every column width. */}
      <ol className="bp-specimen mt-4">
        {STEPS.map((step) => (
          <li key={step.kicker} className={`bp-specimen-step is-${step.tone}`}>
            <span className="mono bp-specimen-kicker">{step.kicker}</span>
            <span className="bp-specimen-label">{step.label}</span>
          </li>
        ))}
      </ol>
      <p className="mono mt-3 text-xs" style={{ color: 'rgba(236,233,225,0.72)' }}>
        A red gate stops the run.
      </p>

      <dl className="mt-4 space-y-2.5 text-sm">
        <div className="flex items-baseline justify-between gap-4 border-b border-[#262a3a] pb-2">
          <dt className="mono text-xs" style={{ color: 'rgba(236,233,225,0.72)' }}>
            Free template + record
          </dt>
          <dd>
            <Link href="/adr" className="studio-link text-sm">
              Read ADR-0001 →
            </Link>
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4 border-b border-[#262a3a] pb-2">
          <dt className="mono text-xs" style={{ color: 'rgba(236,233,225,0.72)' }}>
            Plugin fixture run
          </dt>
          <dd>
            <Link href="/worked-run" className="studio-link text-sm">
              Inspect red gates →
            </Link>
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4">
          <dt className="mono text-xs" style={{ color: 'rgba(236,233,225,0.72)' }}>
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
