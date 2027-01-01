import Link from 'next/link'
import type { Metadata } from 'next'
import curriculum from '@/data/curriculum.json'
import modulesData from '@/data/modules.json'
import { Waitlist } from '@/components/Waitlist'
import { AxAnswerBlock } from '@/components/ax/AxAnswerBlock'
import { HeroBlueprintPlate } from '@/components/HeroBlueprintPlate'
import { AppliedLessonsPointer } from '@/components/PathwayRole'
import { ArchitectureLifecycleDiagram } from '@/components/ArchitectureLifecycleDiagram'
import { competencyShipProduction as competency, projectProductionAgentSystems as project } from '@/lib/academy-graph'

export const metadata: Metadata = {
  alternates: { canonical: '/' },
}

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
const spell = (n: number) => WORDS[n] ?? String(n)
const stageCount = spell(project.stages.length)

const founding = [
  'The launch price, whatever it is set at, held for you for as long as the course runs.',
  'Named in the course materials.',
  'A say in the order the stages are taught.',
  'Every later revision of the material, without paying again.',
]

const faq = [
  [
    'Is there a price?',
    'Not yet. The price band you answer on the waitlist is the evidence that sets it. Nothing here is discounted, because there is no price to discount from. The founding fifty keep whatever it becomes.',
  ],
  [
    'When does Cohort 1 start?',
    'No date. It is scheduled when there are enough people to run it well, and you get one email when that happens. There is no countdown and there will not be one.',
  ],
  [
    'What would it actually be?',
    'The working intention: live sessions on the stages of the path, applied to a system you bring, with your decision records read and reviewed between sessions, in a group small enough that every record gets read. Length, hours and size are not fixed. The waitlist answers set them.',
  ],
  [
    'What do I get today?',
    'The ADR template and a worked decision record, free, on this site. And the open repository, which is the material the cohort is built from.',
  ],
  [
    'Who is this not for?',
    'People who want a model tutorial. The docs already do that well. This is for the person who has to decide, and be accountable for the decision, before they feel ready.',
  ],
]

// Stage names and output paths are the plugin's own contract (frankxai/ai-architect README, "What /architect writes").
const stages = [
  ['frame', '00-frame.md', 'The outcome, the non-goals, and the observation that would kill the project'],
  ['discover', '01-discovery.md', 'What is known, and what is marked unknown instead of assumed'],
  ['flow', '02-user-flows.md', 'Every path through the system, and where a person steps in'],
  ['decide', 'SYSTEM.md · adr/', 'The decisions that are expensive to undo, each marked MADE or OPEN with its evidence'],
  ['cost', '04-roi.md', 'The return model, and the prices it assumes'],
  ['secure', '05-trust-boundary.md', 'What the model and its tools are allowed to reach'],
  ['prove', '06-evals/', 'The eval cases and the grading rubric'],
  ['operate', '07-runbook.md', 'The workflow, the SOP, and the runbook'],
  ['verify', 'receipts/', 'An independent verifier re-checks each evidence pointer in a fresh context'],
]

const installs: { who: string; what: string; commands: string[] }[] = [
  {
    who: 'Claude Code',
    what: 'The full team, as /architect',
    commands: ['/plugin marketplace add frankxai/ai-architect', '/plugin install ai-architect@frankx'],
  },
  {
    who: 'Codex, Cursor, Gemini CLI',
    what: "The team's skills, for other harnesses",
    commands: ['npx skills add frankxai/ai-architect'],
  },
  {
    who: 'Any skill host',
    what: 'The architect skills pack',
    commands: ['npx skills add frankxai/skills'],
  },
]

const patterns = curriculum.sections.find((s) => s.id === 'patterns')
const labs = curriculum.sections.find((s) => s.id === 'labs')
const total = curriculum.sections.reduce((n, s) => n + s.count, 0)

