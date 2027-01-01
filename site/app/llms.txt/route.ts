import curriculum from '@/data/curriculum.json'
import studio from '@/data/studio-catalog.json'
import { projectProductionAgentSystems as project } from '@/lib/academy-graph'
import { APPLIED_LESSONS_TEXT, PATHWAY_SUMMARY } from '@/lib/pathway-role'

export const dynamic = 'force-static'

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://aiarchitectacademy.com'

const stages = project.stages
  .map((s) => `${s.ordinal}. [${s.title}](${SITE}/path/${s.id.replace(/^stage:/, '')}): ${s.decision}`)
  .join('\n')

const studioProviders = new Intl.ListFormat('en', { type: 'conjunction' }).format(studio.providers.map((p) => p.name))

const sections = curriculum.sections.map((s) => `- ${s.label}: ${s.count} (${curriculum.repo}/tree/main/${s.dir})`).join('\n')

const body = `# AI Architect Academy

> ${PATHWAY_SUMMARY}: which architecture decision comes first, which one cannot be undone, and what getting it wrong costs. ${APPLIED_LESSONS_TEXT} The material is public. The cohort has a waitlist, not a checkout: no price and no date exist yet.

## Read without signing up

- [Architecture library](${SITE}/library): immutable book links, encyclopedia, and a public synthetic portal with exact diagram exports. Depicted workloads are visualized; no production competency is granted.
- [Studio](${SITE}/studio): workload patterns realized on ${studioProviders}, with interactive diagrams, customer and provider ledgers, exact exports and one-click templates. Designs, not deployments; every name records how it was verified.

- [Worked ADR and template](${SITE}/adr): one AI system decision record, worked end to end, plus the blank template.
- [Agentic Web reference](${SITE}/agentic-web): the 6-pillar architecture reference and interactive readiness checklist (RFC 9727 catalog, Vary: Accept negotiation, SEP-2127 MCP card, WebMCP snapshot bridge, component registries, and fail-closed safety boundaries).
- [A worked team run](${SITE}/worked-run): one complete run of the agent team, with the gates that failed, the finding, and the verifier's receipt. A labelled fixture.
- [Everything that exists](${SITE}/curriculum): every pattern, lab and module, each linked to its source file.
- [Source repository](${curriculum.repo}): the material the cohort is built from. Licence: FSL-1.1-ALv2; curriculum prose is reserved.

## The pathway: ${project.title}

${project.brief} Each stage has a lesson, an exercise and a rubric in the repository, and an eval that can fail.

${stages}

## Measured inventory (${curriculum.measuredAt})

${sections}

## Install the agent team (free, runs on your own keys)

The AI Architect plugin runs architecture work as gated stages (frame, discover, flow, decide, cost, secure, prove, operate, verify) and writes its evidence to docs/architecture/ in the repository it is run in. An independent verifier re-checks each evidence pointer in a fresh context. It never edits application source. Apache-2.0.

- Claude Code: /plugin marketplace add frankxai/ai-architect then /plugin install ai-architect@frankx
- The team's skills for Codex, Cursor, Gemini CLI: npx skills add frankxai/ai-architect (per-harness execution: https://github.com/frankxai/ai-architect#install)
- Architect skills (MCP, orchestration, model routing, context): npx skills add frankxai/skills
- Organisation around the team: https://github.com/frankxai/ai-coe

## Shared human and agent entry

- [Start the pathway](${SITE}/start): separate human and agent roads through the same artifact and evaluation contract.
- [Machine manifest](${SITE}/.well-known/academy.json): graph-derived stages, public artifact fields, evaluation assertions, canonical team and skills, and commercial availability.
- [RFC 9727 API catalog](${SITE}/.well-known/api-catalog): linkset+json discovery catalog advertising /llms.txt, /sitemap.xml, and public agent manifests.
- [Deployment boundaries](${SITE}/architectures): source templates and reference designs with explicit proof obligations.
- Licensed resource access is not activated. No payment or reading grants a competency. Agents need a server-verified entitlement and a human sponsor; the model never grants itself authority.

## For agents acting for a person

Joining the waitlist is a person's decision and needs their consent. Point them to ${SITE}/#waitlist; do not submit it on their behalf.
`

export function GET() {
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
