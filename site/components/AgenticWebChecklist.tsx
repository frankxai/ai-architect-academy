'use client'

import { useMemo, useState } from 'react'

export interface PillarCheckItem {
  readonly id: string
  readonly pillarNumber: string
  readonly title: string
  readonly probeTarget: string
  readonly points: number
  readonly sectionAnchor: string
  readonly implementedOnThisSite: boolean
  readonly thisSiteEvidence: string
  readonly syntheticBaselinePassed: boolean
}

const DEFAULT_PATTERN_URL =
  'https://github.com/frankxai/ai-architect-academy/blob/main/01-design-patterns/agentic-web-architecture-pattern.md'

const PILLAR_CHECKS: readonly PillarCheckItem[] = [
  {
    id: 'rfc9727-catalog',
    pillarNumber: '01',
    title: 'RFC 9727 API catalog (/.well-known/api-catalog)',
    probeTarget: 'GET/HEAD/OPTIONS /.well-known/api-catalog -> application/linkset+json + API item links',
    points: 18,
    sectionAnchor: '#pillar-1--rfc-9727-api-catalog-well-knownapi-catalog',
    implementedOnThisSite: true,
    thisSiteEvidence: 'Implemented in site/app/.well-known/api-catalog/route.ts',
    syntheticBaselinePassed: false,
  },
  {
    id: 'vary-accept',
    pillarNumber: '02',
    title: 'Symmetric Vary: Accept + RFC 9110 ;q= negotiation',
    probeTarget: 'Accept: text/markdown;q=0.1, text/*;q=1 -> text/html + Vary: Accept',
    points: 18,
    sectionAnchor: '#pillar-2--vary-accept-markdown-content-negotiation',
    implementedOnThisSite: false,
    thisSiteEvidence: 'Not deployed on this site (static /llms.txt and /agents.md routes only)',
    syntheticBaselinePassed: false,
  },
  {
    id: 'sep2127-mcp-card',
    pillarNumber: '03',
    title: 'SEP-2127 MCP server card (/.well-known/mcp.json)',
    probeTarget: 'GET /.well-known/mcp.json -> description <= 90 chars + verified transport remotes',
    points: 14,
    sectionAnchor: '#pillar-3--sep-2127-mcp-server-card-well-knownmcpjson--honest-transport-declarations',
    implementedOnThisSite: false,
    thisSiteEvidence: 'Not deployed on this site (pattern reference only; no /.well-known/mcp.json route)',
    syntheticBaselinePassed: false,
  },
  {
    id: 'webmcp-create-agent',
    pillarNumber: '04',
    title: 'W3C WebMCP + frozen createAgent snapshot bridge',
    probeTarget: 'document.modelContext ?? navigator.modelContext + AbortController rollback',
    points: 22,
    sectionAnchor:
      '#pillar-4--w3c-webmcp-documentmodelcontext--navigatormodelcontext--headless-ui-sdk-createagent-bridge',
    implementedOnThisSite: true,
    thisSiteEvidence: 'Implemented in site/lib/webmcp.mjs (registerWebTools with AbortController rollback)',
    syntheticBaselinePassed: false,
  },
  {
    id: 'composable-registry',
    pillarNumber: '05',
    title: 'Composable component registry (/r/*.json)',
    probeTarget: 'GET /r/registry.json -> schema-valid shadcn registry manifest',
    points: 12,
    sectionAnchor: '#pillar-5--composable-component-registries-shadcn-rjson',
    implementedOnThisSite: false,
    thisSiteEvidence: 'Not deployed on this site (pattern reference only; no /r/registry.json route)',
    syntheticBaselinePassed: true,
  },
  {
    id: 'fail-closed-safety',
    pillarNumber: '06',
    title: 'Fail-closed commerce, auth, and credential boundaries',
    probeTarget: 'Server-verified entitlements + explicit human consent on mutating routes',
    points: 16,
    sectionAnchor: '#pillar-6--fail-closed-commerce-auth--credential-boundaries',
    implementedOnThisSite: true,
    thisSiteEvidence: 'Implemented in site/app/api/waitlist/route.ts and site/lib/resource-access/handler.ts',
    syntheticBaselinePassed: true,
  },
] as const

const INITIAL_CHECKED: Record<string, boolean> = Object.fromEntries(
  PILLAR_CHECKS.map((item) => [item.id, item.implementedOnThisSite]),
)

