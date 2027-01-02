# Applied AI Architect 8-Stage Methodology Kit

**v4 · Codex · 27 December 2026 · Editorial review pending**

Use this kit to decide whether an enterprise workflow merits a production rollout. Start with a task an operator can show you. End with a decision the sponsor can defend, the conditions under which it expires and a named person who can stop the rollout.

## Start with the decision

Copy the worksheets into the approved project space. Give the use case a stable ID and put that ID on every requirement, test, cost line and decision. Keep source records in their existing access-controlled systems. Use references and synthetic examples in shared copies.

| Decision record | Fill in before the workshop |
|---|---|
| Use case, revision and technical owner | [OPEN] |
| Operator, trigger and definition of finished work | [OPEN] |
| Current process and cheapest credible alternative | [OPEN] |
| Sponsor, decision date and evidence needed | [OPEN] |
| Scope allowed now and scope held back | [OPEN] |
| Last decision, evidence links and reason to revisit | [OPEN] |

A running example follows an analyst preparing an internal case summary. The analyst needs to check the source of each claim before accepting a draft. If a source changes during review, the system must withdraw the affected claim. This is a design exercise. It carries no customer results.

## What changed since 2025

The Oracle-era Academy templates kept executive intent in view. The PRD (`002-template-prd.md`) excluded quantitative performance requirements, and the proposal (`006-template-ai-business-solution-proposal.md`) explicitly excluded ROI calculations. That leaves a sponsor unable to distinguish a faster draft from a cheaper completed case. Review and rework can consume the entire gain.

Keep the narrative and the operator walkthrough. Add a matched baseline, the cost of exceptions, and a stop rule before the pilot. Preserve the difference between a plausible benefit and one Finance can trace to a budget line. The [2025 CoE collection](https://github.com/frankxai/ai-architect-academy/tree/fb2f13634c08da7fb70b734df50a0dbfb491bef8/AI%20CoE%20Templates/006-templates) is the historical reference. Each worksheet identifies its antecedent where applicable.

## File index and responsibility map

Each row pairs a responsibility from OpenAI's [Applied AI Architect, Large Enterprise role in Amsterdam](https://openai.com/careers/applied-ai-architect-large-enterprise-amsterdam-netherlands/) with one deliverable. The role names ChatGPT Enterprise, the OpenAI API and Codex. The specific interfaces, review rules and staffing tiers below are choices made for this kit. OpenAI does not prescribe this sequence in the posting.

| Stage and worksheet | Responsibility | Decision the evidence supports |
|---|---|---|
| [1. Discovery](01-discovery-problem.md) | Qualify opportunities with executives and operators | Which case gets the next workshop, and which alternatives remain viable? |
| [2. Product requirements](02-prd-guardrails.md) | Resolve governance and security constraints with customer leadership | Which actions can the system take, and which remain human decisions? |
| [3. User flows](03-user-flows-uiux.md) | Run demonstrations and proofs of value | Can an operator inspect, correct and reject a draft in ChatGPT Enterprise or a dedicated interface? |
| [4. Quantified ROI](04-quantified-roi.md) | Track business impact and adoption | Does the case survive a lower adoption rate and longer review? |
| [5. Architecture](05-nine-layer-architecture.md) | Design the technical solution across nine layers | Where do the Responses API, Agents SDK and MCP add value over a simpler path? |
| [6. Technical review](06-official-docs-tech-review.md) | Guide technical evaluation and surface product gaps | Which claims survived independent tests, and what belongs in feedback to Engineering? |
| [7. Roadmap and bill of materials](07-roadmap-bom.md) | Own the technical account plan with the Account Director | What will Deployment Engineering deliver and when should expansion stop? |
| [8. Codex squads](08-codex-squad-tiers.md) | Coordinate specialists while retaining technical accountability | Which tasks need separate owners, tools and checks? |

The eight worksheets guide the engagement. The repository's [nine-stage /architect workflow](https://github.com/frankxai/ai-architect/blob/6284bba65663d3b63d8955f3a3ab689cb5787350/templates/WORKFLOW.md) governs execution in a customer repository. Its gates and write scopes remain in force. Use the worksheets as inputs and preserve the workflow's existing stage order.

## Keep the evidence attached

| Tag | What qualifies | What to record |
|---|---|---|
| `[MEASURED]` | An observation someone else can reproduce or inspect | Source, date, population, units, collection method, exclusions and owner |
| `[MODELED]` | An estimate, scenario or projection, even when some inputs were measured | Formula, dependencies, bounds, rationale and the observation that could overturn it |
| `[OPEN]` | Evidence is missing, disputed or too old for this decision | Question, responsible person, due date and decision blocked |

An interview establishes what the speaker reported. It cannot establish the duration of a task they did not time. Keep both records. Never substitute zero for a missing measurement.

At each handoff, record **proceed**, **revise** or **stop**, the reviewer, date, exact revision and links to the evidence. Flag the downstream decisions affected by a change. For the summary example, a change to source permissions reopens the retrieval tests, the review flow and any savings estimate that assumed uninterrupted access.
