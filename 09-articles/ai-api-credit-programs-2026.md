# AI API credit programs that actually pay for inference (November 2026)

> Architect's summary: most startup "AI credits" pay for compute or a single
> vendor's models, not token inference. This is the verified state of every
> program that matters, plus the GLM-5.3 price spread across 50+ endpoints.
> Canonical version with charts and the routing box lives at
> [frankx.ai](https://www.frankx.ai/blog/startup-ai-api-credits-2026).

A routing architecture is only as good as its cost model, and in late 2026 the
cost model is mostly free credits — if you know which ones actually apply to
inference. Three failure modes repeat across every program:

1. **The credit is compute, not tokens.** GPU-hour grants (OVHcloud, Oracle's
   trial, most NVIDIA partner offers) pay for VMs, not hosted model APIs.
2. **Third-party models are carved out.** Google covers Gemini and Gemma only;
   Claude on Vertex bills separately. Microsoft covers Azure-sold models only;
   Anthropic is excluded.
3. **The program died.** Oracle for Startups retired, IBM has no program,
   Cohere's startup page has 404'd since February 2026, GitHub Models retired
   on 30 July 2026, and Mistral's free tier no longer includes API access.

## What the big clouds actually cover

| Program | Ceiling | Inference coverage |
|---|---|---|
| AWS Activate (Portfolio) | $200,000 | **Bedrock third-party models explicitly credit-eligible** (Claude, Llama, Mistral, DeepSeek); Founders tier is $1k–$5k, no VC needed |
| Google for Startups (Scale AI) | $350,000 | Gemini/Gemma only; third-party models on Vertex excluded; gate: no team with >$5k prior GCP credits |
| Microsoft for Startups | $150,000 | Azure-sold models only (incl. Azure OpenAI); ladder is usage-matched ($25k at 5 workloads, $150k at ~$3k/mo spend) |
| Cloudflare for Startups | $350,000 | Platform credits; **Workers AI outside credit coverage for new startups, existing members' capped allowance ends 1 Dec 2026**; 10k free neurons/day ≈ $0.11 of GLM-5.3 |

## AI-native and European providers

- **Together AI** — the best-documented program: $15k / $30k / $50k by funding
  stage, public application, credits explicitly cover serverless inference
  (reserved GPU clusters excluded).
- **Nebius for Startups** — real, and scoped to "training, inference and
  agentic workloads", but VC-gated ($5M+ from an approved partner), no public
  application, no published amount. Their Token Factory inference balance is
  documented separately from AI Cloud credits — get coverage confirmed in
  writing before planning around a grant.
- **Scaleway** — €1k / €9k / €36k stages; the only program combining credits
  with a European GLM-5.3 and DeepSeek endpoint (Generative APIs, Paris).
- **OVHcloud** — €10k to €100k; the startup credit-eligibility list includes
  AI Endpoints, its token-billed serverless model API.
- **Modal** — $30/month free credits on Starter, plus separate startup grants.

## Chinese clouds without a Chinese entity

- **z.ai** (Zhipu international): GLM-4.7-Flash, GLM-4.5-Flash and
  GLM-4.6V-Flash permanently free, email signup, Stripe billing. GLM-5.3
  lists at $1.40/$4.40 per 1M tokens; GLM-5.3-Flash at $0.15/$0.50.
- **Alibaba AI Catalyst**: up to 2B Model Studio tokens + $120k cloud credits
  for international AI startups under 10 years old (proposal + review). Note:
  Bailian's free per-model quota withdrew its GLM, DeepSeek and Kimi lines in
  Oct–Nov 2026; remaining free quota is Qwen.
- **SiliconFlow**: a shelf of permanently free GLM/Hunyuan/BAAI models.
- **DeepSeek API**: no free tier, but V4.1 flash at $0.15/$0.60 per 1M tokens
  off-peak barely needs one.
- Mainland-only (Chinese real-name verification): Zhipu's 5M new-user tokens,
  Tencent Hunyuan's 1M tokens, Volcano's Doubao/GLM bundles, Baidu's ¥20.

## GLM-5.3 price spread (per 1M tokens, output)

| Endpoint | Input | Output |
|---|---|---|
| Wafer (OpenRouter) | $0.07 | $1.40 |
| Cloudflare (OpenRouter) | $0.56 | $1.76 |
| SiliconFlow | $0.70 | $1.90 |
| DeepInfra | $0.45 | $2.00 |
| Fireworks Spot | $0.70 | $2.20 |
| z.ai / Together / Nebius / Cloudflare list | $1.40 | $4.40 |
| Amazon Bedrock | $1.68 | $5.28 |
| ModelRun / Baseten fp8 | $2.10 | $6.60 |

Same weights, a 4.7x spread on output. Do not anchor steady-state spend to
sub-$0.10 floors: those are small aggregators whose pricing can vanish, so
keep a fallback, and land steady-state traffic on a stable endpoint
(z.ai list, Cloudflare, OVHcloud or Scaleway if the deployment must stay in
the EU).

## Routing rule

Credits should pick your *first* vendor, not your vendor. Route judgment work
to whichever first-party API your hyperscaler credits cover, burn one
application-oriented grant (Together first) on open-weight serverless while
volume is low, and land steady-state traffic on the cheapest stable endpoint
for your residency and latency requirements. Get the exclusion list before the
number: the number is marketing, the exclusion list is the offer.
