'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  MAX_MONTHLY_REQUESTS,
  MIN_MONTHLY_REQUESTS,
  estimateArchitecturePlan,
  parseMonthlyRequests,
  type ArchitectureWorkload,
  type ComplianceBoundary,
  type LatencyTier,
} from '@/lib/academy-graph/readiness-estimator'
import { exportDraft, roomById, MAX_ANSWER } from '@/lib/teaching-rooms/contract'

// The estimator drafts an Architecture Decision Record, so it belongs to the canonical
// architecture-decision room rather than to a room invented here.
const ADR_ROOM_ID = 'stage:architecture-decision'

type AdrEstimate = ReturnType<typeof estimateArchitecturePlan>

/** Each declared section gets the part of the estimate that answers it, never the whole ADR repeated. */
function sectionContent(section: string, estimate: AdrEstimate): string {
  const key = section.toLowerCase()
  const body = /risk|threat|failure|security/.test(key)
    ? estimate.risks.join('\n')
    : /cost|token|budget|envelope|scale/.test(key)
      ? estimate.planningAssumptions.join('\n')
      : /eval|test|verif|receipt|review/.test(key)
        ? estimate.tradeoffs.join('\n')
        : estimate.markdownAdr
  const trimmed = body.trim()
  return (trimmed || estimate.markdownAdr).slice(0, MAX_ANSWER)
}

function downloadText(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}

