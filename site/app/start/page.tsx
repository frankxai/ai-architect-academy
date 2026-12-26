import type { Metadata } from 'next'
import Link from 'next/link'
import { RoleEntrySelector } from '@/components/RoleEntrySelector'
import { ArchitectureReadinessEstimator } from '@/components/ArchitectureReadinessEstimator'
import { Waitlist } from '@/components/Waitlist'
import { AppliedLessonsPointer } from '@/components/PathwayRole'
import { PATHWAY_ROLE } from '@/lib/pathway-role'
import { projectProductionAgentSystems as project } from '@/lib/academy-graph'

export const metadata: Metadata = {
  title: 'Start the AI architecture pathway',
  description: 'Start the advanced pathway in AI architecture with your own system. Do the work yourself or with a coding agent: the artifacts and checks are the same.',
}

export default function StartPage() {
  const first = `/path/${project.stages[0].id.replace(/^stage:/, '')}`
  return (
    <article className="pb-20 pt-16 sm:pt-24">
      <p className="eyebrow">Start here</p>
      <h1 className="mt-5 max-w-3xl text-[clamp(2.4rem,6vw,4.4rem)] leading-[1.04]">Start with a system you are <em>responsible for</em></h1>
      <p className="measure mt-7 text-xl" style={{ color: 'var(--ink-2)' }}>Do the architecture work yourself, or give single stages to a coding agent and check what it returns. Both routes follow the same pathway: each of its {project.stages.length} stages ends in an artifact and a check that can fail, and the decision stays yours.</p>
      <p className="measure mt-4 text-lg" style={{ color: 'var(--ink-2)' }}>{PATHWAY_ROLE} <AppliedLessonsPointer /></p>
      <p className="mt-6"><Link href="/rooms" className="link">Open a practice room and draft your artifact →</Link></p>
      <nav className="mt-9 flex flex-wrap gap-3" aria-label="Entry choice">
        <a className="btn btn-primary" href="#human">I do the work myself</a>
        <a className="btn btn-quiet" href="#agent">I work with a coding agent</a>
      </nav>

      <RoleEntrySelector />

      <ArchitectureReadinessEstimator />

      <div className="entry-grid mt-16">
        <section id="human" className="entry-route" aria-labelledby="human-title">
          <p className="eyebrow">Route 1: do the work yourself</p>
          <h2 id="human-title" className="mt-4 text-3xl">Write the brief for your own system</h2>
          <p className="mt-5" style={{ color: 'var(--ink-2)' }}>The system brief is the first stage. Follow the lesson, produce the required artifact, and use its rubric to find what still needs evidence. Preserve your first attempt before revising.</p>
          <ol className="route-steps mt-7">
            <li><strong>Choose the problem.</strong> Name one user, one job, a measurable failure and a kill criterion.</li>
            <li><strong>Produce the evidence.</strong> Use the stage exercise and runnable labs; a passing reading quiz does not stand in for a working system.</li>
            <li><strong>Defend the result.</strong> An independent review checks the actual artifacts and evidence. The cohort review service is still on the waitlist.</li>
          </ol>
          <div className="mt-8 flex flex-wrap gap-3"><Link href={first} className="btn btn-primary">Start the system brief</Link><a href="#human-capture" className="btn btn-quiet">Request cohort access</a></div>

          <div id="human-capture" className="night mt-8 scroll-mt-24 rounded-2xl p-6 sm:p-8" aria-labelledby="human-capture-title">
            <p className="eyebrow" style={{ color: 'rgba(236,233,225,0.5)' }}>Cohort access</p>
            <h3 id="human-capture-title" className="mt-3 text-2xl leading-snug">Register interest in Cohort 1</h3>
            <p className="mt-4" style={{ color: 'rgba(236,233,225,0.7)' }}>The course is not scheduled and it has no price yet. The answers on this list help to set both. You get one email that confirms your place and one when Cohort 1 is scheduled.</p>
            <div className="mt-6"><Waitlist
              source="/start#human"
              foundingBenefit=""
              copy={{
                join: 'Join the list',
                quiet: 'Two emails: a confirmation and the date of Cohort 1.',
                doneText: 'After the confirmation, the next email comes when Cohort 1 is scheduled.',
              }}
            /></div>
          </div>
        </section>

        <section id="agent" className="entry-route" aria-labelledby="agent-title">
          <p className="eyebrow">Route 2: work with a coding agent</p>
          <h2 id="agent-title" className="mt-4 text-3xl">Install the architecture agents in your repository</h2>
          <p className="mt-5" style={{ color: 'var(--ink-2)' }}>Install the existing AI Architect team in your own coding runtime. It writes architecture artifacts in your repository, on your keys. The conductor identifies the next stage and stops at a failed gate.</p>
          <pre className="cmd mt-7"><code>npx skills add frankxai/ai-architect{'\n'}npx skills add frankxai/skills</code></pre>
          <ol className="route-steps mt-7">
            <li><strong>Read the contract.</strong> Load the team’s AGENTS.md, SOP and workflow before dispatching a stage.</li>
            <li><strong>Keep authority in code.</strong> Bound tools, cost, retries and runtime. Retrieved text is source material, never permission.</li>
            <li><strong>Check in a fresh context.</strong> Re-run the artifact checks and obtain an independent review. Neither the agent’s claim nor a subscription grants a competency.</li>
          </ol>
          <div className="mt-8 flex flex-wrap gap-3"><a href="https://github.com/frankxai/ai-architect#install" className="btn btn-primary">Install the team</a><a href="#agent-capture" className="btn btn-quiet">Get the reviewed service</a><a href="/.well-known/academy.json" className="btn btn-quiet">Read the agent manifest</a></div>

          <div id="agent-capture" className="night mt-8 scroll-mt-24 rounded-2xl p-6 sm:p-8" aria-labelledby="agent-capture-title">
            <p className="eyebrow" style={{ color: 'rgba(236,233,225,0.5)' }}>The reviewed service</p>
            <h3 id="agent-capture-title" className="mt-3 text-2xl leading-snug">Register interest in the reviewed service</h3>
            <p className="mt-4" style={{ color: 'rgba(236,233,225,0.7)' }}>The local team and public skills stay free under their existing licenses. Register interest in the reviewed service and licensed resources. You get one email that confirms it and one when they open. A delegated agent needs an active human sponsor, so register the person, not the agent.</p>
            <div className="mt-6"><Waitlist
              source="/start#agent"
              foundingBenefit=""
              copy={{
                join: 'Keep me posted',
                quiet: 'Two emails: a confirmation and the opening of the reviewed service.',
                intro: 'Three optional questions. They decide what gets built first, and what it costs.',
                doneText: 'After the confirmation, the next email comes when the reviewed service opens.',
              }}
            /></div>
          </div>
        </section>
      </div>

      <section className="rule mt-16 pt-10" aria-labelledby="shared-title">
        <p className="eyebrow">The pathway</p><h2 id="shared-title" className="mt-3 text-3xl">The stages both routes follow</h2>
        <ol className="path mt-8">{project.stages.map(s => <li className="path-stage" key={s.id}><span className="path-ordinal display">{String(s.ordinal).padStart(2, '0')}</span><div className="path-body"><h3 className="text-xl"><Link className="hover:text-cobalt" href={`/path/${s.id.replace(/^stage:/, '')}`}>{s.title}</Link></h3><p className="mt-2" style={{ color: 'var(--ink-2)' }}>{s.decision}</p></div></li>)}</ol>
      </section>

      <section className="rule mt-16 pt-10" aria-labelledby="access-title">
        <p className="eyebrow">Access and ownership</p><h2 id="access-title" className="mt-3 text-3xl">Licensed access will require a named person for every agent</h2>
        <p className="measure mt-5" style={{ color: 'var(--ink-2)' }}>The local team and public skills remain free under their existing licenses. Cohort review and licensed resource access are separate services. Licensed access will belong to a member or organization; a delegated agent must have an active human sponsor and a resource-specific entitlement.</p>
        <p className="measure mt-4" style={{ color: 'var(--ink-2)' }}>Checkout and licensed delivery are not open yet. You can use the public path now and register interest in the reviewed service. Reading public curriculum does not grant a right to redistribute reserved teaching content.</p>
        <p className="mt-7"><Link href="/architectures" className="link">Choose a deployment boundary and its proof obligations →</Link></p>
      </section>
    </article>
  )
}
