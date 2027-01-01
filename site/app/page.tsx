import Link from 'next/link'
import type { Metadata } from 'next'
import academy from '@/ax/site.json'
import curriculum from '@/data/curriculum.json'
import modulesData from '@/data/modules.json'
import { Waitlist } from '@/components/Waitlist'
import { AxAnswerBlock } from '@/components/ax/AxAnswerBlock'
import { HeroBlueprintPlate } from '@/components/HeroBlueprintPlate'
import { ArchitectureLifecycleDiagram } from '@/components/ArchitectureLifecycleDiagram'
import { projectProductionAgentSystems as project } from '@/lib/academy-graph'

export const metadata: Metadata = {
  alternates: { canonical: '/' },
}

// Stage names and output paths are the plugin's own contract (frankxai/ai-architect README, "What /architect writes").
const stages = [
  ['frame', '00-frame.md', 'When to stop the project'],
  ['discover', '01-discovery.md', 'Known facts and open questions'],
  ['flow', '02-user-flows.md', 'Where people step in'],
  ['decide', 'SYSTEM.md · adr/', 'Decisions and supporting evidence'],
  ['cost', '04-roi.md', 'Costs and expected return'],
  ['secure', '05-trust-boundary.md', 'Model and tool permissions'],
  ['prove', '06-evals/', 'Test cases and scoring rules'],
  ['operate', '07-runbook.md', 'Operating procedures'],
  ['verify', 'receipts/', 'Independent checks of the evidence'],
]

const installs: { who: string; what: string; commands: string[] }[] = [
  {
    who: 'Claude Code',
    what: 'Run /architect',
    commands: ['/plugin marketplace add frankxai/ai-architect', '/plugin install ai-architect@frankx'],
  },
  {
    who: 'Codex, Cursor, Gemini CLI',
    what: 'Install the team’s skills',
    commands: ['npx skills add frankxai/ai-architect'],
  },
  {
    who: 'Any skill host',
    what: 'The architect skills pack',
    commands: ['npx skills add frankxai/skills'],
  },
]

