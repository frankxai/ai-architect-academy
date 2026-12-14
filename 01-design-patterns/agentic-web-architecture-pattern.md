# Agentic Web Architecture Pattern

> Dual-audience web architecture for enterprise platforms and AI startups: turning visual-only browser surfaces into verifiable, cache-safe, fail-closed systems for both people and autonomous agents across the 6-Pillar Agentic Web Standard.

## Overview

Modern web applications serve two distinct consumers on the same canonical URLs:

1. **People** using desktop and mobile browsers who rely on visual hierarchy, accessible controls, and interactive flows.
2. **Agents** (CLI coding agents, browser assistants, and autonomous research clients) that discover capabilities via `.well-known` manifests, request compact Markdown representations, inspect client state through typed tool bridges, and install UI primitives from machine-readable registries.

Most visual-only sites score poorly for agent consumption (typically around **28/100** in readiness audits) because they omit machine discovery catalogs, poison shared CDN caches during `Accept` content negotiation, expose mutable client state objects, or wire unconstrained write actions into browser scripts.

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
  Link: `<${SITE}/.well-known/api-catalog>; rel="api-catalog", <${SITE}/llms.txt>; rel="service-doc"; type="text/plain", <${SITE}/sitemap.xml>; rel="service-meta"; type="application/xml"`,
}

