import type { Metadata } from 'next'
import Link from 'next/link'
import { AgenticWebChecklist } from '@/components/AgenticWebChecklist'

export const metadata: Metadata = {
  title: 'Agentic Web architecture reference',
  description:
    'The 6-Pillar Agentic Web Standard for dual-audience systems: RFC 9727 api-catalog, Vary: Accept negotiation, SEP-2127 MCP cards, WebMCP snapshot bridges, composable registries, and fail-closed safety boundaries.',
}

export default function AgenticWebPage() {
  return (
    <article className="pb-20 pt-16 sm:pt-24">
      <p className="eyebrow">Architecture reference · 6-pillar standard</p>
      <h1 className="mt-5 max-w-4xl text-[clamp(2.2rem,5.5vw,3.9rem)] leading-[1.04]">
        One canonical surface for people <em>and</em> autonomous agents.
      </h1>
      <p className="measure mt-7 text-xl leading-relaxed" style={{ color: 'var(--ink-2)' }}>
        Visual-only sites leave coding and browser agents guessing across fragile DOM selectors, unpartitioned caches,
        and mutable client stores. This reference lays out six verifiable pillars that move a product surface from a
        28/100 baseline to 96/100 dual-audience readiness without lowering server security boundaries.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/worked-run" className="btn btn-primary">
          Inspect the worked run
        </Link>
        <Link href="/adr" className="btn btn-quiet">
          Read the worked ADR
        </Link>
        <Link href="/curriculum" className="btn btn-quiet">
          Browse what exists
        </Link>
        <a href="/.well-known/api-catalog" className="btn btn-quiet">
          Open RFC 9727 catalog
        </a>
      </div>

      <section className="rule mt-14 pt-10" aria-labelledby="checklist-heading">
        <p className="eyebrow">Interactive verification · baseline vs target</p>
        <h2 id="checklist-heading" className="mt-3 max-w-3xl text-3xl leading-tight">
          Check the six pillars against your own surface.
        </h2>
        <p className="measure mt-3 text-base" style={{ color: 'var(--ink-2)' }}>
          Toggle individual controls or switch between the 28/100 visual-only baseline and the 96/100 verified
          configuration to inspect each failure mode and implementation contract.
        </p>
        <AgenticWebChecklist />
      </section>

      <section className="rule mt-16 pt-10" aria-labelledby="bridges-heading">
        <div className="grid gap-10 md:grid-cols-[1fr_1.5fr]">
          <div>
            <p className="eyebrow">Client and transport invariants</p>
            <h2 id="bridges-heading" className="mt-3 text-3xl leading-tight">
              Detached snapshots, bounded WebMCP, and honest descriptors.
            </h2>
          </div>
          <div className="space-y-5" style={{ color: 'var(--ink-2)' }}>
            <p>
              Browser-side tools resolve <code className="mono">document.modelContext ?? navigator.modelContext</code>{' '}
              inside a scoped lifecycle controller and clean up on unmount. Read methods back{' '}
              <code className="mono">createAgent</code> with <code className="mono">deepFreeze</code> over{' '}
              <code className="mono">structuredClone</code> so callers can inspect UI state without mutating live
              application objects.
            </p>
            <p>
              Discovery cards at <code className="mono">/.well-known/mcp.json</code> stay concise with descriptions at
              90 characters or fewer, and HTML routes never advertise A2A JSON-RPC transport unless a live{' '}
              <code className="mono">message/send</code> handler serves that endpoint.
            </p>
            <p>
              <a
                className="link"
                href="https://github.com/frankxai/ai-architect-academy/blob/main/01-design-patterns/agentic-web-architecture-pattern.md"
              >
                Read the full Agentic Web Architecture Pattern in the repository
              </a>
            </p>
          </div>
        </div>
      </section>

      <section className="rule mt-16 pt-10" aria-labelledby="next-heading">
        <p className="eyebrow">Continue through the academy</p>
        <h2 id="next-heading" className="mt-3 max-w-3xl text-3xl leading-tight">
          Trace the failure fixture, decision record, and source inventory.
        </h2>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          <div className="run">
            <p className="eyebrow">Worked run · fixture</p>
            <p className="mt-2" style={{ color: 'var(--ink-2)' }}>
              Select <code className="mono">agentic-web-surface-2026</code> to see how missing{' '}
              <code className="mono">Vary: Accept</code> and mutable state fail verification checks before remediation.
            </p>
            <p className="mt-4">
              <Link className="link text-sm" href="/worked-run">
                Open worked run
              </Link>
            </p>
          </div>

          <div className="run">
            <p className="eyebrow">Decision record · ADR</p>
            <p className="mt-2" style={{ color: 'var(--ink-2)' }}>
              Review the seven-field ADR template and worked example for recording reversal triggers and rejected
              options.
            </p>
            <p className="mt-4">
              <Link className="link text-sm" href="/adr">
                Open worked ADR
              </Link>
            </p>
          </div>

          <div className="run">
            <p className="eyebrow">Curriculum · open source</p>
            <p className="mt-2" style={{ color: 'var(--ink-2)' }}>
              Inspect every measured pattern, lab, governance checklist, and evaluation guide linked to its file.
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
