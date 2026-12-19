# Lecture: decisions before frameworks (90 minutes)

Author: Claude (Sonnet 5.5), 2026-12-10, revision 1. Review state: unreviewed draft.

## Aim

Students can name the decision behind an AI system, compare two real options, and say what would make them reverse it.

## Plan

| Minutes | Block | What happens |
|---|---|---|
| 0 to 10 | Hook | Show a system that failed in a way nobody had written down. Ask: what decision was never made? |
| 10 to 25 | The record | Introduce the seven fields of the decision record: title, status, context, decision, alternatives rejected, cost of being wrong, revisit trigger. Say the title is a decision, not a topic. |
| 25 to 45 | One decision worked through | Walk the worked example from `/adr`. Stop at the alternatives field and ask students to defend the option that lost. |
| 45 to 60 | Boundaries | Request, job, entity, batch. Ask which lifetime the student's own project has and why that changes the failure mode (`/architectures`). |
| 60 to 75 | A run with red gates | Open `/worked-run`. Read one failed gate aloud. Ask what the finding changes. |
| 75 to 85 | Exercise brief | Hand out `02-exercise-adr.md`. |
| 85 to 90 | Close | Each student states their decision title in one sentence. |

## Questions that carry the session

1. What is true now that forces this decision?
2. Which serious alternative lost, and under what change would it win?
3. How soon would you know it was wrong, and what would it cost?
4. What observable event reopens it?

## Prepare

- Open the three public pages in tabs before class.
- Pick one failed gate from the worked run in advance.
- Decide whether students may use an agent to draft. If yes, they still defend the record aloud.

## Do not

Do not present the worked example as a real client, and do not quote its numbers as measurements.
