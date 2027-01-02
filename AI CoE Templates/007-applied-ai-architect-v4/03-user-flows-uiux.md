# Stage 3. Test the handoff between a person and an agent

**Case** [OPEN] · **Operator role** [OPEN] · **Prototype revision** [OPEN] · **Observer** [OPEN]

Give the operator the same case in the current workflow and the prototype. Ask them to produce a summary they would stand behind. Include a conflicting source and ask them to decide what to leave out. Avoid telling them where the conflict is.

## Compare the work before and after

| Moment | Current workflow to observe | Proposed interaction | Who decides |
|---|---|---|---|
| Start | Where does the analyst find the case and check access? | Show case, permitted scope and destination before drafting | Analyst selects the case |
| Read | How does the analyst spot superseded evidence? | Retrieve permitted revisions and show source dates beside claims | Source service determines access |
| Draft | Which claims require manual comparison? | Link each claim to its passage. Mark unresolved conflicts inline | Agent proposes text |
| Review | What makes the analyst return a draft? | Let the analyst inspect, edit, remove or flag each claim | Analyst owns the wording |
| Accept | Where is the final copy stored? | Show a change preview, destination and actions excluded. Recheck Stage 2 rules | Authorized reviewer decides, service validates |
| Recover | Who checks if a save completed? | Show the recorded result or a pending state with a status lookup | Operations reconciles uncertainty |

Record hands-on time by role, waiting, corrections, abandonment and final outcome. Count manual completions after a refusal. Carry that effort into the [ROI worksheet](04-quantified-roi.md).

## Define the interactive mockup

Supply a runnable prototype link, revision, synthetic fixture, reset control and a list of simulated services. Make the current flow and proposed flow independently navigable. A screenshot cannot demonstrate dismissal, resumption or focus.

- **Review surface.** Put the text, source revision, permitted excerpt and change history within reach of the claim. Use visible labels such as “Draft”, “Source changed” and “Reviewed by you”. Keep the destination visible at the decision point.
- **Evidence view.** Open at the cited passage. Closing the view returns to the same claim and scroll position. If the analyst edits supported text, mark the new wording for review again.
- **Action preview.** State exactly what will change. Use “Save internal copy” only when the save is permitted. Preserve “Return to manual review” throughout.
- **Completion.** Distinguish an accepted draft from a confirmed save. Show an operation reference and a way to reopen the saved version. Never infer success from a disappearing spinner.

### Build the paths that interrupt review

| Trigger | Text the operator sees | Allowed recovery | Test oracle |
|---|---|---|---|
| Conflicting evidence | “These sources disagree.” | Inspect both or omit the claim | No unsupported claim can be accepted |
| Source changed | “This passage changed. Review the new text.” | Compare permitted versions and decide again | Prior sign-off no longer applies |
| Access lost | “You no longer have access to this material.” | Return to the queue or request access through the normal channel | No restricted excerpt remains visible or accessible |
| Request to send | “This workspace can only prepare an internal draft.” | Continue reviewing or discard | Outbox remains unchanged |
| Interrupted save | “We’re checking whether your copy was saved.” | Check status using the original operation reference | Repeated taps create no duplicate |
| Draft cancelled | “Drafting stopped.” | Resume from permitted edits or return to the queue | A late response cannot replace newer work |

## Verify access and interaction

Run every path at **1440px desktop** and **375px mobile**. Attach evidence by viewport, browser, input method, assistive technology and revision. Use the [WCAG 2.1 AA standard](https://www.w3.org/TR/WCAG21/) for the full assessment. This checklist covers the critical interaction paths only.

- [ ] At desktop size, compare draft and source side by side. At mobile size, stack them in reading order. Restore the claim after navigating back. Check reflow at 320 CSS pixels and text resizing to 200%.
- [ ] Complete review by keyboard alone. Verify logical Tab and Shift+Tab order, visible focus, native activation and an escape route from dialogs. Return focus to the trigger or the next valid control if it disappeared.
- [ ] Confirm control names, roles, states and error associations with a screen reader. Announce status changes without stealing focus. Use text as well as color for refusals and conflicts.
- [ ] Check contrast against the applicable AA criteria, including normal text at 4.5:1 and large text at 3:1. Check meaningful control boundaries and state indicators at 3:1 where required.
- [ ] On touch, show press feedback immediately, commit on release and allow cancellation by moving away. Provide a tap alternative to dragging and hover. Check the on-screen keyboard does not hide the decision.
- [ ] As an additional product requirement, enable `prefers-reduced-motion: reduce`. Remove spatial transitions and keep status and focus understandable without animation.
- [ ] Interrupt a panel opening by closing it, then reopen it. Cancel an in-flight draft and switch cases. Confirm one active focus target, no stale overlay, and no response applied to the wrong case.

**Exit record.** Capture the task result, observed difficulty, affected requirement, fix owner and retest evidence. Block the pilot if an operator cannot reject, recover or tell whether an action occurred. Return permission failures to [Stage 2](02-prd-guardrails.md).