export default function Home() {
  return (
    <>
      <section className="pb-20 pt-10 sm:pt-20" aria-labelledby="hero">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_0.85fr] lg:items-start">
          <div>
            <p className="eyebrow">Advanced professional pathway in AI architecture</p>
            <h1 id="hero" className="mt-5 max-w-4xl text-[clamp(2.1rem,5.4vw,3.35rem)] leading-[1.05]">
              Become the architect who designs and answers for your <em>organisation’s AI systems</em>
            </h1>
            <p className="measure mt-6 text-lg leading-relaxed sm:text-xl" style={{ color: 'var(--ink-2)' }}>
              You decide what an AI system may do, how it is tested, what it costs, how it can be attacked and how it
              is rolled back. You practise on one agent system in {stageCount} stages with published criteria. Its
              decision record, permissions, tests, threat model and cost model are your starting point for the next
              system in your organisation.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/path" className="btn btn-primary">
                See the {stageCount} stages
              </Link>
              <Link href="/rooms" className="btn btn-quiet">
                Open the practice rooms
              </Link>
            </div>
            <p className="measure mt-6 text-base" style={{ color: 'var(--ink-2)' }}>
              If you lead a team of architects,{' '}
              <a className="link" href="mailto:frank@frankx.ai?subject=AI%20Architect%20Academy%20for%20a%20team">
                write to Frank Riemer
              </a>{' '}
              and describe the systems your team is responsible for. For the practice around several systems, use the{' '}
              <a className="link" href="https://github.com/frankxai/ai-coe">
                AI CoE operating model
              </a>
              .
            </p>
            <p className="measure mt-3 text-base" style={{ color: 'var(--ink-2)' }}>
              <AppliedLessonsPointer />
            </p>
          </div>
          <div className="lg:pt-4">
            <HeroBlueprintPlate />
          </div>
        </div>
      </section>

      {/* Plain-language facts for agents, rendered from ax/site.json. */}
      <section className="rule py-12" aria-label="Plain-language summary">
        <div className="ax-answer">
          <AxAnswerBlock jsonLd={false} />
        </div>
      </section>
      <section className="rule py-16" aria-labelledby="today">
        <div className="grid gap-10 md:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="eyebrow">Course material</p>
            <h2 id="today" className="mt-3 text-3xl leading-tight">
              The patterns, labs and guides are public
            </h2>
          </div>
          <div>
            <p className="measure" style={{ color: 'var(--ink-2)' }}>
              Everything the course is built from is in an open repository you can read now: {patterns?.count}{' '}
              design patterns, {labs?.count} hands-on labs, and {total - (patterns?.count ?? 0) - (labs?.count ?? 0)}{' '}
              further modules, paths and governance documents. The counts are of the items listed on this site, read
              from the repository on {curriculum.measuredAt}, not typed in.
            </p>
            <p className="measure mt-4" style={{ color: 'var(--ink-2)' }}>
              In the planned cohort, an experienced architect reads the decision records for your own system and points
              out the decisions that are likely to cause problems in production.
            </p>
            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
              {curriculum.sections.slice(0, 4).map((s) => (
                <div key={s.id}>
                  <dt className="eyebrow">{s.label}</dt>
                  <dd className="display mt-1 text-3xl">{s.count}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-8">
              <Link href="/curriculum" className="link">
                See every item, with a link to the source
              </Link>
            </p>
          </div>
        </div>
      </section>

      <section className="rule py-16" aria-labelledby="shape">
        <p className="eyebrow">The pathway, stage by stage</p>
        <h2 id="shape" className="mt-3 max-w-3xl text-3xl leading-tight">
          The architecture decisions, in the order a production system needs them
        </h2>
        <p className="measure mt-5" style={{ color: 'var(--ink-2)' }}>
          Every stage has a free lesson, an exercise, a rubric, and an eval that can fail. The pathway defines one
          competency, “{competency.title}”. It requires all {spell(competency.requiredArtifacts.length)} artifacts,
          passed checks and independent review. The review is planned as part of the cohort and is not available yet.
        </p>
        <ol className="mt-10 grid gap-px overflow-hidden rounded-lg border" style={{ borderColor: 'var(--rule)', background: 'var(--rule)' }}>
          {project.stages.map((stage) => (
            <li key={stage.id} className="grid gap-3 bg-paper p-6 sm:grid-cols-[3.5rem_14rem_1fr] sm:gap-6">
              <span className="display text-2xl" style={{ color: 'var(--ink-3)' }}>
                {String(stage.ordinal).padStart(2, '0')}
              </span>
              <h3 className="text-lg" style={{ fontFamily: 'var(--font-body)', fontWeight: 600 }}>
                <Link href={`/path/${stage.id.replace(/^stage:/, '')}`} className="hover:text-cobalt">
                  {stage.title}
                </Link>
              </h3>
              <p style={{ color: 'var(--ink-2)' }}>{stage.decision}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8">
          <Link href="/path" className="btn btn-quiet">
            See the whole pathway
          </Link>
        </p>
      </section>

      <section id="team" className="rule py-16" aria-labelledby="team-title">
        <div className="grid gap-10 md:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="eyebrow">Free today, in your own repository</p>
            <h2 id="team-title" className="mt-3 text-3xl leading-tight">
              Run the architecture stages with AI agents in your own repository
            </h2>
          </div>
          <div className="measure space-y-4" style={{ color: 'var(--ink-2)' }}>
            <p>
              The AI Architect plugin runs architecture work as gated stages inside the coding agent you already use, on
              your own model keys. Each stage writes its evidence into <code className="mono">docs/architecture/</code>{' '}
              in your repository. A red gate stops the run. No account, no hosted service, Apache-2.0.
            </p>
            <p>
              It never writes your application code, and it stops at the gates a person owns: publishing, spending,
              credentials, anything destructive.
            </p>
          </div>
        </div>

        <ArchitectureLifecycleDiagram />

        <ol className="stages mt-10" aria-label="The nine stages and what each leaves in your repository">
          {stages.map(([stage, file, body]) => (
            <li key={stage}>
              <span className="stage-name">{stage}</span>
              <code className="mono stage-file">{file}</code>
              <span className="stage-body">{body}</span>
            </li>
          ))}
        </ol>

        <div className="mt-10 grid gap-6 md:grid-cols-[1.35fr_1fr_1fr]">
          {installs.map((i) => (
            <div key={i.who} className="flex flex-col gap-2">
              <p className="eyebrow">{i.who}</p>
              <p className="text-base" style={{ fontWeight: 600 }}>
                {i.what}
              </p>
              {i.commands.map((c) => (
                <pre key={c} className="cmd">
                  <code>{c}</code>
                </pre>
              ))}
            </div>
          ))}
        </div>

        <p className="measure mt-8 text-base" style={{ color: 'var(--ink-2)' }}>
          The{' '}
          <a className="link" href="https://github.com/frankxai/ai-coe">
            AI CoE operating model
          </a>{' '}
          covers the organisation around several systems: intake, review, trust tiers, and the weekly review that
          decides which skills stay in use. Source for the team:{' '}
          <a className="link" href="https://github.com/frankxai/ai-architect">
            github.com/frankxai/ai-architect
          </a>
          .
        </p>
        <p className="mt-8">
          <Link href="#waitlist" className="btn btn-primary">
            Join the cohort waitlist
          </Link>
        </p>
      </section>

      <section className="rule py-16" aria-labelledby="gift">
        <div className="grid gap-10 md:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="eyebrow">Free, no email needed</p>
            <h2 id="gift" className="mt-3 text-3xl leading-tight">
              A complete architecture decision record for one AI system
            </h2>
          </div>
          <div>
            <p className="measure" style={{ color: 'var(--ink-2)' }}>
              The unit of the course is the architecture decision record: the context, the choice, the options you
              rejected and why, and what it costs when it turns out to be wrong. The template and one complete worked
              record are on this site, free, with no form in front of them. Read them
              before you decide about the waitlist.
            </p>
            <p className="mt-6 flex flex-wrap gap-3">
              <Link href="/adr" className="btn btn-quiet">
                Read the worked ADR
              </Link>
              <Link href="/worked-run" className="btn btn-quiet">
                See a full team run, red gates included
              </Link>
            </p>
          </div>
        </div>
      </section>

      <section className="rule py-16" aria-labelledby="who">
        <div className="grid gap-10 md:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="eyebrow">Who is teaching</p>
            <h2 id="who" className="mt-3 text-3xl leading-tight">
              Frank Riemer
            </h2>
          </div>
          <div className="measure space-y-4" style={{ color: 'var(--ink-2)' }}>
            <p>
              I am an AI architect. I have designed AI systems for large organisations and I teach the way I was taught
              best: by pairing, inside the codebase, with a question before an answer. The open repository already
              works this way if you open it in a coding agent.
            </p>
            <p>
              This academy is independent work. It is not affiliated with, endorsed by, or sponsored by any employer,
              vendor, or client, and nothing here describes any organisation I have worked for. Every example is a
              composite written for teaching.
            </p>
          </div>
        </div>
      </section>

      <section id="waitlist" className="night -mx-6 rounded-none px-6 py-16 sm:-mx-8 sm:rounded-2xl sm:px-12" aria-labelledby="waitlist-title">
        <div className="grid gap-10 md:grid-cols-[1fr_1.2fr]">
          <div>
            <p className="eyebrow" style={{ color: 'rgba(236,233,225,0.5)' }}>
              Waitlist
            </p>
            <h2 id="waitlist-title" className="mt-3 text-3xl leading-tight">
              Join the waitlist for the first cohort
            </h2>
            <p className="mt-5" style={{ color: 'rgba(236,233,225,0.7)' }}>
              You join with an email address. Three optional questions follow, and the answers help to set the price
              and the order of the course. You get two emails: one that confirms your place and one when Cohort 1 is
              scheduled.
            </p>
            <p className="eyebrow mt-8" style={{ color: 'rgba(236,233,225,0.5)' }}>
              The founding fifty get
            </p>
            <ul className="mt-3 space-y-1.5" style={{ color: 'rgba(236,233,225,0.85)' }}>
              {founding.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <p className="eyebrow mt-8" style={{ color: 'rgba(236,233,225,0.5)' }}>
              The syllabus is already public
            </p>
            <p className="mt-3" style={{ color: 'rgba(236,233,225,0.7)' }}>
              One project, {modulesData.modules.length} modules, each ending in an artifact and an eval that can be
              re-run. What you build belongs to you. In the cohort, threat models and incident reports are shared only
              inside the group. Read any brief before you give an email address:
            </p>
            <ol className="syllabus-proof mt-3">
              {modulesData.modules.map((m) => (
                <li key={m.slug}>
                  <a
                    href={`${m.files.README}${m.files.README.includes('?') ? '&' : '?'}plain=1`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {m.title}
                  </a>
                  {m.labs.length > 0 && <span>{m.labs.length} {m.labs.length === 1 ? 'lab' : 'labs'}</span>}
                </li>
              ))}
            </ol>
          </div>
          <div className="self-center">
            <Waitlist />
          </div>
        </div>
      </section>

      <section className="py-16" aria-labelledby="faq">
        <h2 id="faq" className="text-3xl leading-tight">
          Questions about the cohort and the material
        </h2>
        <dl className="mt-8 grid gap-8 md:grid-cols-2">
          {faq.map(([q, a]) => (
            <div key={q}>
              <dt className="text-lg" style={{ fontWeight: 600 }}>
                {q}
              </dt>
              <dd className="mt-2" style={{ color: 'var(--ink-2)' }}>
                {a}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  )
}
