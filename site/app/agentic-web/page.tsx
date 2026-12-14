import type { Metadata } from 'next'
import Link from 'next/link'
import { AgenticWebChecklist } from '@/components/AgenticWebChecklist'

const PATTERN_SOURCE_URL =
  'https://github.com/frankxai/ai-architect-academy/blob/main/01-design-patterns/agentic-web-architecture-pattern.md'

export const metadata: Metadata = {
  title: 'Agentic Web readiness checklist',
  description:
    'Interactive six-pillar readiness worksheet linked to the canonical Agentic Web Architecture Pattern in 01-design-patterns.',
}

export default function AgenticWebPage() {
  return (
    <article className="pb-20 pt-16 sm:pt-24">
      <p className="eyebrow">Architecture worksheet · provenance-linked view</p>
      <h1 className="mt-5 max-w-4xl text-[clamp(2.2rem,5.5vw,3.9rem)] leading-[1.04]">
        Plan a web surface for people <em>and</em> autonomous agents.
      </h1>
      <p className="measure mt-7 text-xl leading-relaxed" style={{ color: 'var(--ink-2)' }}>
        Use this interactive worksheet to check which of the six Agentic Web pillars your application implements today,
        starting from this Academy site&apos;s own honest implementation state. Per the Academy content contract, all
        teaching prose, reference code, and the illustrative synthetic walkthrough live in one canonical pattern file.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <a href={PATTERN_SOURCE_URL} className="btn btn-primary">
          Open canonical pattern source
        </a>
        <a href="/.well-known/api-catalog" className="btn btn-quiet">
          Open RFC 9727 catalog
        </a>
        <Link href="/worked-run" className="btn btn-quiet">
          Inspect plugin worked runs
        </Link>
        <Link href="/adr" className="btn btn-quiet">
          Read the worked ADR
        </Link>
        <Link href="/curriculum" className="btn btn-quiet">
          Browse curriculum inventory
        </Link>
      </div>

      <section className="rule mt-14 pt-10" aria-labelledby="checklist-heading">
        <p className="eyebrow">Interactive worksheet · honest site status vs target rubric</p>
        <h2 id="checklist-heading" className="mt-3 max-w-3xl text-3xl leading-tight">
          Toggle the six readiness controls.
        </h2>
        <p className="measure mt-3 text-base" style={{ color: 'var(--ink-2)' }}>
          The default view shows which pillars are actually deployed in <code className="mono">site/</code> today and
          which remain unbuilt reference patterns on this domain. Each row links directly to its section in{' '}
          <a className="link" href={PATTERN_SOURCE_URL}>
            <code className="mono">01-design-patterns/agentic-web-architecture-pattern.md</code>
          </a>
          .
        </p>
        <AgenticWebChecklist patternSourceUrl={PATTERN_SOURCE_URL} />
      </section>

      <section className="rule mt-16 pt-10" aria-labelledby="next-heading">
        <p className="eyebrow">Related repository surfaces</p>
        <h2 id="next-heading" className="mt-3 max-w-3xl text-3xl leading-tight">
          Trace the canonical pattern, plugin fixtures, and decision record.
        </h2>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          <div className="run">
            <p className="eyebrow">Pattern · single source</p>
            <p className="mt-2" style={{ color: 'var(--ink-2)' }}>
              Read the six-pillar specification, reference helpers, and illustrative synthetic fixture in{' '}
              <code className="mono">01-design-patterns/agentic-web-architecture-pattern.md</code>.
            </p>
            <p className="mt-4">
              <a className="link text-sm" href={PATTERN_SOURCE_URL}>
                Read pattern markdown
              </a>
            </p>
          </div>

          <div className="run">
            <p className="eyebrow">Worked run · plugin fixtures</p>
            <p className="mt-2" style={{ color: 'var(--ink-2)' }}>
              Inspect the attributed AI Architect plugin fixtures (<code className="mono">contract-rag</code>,{' '}
              <code className="mono">support-triage</code>, and <code className="mono">personal-ai-coe</code>).
            </p>
            <p className="mt-4">
              <Link className="link text-sm" href="/worked-run">
                Open worked run
              </Link>
            </p>
          </div>

          <div className="run">
            <p className="eyebrow">Curriculum · measured inventory</p>
            <p className="mt-2" style={{ color: 'var(--ink-2)' }}>
              Browse every measured pattern, lab, governance checklist, and evaluation guide linked to its source file.
            </p>
            <p className="mt-4">
              <Link className="link text-sm" href="/curriculum">
                Open curriculum inventory
              </Link>
            </p>
          </div>
        </div>
      </section>
    </article>
  )
}
