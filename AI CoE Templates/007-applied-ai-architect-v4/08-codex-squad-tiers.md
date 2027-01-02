# Stage 8. Size a Codex squad around the work

**1–3 Human Core Team + 1 → 7 → 12 → 24 Codex Agent & Skills Squad**

Treat each number as the maximum roster of distinct assignments for a phase. A roster does not set concurrency, grant access or predict throughput. Start with one owner and one task. Expand only when separable work is waiting and people have time to check the results.

## Name the accountable humans

| Core role | Owns | Cannot delegate to an agent |
|---|---|---|
| Applied AI Architect | Scope, technical account plan, trade-offs, evaluation criteria and stop decisions | Choosing the candidate and accepting responsibility for the recommendation |
| Delivery lead | File ownership, integration order, test environment, deployment rehearsal and rollback | Resolving competing edits and confirming operational readiness |
| Customer process owner | Accepted outcome, authorized cohort, adoption, fallback queue and business impact | Accepting the workflow and deciding when staff return to manual handling |

With one core human, the architect coordinates delivery and obtains decisions from the customer outside the squad. With two, add the delivery lead. With three, include the customer process owner directly. Record the named person for every duty before assigning work. Missing authority stays outside scope. The Account Director retains commercial strategy. Security, counsel, Finance and release owners retain their respective decisions.

The independent checker in [Stage 6](06-official-docs-tech-review.md) sits outside the Codex maker count. A solo operator may draft and test. They cannot provide independent sign-off on their own work.

## Choose a tier

The roster is cumulative. Each added assignment owns one distinct output. Pick only the assignments the work needs and leave the rest idle.

| Tier | Assignments added at this tier | Tools and write boundary | Entry and exit evidence |
|---|---|---|---|
| Tier 1 Solo+1 | 1 · Workflow analyst | Read approved sources and write the case worksheet only | Enter with one decision question. Exit with a reproducible baseline or a named evidence gap. |
| Tier 7 Lean Pod | 2 · Requirements writer, 3 · Flow designer, 4 · Data mapper, 5 · Integration designer, 6 · Evaluation author, 7 · Cost analyst | Scoped document editors, synthetic fixtures and offline calculations. Separate requirement, flow, schema, interface, test and cost files. | Enter when the baseline supports independent tasks. Exit when each requirement has an owner, test and cost driver. |
| Tier 12 Delivery Squad | 8 · Interface implementer, 9 · Service implementer, 10 · Tool adapter author, 11 · Regression runner, 12 · Recovery planner | Isolated branches for interface, service and adapter code in an authorized implementation repository. Runner writes results only. Planner owns the recovery procedure. | Enter with stable interfaces and an approved sandbox. Exit with an integrated candidate, failure tests and a witnessed rollback. |
| Tier 24 Enterprise Program | 13 · Identity analyst, 14 · Privacy mapper, 15 · Policy test author, 16 · Accessibility tester, 17 · Localization reviewer, 18 · Load test planner, 19 · Telemetry designer, 20 · Cost reconciler, 21 · Migration planner, 22 · Incident exercise author, 23 · Training author, 24 · Adoption analyst | Read-only configuration evidence, isolated test fixtures and role-specific reports. Separate policy tests, telemetry definitions and training material. No production mutation. | Enter only with distinct workstreams, assigned reviewers and resource headroom. Exit with a decision by each affected owner and a consolidated operating record. |

The customer repository's own rules control actual writes. If a workflow permits documentation only, keep implementation assignments inactive there. A larger tier cannot override that restriction.

## Issue a bounded assignment

Copy this record for every active seat. A role title alone does not grant a tool.

| Field | Fill before starting |
|---|---|
| Assignment ID, human owner and outcome | [OPEN] |
| Input revision, allowed sources and data classification | [OPEN] |
| Skill name, source revision, license and reviewed instructions | [OPEN] |
| Tool, accepted arguments, permitted output and denied operations | [OPEN] |
| Exclusive paths, branch and dependency order | [OPEN] |
| Time, resource, retry and cost limits | [OPEN] |
| Test, expected failure behavior and independent reviewer | [OPEN] |
| Stop condition, recovery owner and expiry | [OPEN] |

For example, the evaluation author can read the action matrix and write synthetic test cases. The regression runner can execute the pinned suite and write run results. The runner cannot change expected answers to make a failure disappear. A changed expectation requires a new candidate and review.

1. Check current ownership, available resources and sandbox restrictions. Reserve disjoint files. Queue tasks that need the same output or exceed review capacity.
2. Give each maker only the tools needed for the assigned output. Default to read-only access. Keep live credentials, spend, external sends, legal commitments, identity changes, destructive actions and publication with authorized humans.
3. Return a revision, changed paths, test results, unresolved questions and rollback instructions. The delivery lead integrates changes in dependency order and reruns the combined checks.
4. Compare accepted outputs, rework time, queue delay and cost with the smaller tier on comparable work. Scale down when coordination costs exceed the measured gain, reviewers fall behind or ownership overlaps. Stop a blocked assignment and preserve its last safe output.

## Source skills from verified upstream records

The [GitHub source snapshot](github-official-sources.json) records live GitHub API observations dated **2026-12-27** using `gh api repos/<owner>/<repo> --jq '.stargazers_count'`. These are [MEASURED] counts on the collection date. Read the `officialRepos` entries and retain the date when quoting them. The counts can change.

| Upstream source | Stars [MEASURED] | What to inspect before reuse |
|---|---:|---|
| [openai/codex](https://github.com/openai/codex) | 140,159 | Instruction scope and sandbox behavior |
| [openai/openai-cookbook](https://github.com/openai/openai-cookbook) | 78,761 | Examples to reproduce against the selected API version |
| [openai/openai-agents-python](https://github.com/openai/openai-agents-python) | 31,587 | Python handoff and tracing behavior |
| [openai/openai-agents-js](https://github.com/openai/openai-agents-js) | 4,168 | TypeScript runtime and tool contracts |
| [modelcontextprotocol/python-sdk](https://github.com/modelcontextprotocol/python-sdk) | 25,262 | Protocol version and transport compatibility |
| [promptfoo/promptfoo](https://github.com/promptfoo/promptfoo) | 28,904 | Assertions, provider settings and reproducible evaluation runs |

Use stars only as a dated discovery signal. Verify upstream ownership, license for the selected files, maintenance status, compatibility, dependencies and data handling. Pin the reviewed revision and run a representative success and denial case in isolation. If a count is missing, mark it [OPEN]. If a changed source affects permissions, stop reuse until reviewed again.

## Close the assignment

Record the smallest tier that completed the accepted work, what failed, unused assignments, actual resource use where available and who accepted the result. Revoke temporary access through the authorized owner. Return unresolved business questions to [discovery](01-discovery-problem.md) and actual operating costs to the [roadmap](07-roadmap-bom.md).