export function ArchitectureReadinessEstimator() {
  const [workload, setWorkload] = useState<ArchitectureWorkload>('code-worker-swarm')
  const [latencyTier, setLatencyTier] = useState<LatencyTier>('interactive-under-2s')
  const [compliance, setCompliance] = useState<ComplianceBoundary>('strict-human-gate')
  const [monthlyRequests, setMonthlyRequests] = useState<number>(5000)
  // The field keeps what was typed; the estimate uses the last valid number.
  const [requestsText, setRequestsText] = useState('5000')
  const requestsInvalid = parseMonthlyRequests(requestsText) === null

  const estimate = useMemo(
    () =>
      estimateArchitecturePlan({
        workload,
        latencyTier,
        compliance,
        monthlyRequests,
      }),
    [workload, latencyTier, compliance, monthlyRequests],
  )

  const roomDraft = useMemo(() => {
    const room = roomById(ADR_ROOM_ID)
    const sections = room?.artifact?.requiredSections ?? []
    if (!room || !sections.length) {
      return { ok: false as const, reason: `The ${ADR_ROOM_ID} room is not published in this build.` }
    }
    const answers: Record<string, string> = {}
    for (const section of sections) answers[section] = sectionContent(section, estimate)
    return { ok: true as const, json: exportDraft({ roomId: room.id, answers }, new Date().toISOString()) }
  }, [estimate])

  return (
    <section
      aria-labelledby="adr-estimator-title"
      className="rule mt-14 pt-10"
    >
      <p className="eyebrow">Architecture readiness check · runs in this tab</p>
      <h2 id="adr-estimator-title" className="mt-3 text-3xl">
        Scope your system boundary before writing prompts
      </h2>
      <p className="measure mt-3 text-base" style={{ color: 'var(--ink-2)' }}>
        Draft an inspectable Architecture Decision Record and rough token envelope
        for your workload, then export it to Markdown or carry it into a practice room.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-4">
          <div>
            <label htmlFor="adr-workload" className="block text-sm font-medium">
              Primary workload
            </label>
            <select
              id="adr-workload"
              value={workload}
              onChange={(e) => setWorkload(e.target.value as ArchitectureWorkload)}
              className="mt-1.5 w-full rounded-lg border px-3 py-2 text-sm"
            >
              <option value="copilot-rag">Grounded Copilot / RAG Synthesizer</option>
              <option value="code-worker-swarm">Code / Ops Worker Swarm (Maker + Checker)</option>
              <option value="regulated-workflow">Regulated Workflow with Audit Ledger</option>
            </select>
          </div>

          <div>
            <label htmlFor="adr-latency" className="block text-sm font-medium">
              Execution &amp; latency profile
            </label>
            <select
              id="adr-latency"
              value={latencyTier}
              onChange={(e) => setLatencyTier(e.target.value as LatencyTier)}
              className="mt-1.5 w-full rounded-lg border px-3 py-2 text-sm"
            >
              <option value="interactive-under-2s">Interactive response (&lt; 2s budget)</option>
              <option value="async-batch">Asynchronous / scheduled batch run</option>
            </select>
          </div>

          <div>
            <label htmlFor="adr-compliance" className="block text-sm font-medium">
              Authority &amp; compliance gate
            </label>
            <select
              id="adr-compliance"
              value={compliance}
              onChange={(e) => setCompliance(e.target.value as ComplianceBoundary)}
              className="mt-1.5 w-full rounded-lg border px-3 py-2 text-sm"
            >
              <option value="strict-human-gate">Human approval required on external writes / spend</option>
              <option value="eu-residency-pii">EU PII scrubbing &amp; hashed identifiers</option>
              <option value="standard">Standard scoped runtime tokens</option>
            </select>
          </div>

          <div>
            <label htmlFor="adr-requests" className="block text-sm font-medium">
              Estimated requests / month
            </label>
            <input
              id="adr-requests"
              type="number"
              min={MIN_MONTHLY_REQUESTS}
              max={MAX_MONTHLY_REQUESTS}
              step={100}
              value={requestsText}
              onChange={(e) => {
                setRequestsText(e.target.value)
                const next = parseMonthlyRequests(e.target.value)
                if (next !== null) setMonthlyRequests(next)
              }}
              onBlur={() => setRequestsText(String(monthlyRequests))}
              aria-invalid={requestsInvalid}
              aria-describedby={requestsInvalid ? 'adr-requests-hint' : undefined}
              className="mt-1.5 w-full rounded-lg border px-3 py-2 text-sm font-mono"
            />
            {requestsInvalid && (
              <p id="adr-requests-hint" className="mt-1.5 text-sm" style={{ color: 'var(--ink-2)' }}>
                Enter a whole number from {MIN_MONTHLY_REQUESTS.toLocaleString('en-US')} to{' '}
                {MAX_MONTHLY_REQUESTS.toLocaleString('en-US')}.
              </p>
            )}
          </div>
        </div>

        <div
          aria-live="polite"
          className="rounded-2xl border p-6 space-y-4"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-xl font-semibold">{estimate.patternName}</h3>
            <span className="text-xs font-mono" style={{ color: 'var(--ink-2)' }}>
              ~{estimate.estimatedTokenEnvelope.monthlyTokens.toLocaleString('en-US')} tok/mo (est.)
            </span>
          </div>

          <div>
            <p className="text-xs font-mono uppercase tracking-wider" style={{ color: 'var(--ink-2)' }}>
              Authority model
            </p>
            <p className="mt-1 text-sm">{estimate.authorityModel}</p>
          </div>

          <div>
            <p className="text-xs font-mono uppercase tracking-wider" style={{ color: 'var(--ink-2)' }}>
              Release gate &amp; track
            </p>
            <p className="mt-1 text-sm">{estimate.evalGate}</p>
            <p className="mt-1 text-xs font-mono" style={{ color: 'var(--ink-2)' }}>
              Track: {estimate.recommendedTrack}
            </p>
          </div>

          <div>
            <p className="text-xs font-mono uppercase tracking-wider" style={{ color: 'var(--ink-2)' }}>
              Architectural trade-offs &amp; planning notes
            </p>
            <ul className="mt-1.5 list-disc pl-5 text-sm space-y-1">
              {estimate.tradeoffs.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="mt-2 text-xs" style={{ color: 'var(--ink-2)' }}>
              {estimate.planningAssumptions[0]}
            </p>
          </div>

          <div>
            <p className="text-xs font-mono uppercase tracking-wider" style={{ color: 'var(--ink-2)' }}>
              Top risks to block first
            </p>
            <ul className="mt-1.5 list-disc pl-5 text-sm space-y-1">
              {estimate.risks.map((risk) => (
                <li key={risk}>{risk}</li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() =>
                downloadText('architecture-decision-draft.md', estimate.markdownAdr, 'text/markdown;charset=utf-8')
              }
              className="btn btn-primary"
            >
              Download ADR Markdown
            </button>
            <button
              type="button"
              onClick={() =>
                downloadText('architecture-decision-draft.json', estimate.json, 'application/json;charset=utf-8')
              }
              className="btn btn-quiet"
            >
              Export JSON spec
            </button>
            <button
              type="button"
              disabled={!roomDraft.ok}
              onClick={() =>
                roomDraft.ok &&
                downloadText('academy-room-draft.json', JSON.stringify(roomDraft.json, null, 2), 'application/json;charset=utf-8')
              }
              className="btn btn-quiet"
            >
              Export practice-room draft
            </button>
            {estimate.studioTransitions.slice(0, 2).map((transition) => (
              <Link key={transition.href} href={transition.href} className="btn btn-quiet">
                {transition.label} →
              </Link>
            ))}
            {!roomDraft.ok && (
              <p className="w-full text-xs" style={{ color: 'var(--ink-2)' }}>
                Practice-room export unavailable: {roomDraft.reason}
              </p>
            )}
            <a href="#human-capture" className="btn btn-quiet">
              Join cohort waitlist →
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
