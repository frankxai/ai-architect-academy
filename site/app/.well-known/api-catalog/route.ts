const SITE = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://aiarchitectacademy.com').replace(/\/$/, '')
const RFC_9727_PROFILE = 'https://www.rfc-editor.org/info/rfc9727'

export const dynamic = 'force-static'

const LINK_HEADER = [
  `<${SITE}/.well-known/api-catalog>; rel="api-catalog"`,
  `<${SITE}/llms.txt>; rel="service-doc"; type="text/plain"`,
  `<${SITE}/sitemap.xml>; rel="service-meta"; type="application/xml"`,
].join(', ')

const CATALOG_HEADERS: Record<string, string> = {
  'Content-Type': `application/linkset+json; charset=utf-8; profile="${RFC_9727_PROFILE}"`,
  'Cache-Control': 'public, max-age=300',
  'X-Content-Type-Options': 'nosniff',
  Allow: 'GET, HEAD, OPTIONS',
  Link: LINK_HEADER,
}

const API_CATALOG = {
  linkset: [
    {
      anchor: `${SITE}/`,
      'service-doc': [
        { href: `${SITE}/llms.txt`, type: 'text/plain' },
        { href: `${SITE}/agents.md`, type: 'text/markdown' },
        { href: `${SITE}/agentic-web`, type: 'text/html' },
      ],
      'service-meta': [
        { href: `${SITE}/sitemap.xml`, type: 'application/xml' },
      ],
      describedby: [
        { href: `${SITE}/.well-known/academy.json`, type: 'application/json' },
        { href: `${SITE}/.well-known/agent.json`, type: 'application/json' },
      ],
    },
  ],
}

export function GET() {
  return new Response(JSON.stringify(API_CATALOG, null, 2) + '\n', {
    status: 200,
    headers: CATALOG_HEADERS,
  })
}

export function HEAD() {
  return new Response(null, {
    status: 200,
    headers: CATALOG_HEADERS,
  })
}

export function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      Allow: 'GET, HEAD, OPTIONS',
      'Cache-Control': 'public, max-age=300',
      'X-Content-Type-Options': 'nosniff',
      Link: LINK_HEADER,
    },
  })
}
