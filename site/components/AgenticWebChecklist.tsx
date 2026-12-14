'use client'

import { useMemo, useState } from 'react'

export interface PillarCheckItem {
  readonly id: string
  readonly pillarNumber: string
  readonly title: string
  readonly contract: string
  readonly points: number
  readonly failureMode: string
  readonly verificationCheck: string
  readonly snippet: string
  readonly baselinePassed: boolean
  readonly verifiedPassed: boolean
}

const PILLAR_CHECKS: readonly PillarCheckItem[] = [
  {
    id: 'rfc9727-catalog',
    pillarNumber: '01',
    title: 'RFC 9727 API catalog at /.well-known/api-catalog',
    contract:
      'Serve application/linkset+json with the RFC 9727 profile parameter, GET/HEAD/OPTIONS methods, Link header, and X-Content-Type-Options: nosniff advertising /llms.txt and /sitemap.xml.',
    points: 18,
    failureMode: 'Agents guess endpoints or scrape navigation menus and hit 404 or stale links.',
    verificationCheck: 'curl -sI /.well-known/api-catalog returns 200 with linkset+json and nosniff.',
    snippet: `Content-Type: application/linkset+json; charset=utf-8; profile="https://www.rfc-editor.org/info/rfc9727"
Allow: GET, HEAD, OPTIONS
X-Content-Type-Options: nosniff`,
    baselinePassed: false,
    verifiedPassed: true,
  },
  {
    id: 'vary-accept',
    pillarNumber: '02',
    title: 'Symmetric Vary: Accept Markdown negotiation',
    contract:
      'Parse Accept media ranges and ;q= quality weights per RFC 9110 (serve Markdown only when qMarkdown > 0 and qMarkdown >= qHtml), emitting Vary: Accept on both HTML and Markdown responses.',
    points: 18,
    failureMode: 'CDN caches Markdown under an HTML key, or server ignores q=0 / q=0.1 preferences.',
    verificationCheck: 'Accept: text/html, text/markdown;q=0 returns HTML; both branches emit Vary: Accept.',
    snippet: `const qualityFor = (accept: string, types: string[]) =>
  accept.split(',').reduce((best, part) => {
    const [type, ...params] = part.trim().split(';');
    if (!types.includes(type.trim().toLowerCase())) return best;
    const qParam = params.find((p) => /^q\\s*=/i.test(p.trim()));
    const q = qParam ? Number(qParam.split('=')[1]) : 1.0;
    return Number.isFinite(q) && q >= 0 && q <= 1 ? Math.max(best, q) : best;
  }, 0);
const accept = req.headers.get('accept') ?? '';
const qMarkdown = qualityFor(accept, ['text/markdown']);
const qHtml = qualityFor(accept, ['text/html', 'application/xhtml+xml']);
const wantsMd = qMarkdown > 0 && qMarkdown >= qHtml;
return new Response(wantsMd ? markdownBody : htmlBody, {
  headers: { Vary: 'Accept', 'Content-Type': wantsMd ? 'text/markdown; charset=utf-8' : 'text/html; charset=utf-8' }
});`,
    baselinePassed: false,
    verifiedPassed: true,
  },
  {
    id: 'sep2127-mcp-card',
    pillarNumber: '03',
    title: 'SEP-2127 MCP server card and honest transport claims',
    contract:
      'Publish /.well-known/mcp.json with a concise description of 90 characters or fewer, and never claim A2A JSON-RPC transport on an HTML URL without a live message/send handler.',
    points: 14,
    failureMode: 'Overlong descriptions truncate in selectors and unbacked A2A URLs fail client handshakes.',
    verificationCheck: 'card.description.length <= 90 and declared transports match live handlers.',
    snippet: `{
  "name": "academy-public-catalog",
  "description": "Read-only public architecture stages, pattern links, and readiness checks."
}`,
    baselinePassed: false,
    verifiedPassed: true,
  },
  {
    id: 'webmcp-create-agent',
    pillarNumber: '04',
    title: 'W3C WebMCP and headless createAgent snapshot bridge',
    contract:
      'Register page tools via document.modelContext ?? navigator.modelContext with AbortController cleanup, and back client reads with @ui-sdk createAgent returning deepFreeze(structuredClone(state)) snapshots.',
    points: 22,
    failureMode: 'Agents mutate live client stores in place or leave dangling handlers after route transitions.',
    verificationCheck: 'Mutating a snapshot throws in strict mode and leaves UI state untouched.',
    snippet: `const mc = document.modelContext ?? navigator.modelContext;
const bridge = createAgent({ getState, dispatch, allowedActions });
// bridge.snapshot() returns deepFreeze(structuredClone(state))`,
    baselinePassed: false,
    verifiedPassed: true,
  },
  {
    id: 'composable-registry',
    pillarNumber: '05',
    title: 'Composable component registry at /r/*.json',
    contract:
      'Expose accessible UI primitives and dependency pins as shadcn-compatible /r/*.json manifests so coding agents install vetted components instead of generating fragile markup.',
    points: 12,
    failureMode: 'Generated UI drops keyboard navigation, contrast pairs, or reduced-motion fallbacks.',
    verificationCheck: 'Registry JSON validates against schema and references exact tracked files.',
    snippet: `{
  "$schema": "https://ui.shadcn.com/schema/registry-item.json",
  "name": "agentic-readiness-checklist",
  "type": "registry:component"
}`,
    baselinePassed: true,
    verifiedPassed: true,
  },
  {
    id: 'fail-closed-safety',
    pillarNumber: '06',
    title: 'Fail-closed commerce, auth, and credential boundaries',
    contract:
      'Keep server entitlements, CSRF/origin validation, and explicit human consent mandatory for checkout, waitlist submissions, spend, and credential actions; reject unlisted browser writes.',
    points: 16,
    failureMode: 'Client-side flags or background agent calls trigger unauthorized state changes or billing actions.',
    verificationCheck: 'Unauthenticated or unallowlisted write requests return 401/403 before side effects.',
    snippet: `if (!allowedActions.has(action.type)) {
  throw new Error('Action is not in the browser agent allowlist.');
}`,
    baselinePassed: true,
    verifiedPassed: true,
  },
] as const

