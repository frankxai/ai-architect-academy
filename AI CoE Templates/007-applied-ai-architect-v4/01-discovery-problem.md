# Stage 1. Choose a problem worth testing

Ask the executive for a decision they cannot make today. Ask the operator to show the last case that made the decision difficult. If they describe different problems, record both before choosing a pilot.

**Use case ID** [OPEN] · **Sponsor** [OPEN] · **Process owner** [OPEN] · **Decision date** [OPEN]

## Capture the executive pain

Complete this sentence in the sponsor's words, with permission to share the paraphrase.

> When ___ happens, ___ must decide ___ by ___. Today ___ gets in the way. We can see the consequence in ___. If we leave the process alone, ___ bears the cost or risk.

Walk through an ordinary case and a returned case. Start the clock at the same event and finish at the same accepted outcome. Separate hands-on work, waiting and correction. Ask who does the work after the apparent finish, especially if a downstream team checks every answer.

| Case reference | Trigger and completion event | Work, wait and rework by role | Failure consequence | Source, date and tag |
|---|---|---|---|---|
| Ordinary | [OPEN] | [OPEN] | [OPEN] | [OPEN] |
| Returned | [OPEN] | [OPEN] | [OPEN] | [OPEN] |

For the internal summary, compare time to **accepted summary**. Time to first draft misses the effort of checking every citation. Count returned drafts against the originating case.

## Map who can change the outcome

| Stakeholder | Ask in the room | Leave with |
|---|---|---|
| CTO | Which integration would you refuse to maintain? | Architecture constraint, engineering owner and exception route |
| CIO | Which existing workspace or licensed capability could do this today? | Entitlement record, rollout cohort and support owner |
| CISO | Which data must never cross this boundary, even in logs? | Allowed data classes, denial test and incident contact |
| Account Director | What commercial decision depends on this work? | Decision forum, purchasing dependency and commercial owner |
| Ops lead and frontline champion | Show where you reopen a case. Who can correct it? | Walkthrough, queue definition and manual fallback |
| Finance and data owner | How would you verify a benefit and who can authorize this dataset? | Cost source, permitted purpose and expiry |

Add the named delegate, decision right, contact route and unresolved objection for each role in the private project record. Ask the sponsor who can halt the trial when they are away.

## Check the current stack against evidence

Record the stated configuration separately from what you observed. A license does not establish that the intended operator can use a feature.

| Boundary | Inspect with the owner | Expected and observed result, environment, date, tag |
|---|---|---|
| Entry point | Actual operator account, workspace policy, device and accessible alternatives | [OPEN] |
| System of record | Authoritative field, update frequency, revision history and correction path | [OPEN] |
| Identity | Role assignment, tenant boundary and a permitted test account without access | [OPEN] |
| Integration | Documented read operation, rate limit, timeout, hidden writes and retry policy | [OPEN] |
| Measurement | Queue export, event definitions, missing timestamps and link to reopened work | [OPEN] |
| Data handling | Processing location, retention, support access and deletion path | [OPEN] |

Use an approved synthetic fixture when records cannot leave the source. Label simulation results with the environment. Keep real-world performance [OPEN] until the cohort is observed.

## Score the candidates

Use **ready** for evidence the decision owner accepts, **uncertain** for a testable gap and **blocked** for a constraint that the proposed scope violates. Give each rating an evidence reference. Do not average away a blocked data or safety decision.

| Candidate | Pain and accountable owner | Comparable baseline | Data permission | Safe fallback | Adoption owner | Decision and next test |
|---|---|---|---|---|---|---|
| Keep current process | [OPEN] | [OPEN] | [OPEN] | [OPEN] | [OPEN] | [OPEN] |
| Fix the form or search | [OPEN] | [OPEN] | [OPEN] | [OPEN] | [OPEN] | [OPEN] |
| Draft with cited sources | [OPEN] | [OPEN] | [OPEN] | [OPEN] | [OPEN] | [OPEN] |

Eliminate blocked options for this scope. Rank ready options by consequence avoided, then by effort to reverse. If evidence is uncertain, choose the cheapest test that would change the ranking and name its owner and deadline. A missing baseline permits an observation study only.

## Set the non-goals

List the excluded roles, channels, decisions and data classes. For the summary exercise, exclude external replies, changes to the underlying record and decisions about the person described. Preserve the existing queue as the fallback.

**Handoff to [Stage 2](02-prd-guardrails.md).** Send the selected case, rejected alternative, observed walkthrough, evidence gaps and named stop authority. If nobody owns the consequence, return the case to the sponsor.

*Source lineage.* The 2025 `customer-discovery-session-prompt.md` and `001-template-use-casev2.md` inform the interview and case record. See the [source collection](README.md#what-changed-since-2025).
