import type { Metadata } from 'next'
import Link from 'next/link'
import { DecisionPipelineDiagram } from '@/components/DecisionPipelineDiagram'
import { AppliedLessonsPointer } from '@/components/PathwayRole'
import { PATHWAY_ROLE } from '@/lib/pathway-role'
import {
  artifacts,
  competencyShipProduction as competency,
  evals,
  projectProductionAgentSystems as project,
  roleProductionArchitect as role,
} from '@/lib/academy-graph'
import modules from '@/data/modules.json'

export const metadata: Metadata = {
  title: 'The AI architecture pathway: production agent systems',
  description: project.brief,
  alternates: { canonical: '/path' },
}

const artifactOf = (id: string) => artifacts.find((a) => a.id === id)
const evalOf = (id: string) => evals.find((e) => e.id === id)
const moduleOf = (ordinal: number) => modules.modules.find((m) => m.order === ordinal)
const stageSlug = (id: string) => id.replace(/^stage:/, '')

export default function PathPage() {
  return (
    <article className="pb-20 pt-16 sm:pt-24">
      <p className="eyebrow">Advanced professional pathway: production agent systems</p>
      <h1 className="mt-5 max-w-4xl text-[clamp(2.1rem,5.5vw,3.8rem)] leading-[1.04]">Architect and ship a production AI agent system</h1>
      <p className="measure mt-7 text-xl leading-relaxed" style={{ color: 'var(--ink-2)' }}>
        {project.brief}
      </p>
      <p className="measure mt-4" style={{ color: 'var(--ink-2)' }}>
        {PATHWAY_ROLE} Its {project.stages.length} stages follow the order in which a production system needs the
        decisions, and each ends in an artifact and an eval that another person can re-run. <AppliedLessonsPointer />
      </p>

      <div className="mt-10">
        <DecisionPipelineDiagram />
      </div>

      <ol className="path mt-14" aria-label="Stages in order">
        {project.stages.map((stage) => {
          const artifact = artifactOf(stage.artifact)
          const module = moduleOf(stage.ordinal)
          const checks = stage.evals.flatMap((id) => evalOf(id)?.assertions ?? [])
          return (
            <li key={stage.id} className="path-stage">
              <span className="path-ordinal display">{String(stage.ordinal).padStart(2, '0')}</span>
              <div className="path-body">
                <h2 className="text-2xl leading-tight">
                  <Link href={`/path/${stageSlug(stage.id)}`} className="hover:text-cobalt">
                    {stage.title}
                  </Link>
                </h2>
                <p className="mt-2" style={{ color: 'var(--ink-2)' }}>
                  {stage.decision}
                </p>
                <p className="path-meta mt-3 text-sm">
                  <span>Leaves: {artifact?.title}</span>
                  <span>
                    {checks.length} eval {checks.length === 1 ? 'check' : 'checks'}
                  </span>
                  {stage.reviews.length > 0 && <span>independent review</span>}
                  {module && module.labs.length > 0 && <span>lab</span>}
                </p>
              </div>
            </li>
          )
        })}
      </ol>

      <section className="rule mt-16 pt-10" aria-labelledby="grant">
        <p className="eyebrow">The competency at the end, and its limits</p>
        <h2 id="grant" className="mt-3 max-w-3xl text-3xl leading-tight">
          {competency.title}
        </h2>
        <p className="measure mt-4" style={{ color: 'var(--ink-2)' }}>
          {competency.claim}
        </p>
        <p className="measure mt-4 text-sm" style={{ color: 'var(--ink-3)' }}>
          {role.notAClaimOf}
        </p>
        <p className="mt-8 flex flex-wrap gap-3">
          <Link href={`/path/${stageSlug(project.stages[0].id)}`} className="btn btn-primary">
            Start with stage 01
          </Link>
          <Link href="/#waitlist" className="btn btn-quiet">
            Join the cohort waitlist
          </Link>
        </p>
      </section>
    </article>
  )
}
