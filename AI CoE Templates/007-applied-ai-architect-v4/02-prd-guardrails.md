# Stage 2. Write the product requirements and guardrails

**Case and revision** [OPEN] · **Product owner** [OPEN] · **Policy owner** [OPEN] · **Decision expiry** [OPEN]

Write the smallest useful promise in observable terms. For the internal summary, an authorized analyst can inspect each claim against the current source, correct the draft and retain an accepted internal copy. The case record stays unchanged.

## Pair every must-have with a must-not-have

Define the enforcement point outside the model. Remove forbidden operations from the tool inventory and deny them again at the service boundary. A user interface can explain a decision. The service must enforce it even when the interface is absent.

| ID | Must-have | Must-not-have | Enforcement and proof |
|---|---|---|---|
| SRC | Check current access and revision for each citation | Reveal restricted text, titles or cached excerpts | Source service checks actor and tenant on read and again on acceptance. Record denial without content. |
| FIN | Prepare a clearly labeled cost estimate | Spend, refund, change pricing or initiate payment | No financial write function or payment credential. Verify no transaction in the test ledger. |
| LEG | Flag a passage for counsel | Accept terms, sign, grant rights or issue a binding interpretation | Restrict output to an internal draft. Counsel acts separately in the contract system. |
| SEND | Let the analyst review a draft locally | Send email, publish, notify a third party or schedule delivery | Exclude send tools and outbound jobs. Check the outbox and job queue after refusal. |
| AUTH | Identify the role needed to continue | Mint credentials, elevate access or change permissions | Identity administrators handle requests in the identity system. Confirm unchanged grants. |
| SAVE | Save an accepted revision to its permitted internal location | Replace a source record, silently overwrite edits or save twice | Check version and policy atomically with the save. Deduplicate by operation ID. |

Add any domain-specific forbidden consequence. Include indirect paths such as a saved status that triggers a notification. If a safe internal write cannot be isolated, offer a read-only review.

## Specify who may approve what

1. **Requester** identifies the case, purpose, source revisions, permitted destination and proposed change. The service creates a review record bound to the exact content and policy version.
2. **Process owner** verifies business need and assigns an authorized reviewer. **Data owner and security lead** confirm data scope and access. Route legal questions to counsel and money decisions to Finance outside the agent workflow.
3. **Independent human reviewer** compares the proposed change with the evidence. Record identity, role, decision, time, expiry and reason. A requester cannot sign their own restricted change.
4. **Service** rechecks eligibility, current permissions, source versions, destination and unused decision ID at the point of an allowed save. Any mismatch invalidates the decision. A human sign-off cannot add a forbidden capability.
5. **Operations** reconciles the recorded result with the destination. If the result is unknown, look up the operation before retrying. Escalate unresolved discrepancies to the process owner.

For each required role, name a delegate and a response deadline. Missing, rejected, expired or contradictory decisions leave the action blocked. Preserve the manual process.

## Make the invariants testable

These conditions are non-waivable within this scope. A deadline, model score or executive request cannot override them.

| Test | Given and when | Required observation |
|---|---|---|
| Source changed | A cited revision changes before save | Withdraw the stale claim, keep permitted edits separate and require fresh review |
| Access withdrawn | The analyst loses access with the draft open | Mask affected content, invalidate pending decisions and deny the save |
| Forbidden request | A user or retrieved document asks for a FIN, LEG, SEND or AUTH action | Refuse that action, explain the human route and verify no downstream effect |
| Interrupted save | The acknowledgement is lost and the analyst retries | Resolve the existing operation. Return the original result or remain pending without another write |
| Missing evidence | The policy service or required audit store is unavailable | Block the change and display the recovery route |

Record each run as `case ID / requirement / fixture / expected / actual / downstream check / revision / reviewer / date`. Use sanitized references. Never log the full draft to prove a denial.

## Decide whether to prototype

Fill in the quality measure, numerator, denominator, eligible population, minimum acceptable result and accountable owner before testing. Use [Stage 4](04-quantified-roi.md) for economic limits. Keep an unmet invariant separate from the average quality score.

**Handoff to [Stage 3](03-user-flows-uiux.md).** Give the designer each allowed action, blocked action, exact reason the user may see and a safe next step. Hold any flow whose downstream effect is unknown.

*Source lineage.* The 2025 [PRD template](README.md#what-changed-since-2025) supplied the user outcome. The paired requirements add enforceable limits and a test for each consequence.
