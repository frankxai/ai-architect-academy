import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The repository root carries its own package-lock.json; the site is its own workspace.
  turbopack: { root: import.meta.dirname },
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
