# Moving aiarchitectacademy.com to Cloudflare Workers

Measured on 26 December 2026 from `origin/main` at `0ddd955`, on a 4-core, 15 GB Linux container with Node 22. Nothing was deployed. Vercel still builds and serves the site as before. All paths below are inside `site/`.

## Shape: A, static files plus a small Worker

All 28 pages can be exported. Two routes need code on request, `/api/waitlist` and `/api/licensed-resources/[resource]`, and both run in the Worker from their original files. Shapes B and C were not tried, because A passed.

| File | What it does |
|---|---|
| `cloudflare/worker.ts`, `cloudflare/respond.ts` | Runs both API routes and the five fixed routes whose response headers an export drops. Handles redirects, headers and the 404 page |
| `scripts/build-cloudflare.mjs` | Type-checks, exports to `out/` with `CLOUDFLARE_EXPORT=1`, and writes `out/_headers` for hashed files |
| `cloudflare/no-analytics.ts` | Replaces Vercel Web Analytics in the Cloudflare build |
| `next.config.ts`, `app/privacy/page.tsx` | Switch on `CLOUDFLARE_EXPORT`, which Vercel never sets |
| `app/robots.ts`, `app/sitemap.ts`, `app/opengraph-image.tsx` | State `force-static`, which an export requires. They were already static |

## Commands

- Root directory: `site`
- Build: `pnpm run build:cloudflare`
- Deploy: `npx wrangler@4.177.0 deploy`

The build does not run the tests. Vercel runs `pnpm verify`, so use `pnpm verify && pnpm run build:cloudflare` to keep that gate.

## Proof

| Check | Result |
|---|---|
| `pnpm verify` (types, 177 tests, `next build`) | Passed, about 12 s, 1.3 GiB peak |
| `pnpm build:cloudflare` | Passed, 5 to 9 s, 1.3 GiB peak |
| `wrangler deploy --dry-run` | Passed, about 90 KiB compressed |
| `wrangler dev` against `next start`: 440 requests over 37 pages and routes, 244 public files, HEAD, trailing slashes, 404s and wrong methods | 439 same status. The exception is `/adr.txt`: the export contains Next's page data under that name |
| Layout and computed style of every element, 31 pages at 1280 and 390 pixels wide | Same, apart from the sentence on the privacy page |
| Redirects from `www.aiarchitectacademy.com`, `aiarchitect.community` and `www.aiarchitect.community` | 308 to the same address on both |
| Complete sign-up in a browser and by request, against a local stand-in for the store | 200 on both. A repeat keeps its position; missing consent gives 400 |
| Sign-up with no store, relay pointed at a local stand-in that refuses | 503 with a clear message on both |
| Licensed resources | 503 when not configured; 401, 400, 404 and 503 as written when configured with placeholder values. A successful read was not tested |

No sign-up reached a real store, Resend or frankx.ai.

Not run: a comparison with the live site, and a review by a second provider.

### Differences that remain

- The privacy page says "Cloudflare handles technical requests to deliver and secure the site." and no longer mentions Vercel Web Analytics, because the Cloudflare build sends no analytics. **Visit counts stop at the switch** unless something replaces them.
- `X-Powered-By: Next.js` is gone. `Strict-Transport-Security: max-age=63072000` is set by the Worker, because Vercel adds it by itself and Cloudflare does not.
- Pages are sent with `max-age=0, must-revalidate`.

## Secrets and variables

Set them on the Worker under the same names. **S** marks a secret.

| Name | Read in |
|---|---|
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` (S) | `lib/demand-capture/store.ts` |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` (S), used when the pair above is not complete | `lib/demand-capture/store.ts` |
| `RESEND_API_KEY` (S) | `lib/demand-capture/store.ts`, `lib/demand-capture/welcome-email.ts` |
| `RESEND_AUDIENCE_ID__AI_ARCHITECT_ACADEMY`, or `RESEND_AUDIENCE_ID` | `lib/demand-capture/store.ts` |
| `RESEND_FROM`, `RESEND_REPLY_TO` (optional) | `lib/demand-capture/welcome-email.ts` |
| `WAITLIST_FALLBACK_ENDPOINT` (optional) | `lib/demand-capture/fallback.ts` |
| `ACADEMY_ENTITLEMENT_URL`, `ACADEMY_ENTITLEMENT_SERVICE_TOKEN` (S), `ACADEMY_CONTENT_ORIGIN`, `ACADEMY_CONTENT_SERVICE_TOKEN` (S) | `app/api/licensed-resources/[resource]/route.ts` |
| `NEXT_PUBLIC_SITE_URL` (optional, set for the build and the Worker) | `app/layout.tsx`, `app/robots.ts`, `app/sitemap.ts`, `app/llms.txt/route.ts`, `app/agents.md/route.ts`, `app/.well-known/api-catalog/route.ts` |

The home page also reads the waitlist count while it is built. If the count should show at first paint once it passes the public threshold, give the build the same two store variables.

**Before the test address is public:** with no store configured, a valid sign-up is relayed to `https://www.frankx.ai/api/waitlist`, which may record it. That is how the site already behaves. Set the store variables or `WAITLIST_FALLBACK_ENDPOINT` first.

## Crons and redirects

- Crons: none.
- The host redirects are in `next.config.ts`, and the Worker reads them from there. It stops with an error if someone adds a kind of redirect it does not handle.
- Redirects that exist only on Vercel: none in `site/`. Any set in the Vercel project could not be seen from here. `redirect-bridge/` is retired and was not touched.

## Switch-over, each step with Frank's yes

1. Connect Workers Builds to this branch, with root directory `site` and the commands above.
2. Add the variables and secrets, then compare the `workers.dev` address with the live site.
3. Decide whether to replace the visit counts.
4. Merge, then add Worker routes on proxied records for `aiarchitectacademy.com`, `www.aiarchitectacademy.com`, `aiarchitect.community` and `www.aiarchitect.community`. The last three only redirect, but need a route to do so.
5. Keep the Vercel project for a week. Removing the routes sends visitors back to it.

## Noticed and not fixed

- `/api/waitlist` has no rate limit on either host.
- `scripts/mock-kv.mjs` does not know `EVAL`, which the store now uses, so it can no longer stand in for a sign-up.
