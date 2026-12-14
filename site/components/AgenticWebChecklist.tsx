'use client'

import { useMemo, useState } from 'react'

export interface PillarCheckItem {
  readonly id: string
  readonly pillarNumber: string
  readonly title: string
  readonly probeTarget: string
  readonly points: number
  readonly sectionAnchor: string
  readonly baselinePassed: boolean
  readonly verifiedPassed: boolean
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
    baselinePassed: false,
    verifiedPassed: true,
  },
  {
    id: 'vary-accept',
    pillarNumber: '02',
    title: 'Symmetric Vary: Accept + RFC 9110 ;q= negotiation',
    probeTarget: 'Accept: text/html, text/markdown;q=0 -> text/html + Vary: Accept',
    points: 18,
    sectionAnchor: '#pillar-2--vary-accept-markdown-content-negotiation',
    baselinePassed: false,
    verifiedPassed: true,
  },
  {
    id: 'sep2127-mcp-card',
    pillarNumber: '03',
    title: 'SEP-2127 MCP server card (/.well-known/mcp.json)',
    probeTarget: 'GET /.well-known/mcp.json -> description <= 90 chars + verified transport remotes',
    points: 14,
    sectionAnchor: '#pillar-3--sep-2127-mcp-server-card--honest-agent-discovery',
    baselinePassed: false,
    verifiedPassed: true,
  },
  {
    id: 'webmcp-create-agent',
    pillarNumber: '04',
    title: 'W3C WebMCP + frozen createAgent snapshot bridge',
    probeTarget: 'document.modelContext ?? navigator.modelContext + AbortController rollback',
    points: 22,
    sectionAnchor: '#pillar-4--w3c-webmcp-documentmodelcontext--navigatormodelcontext--headless-ui-sdk-createagent-bridge',
    baselinePassed: false,
    verifiedPassed: true,
  },
  {
    id: 'composable-registry',
    pillarNumber: '05',
    title: 'Composable component registry (/r/*.json)',
    probeTarget: 'GET /r/registry.json -> schema-valid shadcn registry manifest',
    points: 12,
    sectionAnchor: '#pillar-5--composable-component-registries-shadcn-rjson',
    baselinePassed: true,
    verifiedPassed: true,
  },
  {
    id: 'fail-closed-safety',
    pillarNumber: '06',
    title: 'Fail-closed commerce, auth, and credential boundaries',
    probeTarget: 'Server-verified entitlements + explicit human consent on mutating routes',
    points: 16,
    sectionAnchor: '#pillar-6--fail-closed-commerce-auth--credential-boundaries',
    baselinePassed: true,
    verifiedPassed: true,
  },
] as const

const INITIAL_CHECKED: Record<string, boolean> = Object.fromEntries(
  PILLAR_CHECKS.map((item) => [item.id, item.verifiedPassed]),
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

  const currentScore = useMemo(() => {
    const raw = PILLAR_CHECKS.reduce(
      (sum, item) => sum + (checked[item.id] ? item.points : 0),
      0,
    )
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
              96/100 represents full six-pillar conformance with 4 points reserved for live edge canary verification.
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
                  <span className="mono mt-1 block text-xs" style={{ color: 'var(--ink-2)' }}>
                    {item.probeTarget}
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
          aria-label="Selected pillar provenance link"
          aria-live="polite"
        >
          <p className="eyebrow" style={{ color: 'rgba(236,233,225,0.55)' }}>
            Pillar {activeItem.pillarNumber} · {activeItem.points} pts
          </p>
          <h3 className="mt-2 text-2xl leading-snug" style={{ color: 'var(--night-paper)' }}>
            {activeItem.title}
          </h3>

          <dl className="studio-dl mt-5">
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
