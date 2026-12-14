# Agentic Web Architecture Pattern

> Dual-audience web architecture for enterprise platforms and AI startups: turning visual-only browser surfaces into verifiable, cache-safe, fail-closed systems for both people and autonomous agents across the 6-Pillar Agentic Web Standard.

## Overview

Modern web applications serve two distinct consumers on the same canonical URLs:

1. **People** using desktop and mobile browsers who rely on visual hierarchy, accessible controls, and interactive flows.
2. **Agents** (CLI coding agents, browser assistants, and autonomous research clients) that discover capabilities via `.well-known` manifests, request compact Markdown representations, inspect client state through typed tool bridges, and install UI primitives from machine-readable registries.

Visual-only sites often leave autonomous clients guessing because they omit machine discovery catalogs, poison shared CDN caches during `Accept` content negotiation, expose mutable client state objects, or wire unconstrained write actions into browser scripts.

The **6-Pillar Agentic Web Standard** resolves these failure modes without duplicating sites or relaxing server security boundaries:

1. **Pillar 1 — RFC 9727 API catalog (`/.well-known/api-catalog`)**: Machine-readable linkset advertising discovery files, documentation, and sitemaps.
2. **Pillar 2 — `Vary: Accept` Markdown content negotiation**: Single-URL dual representation serving `text/html` and `text/markdown` with symmetric cache partitioning.
3. **Pillar 3 — SEP-2127 MCP Server Card (`/.well-known/mcp.json`)**: Concise capability discovery (`description <= 90` chars) with honest transport declarations.
4. **Pillar 4 — W3C WebMCP & headless `@ui-sdk` `createAgent` bridge**: Browser tool lifecycle via `document.modelContext ?? navigator.modelContext` paired with detached `deepFreeze` state snapshots.
5. **Pillar 5 — Composable component registries (`shadcn /r/*.json`)**: Deterministic UI primitive manifests for coding agents and product teams.
6. **Pillar 6 — Fail-closed commerce, auth, and credential boundaries**: Server-verified entitlements, explicit human consent before irreversible actions, and zero client-side authority escalation.

---

## Architecture Diagram

```mermaid
flowchart TB
    subgraph Consumers["Dual-Audience Consumers"]
        Human["Human Browser"]
        Agent["CLI / Autonomous Agent"]
        BrowserAgent["In-Browser Agent (WebMCP)"]
    end

    subgraph Edge["Edge & Content Negotiation (Pillar 1 & 2)"]
        Negotiator["Accept Header Negotiator<br/>Vary: Accept on HTML & Markdown"]
        Catalog["RFC 9727 Catalog<br/>/.well-known/api-catalog"]
        Card["SEP-2127 Card<br/>/.well-known/mcp.json"]
        Llms["/llms.txt & /sitemap.xml"]
        Registry["Component Registry<br/>/r/*.json (Pillar 5)"]
    end

    subgraph Client["Browser Runtime (Pillar 4)"]
        WebMCP["document.modelContext ?? navigator.modelContext<br/>Allowlisted Read/Draft Tools"]
        Bridge["@ui-sdk createAgent Bridge<br/>state() -> deepFreeze(snapshot)<br/>act() -> serialized dispatch"]
        UI["Accessible React / shadcn UI"]
    end

    subgraph Server["Fail-Closed Server Boundary (Pillar 6)"]
        Policy["Origin, CSRF & Schema Guard"]
        Entitlement["Server Entitlement & Consent Check"]
        Commerce["Checkout / Billing / Credentials<br/>Human Approval Required"]
        Audit["Immutable Audit Log"]
    end

    Human --> Negotiator
    Agent --> Catalog
    Agent --> Card
    Agent --> Llms
    Agent --> Registry
    Agent --> Negotiator

    Negotiator -->|"Accept: text/markdown (Vary: Accept)"| Llms
    Negotiator -->|"Accept: text/html (Vary: Accept)"| UI

    BrowserAgent --> WebMCP
    WebMCP --> Bridge
    Bridge <--> UI

    UI --> Policy
    Bridge -->|"Explicit user-triggered submit"| Policy
    Policy --> Entitlement
    Entitlement --> Commerce
    Entitlement --> Audit
```

---

## The Six Pillars in Detail

### Pillar 1 — RFC 9727 API Catalog (`/.well-known/api-catalog`)