export function AgenticWebChecklist({
  patternSourceUrl = DEFAULT_PATTERN_URL,
}: {
  readonly patternSourceUrl?: string
}) {
  const [checked, setChecked] = useState<Record<string, boolean>>(INITIAL_CHECKED)
  const [selectedId, setSelectedId] = useState<string>(PILLAR_CHECKS[0].id)

  const totalPossible = useMemo(
    () => PILLAR_CHECKS.reduce((sum, item) => sum + item.points, 0),
    [],
  )

  const currentScore = useMemo(
    () =>
      PILLAR_CHECKS.reduce(
        (sum, item) => sum + (checked[item.id] ? item.points : 0),
        0,
      ),
    [checked],
  )

  const passedCount = useMemo(
    () => PILLAR_CHECKS.filter((item) => checked[item.id]).length,
    [checked],
  )

  const activeItem = useMemo(
    () => PILLAR_CHECKS.find((item) => item.id === selectedId) ?? PILLAR_CHECKS[0],
    [selectedId],
  )

  function applyPreset(mode: 'this-site' | 'synthetic-baseline' | 'all-pillars') {
    setChecked(
      Object.fromEntries(
        PILLAR_CHECKS.map((item) => [
          item.id,
          mode === 'this-site'
            ? item.implementedOnThisSite
            : mode === 'synthetic-baseline'
              ? item.syntheticBaselinePassed
              : true,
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
            <p className="eyebrow">Illustrative rubric worksheet (not an empirical benchmark)</p>
            <div className="mt-2 flex items-baseline gap-3" aria-live="polite">
              <span className="display text-4xl" style={{ color: 'var(--ink)' }}>
                {currentScore}/{totalPossible}
              </span>
              <span className={`verdict ${scoreTone}`}>
                {passedCount} of {PILLAR_CHECKS.length} pillars selected
              </span>
            </div>
            <p className="mt-2 text-sm" style={{ color: 'var(--ink-2)' }}>
              Weights sum directly across the six controls. Default preset shows only the pillars currently implemented
              in <code className="mono">site/</code>.
            </p>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Worksheet presets">
            <button
              type="button"
              className="btn btn-quiet text-sm"
              onClick={() => applyPreset('this-site')}
            >
              This site&apos;s live status
            </button>
            <button
              type="button"
              className="btn btn-quiet text-sm"
              onClick={() => applyPreset('synthetic-baseline')}
            >
              Synthetic fixture baseline
            </button>
            <button
              type="button"
              className="btn btn-primary text-sm"
              onClick={() => applyPreset('all-pillars')}
            >
              Full 6-pillar reference
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <ol className="stages" aria-label="Six Agentic Web pillars">
          {PILLAR_CHECKS.map((item) => {
            const isChecked = Boolean(checked[item.id])
            const isSelected = activeItem.id === item.id
            return (
              <li
                key={item.id}
                style={{
                  gridTemplateColumns: 'auto minmax(0, 1fr) auto',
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
                  className="min-w-0 text-left [overflow-wrap:anywhere]"
                  aria-pressed={isSelected}
                >
                  <span className="block font-medium" style={{ color: 'var(--ink)' }}>
                    {item.title}
                  </span>
                  <span className="mono mt-1 block text-xs" style={{ color: 'var(--ink-2)' }}>
                    {item.thisSiteEvidence}
                  </span>
                </button>

                <span className={`verdict ${isChecked ? 'v-pass' : 'v-open'}`}>
                  {isChecked ? `${item.points} pts` : '0 pts'}
                </span>
              </li>
            )
          })}
        </ol>

        <aside
          className="night min-w-0 rounded-2xl p-6 [overflow-wrap:anywhere]"
          aria-label="Selected pillar provenance link"
          aria-live="polite"
        >
          <p className="eyebrow" style={{ color: 'rgba(236,233,225,0.55)' }}>
            Pillar {activeItem.pillarNumber} · {activeItem.points} pts ·{' '}
            {activeItem.implementedOnThisSite ? 'Deployed on this site' : 'Reference pattern only'}
          </p>
          <h3 className="mt-2 text-2xl leading-snug" style={{ color: 'var(--night-paper)' }}>
            {activeItem.title}
          </h3>

          <dl className="studio-dl mt-5">
            <dt>Status in this repository</dt>
            <dd className="mono text-xs">{activeItem.thisSiteEvidence}</dd>
            <dt>HTTP / runtime probe</dt>
            <dd className="mono text-xs">{activeItem.probeTarget}</dd>
            <dt>Canonical source</dt>
            <dd className="mono text-xs">01-design-patterns/agentic-web-architecture-pattern.md</dd>
          </dl>

          <p className="mt-6">
            <a
              href={`${patternSourceUrl}${activeItem.sectionAnchor}`}
              className="btn btn-primary text-sm"
            >
              Read Pillar {activeItem.pillarNumber} specification &amp; code
            </a>
          </p>
        </aside>
      </div>
    </div>
  )
}
