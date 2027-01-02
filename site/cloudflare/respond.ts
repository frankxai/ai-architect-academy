// The parts of the Worker that need neither Next nor Workers, so `node --test` can load them.
import type { NextConfig } from 'next'

type Handler = (request: Request) => Response | Promise<Response>
/** `fixed` marks a route that Next prerenders, which answers OPTIONS with 405. */
export type Route = { GET?: Handler; HEAD?: Handler; POST?: Handler; OPTIONS?: Handler; fixed?: boolean }

/** Trailing and double slashes first, then redirects() from next.config.ts, which match on the host. Both are 308, as in Next. */
export async function redirectFor(url: URL, config: NextConfig): Promise<Response | null> {
  const to = (location: string) => new Response(null, { status: 308, headers: { Location: location } })
  if (/\/\/|.\/$/.test(url.pathname)) {
    const path = `/${url.pathname.split('/').filter(Boolean).join('/')}`
    return to(`${path}${url.search}`)
  }
  for (const rule of (await config.redirects?.()) ?? []) {
    const host = rule.has?.find((item) => item.type === 'host')?.value
    if (rule.source !== '/:path*' || !host || rule.has?.length !== 1 || !('permanent' in rule) || !rule.permanent) {
      throw new Error(`cloudflare/respond.ts does not handle the redirect from ${rule.source}`)
    }
    if (new RegExp(`^(?:${host})$`, 'i').test(url.hostname)) {
      return to(`${rule.destination.replace('/:path*', url.pathname)}${url.search}`)
    }
  }
  return null
}

/** Calls the handler for the method and fills in what Next answers by itself. */
export async function callRoute(route: Route, request: Request): Promise<Response> {
  const method = request.method as 'GET' | 'HEAD' | 'POST' | 'OPTIONS'
  const own = ['GET', 'HEAD', 'POST', 'OPTIONS'].includes(method) ? route[method] : undefined
  if (own) return own(request)
  if (method === 'HEAD' && route.GET) {
    const { status, headers } = await route.GET(request)
    return new Response(null, { status, headers })
  }
  if (route.fixed) return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } })
  if (method !== 'OPTIONS') return new Response(null, { status: 405 })
  const allow = ['OPTIONS', ...(route.GET ? ['GET', 'HEAD'] : []), ...(route.POST ? ['POST'] : [])].sort()
  return new Response(null, { status: 204, headers: { Allow: allow.join(', ') } })
}

/** Public files that are HTML documents. Every other .html file in the export is a page, reached without the ending. */
export const PUBLIC_HTML = /^\/solution-kit\/.+\.html$/

export interface Assets {
  fetch(request: Request): Promise<Response>
}

/** A file or page from the static export, or the 404 page. */
export async function fromExport(request: Request, url: URL, assets: Assets): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    const found = await fromExport(new Request(url, { method: 'HEAD' }), url, assets)
    return found.status === 404 ? found : new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } })
  }
  const file = (path: string) => assets.fetch(new Request(new URL(path, url), request))
  const { pathname } = url
  const hidden = ['/404', '/_not-found', '/index'].includes(pathname) || (pathname.endsWith('.html') && !PUBLIC_HTML.test(pathname))
  if (!hidden) {
    const exact = await file(pathname === '/' ? '/index.html' : pathname)
    if (exact.status !== 404) {
      // Next writes the share picture without a file extension.
      if (pathname !== '/opengraph-image') return exact
      const picture = new Response(exact.body, exact)
      picture.headers.set('Content-Type', 'image/png')
      return picture
    }
    await exact.body?.cancel()
    const page = await file(`${pathname}.html`)
    if (page.status !== 404) return page
    await page.body?.cancel()
  }
  const missing = await assets.fetch(new Request(new URL('/404.html', url), { method: request.method }))
  return new Response(missing.body, { status: 404, headers: missing.headers })
}

/** headers() from next.config.ts, plus the HSTS header that Vercel adds by itself. */
export async function withSiteHeaders(response: Response, config: NextConfig): Promise<Response> {
  const out = new Response(response.body, response)
  for (const { headers } of (await config.headers?.()) ?? []) {
    for (const { key, value } of headers) out.headers.set(key, value)
  }
  out.headers.set('Strict-Transport-Security', 'max-age=63072000')
  return out
}
