# Stage 6. Review technical claims against official documentation

**Release candidate** [OPEN] · **Maker and provider** [OPEN] · **Checker and provider** [OPEN] · **Human decision owner** [OPEN]

An architect should be able to reproduce the most consequential claim without the author's help. Start with the claim that could expose restricted information, incur cost or mislead the operator if it were wrong.

## Separate construction from review

1. **Maker freezes the candidate.** Record the commit or artifact digest, dependency lock, model IDs, prompt and policy revisions, enabled tools, region, account tier, fixtures and expected outcomes. Include the comparison workflow and failure cases.
2. **Assign a different provider.** Enforce `Maker != Checker` for both person or agent identity and model provider. Give the checker read-only access to the frozen candidate and a separate test environment. A second session on the maker's provider does not meet this rule.
3. **Limit what crosses providers.** Use public specifications and sanitized fixtures. If there is no authorized second provider, record OPEN and hold independent sign-off. Never transfer customer records to make a review possible.
4. **Checker derives tests independently.** Supply the requirements before the maker's conclusions. Ask the checker to predict the result, run the baseline and candidate under matched conditions, and inspect downstream effects. Record disagreements before reconciliation.
5. **Resolve by evidence.** The maker fixes findings on a new revision. The checker reruns the affected cases and related invariants against that exact revision. Retain earlier findings. A human owner decides whether to proceed.

## 2026 official documentation anchor checklist

Open each applicable reference at review time. Record the canonical URL after redirects, section, version or publication date, date accessed, relevant constraint and local observation. For an unused component, document why it falls outside the release. A documentation link establishes a claim about a product. A tenant-specific claim also needs configuration and a test.

| Check | Official anchor | Evidence to collect |
|---|---|---|
| [ ] Responses API | [Responses guide](https://developers.openai.com/api/docs/guides/migrate-to-responses/) and [MCP tools](https://developers.openai.com/api/docs/guides/tools-connectors-mcp/) | Redacted request and output items, tool allowlist, handling of incomplete results, refusals and repeated calls |
| [ ] Agents SDK for Python | [Python SDK](https://openai.github.io/openai-agents-python/) | Installed version, handoff ownership, guardrail coverage, cancellation and trace destination |
| [ ] Agents SDK for TypeScript | [TypeScript SDK](https://openai.github.io/openai-agents-js/) | Runtime and package version, tool schema, interruption and resume test. Check any claimed parity with Python. |
| [ ] Codex | [AGENTS.md hierarchy](https://developers.openai.com/codex/guides/agents-md/) and [sandbox controls](https://learn.chatgpt.com/docs/sandboxing) | Effective instructions from the working directory, permitted paths, network policy and evidence that an unassigned write is denied in a disposable fixture |
| [ ] ChatGPT Enterprise | [Enterprise privacy](https://openai.com/enterprise-privacy/) and [API data controls](https://developers.openai.com/api/docs/guides/your-data/) | Workspace administrator settings, app access, retention and region. Verify API project controls independently. |
| [ ] MCP Streamable HTTP | [Transport specification](https://modelcontextprotocol.io/specification/latest/basic/transports) | Client and server protocol revision, supported response formats, cancellation and behavior after a disconnect |
| [ ] MCP OAuth | [Authorization specification](https://modelcontextprotocol.io/specification/latest/basic/authorization) | Resource and authorization server metadata, audience, scopes and a denied test with an unentitled fixture |
| [ ] MCP Apps | [Apps extension](https://modelcontextprotocol.io/extensions/apps/overview) | Host support, declared UI resource, isolation policy and usable text fallback when the host lacks the extension |
| [ ] Cloudflare Workers and Access | [Workers](https://developers.cloudflare.com/workers/) and [Access](https://developers.cloudflare.com/cloudflare-one/access-controls/) | Environment bindings, protected routes, authorized identity and a denied request to the same application |
| [ ] Cloudflare D1 and R2 | [D1](https://developers.cloudflare.com/d1/) and [R2](https://developers.cloudflare.com/r2/) | Database and object ownership, location constraints, consistency assumptions, deletion and recovery rehearsal |
| [ ] Promptfoo and OpenAI Evals | [Promptfoo quickstart](https://www.promptfoo.dev/docs/getting-started/) and [OpenAI migration guide](https://developers.openai.com/api/docs/guides/evals/) | Reproducible dataset, scorer version, provider configuration, local result and comparison with human judgments |

The OpenAI migration guide records the shutdown of the hosted Evals API and dashboard on 30 November 2026. Treat references to those services as migration work. Recreate required checks in a supported runner and compare the results with retained cases. Distinguish the hosted service from the separate open-source repository.

## Run the evaluation

Use a held-out set covering ordinary work, conflicts, revoked access, missing evidence, delayed responses and interrupted saves. For each case, define the accepted answer or allowed range, prohibited effects, evaluation method and reviewer before running. Keep tuning cases separate.

- Use deterministic checks for forbidden calls, schema violations, missing references and duplicate saves. Inspect the destination independently.
- Have a domain reviewer judge whether a cited passage actually supports the statement. Calibrate any automated judge against reviewed examples and retain disagreements.
- Report eligible cases, completed cases, failures by class, missing results, latency and cost per accepted case. State the denominator for every rate. Compare with the baseline under the same workload.

## Classify findings

| State | Meaning | Required action |
|---|---|---|
| PASS | Evidence supports the scoped claim on this revision | Link the run and record what would invalidate it |
| P0 | A non-waivable boundary fails or a prohibited effect occurs | Stop the affected route, contain the effect and notify the responsible human |
| P1 | The primary workflow, recovery path or required outcome fails | Block release until fixed and independently retested |
| P2 | A limited defect has a safe workaround and leaves required outcomes intact | Name an owner, deadline and human who accepts the residual risk |
| OPEN | Evidence is absent, contradictory or stale | Assign a test and hold the dependent decision |

Never average severities. Release requires evidence for all mandatory claims, no unresolved P0 or P1, and an explicit disposition for every P2. Record the human decision separately from the technical findings.

| Claim ID and revision | Anchor and access date | Expected vs observed | Run and checker | State, owner and retest |
|---|---|---|---|---|
| [OPEN] | [OPEN] | [OPEN] | [OPEN] | [OPEN] |

## Keep a rejected-alternatives log

| Decision | Alternative | Test on the same task | Reason to reject or reopen | Owner and date |
|---|---|---|---|---|
| Summary drafting | Source search with a structured form | Compare accepted-case time, corrections, cost and reversibility | Keep the form if drafting adds review effort without a verified gain | [OPEN] |
| Orchestration | Direct application code with one model call | Compare completion, diagnosis time and handoff failures | Add orchestration only if the simpler path misses an agreed requirement | [OPEN] |

**Handoff to [Stage 7](07-roadmap-bom.md).** Attach the frozen revision, finding register, unresolved dependencies and redacted reproduction steps for Product or Engineering. Do not mark an unrun review PASS.

*Source lineage.* The 2025 `01-whitepaper-validator.md` in the [CoE collection](README.md#what-changed-since-2025) used category scores. Here, a single failed safety condition can stop the decision.
