import type { Metadata } from 'next'
import Link from 'next/link'
import { AgenticWebChecklist } from '@/components/AgenticWebChecklist'

export const metadata: Metadata = {
  title: 'Agentic Web architecture reference',
  description:
    'The 6-Pillar Agentic Web Standard for dual-audience systems: RFC 9727 api-catalog, Vary: Accept negotiation, SEP-2127 MCP cards, WebMCP snapshot bridges, composable registries, and fail-closed safety boundaries.',
}

const WORKED_CASE_ROWS = [
  {
    pillar: 'P01 · Discovery (18 pts)',
    baseline: '0/18 — 404 on /.well-known/api-catalog; ad-hoc sitemap only',
    verified: '18/18 — RFC 9727 application/linkset+json (GET, HEAD, OPTIONS, Link, nosniff)',
    check: 'curl -sI /.well-known/api-catalog returns 200 with linkset+json',
  },
  {
    pillar: 'P02 · Negotiation (18 pts)',
    baseline: '0/18 — Missing Vary: Accept; ignores ;q= weights (text/markdown;q=0 returns Markdown)',
    verified: '18/18 — Symmetric Vary: Accept on HTML & Markdown; honors RFC 9110 ;q= weights',
    check: 'Accept: text/html, text/markdown;q=0 returns HTML + Vary: Accept',
  },
  {
    pillar: 'P03 · MCP Card (14 pts)',
    baseline: '0/14 — Overlong description (> 90 chars) or unbacked A2A transport claim',
    verified: '14/14 — /.well-known/mcp.json description <= 90 chars; honest transport claims',
    check: 'card.description.length <= 90 and transports match live handlers',
  },
  {
    pillar: 'P04 · Client Bridge (22 pts)',
    baseline: '0/22 — Mutable global store exposed; fragile DOM selectors',
    verified: '22/22 — document.modelContext ?? navigator.modelContext + deepFreeze snapshots',
    check: 'Snapshot mutation throws in strict mode; AbortController cleans up',
  },
  {
    pillar: 'P05 · Registry (12 pts)',
    baseline: '12/12 — Accessible UI primitives present locally without /r/*.json manifests',
    verified: '12/12 — Versioned shadcn /r/*.json manifests with pinned dependencies',
    check: 'Registry JSON validates against schema and references tracked files',
  },
  {
    pillar: 'P06 · Safety Boundary (16 pts)',
    baseline: '16/16 — Server auth, CSRF, and checkout checks already enforce fail-closed writes',
    verified: '16/16 — Server entitlements, human consent, and browser allowlist preserved',
    check: 'Unauthenticated or unallowlisted write attempts return 401/403',
  },
] as const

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

      <section className="rule mt-16 pt-10" aria-labelledby="case-study-heading">
        <p className="eyebrow">Worked case study · 28/100 to 96/100</p>
        <h2 id="case-study-heading" className="mt-3 max-w-3xl text-3xl leading-tight">
          Before and after remediation across the six pillars.
        </h2>
        <p className="measure mt-3 text-base" style={{ color: 'var(--ink-2)' }}>
          A visual-only product surface starts at 28/100 (accessible UI primitives plus server auth boundaries, with all
          four agent-facing pillars failing). Applying the four missing contracts brings all six pillars to 100/100
          rubric points (reported as 96/100 with 4 points reserved for live edge canary verification).
        </p>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b" style={{ borderColor: 'var(--rule)' }}>
                <th className="py-3 pr-4 font-semibold">Pillar</th>
                <th className="py-3 pr-4 font-semibold">Baseline (28/100)</th>
                <th className="py-3 pr-4 font-semibold">Verified Target (96/100)</th>
                <th className="py-3 font-semibold">Verification Check</th>
              </tr>
            </thead>
            <tbody>
              {WORKED_CASE_ROWS.map((row) => (
                <tr key={row.pillar} className="border-b align-top" style={{ borderColor: 'var(--rule)' }}>
                  <td className="py-3 pr-4 font-medium" style={{ color: 'var(--ink)' }}>
                    {row.pillar}
                  </td>
                  <td className="py-3 pr-4" style={{ color: 'var(--ink-2)' }}>
                    {row.baseline}
                  </td>
                  <td className="py-3 pr-4" style={{ color: 'var(--ink-2)' }}>
                    {row.verified}
                  </td>
                  <td className="mono py-3 text-xs" style={{ color: 'var(--ink-2)' }}>
                    {row.check}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rule mt-16 pt-10" aria-labelledby="next-heading">
        <p className="eyebrow">Continue through the academy</p>
        <h2 id="next-heading" className="mt-3 max-w-3xl text-3xl leading-tight">
          Trace the plugin fixtures, decision record, and source inventory.
        </h2>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          <div className="run">
            <p className="eyebrow">Worked run · plugin fixtures</p>
            <p className="mt-2" style={{ color: 'var(--ink-2)' }}>
              Inspect the attributed AI Architect plugin fixtures (<code className="mono">contract-rag</code>,{' '}
              <code className="mono">support-triage</code>, and <code className="mono">personal-ai-coe</code>) on the
              worked-run surface.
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
