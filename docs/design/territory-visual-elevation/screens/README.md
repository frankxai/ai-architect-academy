# Territory visual elevation: rendered captures

Rendered 2026-12-08 UTC by the opencode orchestrator from the production build of
`agent/antigravity/visual-elevation-2026-12-06` at commit `5d150eab` (`next start`,
port 3113, `next build` exit 0), captured with Playwright Chromium 1255.

Viewports: 375x900, 768x900, 1440x900, full page, device scale 1.

| File | Route |
| --- | --- |
| `home-375.png` / `home-768.png` / `home-1440.png` | `/` |
| `adr-375.png` / `adr-768.png` / `adr-1440.png` | `/adr` |
| `curriculum-375.png` / `curriculum-768.png` / `curriculum-1440.png` | `/curriculum` |
| `worked-run-375.png` / `worked-run-768.png` / `worked-run-1440.png` | `/worked-run` |

Measured in the rendered pages: horizontal overflow 0px at all three widths; the
smallest rendered text is 10.5px (fine print), the tenth percentile 11.5-12px, and
primary labels 14px and above.

Observed in these captures: the ADR decision map renders as a labelled, pannable plot
with the option buttons below it; the curriculum tier cards stack at 375px with the
connector arrows in the gaps; the curriculum provenance reads "Fixture worked run +
composite ADR" and "Illustrative receipts and fail-closed gates".

Limits: these captures show the default state only. They do not exercise stage
selection, keyboard focus order, axe, or Lighthouse. The Vercel insights script 404s
under `next start`, which is expected locally and unrelated to the change.