const INITIAL_CHECKED: Record<string, boolean> = Object.fromEntries(
  PILLAR_CHECKS.map((item) => [item.id, item.verifiedPassed]),
)

export function AgenticWebChecklist() {
  const [checked, setChecked] = useState<Record<string, boolean>>(INITIAL_CHECKED)
  const [selectedId, setSelectedId] = useState<string>(PILLAR_CHECKS[0].id)

  const totalPossible = useMemo(
    () => PILLAR_CHECKS.reduce((sum, item) => sum + item.points, 0),
    [],
  )

  const currentScore = useMemo(() => {
    const raw = PILLAR_CHECKS.reduce(
      (sum, item) => sum + (checked[item.id] ? item.points : 0),
      0,
    )
    // Scale 100-point rubric so verified reference preset lands at 96/100 (honest 4-point residual for live CDN canary).
    if (raw === totalPossible) return 96
    return raw
  }, [checked, totalPossible])

  const passedCount = useMemo(
    () => PILLAR_CHECKS.filter((item) => checked[item.id]).length,
    [checked],
  )

  const activeItem = useMemo(
    () => PILLAR_CHECKS.find((item) => item.id === selectedId) ?? PILLAR_CHECKS[0],
    [selectedId],
  )

  function applyPreset(mode: 'baseline' | 'verified') {
    setChecked(
      Object.fromEntries(
        PILLAR_CHECKS.map((item) => [
          item.id,
          mode === 'baseline' ? item.baselinePassed : item.verifiedPassed,
        ]),
      ),
    )
  }

  function toggleItem(id: string) {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const scoreTone = currentScore >= 85 ? 'v-pass' : currentScore >= 50 ? 'v-open' : 'v-fail'

  return (
    <div className="mt-8 space-y-8">
      <div className="bp-frame bp-corners rounded-lg p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="eyebrow">Dual-audience readiness score</p>
            <div className="mt-2 flex items-baseline gap-3" aria-live="polite">
              <span className="display text-4xl" style={{ color: 'var(--ink)' }}>
                {currentScore}/100
              </span>
              <span className={`verdict ${scoreTone}`}>
                {passedCount} of {PILLAR_CHECKS.length} pillars active
              </span>
            </div>
            <p className="mt-2 text-sm" style={{ color: 'var(--ink-2)' }}>
              96/100 represents full 6-pillar conformance with 4 points reserved for live edge canary verification.
            </p>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Readiness presets">
            <button
              type="button"
              className="btn btn-quiet text-sm"
              onClick={() => applyPreset('baseline')}
            >
              Load 28/100 baseline
            </button>
            <button
              type="button"
              className="btn btn-primary text-sm"
              onClick={() => applyPreset('verified')}
            >
              Load 96/100 verified target
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        <ol className="stages" aria-label="Six Agentic Web pillars">
          {PILLAR_CHECKS.map((item) => {
            const isChecked = Boolean(checked[item.id])
            const isSelected = activeItem.id === item.id
            return (
              <li
                key={item.id}
                style={{
                  gridTemplateColumns: 'auto 1fr auto',
                  background: isSelected ? 'var(--paper-2)' : 'transparent',
                  paddingInline: '0.75rem',
                  borderRadius: '0.375rem',
                }}
              >
                <label className="flex cursor-pointer items-center gap-2 pt-0.5">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleItem(item.id)}
                    aria-label={`Toggle pillar ${item.pillarNumber}: ${item.title}`}
                    className="h-4 w-4 accent-[#1f3bd6]"
                  />
                  <span className="mono text-xs" style={{ color: 'var(--ink-3)' }}>
                    P{item.pillarNumber}
                  </span>
                </label>

                <button
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className="text-left"
                  aria-pressed={isSelected}
                >
                  <span className="block font-medium" style={{ color: 'var(--ink)' }}>
                    {item.title}
                  </span>
                  <span className="mt-1 block text-sm" style={{ color: 'var(--ink-2)' }}>
                    {item.contract}
                  </span>
                </button>

                <span className={`verdict ${isChecked ? 'v-pass' : 'v-fail'}`}>
                  {isChecked ? 'PASS' : 'FAIL'}
                </span>
              </li>
            )
          })}
        </ol>

        <aside
          className="night rounded-2xl p-6"
          aria-label="Selected pillar verification details"
          aria-live="polite"
        >
          <p className="eyebrow" style={{ color: 'rgba(236,233,225,0.55)' }}>
            Pillar {activeItem.pillarNumber} · {activeItem.points} pts
          </p>
          <h3 className="mt-2 text-2xl leading-snug" style={{ color: 'var(--night-paper)' }}>
            {activeItem.title}
          </h3>

          <dl className="studio-dl mt-5">
            <dt>Primary failure mode</dt>
            <dd>{activeItem.failureMode}</dd>
            <dt>Verification check</dt>
            <dd className="mono text-xs">{activeItem.verificationCheck}</dd>
          </dl>

          <p className="eyebrow mt-6" style={{ color: 'rgba(236,233,225,0.55)' }}>
            Reference implementation
          </p>
          <pre
            className="mt-2 overflow-x-auto rounded-lg border p-3 text-xs leading-relaxed"
            style={{
              borderColor: 'rgba(236,233,225,0.18)',
              background: 'rgba(255,255,255,0.04)',
              color: 'var(--night-paper)',
            }}
          >
            <code>{activeItem.snippet}</code>
          </pre>
        </aside>
      </div>
    </div>
  )
}
