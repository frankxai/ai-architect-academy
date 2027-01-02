// Static export for Cloudflare Workers assets, into out/. Vercel keeps using `pnpm verify`.
import { spawnSync } from 'node:child_process'
import { renameSync, writeFileSync } from 'node:fs'
import { withSiteHeaders } from '../cloudflare/respond.ts'
import nextConfig from '../next.config.ts'

const run = (args, env = {}) =>
  spawnSync('pnpm', ['exec', ...args], {
    stdio: 'inherit',
    env: { ...process.env, ...env },
    shell: process.platform === 'win32',
  }).status ?? 1

const typecheck = run(['tsc', '--noEmit'])
if (typecheck !== 0) process.exit(typecheck)

// A static export refuses the dynamic routes under app/api, which cloudflare/worker.ts serves instead. Next
// skips folders that start with an underscore, so the folder is renamed for the export and always put back.
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => {})
let build
renameSync('app/api', 'app/_api')
try {
  build = run(['next', 'build'], { CLOUDFLARE_EXPORT: '1' })
} finally {
  renameSync('app/_api', 'app/api')
}
if (build !== 0) process.exit(build)

// The Worker does not run for hashed build output, so those files take the site's headers from here.
const { headers } = await withSiteHeaders(new Response(null), nextConfig)
const lines = [...headers, ['cache-control', 'public, max-age=31536000, immutable']]
writeFileSync('out/_headers', `/_next/static/*\n${lines.map(([key, value]) => `  ${key}: ${value}\n`).join('')}`)
