# Stage 4. Calculate the value of completed work

**Decision owner** [OPEN] · **Finance reviewer** [OPEN] · **Currency and price date** [OPEN] · **Observation window** [OPEN]

Measure the same outcome in each arm. An analyst who finishes a draft quickly and spends longer checking it may cost more per accepted case. Include failed attempts, escalations and manual completions. Report quality and elapsed time beside labor cost so that neither can disappear in the total.

## Build the baseline

Define the eligible queue before sampling. Match cases by complexity, operator experience and period, or randomize assignment where permitted. Retain the assignment, actual use, exclusions, missing observations and reopen window. Compare against both the existing workflow and the simplest credible process fix.

Use `[MEASURED]` for observed inputs with source, date, method and sample size. Use `[MODELED]` for a forecast or an assumed transfer from pilot to rollout. Use `[OPEN]` for missing evidence. A plausible assumption stays modeled because changing a cell cannot establish that the event happened. Preserve the previous estimate when a measurement arrives.

## Edit the inputs

Copy the table into a workbook. Give each symbol a named cell or a range keyed by role and month. Enter low, base and high values separately, with evidence for each bound. Blank means unknown. Use an explicit, justified zero only when the cost or activity is genuinely absent.

| Symbol | Definition and units | Low | Base | High | Tag, source and owner |
|---|---|---|---|---|---|
| V | Eligible cases per month, counted once each | — | — | — | [OPEN] |
| a | Fraction of eligible cases that start the assisted path | — | — | — | [OPEN] |
| Bᵣ | Baseline hands-on minutes per comparable case for role r | — | — | — | [OPEN] |
| Aᵣ | Assisted minutes per started case for role r, including reviews, retries and fallback | — | — | — | [OPEN] |
| Wᵣ | Annual employer cost for role r in the chosen currency | — | — | — | [OPEN] |
| Hᵣ | Annual productive hours per person in role r | — | — | — | [OPEN] |
| fᵣ | Fraction of positive released capacity that reduces actual spend | — | — | — | [OPEN] |
| u | Incremental variable cost per assisted start from the bill of materials | — | — | — | [OPEN] |
| F | Incremental fixed monthly operating cost | — | — | — | [OPEN] |
| I | One-time implementation, training and transition cost | — | — | — | [OPEN] |
| T | Decision horizon in whole months | — | — | — | [OPEN] |

Compute W from pay, employer taxes, benefits and allocated overhead using one agreed basis. Compute H from scheduled hours less leave, training and other nonproductive time. Exclude duplicated overhead. Keep waiting time out of paid effort unless the operator truly cannot do other work. Allocate batch reviews across their cases.

## Calculate by month

For each role, divide total hands-on minutes by all case starts in that arm, including cases returned to manual processing. Keep the denominators identical in meaning. If the assisted average already covers the entire eligible cohort, do not multiply that average by adoption again.

~~~text
loaded_hourly_rate[r] = W[r] / H[r]
starts[m]             = V[m] × a[m]
hours[r,m]            = starts[m] × (B[r,m] − A[r,m]) / 60
capacity[r,m]         = hours[r,m] × loaded_hourly_rate[r]
benefit[m]            = sum over r of (max(capacity[r,m], 0) × f[r,m]
                                      + min(capacity[r,m], 0))
running_cost[m]       = F[m] + starts[m] × u[m]
net[m]                = benefit[m] − running_cost[m]
balance[t]            = −I + sum(net[1..t])
cost[T]               = I + sum(running_cost[1..T])
ROI[T]                = balance[T] / cost[T]
~~~

This is a conservative economic model. It charges additional labor in full, even where payroll stays flat. For a cash-only view, replace the labor term with documented avoided payments less actual incremental payments. Track redeployed hours separately. Never add their value to the same avoided payment. Keep additional paid work in one place, either the labor term or the bill of materials.

Payback is the first month the cumulative balance reaches zero or higher. Report any subsequent reversal and the closing balance. If it never crosses, record “No payback within horizon”. For constant positive monthly net, the simple payback in months is `I / net`. Do not divide by zero or report a negative duration.

Reject nonpositive productive hours, fractions outside [0, 1], negative volumes and inconsistent units. Leave ROI undefined when total cost is zero. Propagate [OPEN] through any dependent result. Label a forecast [MODELED] even when every historical input is [MEASURED].

## Find the decision boundary

| Run | Change together | Record |
|---|---|---|
| Downside | Lower adoption and cash realization, longer review, more retries and higher unit cost | Lowest balance, payback, completion and quality |
| Base | Matched observations plus explicit rollout assumptions | Net by month and largest uncertain driver |
| Upside | Use only supported bounds and available reviewer capacity | Queue bottleneck and benefit ceiling |
| Break-even | Hold other inputs fixed and vary review minutes until balance reaches zero | Longest affordable review and distance from observed review |

Stress correlated inputs together. A long document can increase both review time and token cost. Repeat the model with no adoption. Fixed costs should remain. Set assisted effort equal to baseline and confirm that labor benefit vanishes.

## Agree when to stop

Before the trial, Finance sets the maximum payback period [OPEN], minimum downside balance [OPEN] and spend ceiling [OPEN]. Operations sets the minimum accepted-case rate [OPEN], maximum reopen rate [OPEN] and review window [OPEN]. Define each denominator and the minimum evidence needed to decide.

Stop immediately on a [guardrail breach](02-prd-guardrails.md). Hold expansion if a required input is open or a threshold fails. Name the smallest change worth retesting, the deadline and the owner. End the trial if the retest fails the agreed limits. Reconcile all cost lines with [Stage 7](07-roadmap-bom.md) before requesting funds.