export default function Home() {
  return (
    <div className="[&_.eyebrow]:normal-case!">
      <section className="pb-20 pt-10 sm:pt-16" aria-labelledby="hero">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
          <div>
            <p className="eyebrow">For the engineer who was just handed the AI work</p>
            <h1 id="hero" className="mt-5 max-w-4xl text-[clamp(2.4rem,6vw,4.35rem)] leading-[1.02]">
              Learn to design AI systems for <em>production</em>
            </h1>
            <div className="measure mt-6 text-base sm:text-lg [&_p:first-of-type]:text-lg sm:[&_p:first-of-type]:text-xl [&_p+p]:mt-4" style={{ color: 'var(--ink-2)' }}>
              <AxAnswerBlock jsonLd={false} />
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="#waitlist" className="btn btn-primary">
                Join the cohort waitlist
              </Link>
              <Link href="/adr#worked" className="btn btn-quiet">
                Read a sample architecture decision
              </Link>
            </div>
          </div>
          <div className="lg:pt-4">
            <HeroBlueprintPlate />
          </div>
        </div>
      </section>

      <section className="rule py-16" aria-labelledby="outcome">
        <div className="grid gap-10 md:grid-cols-[1fr_1.4fr]">
          <h2 id="outcome" className="text-3xl leading-tight">
            What you can design and deploy
          </h2>
          <p className="measure" style={{ color: 'var(--ink-2)' }}>
            You design and deploy an agent with limits on which tools it can use and how much it can spend.
            In review, you show how your tests catch regressions and how your monitoring detects a simulated incident.
          </p>
        </div>
      </section>

      <section className="rule py-16" aria-labelledby="gift">
        <div className="grid gap-10 md:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="eyebrow">Sample architecture decision</p>
            <h2 id="gift" className="mt-3 text-3xl leading-tight">
              Retrieval before fine-tuning
            </h2>
          </div>
          <div>
            <p className="measure" style={{ color: 'var(--ink-2)' }}>
              In this example, the support docs change weekly. A fine-tuned model would soon be out of date,
              so the assistant looks up the latest passages and cites them in its answer. If it finds no
              close match, it directs the user to a person.
            </p>
            <p className="measure mt-4" style={{ color: 'var(--ink-2)' }}>
              The team will revisit that choice if the assistant’s error rate stays above the rate for
              human-written replies for two weeks in a row.
            </p>
            <p className="mt-6 flex flex-wrap gap-3">
              <Link href="/adr" className="btn btn-quiet">
                Read the record and get the template
              </Link>
              <Link href="/worked-run" className="btn btn-quiet">
                Inspect a sample team run
              </Link>
            </p>
          </div>
        </div>
      </section>

      <section className="rule py-16" aria-labelledby="shape">
        <p className="eyebrow">The learning path</p>
        <h2 id="shape" className="mt-3 max-w-3xl text-3xl leading-tight">
          From brief to deployment in {project.stages.length} stages
        </h2>
        <p className="measure mt-5" style={{ color: 'var(--ink-2)' }}>
          Each stage includes a free lesson, an exercise, a rubric and a test you can run again.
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
            Explore the learning path
          </Link>
        </p>
      </section>

      <section className="rule py-16" aria-labelledby="today">
        <div className="grid gap-10 md:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="eyebrow">Free resources</p>
            <h2 id="today" className="mt-3 text-3xl leading-tight">
              Labs and design patterns you can use today
            </h2>
          </div>
          <div>
            <p className="measure" style={{ color: 'var(--ink-2)' }}>
              Start with a <Link href="/curriculum#sec-labs" className="link">hands-on lab</Link> or
              compare <Link href="/curriculum#sec-patterns" className="link">design patterns</Link>.
              You can use both without signing up.
            </p>
            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
              {curriculum.sections.slice(0, 4).map((s) => (
                <div key={s.id}>
                  <dt className="eyebrow">{s.label}</dt>
                  <dd className="display mt-1 text-3xl">{s.count}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-8 flex flex-wrap gap-6">
              <Link href="/curriculum" className="link">Browse the curriculum</Link>
              <Link href="/rooms" className="link">Enter the practice studio</Link>
            </p>
          </div>
        </div>
      </section>

      <section id="team" className="rule py-16" aria-labelledby="team-title">
        <div className="grid gap-10 md:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="eyebrow">Free plugin</p>
            <h2 id="team-title" className="mt-3 text-3xl leading-tight">
              Run the architecture team in your repository
            </h2>
          </div>
          <div className="measure space-y-4" style={{ color: 'var(--ink-2)' }}>
            <p>
              The <a className="link" href="https://github.com/frankxai/ai-architect">AI Architect plugin</a>{' '}
              uses your model keys and writes its records to <code className="mono">docs/architecture/</code>.
              It stops when a check fails and leaves your application code alone.
            </p>
            <p>
              You control publishing, spending, credentials and destructive actions.
              For team reviews, see the{' '}
              <a className="link" href="https://github.com/frankxai/ai-coe">AI CoE operating model</a>.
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
      </section>

      <section className="rule py-16" aria-labelledby="who">
        <div className="grid gap-10 md:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="eyebrow">Your project</p>
            <h2 id="who" className="mt-3 text-3xl leading-tight">
              What the live course adds
            </h2>
          </div>
          <div className="measure space-y-4" style={{ color: 'var(--ink-2)' }}>
            <p>
              Bring your own system to the live sessions. You work through design decisions with Frank Riemer
              and get feedback on your decision records between sessions.
            </p>
            <p>
              Each module ends with work you can keep and a test you can rerun. Your work stays
              within the cohort until it’s safe to share.
            </p>
          </div>
        </div>
      </section>

      <section className="rule py-16" aria-labelledby="faq">
        <h2 id="faq" className="text-3xl leading-tight">
          Course price, dates and fit
        </h2>
        <p className="mt-4">
          <a className="link" href="#agent-answer">See the founding and standard prices</a>
        </p>
        <dl className="mt-8 grid gap-8 md:grid-cols-2">
          {academy.faq.map(({ q, a }) => (
            <div key={q}>
              <dt className="text-lg" style={{ fontWeight: 600 }}>{q}</dt>
              <dd className="mt-2" style={{ color: 'var(--ink-2)' }}>{a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="waitlist" className="night -mx-6 rounded-none px-6 py-16 sm:-mx-8 sm:rounded-2xl sm:px-12" aria-labelledby="waitlist-title">
        <div className="grid gap-10 md:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 id="waitlist-title" className="text-3xl leading-tight">
              Join the cohort waitlist
            </h2>
            <p className="mt-5" style={{ color: 'rgba(236,233,225,0.7)' }}>
              {academy.answer.limits[1]}
            </p>
          </div>
          <div className="self-center md:row-span-2">
            <Waitlist />
          </div>
          <div>
            <p className="eyebrow" style={{ color: 'rgba(236,233,225,0.7)' }}>
              Read the {modulesData.modules.length} module briefs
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
        </div>
      </section>
    </div>
  )
}
