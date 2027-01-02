# Stage 7. Plan delivery and price the work

**Use case** [OPEN] · **Sponsor** [OPEN] · **Technical owner** [OPEN] · **Commercial owner** [OPEN] · **Start date** [OPEN]

Decide what the next phase is allowed to prove. The 30/60/90-day sequence is a planning frame. A calendar date never authorizes production access, spend or a wider rollout.

## Move from proof of value to production

| Checkpoint | Work and permitted scope | Exit evidence | If the gate fails |
|---|---|---|---|
| Day 30 · Proof of value (POV) | Observe the current process. Compare a process fix and a prototype on matched, authorized cases. Agree on cost, quality, access and stop limits. | Sponsor confirms the problem and cohort. Operations accepts the baseline. Security confirms the trial boundary. Finance can reproduce the downside case. | Narrow the case, collect missing observations or keep the existing process. |
| Day 60 · Controlled pilot | Train a named cohort. Run alongside the manual workflow. Track adoption, corrections, denied actions, support load and actual consumption. Rehearse a failed save and rollback. | [Independent review](06-official-docs-tech-review.md) covers the candidate. Operations demonstrates recovery. Finance reconciles usage to the bill. The customer signs the production decision. | Freeze expansion. Restore manual handling for affected work and retest the changed revision. |
| Day 90 · Production decision and handoff | Release only to the authorized population. Compare actual outcomes with the baseline. Transfer monitoring, incident response and training to named owners. | Customer verifies the service and support plan, observed quality, unit economics and recovery evidence. Record the next review date and conditions for expansion. | Roll back, limit the cohort or retire the route. Reconcile open work and costs before closing. |

If a checkpoint slips, record the unresolved dependency, owner, safe interim scope, next decision date and effect on payback. Keep the original plan for comparison.

## Assemble the bill of materials

Record currency, tax treatment, region, environment, pricing date, quote expiry and contract owner. Use one row per billable unit, phase and vendor. Split combined examples below before totaling. Link each row to a workload assumption or usage export.

| Line and vendor | Meter and phase | Quantity and tag | Unit price, currency and tag | Source, effective date and expiry | Extended cost and ROI bucket |
|---|---|---|---|---|---|
| ChatGPT Enterprise or Codex entitlement | Incremental licensed seat or contracted usage | [OPEN] | [OPEN] | Contract [OPEN] | [OPEN] · fixed or variable per agreement |
| OpenAI Responses API | Input, cached input and output in separate billing units by model | [OPEN] | [OPEN] | Rate card [OPEN] | [OPEN] · variable |
| Tool or integration provider | Billable calls, searches or processing time | [OPEN] | [OPEN] | Meter definition [OPEN] | [OPEN] · variable |
| Cloudflare, if selected | Workers requests and CPU, D1 reads and writes, R2 storage and operations, Access seats as applicable | [OPEN] | [OPEN] | Plan and allowances [OPEN] | [OPEN] · split fixed and variable |
| Evaluation and monitoring | Test runs, judge usage, trace ingest and retained storage | [OPEN] | [OPEN] | Usage export and terms [OPEN] | [OPEN] · separate pilot from recurring |
| Implementation and enablement | Engineering, data preparation, training and cutover hours by role | [OPEN] | [OPEN] | Staffing basis [OPEN] | [OPEN] · one-time |
| Customer operations | Incremental support and incident coverage outside case work | [OPEN] | [OPEN] | Support plan [OPEN] | [OPEN] · recurring |

Tag quantity and price independently. A metered count or a rate observed on an effective invoice can be [MEASURED] for that period. Forecast volume or future cost is [MODELED]. A missing quote, unknown allowance or expired rate stays [OPEN]. Do not assume a negotiated discount, free usage or an exchange rate.

1. Convert raw usage into the vendor's billing units. For a flat meter, multiply billable units by the verified rate. For tiered terms, allocate usage to each band and sum the charges. Apply shared allowances once at the contracted scope.
2. Compare the bill with and without the workload, including commitments, rounding and minimums. Record incremental cash cost separately from an allocated share of an existing license.
3. Include retries, failed starts, evaluation traffic and nonproduction environments. Count each charge once. Deduct a credit only when documented, applicable and still valid.
4. Send one-time totals to `I`, monthly fixed totals to `F` and incremental monthly variable charges divided by assisted starts to `u` in [Stage 4](04-quantified-roi.md). With no starts, report the unit rate as undefined and reconcile fixed charges directly.
5. Tie the resulting monthly total to the invoice or estimate. Assign every variance to usage, rate, scope or an open discrepancy. Track cost per accepted case separately from cost per start.

## Assign decision rights

R means responsible for doing the work, A accountable for the decision, C consulted and I informed. Replace each customer entry with a named sponsor, security lead, process owner or service owner. A combined A/R means the same party does and owns that task.

| Decision or work | Applied AI Architect | Account Director | Deployment Engineering | Customer team |
|---|---|---|---|---|
| Technical account plan and success criteria | A/R | C | C | C |
| Commercial strategy and verified quote | C | A/R | I | C |
| Data access, risk acceptance and funding | C | C | I | A/R |
| Build, integrate and rehearse rollback | C | I | A/R | C |
| Interpret evaluation and recommend rollout | A/R | I | C | C |
| Authorize release and operate the service | C | I | R | A |
| Measure adoption and investigate missed outcomes | A | C | C | R |

The architect retains responsibility for the technical outcome after implementation passes to Deployment Engineering. A commercial recommendation gives no authority to spend customer funds.

## Set kill criteria and operating cadence

At each agreed review, compare eligible users with active users, assisted starts with accepted cases, and reopened cases with accepted cases from the same observation window. Report support effort and the reason for abandoned work. Assign each adverse change an owner and retest date.

- **Stop now** if a forbidden effect occurs, a required control fails or the agreed spend ceiling is reached. Disable the route, preserve permitted evidence and reconcile in-flight work.
- **Hold expansion** if adoption, quality or downside payback misses the pre-agreed threshold, a critical price is open or no owner can restore service.
- **Retire the pilot** if the agreed retest fails, the customer withdraws authority or the simpler alternative meets the same outcome at lower acceptable cost and risk. Confirm data disposition and release unused capacity through the authorized owner.

**Handoff to [Stage 8](08-codex-squad-tiers.md).** Pass only approved work packages, owners, budget limits, test obligations and dependencies. Keep future phases unassigned until their gates pass.

*Source lineage.* The 2025 `bill-of-materials-generation-prompt.md` and `006-template-ai-business-solution-proposal.md` in the [CoE collection](README.md#what-changed-since-2025) supplied the resource and proposal structure.