Agents should not crawl arbitrary HTML menus to locate machine entrypoints. Serve an [RFC 9727](https://www.rfc-editor.org/info/rfc9727) linkset at `/.well-known/api-catalog`:

- **Content-Type**: `application/linkset+json; charset=utf-8; profile="https://www.rfc-editor.org/info/rfc9727"`
- **HTTP methods**: `GET`, `HEAD`, and `OPTIONS` (advertising `Allow: GET, HEAD, OPTIONS`).
- **Headers**: Emit `Link: <https://example.com/.well-known/api-catalog>; rel="api-catalog"` and `X-Content-Type-Options: nosniff`.
- **Targets**: Advertise `/llms.txt` (`service-doc`), `/sitemap.xml` (`service-meta`), and public discovery manifests (`describedby`).

```typescript
// app/.well-known/api-catalog/route.ts
const SITE = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://example.com').replace(/\/$/, '')
const PROFILE = 'https://www.rfc-editor.org/info/rfc9727'

const headers = {
  'Content-Type': `application/linkset+json; charset=utf-8; profile="${PROFILE}"`,
  'X-Content-Type-Options': 'nosniff',
  'Cache-Control': 'public, max-age=300',
  Allow: 'GET, HEAD, OPTIONS',
  Link: `<${SITE}/.well-known/api-catalog>; rel="api-catalog", <${SITE}/api/v1/catalog>; rel="item"; type="application/json", <${SITE}/llms.txt>; rel="service-doc"; type="text/plain", <${SITE}/sitemap.xml>; rel="service-meta"; type="application/xml"`,
}

const catalog = {
  linkset: [
    {
      anchor: `${SITE}/.well-known/api-catalog`,
      item: [
        { href: `${SITE}/api/v1/catalog`, type: 'application/json' },
        { href: `${SITE}/.well-known/mcp.json`, type: 'application/json' },
      ],
      'service-doc': [
        { href: `${SITE}/llms.txt`, type: 'text/plain' },
        { href: `${SITE}/agents.md`, type: 'text/markdown' },
      ],
      'service-meta': [
        { href: `${SITE}/sitemap.xml`, type: 'application/xml' },
      ],
    },
    {
      anchor: `${SITE}/api/v1/catalog`,
      'service-doc': [
        { href: `${SITE}/llms.txt`, type: 'text/plain' },
      ],
      describedby: [
        { href: `${SITE}/.well-known/mcp.json`, type: 'application/json' },
      ],
    },
  ],
}

export function GET() {
  return new Response(JSON.stringify(catalog, null, 2), { status: 200, headers })
}

export function HEAD() {
  return new Response(null, { status: 200, headers })
}

export function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      Allow: 'GET, HEAD, OPTIONS',
      'X-Content-Type-Options': 'nosniff',
      Link: headers.Link,
    },
  })
}
```

---

### Pillar 2 — `Vary: Accept` Markdown Content Negotiation

Serving Markdown on the same canonical URLs reduces agent token consumption by eliminating navigation chrome, inline scripts, and layout markup—**if and only if** CDN caching is partitioned symmetrically.

#### The Cache-Poisoning Failure Mode

If an edge proxy caches `text/markdown` on `/pricing` without `Vary: Accept` on **both** the HTML response and the Markdown response, the next human browser receives raw Markdown text, or an agent receives full HTML when requesting `Accept: text/markdown`.

#### Production Contract

1. Parse `Accept` media ranges and `;q=` quality parameters per [RFC 9110 §12.5.1](https://www.rfc-editor.org/rfc/rfc9110#section-12.5.1) (`q` defaults to `1.0`, `q=0` excludes the media type). Compute `qMarkdown` (`text/markdown`) and `qHtml` (`text/html` / `application/xhtml+xml`), and serve Markdown **only** when `qMarkdown > 0 && qMarkdown >= qHtml`.
2. Always return `Vary: Accept` on **both** the `text/html; charset=utf-8` branch and the `text/markdown; charset=utf-8` branch.
3. Preserve canonical `<link rel="canonical">` / `Link` parity so neither format creates duplicate-index ambiguity.
4. Keep dynamic personalized data out of shared public cache keys (`Cache-Control: private, no-store` for authenticated views).

```typescript
// middleware-negotiation.ts
export interface MediaMatch {
  readonly q: number
  readonly specificity: number
}

/**
 * Resolve quality and specificity for a concrete media type (e.g. "text/html" or "text/markdown")
 * per RFC 9110 §12.5.1: exact "type/subtype" (3) beats "type/*" (2) beats "*/*" (1).
 */
export function resolveMediaQuality(accept: string, targetType: string): MediaMatch {
  const [targetMain, targetSub] = targetType.toLowerCase().split('/')
  let bestSpec = 0
  let bestQ = 0

  for (const rawRange of accept.split(',')) {
    const trimmed = rawRange.trim()
    if (!trimmed) continue
    const [rawType, ...params] = trimmed.split(';')
    const [rangeMain, rangeSub] = rawType.trim().toLowerCase().split('/')
    if (!rangeMain || !rangeSub) continue

    let spec = 0
    if (rangeMain === targetMain && rangeSub === targetSub) spec = 3
    else if (rangeMain === targetMain && rangeSub === '*') spec = 2
    else if (rangeMain === '*' && rangeSub === '*') spec = 1
    else continue

    let q = 1.0
    let validQ = true
    for (const param of params) {
      const match = param.trim().match(/^q\s*=\s*(.+)$/i)
      if (!match) continue
      const parsed = Number(match[1].trim())
      if (!Number.isFinite(parsed) || parsed < 0 || parsed > 1) {
        validQ = false
        break
      }
      q = parsed
    }
    if (!validQ) continue

    if (spec > bestSpec || (spec === bestSpec && q > bestQ)) {
      bestSpec = spec
      bestQ = q
    }
  }

  return { q: bestSpec > 0 ? bestQ : 0, specificity: bestSpec }
}

export function parseAcceptQuality(accept: string): {
  qMarkdown: number
  qHtml: number
  prefersMarkdown: boolean
} {
  if (!accept.trim()) {
    return { qMarkdown: 0, qHtml: 1, prefersMarkdown: false }
  }
  const md = resolveMediaQuality(accept, 'text/markdown')
  const html = resolveMediaQuality(accept, 'text/html')
  const xhtml = resolveMediaQuality(accept, 'application/xhtml+xml')
  const bestHtml =
    html.q > xhtml.q || (html.q === xhtml.q && html.specificity >= xhtml.specificity)
      ? html
      : xhtml

  const prefersMarkdown =
    md.q > 0 &&
    (md.q > bestHtml.q || (md.q === bestHtml.q && md.specificity > bestHtml.specificity))

  return { qMarkdown: md.q, qHtml: bestHtml.q, prefersMarkdown }
}

export function negotiateRepresentation(request: Request, htmlBody: string, markdownBody: string): Response {
  const { prefersMarkdown } = parseAcceptQuality(request.headers.get('accept') ?? '')
  const wantsMarkdown = prefersMarkdown

  const commonHeaders: Record<string, string> = {
    Vary: 'Accept',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'public, max-age=300, s-maxage=3600',
  }

  if (wantsMarkdown) {
    return new Response(markdownBody, {
      status: 200,
      headers: {
        ...commonHeaders,
        'Content-Type': 'text/markdown; charset=utf-8',
      },
    })
  }

  return new Response(htmlBody, {
    status: 200,
    headers: {
      ...commonHeaders,
      'Content-Type': 'text/html; charset=utf-8',
    },
  })
}
```

---

### Pillar 3 — SEP-2127 MCP Server Card (`/.well-known/mcp.json`) & Honest Transport Declarations

An MCP Server Card at `/.well-known/mcp.json` gives clients a lightweight, static summary before opening a transport session.

#### Strict Invariants

- **`description` must be `<= 90` characters**: Long prose descriptions break compact directory cards and client tool selectors.
- **Declare only live transports**: Never claim an A2A JSON-RPC transport on an HTML URL where no A2A `message/send` handler exists. If a surface is static documentation or read-only HTTP discovery, state that explicitly.
- **Explicit capability boundary**: Keep server-side auth and schema validation authoritative; discovery metadata never grants permission.

```json
{
  "name": "academy-public-catalog",
  "version": "1.0.0",
  "description": "Read-only public architecture stages, pattern links, and readiness checks.",
  "transport": {
    "type": "streamable-http",
    "endpoint": "https://example.com/mcp"
  },
  "capabilities": {
    "tools": { "listChanged": false },
    "resources": { "subscribe": false }
  }
}
```

*(Notice `description` above is 74 characters, well within the `<= 90` character limit.)*

---

### Pillar 4 — W3C WebMCP (`document.modelContext ?? navigator.modelContext`) & Headless `@ui-sdk` `createAgent` Bridge

In-browser agents operate safest when pages register typed, lifecycle-scoped tools rather than forcing agents to guess fragile CSS selectors or scrape DOM state.

#### 1. Browser Feature Detection & Lifecycle

Always resolve the WebMCP context with `document.modelContext ?? navigator.modelContext` and bind every registration to an `AbortController` tied to component unmount or route change:

```typescript
// webmcp-register.ts
export interface WebMcpTool {
  name: string
  description: string
  inputSchema: Record<string, unknown>
  annotations?: { readOnlyHint?: boolean; destructiveHint?: boolean }
  execute: (input: unknown, opts?: { signal: AbortSignal }) => Promise<unknown>
}

export function attachPageTools(tools: readonly WebMcpTool[]): {
  ready: Promise<boolean>
  stop: () => void
} {
  const doc = document as Document & { modelContext?: { registerTool?: Function } }
  const nav = navigator as Navigator & { modelContext?: { registerTool?: Function } }
  const modelContext = doc.modelContext ?? nav.modelContext
  const controller = new AbortController()
  const stop = () => controller.abort()

  if (!modelContext?.registerTool) {
    return { ready: Promise.resolve(false), stop }
  }

  const seen = new Set<string>()
  const pending: Promise<unknown>[] = []
  try {
    for (const tool of tools) {
      if (!/^[A-Za-z0-9_.-]{1,128}$/.test(tool.name) || seen.has(tool.name)) {
        throw new Error(`Invalid or duplicate WebMCP tool "${tool.name}".`)
      }
      seen.add(tool.name)
    }
    for (const tool of tools) {
      pending.push(
        Promise.resolve(modelContext.registerTool(tool, { signal: controller.signal })),
      )
    }
  } catch (err) {
    // Roll back any registrations already started before a synchronous failure.
    stop()
    void Promise.allSettled(pending)
    throw err
  }

  const ready = Promise.all(pending).then(
    () => !controller.signal.aborted,
    () => {
      // Roll back sibling registrations if an asynchronous registration rejects.
      stop()
      return false
    },
  )

  return { ready, stop }
}
```

#### 2. Headless `@ui-sdk` `createAgent` State / Act / Snapshot Bridge

A common client-side bug is returning live React store references from `agent.state()` or WebMCP read tools. An agent inspecting or transforming the returned object accidentally mutates UI state in place, bypassing validation.

Solve this with a headless `@ui-sdk` `createAgent` bridge that separates **state snapshots**, **serialized actions**, and **deeply frozen reads**:

```typescript
// agent-bridge.ts (headless @ui-sdk createAgent pattern for plain JSON UI state)
export type JsonPrimitive = string | number | boolean | null
export type JsonValue =
  | JsonPrimitive
  | readonly JsonValue[]
  | { readonly [key: string]: JsonValue }
export type JsonObject = { readonly [key: string]: JsonValue }

export function assertPlainJsonValue(value: unknown, path = 'state'): void {
  if (value === null) return
  const kind = typeof value
  if (kind === 'string' || kind === 'boolean') return
  if (kind === 'number') {
    if (!Number.isFinite(value)) {
      throw new TypeError(`${path} must not contain NaN or Infinity.`)
    }
    return
  }
  if (kind !== 'object') {
    throw new TypeError(`${path} must be a plain JSON value (received ${kind}).`)
  }
  if (ArrayBuffer.isView(value) || value instanceof ArrayBuffer) {
    throw new TypeError(`${path} must not contain ArrayBuffer or typed-array views; encode binary data before storing in UI agent state.`)
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      assertPlainJsonValue(value[i], `${path}[${i}]`)
    }
    return
  }
  const proto = Object.getPrototypeOf(value)
  if (proto !== Object.prototype && proto !== null) {
    throw new TypeError(`${path} must be a plain JSON object.`)
  }
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    assertPlainJsonValue(v, `${path}.${k}`)
  }
}

export function deepFreeze<T extends JsonValue>(value: T): Readonly<T> {
  assertPlainJsonValue(value)
  const cloned = structuredClone(value)
  const freezeNode = (node: unknown): void => {
    if (node === null || typeof node !== 'object') return
    Object.freeze(node)
    if (Array.isArray(node)) {
      for (const item of node) freezeNode(item)
    } else {
      for (const prop of Object.values(node as Record<string, unknown>)) freezeNode(prop)
    }
  }
  freezeNode(cloned)
  return cloned
}

export interface AgentBridgeConfig<
  TState extends JsonObject,
  TAction extends { type: string },
> {
  getState: () => TState
  dispatch: (action: TAction) => Promise<void> | void
  allowedActions: ReadonlySet<TAction['type']>
}

export function createAgent<
  TState extends JsonObject,
  TAction extends { type: string },
>(config: AgentBridgeConfig<TState, TAction>) {
  let busy = false

  return {
    /** Validates plain-JSON invariant and returns a detached, deeply frozen snapshot preserving TState. */
    snapshot(): Readonly<TState> {
      return deepFreeze(config.getState())
    },

    /** Serializes state transitions, validates action & resulting state as plain JSON, and fails closed. */
    async act(action: TAction): Promise<Readonly<TState>> {
      if (!config.allowedActions.has(action.type)) {
        throw new Error(`Action "${action.type}" is not in the browser agent allowlist.`)
      }
      assertPlainJsonValue(action, 'action')
      if (busy) {
        throw new Error('Another agent action is in flight; retry after completion.')
      }
      busy = true
      try {
        await config.dispatch(structuredClone(action))
        return deepFreeze(config.getState())
      } finally {
        busy = false
      }
    },
  }
}
```

Key invariants of this bridge:
- **Detached reads**: `structuredClone` + `deepFreeze` guarantees callers never hold a live reference to UI memory and cyclic objects fail deterministically instead of hanging serialization.
- **Allowlisted writes**: Unlisted actions (such as billing submission, account deletion, or credential updates) fail closed before dispatch.
- **Single-flight serialization**: Concurrent mutations cannot interleave partial state.

---

### Pillar 5 — Composable Component Registries (`shadcn /r/*.json`)

Instead of letting coding agents copy-paste stale snippets or invent inconsistent markup, publish deterministic component manifests at `/r/<component>.json` following the `shadcn` registry schema:

```json
{
  "$schema": "https://ui.shadcn.com/schema/registry-item.json",
  "name": "agentic-readiness-checklist",
  "type": "registry:component",
  "title": "Agentic Readiness Checklist",
  "description": "Accessible 6-pillar verification checklist with snapshot-safe state.",
  "dependencies": ["lucide-react"],
  "files": [
    {
      "path": "components/AgenticWebChecklist.tsx",
      "type": "registry:component"
    }
  ]
}
```

Benefits for enterprise and startup teams:
- Coding agents install exact, accessibility-tested files (`role="tablist"`, WCAG AA contrast, `prefers-reduced-motion` support) in one command.
- Design tokens and security wrappers stay versioned in source control rather than drifting across generated pages.

---

### Pillar 6 — Fail-Closed Commerce, Auth & Credential Boundaries

Making a web application legible to agents must **never** weaken authorization or financial controls.

1. **Human gate on money and identity**: Checkout, subscription upgrades, refunds, waitlist consent, API key rotation, and OAuth grants require explicit human interaction in a verified session—never silent background tool calls.
2. **Server-side verification only**: Browser tool annotations (`readOnlyHint`, `destructiveHint`) and client UI flags are UX hints, not security controls. Every mutating HTTP route validates origin, session/CSRF tokens, Zod/JSON schemas, and server-side entitlements.
3. **Opaque error mapping**: Internal stack traces and database errors stay server-side; only declared public recovery codes cross the WebMCP/API boundary.
4. **No secret or PII leakage in discovery surfaces**: `/llms.txt`, `/.well-known/*`, and `/r/*.json` contain strictly public metadata.

---

## Illustrative Rubric Walkthrough (Synthetic Fixture)

> **Illustrative fixture notice:** The table below is a **synthetic rubric walkthrough** illustrating how the six pillars compose on a hypothetical B2B SaaS product surface. It is **not** a measured production benchmark or an empirical audit of `aiarchitectacademy.com`. (On `aiarchitectacademy.com` itself, Pillar 1 `/.well-known/api-catalog`, static `/llms.txt` + `/agents.md`, Pillar 4 `site/lib/webmcp.mjs`, and Pillar 6 server-verified waitlist/resource boundaries are implemented in `site/`, whereas Pillar 2 `Vary: Accept` negotiation, Pillar 3 `/.well-known/mcp.json`, and Pillar 5 `/r/*.json` registries remain pattern references rather than deployed routes.)

In this illustrative fixture, a hypothetical application starts with accessible local UI components (`12` pts) and server-side auth/CSRF boundaries (`16` pts) in place (`28/100` synthetic baseline) and adds the four missing agent-facing contracts to reach `100/100` on the rubric:

| Audit Dimension (Weight) | Synthetic Baseline (`28/100`) | Full 6-Pillar Target (`100/100`) | Verification Probe |
|---|---|---|---|
| **Pillar 1: Discovery** (`18` pts) | `0/18` — `404` on `/.well-known/api-catalog`; ad-hoc sitemap only | `18/18` — RFC 9727 `application/linkset+json` with `GET`, `HEAD`, `OPTIONS`, `Link`, `nosniff`, and API `item` links | `curl -sI /.well-known/api-catalog`: `404` → `200` + `profile="https://www.rfc-editor.org/info/rfc9727"` |
| **Pillar 2: Negotiation** (`18` pts) | `0/18` — Missing `Vary: Accept`; ignores `;q=` weights and wildcard specificity | `18/18` — Symmetric `Vary: Accept` on HTML & Markdown; honors RFC 9110 `;q=` and media-range specificity | `Accept: text/html, text/markdown;q=0` + `Vary: Accept` parity: `FAIL` → `PASS` |
| **Pillar 3: MCP Card** (`14` pts) | `0/14` — Overlong description (`> 90` chars) or unbacked A2A claim on HTML URL | `14/14` — `/.well-known/mcp.json` `description <= 90` chars; transport claims match live handlers | `card.description.length <= 90` & transport check: `FAIL` → `PASS` |
| **Pillar 4: Client Bridge** (`22` pts) | `0/22` — Mutable global store exposed; fragile DOM scraping | `22/22` — `document.modelContext ?? navigator.modelContext` + plain-JSON `deepFreeze(structuredClone(state))` bridge | Strict-mode mutation attempt & `AbortController` rollback: `FAIL` → `PASS` |
| **Pillar 5: Registry** (`12` pts) | `12/12` — Accessible React/Tailwind components present locally without versioned `/r/*.json` manifests | `12/12` — Versioned `shadcn /r/*.json` registry items with dependency pins | Schema validation & accessible contrast/keyboard audit: `PASS` → `PASS` |
| **Pillar 6: Safety Boundary** (`16` pts) | `16/16` — Server-side auth, CSRF, and checkout/waitlist validation enforce fail-closed writes | `16/16` — Server-verified entitlements, explicit human consent, and fail-closed browser write allowlist preserved | Unallowlisted action & unauthenticated write probes (`401`/`403`): `PASS` → `PASS` |

*Synthetic rubric weights sum directly: `18 + 18 + 14 + 22 + 12 + 16 = 100` points.*

---

## Verification Checklist

Run these deterministic checks against a target domain `$ORIGIN` (for example `https://example.com`) when adopting the six pillars:

```bash
ORIGIN="https://example.com"

# 1. Pillar 1: Verify RFC 9727 API catalog headers & methods (live on https://aiarchitectacademy.com/.well-known/api-catalog)
curl -sI "$ORIGIN/.well-known/api-catalog"
curl -sX OPTIONS -I "$ORIGIN/.well-known/api-catalog"

# 2. Pillar 2: Verify symmetric Vary: Accept & RFC 9110 ;q= negotiation on dual-representation routes
curl -sI -H "Accept: text/html, text/markdown;q=0" "$ORIGIN/"
curl -sI -H "Accept: text/markdown;q=0.9, text/html;q=0.5" "$ORIGIN/"

# 3. Pillar 3: When publishing /.well-known/mcp.json, verify description length <= 90 chars
curl -fsS "$ORIGIN/.well-known/mcp.json" | node -e "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>{const j=JSON.parse(d);if(j.description.length>90)process.exit(1)})"

# 4. Pillar 4 & 6: Run repository unit tests for WebMCP lifecycle rollback and fail-closed write handlers
cd site && npm test
```

## Related Academy Resources

- Interactive reference & checklist: [`site/app/agentic-web/page.tsx`](../site/app/agentic-web/page.tsx) (published at `/agentic-web` on [aiarchitectacademy.com](https://aiarchitectacademy.com/))
- AI Architect plugin worked runs (`contract-rag`, `support-triage`, `personal-ai-coe`): [`/worked-run`](https://aiarchitectacademy.com/worked-run)
- Worked ADR template: [`/adr`](https://aiarchitectacademy.com/adr)
- Full curriculum inventory: [`/curriculum`](https://aiarchitectacademy.com/curriculum)
