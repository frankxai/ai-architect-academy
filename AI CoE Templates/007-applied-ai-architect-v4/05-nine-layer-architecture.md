# Stage 5. Design the nine-layer architecture

**Case and revision** [OPEN] · **Architect** [OPEN] · **Data owner** [OPEN] · **Operating region** [OPEN]

Start with the least complex route that can enforce the [requirements](02-prd-guardrails.md). Document one accepted request and one denied request across every layer. For each, record the responsible service, trust boundary, decision, evidence reference and recovery owner.

## Choose a path

| Candidate | Use when | What would rule it out |
|---|---|---|
| Existing search and a structured form | Operators mostly need to find an authoritative passage | The matched trial shows that synthesis still blocks completion |
| ChatGPT Enterprise workspace | The approved workspace, app permissions and review experience fit the task | The required destination check or source-level decision cannot be enforced |
| Dedicated application with the Responses API | The workflow needs explicit state, typed outputs or an application-owned review step | The team cannot operate the required identity, audit or recovery controls |

Add the Agents SDK only when separate tools or handoffs justify orchestration. Use Codex for scoped engineering tasks in an isolated workspace. Keep its credentials and execution environment separate from live case processing.

## Fill in the nine decisions

The table gives proposed controls for the summary exercise. Replace each choice with the deployed component, owner, configuration reference and test result. Keep an unsupported capability [OPEN].

| Layer | Design decision and evidence | Failure and fallback |
|---|---|---|
| 1. Models & Routing | Select a permitted model for a versioned Responses API request. Record model ID, output schema, input limits, latency budget and evaluation revision. | On refusal or invalid output, withhold the draft. Retry a transient read only within budget. Use a second route only if it passed the same data and quality checks. |
| 2. Applications & Surfaces | Choose ChatGPT Enterprise or the dedicated review surface. Show source, destination and draft status. Keep Codex in the engineering environment. | If the host cannot display evidence or capture an authorized decision, disable acceptance and return to the manual queue. |
| 3. Data & Knowledge Fabric | Assign a system of record, field owner and freshness rule. Apply source permissions before retrieval and check revision again on acceptance. | If the index lags or evidence conflicts, omit affected claims and reread the source under the same identity. Never broaden search permissions. |
| 4. Integration, APIs & MCP | Expose narrow read tools over MCP Streamable HTTP where supported. Validate input and result schemas. Bind OAuth access to the intended service and permitted operation. | Reject unknown operations, wrong audience or malformed responses. On timeout, cancel or mark pending. Check operation state before any repeat. |
| 5. Identity & Security | Map the authenticated user to tenant, role and case entitlement on the server. Give each service a distinct identity. Test revocation and isolation using synthetic roles. | If identity or policy cannot be verified, deny access, invalidate affected state and route to the identity owner. |
| 6. Privacy & Residency | Trace prompts, tool data, caches, logs, backups and exports. Verify processing and storage regions, retention terms and any Zero Data Retention requirement per endpoint. | Hold restricted inputs when a region, processor or retention rule is unresolved. Use synthetic data for investigation. |
| 7. Governance & Human Gates | Bind the reviewer decision to content, purpose, destination, policy version and expiry. Enforce [the action matrix](02-prd-guardrails.md) in the service. | Reject stale or missing decisions. Require a new review after edits. Forbidden actions stay unavailable. |
| 8. Evaluations & Observability | Record case class, route, policy outcome, latency, cost and reviewed result without raw content. If using Agents SDK tracing, inspect exported fields and destinations first. | Stop expansion on a failing invariant or missing critical evidence. Disable unapproved trace export and use permitted local counters. |
| 9. Deployment & Recovery | Pin model, prompt, schema, tools, policy and application as one release manifest. Stage a limited rollout and rehearse restoring the previous compatible set. | Disable the affected route, reconcile pending writes and restore the known-good version. If data changed incompatibly, isolate it and use the manual queue. |

## Trace the request

For a dedicated application, the service authenticates the analyst and requests only permitted passages. The model proposes text with source IDs. The application rejects citations outside the returned set. A reviewer compares each claim with the passage. Immediately before a permitted save, the service checks the source version and the reviewer decision together.

Repeat with access revoked after drafting. The expected record contains a denial reason and operation ID, no protected passage and no saved copy. Verify the destination as well as the interface.

| Tool contract | Example for `read_passage` |
|---|---|
| Input and identity | Case ID, source ID and requested revision. Derive actor and tenant from the verified session. |
| Output | Permitted excerpt, revision and freshness timestamp, or a content-free denial |
| Permission and side effects | Read only within the assigned case. No writes or delegated authority. |
| Timeout and retries | Owner sets deadline and retry budget [OPEN]. Retry transient failures within that budget after rechecking access. |
| Evidence | Correlation ID, policy version, outcome and duration. Keep excerpts out of operational logs. |

## Resolve privacy and legal scope

[OpenAI API data controls](https://developers.openai.com/api/docs/guides/your-data/) distinguish application state from abuse monitoring. Zero Data Retention requires provider authorization and endpoint eligibility. Record the approved project and features, including any temporary state. Setting `store: false` alone cannot establish that status. Check remote MCP services, traces and the [enterprise workspace](https://openai.com/enterprise-privacy/) separately.

Ask counsel to record applicability, jurisdiction, effective dates, accountable entity and evidence for each instrument. Check amendments and local implementation at the decision date. A region choice alone cannot settle these questions.

| Official instrument | Question for the decision record |
|---|---|
| [EU AI Act](https://eur-lex.europa.eu/eli/reg/2024/1689/oj/eng) | What intended purpose, system classification and provider or deployer role apply? Which oversight duties follow? |
| [DORA](https://eur-lex.europa.eu/eli/reg/2022/2554/oj/eng) | Is a covered financial entity relying on this ICT service? Which resilience, supplier and exit provisions apply? |
| [NIS2](https://eur-lex.europa.eu/eli/dir/2022/2555/oj/eng) | Which national law, entity classification and incident reporting route apply? How does sector-specific law affect scope? |
| [GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng) | Who controls processing, on what basis, and how are minimization, transfers, rights, deletion and impact assessment handled? |

**Handoff to [Stage 6](06-official-docs-tech-review.md).** Attach the route decision, denied trace, data inventory, unresolved legal questions, configuration versions and rollback rehearsal. Hold production while a required boundary is unknown.

*Source lineage.* The 2025 `customer-target-architecture-prompt.md` in the [CoE collection](README.md#what-changed-since-2025) supplied the current-state and integration questions.