const catalog = {
  linkset: [
    {
      anchor: `${SITE}/`,
      'service-doc': [
        { href: `${SITE}/llms.txt`, type: 'text/plain' },
        { href: `${SITE}/agents.md`, type: 'text/markdown' },
      ],
      'service-meta': [
        { href: `${SITE}/sitemap.xml`, type: 'application/xml' },
      ],
      describedby: [
        { href: `${SITE}/.well-known/agent.json`, type: 'application/json' },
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

1. Inspect the `Accept` header (`text/markdown` before `text/html`, or explicit `q`-factor check).
2. Always return `Vary: Accept` on **both** the `text/html; charset=utf-8` branch and the `text/markdown; charset=utf-8` branch.
3. Preserve canonical `<link rel="canonical">` / `Link` parity so neither format creates duplicate-index ambiguity.
4. Keep dynamic personalized data out of shared public cache keys (`Cache-Control: private, no-store` for authenticated views).

```typescript
// middleware-negotiation.ts
export function negotiateRepresentation(request: Request, htmlBody: string, markdownBody: string): Response {
  const accept = request.headers.get('accept') ?? ''
  const wantsMarkdown = /\btext\/markdown\b/i.test(accept)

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

export function attachPageTools(tools: readonly WebMcpTool[]): () => void {
  const doc = document as Document & { modelContext?: { registerTool?: Function } }
  const nav = navigator as Navigator & { modelContext?: { registerTool?: Function } }
  const modelContext = doc.modelContext ?? nav.modelContext

  if (!modelContext?.registerTool) {
    return () => {}
  }

  const controller = new AbortController()
  for (const tool of tools) {
    modelContext.registerTool(tool, { signal: controller.signal })
  }

  return () => controller.abort()
}
```

#### 2. Headless `@ui-sdk` `createAgent` State / Act / Snapshot Bridge

A common client-side bug is returning live React store references from `agent.state()` or WebMCP read tools. An agent inspecting or transforming the returned object accidentally mutates UI state in place, bypassing validation.

Solve this with a headless `@ui-sdk` `createAgent` bridge that separates **state snapshots**, **serialized actions**, and **deeply frozen reads**:

```typescript
// agent-bridge.ts (headless @ui-sdk createAgent pattern)
export function deepFreeze<T>(value: T): Readonly<T> {
  if (value === null || typeof value !== 'object') return value
  Object.freeze(value)
  for (const prop of Object.values(value as Record<string, unknown>)) {
    if (prop !== null && typeof prop === 'object' && !Object.isFrozen(prop)) {
      deepFreeze(prop)
    }
  }
  return value
}

export interface AgentBridgeConfig<TState, TAction extends { type: string }> {
  getState: () => TState
  dispatch: (action: TAction) => Promise<void> | void
  allowedActions: ReadonlySet<TAction['type']>
}

export function createAgent<TState, TAction extends { type: string }>(
  config: AgentBridgeConfig<TState, TAction>,
) {
  let busy = false

  return {
    /** Always returns a detached, deeply frozen snapshot; live state cannot leak. */
    snapshot(): Readonly<TState> {
      const cloned = structuredClone(config.getState())
      return deepFreeze(cloned)
    },

    /** Serializes state transitions and rejects unallowlisted actions fail-closed. */
    async act(action: TAction): Promise<Readonly<TState>> {
      if (!config.allowedActions.has(action.type)) {
        throw new Error(`Action "${action.type}" is not in the browser agent allowlist.`)
      }
      if (busy) {
        throw new Error('Another agent action is in flight; retry after completion.')
      }
      busy = true
      try {
        await config.dispatch(structuredClone(action))
        return deepFreeze(structuredClone(config.getState()))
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

## Baseline vs. Verified Dual-Audience Score (`28/100` → `96/100`)

| Audit Dimension | Visual-Only Baseline (`28/100`) | Verified Agentic Web (`96/100`) |
|---|---|---|
| **Pillar 1: Discovery** | `404` on `/.well-known/api-catalog`; ad-hoc sitemap only | RFC 9727 `application/linkset+json` with `GET`, `HEAD`, `OPTIONS`, `Link`, `nosniff` |
| **Pillar 2: Negotiation** | Missing `Vary: Accept`; CDN serves Markdown to browsers or HTML to agents | Symmetric `Vary: Accept` on both HTML & Markdown responses; canonical parity |
| **Pillar 3: MCP Card** | Overlong description (`> 90` chars) or unbacked A2A claim on HTML URL | `/.well-known/mcp.json` `description <= 90` chars; transport claims match live handlers |
| **Pillar 4: Client Bridge** | Mutable global store exposed; fragile DOM scraping | `document.modelContext ?? navigator.modelContext` + `deepFreeze` `createAgent` snapshot bridge |
| **Pillar 5: Registry** | Copy-pasted UI blocks without schema or dependency pins | Versioned `shadcn /r/*.json` registry items with accessible primitives |
| **Pillar 6: Safety Gate** | Auto-submitting forms or client-trusted role flags | Server-verified entitlements, explicit human consent, fail-closed write allowlist |

---

## Verification Checklist

Run these deterministic checks before shipping an Agentic Web surface:

```bash
# 1. Pillar 1: Verify RFC 9727 API catalog headers & methods
curl -sI https://aiarchitectacademy.com/.well-known/api-catalog
curl -sX OPTIONS -I https://aiarchitectacademy.com/.well-known/api-catalog

# 2. Pillar 2: Verify symmetric Vary: Accept (HTML vs Markdown)
curl -sI -H "Accept: text/html" https://aiarchitectacademy.com/
curl -sI -H "Accept: text/markdown" https://aiarchitectacademy.com/agents.md

# 3. Pillar 3: Check MCP Server Card description length <= 90 chars
node -e "const c=require('./.well-known/mcp.json'); if(c.description.length>90) process.exit(1)"

# 4. Pillar 4 & 6: Run WebMCP snapshot isolation and fail-closed write tests
cd site && npm test
```

## Related Academy Resources

- Interactive reference & checklist: [`/agentic-web`](https://aiarchitectacademy.com/agentic-web)
- Worked architecture run (`agentic-web-surface-2026`): [`/worked-run`](https://aiarchitectacademy.com/worked-run)
- Worked ADR template: [`/adr`](https://aiarchitectacademy.com/adr)
- Full curriculum inventory: [`/curriculum`](https://aiarchitectacademy.com/curriculum)
