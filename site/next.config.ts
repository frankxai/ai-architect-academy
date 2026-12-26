import type { NextConfig } from 'next'

// scripts/build-cloudflare.mjs sets CLOUDFLARE_EXPORT=1. Vercel never sets it, so its build stays a normal
// `next build`. The script type-checks the whole site itself, because app/api is out of place during the export.
const cloudflare = process.env.CLOUDFLARE_EXPORT === '1'

const nextConfig: NextConfig = {
  ...(cloudflare ? { output: 'export', typescript: { ignoreBuildErrors: true } } : {}),
  reactStrictMode: true,
  turbopack: {
    // The repository root carries its own package-lock.json; the site is its own workspace.
    root: import.meta.dirname,
    // Vercel Web Analytics works only on Vercel.
    ...(cloudflare ? { resolveAlias: { '@vercel/analytics/next': './cloudflare/no-analytics.ts' } } : {}),
  },
  // aiarchitect.community and www.aiarchitectacademy.com are aliases of the academy,
  // never second copies of it. `permanent: true` responds with 308.
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: '(www\\.)?aiarchitect\\.community' }],
        destination: 'https://aiarchitectacademy.com/:path*',
        permanent: true,
      },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www\\.aiarchitectacademy\\.com' }],
        destination: 'https://aiarchitectacademy.com/:path*',
        permanent: true,
      },
    ]
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ]
  },
}

export default nextConfig
