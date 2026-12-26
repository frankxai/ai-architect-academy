// Serves the static export in ./out, and runs the route handlers a static export cannot carry: the two
// dynamic ones under app/api, and the fixed ones whose response headers the export drops.
import * as sources from '../app/.well-known/academy-sources.json/route'
import * as manifest from '../app/.well-known/academy.json/route'
import * as catalog from '../app/.well-known/api-catalog/route'
import * as agents from '../app/agents.md/route'
import * as licensed from '../app/api/licensed-resources/[resource]/route'
import * as waitlist from '../app/api/waitlist/route'
import * as llms from '../app/llms.txt/route'
import nextConfig from '../next.config'
import { callRoute, fromExport, redirectFor, withSiteHeaders, type Assets, type Route } from './respond'

const routes: Record<string, Route> = {
  '/.well-known/academy-sources.json': { GET: sources.GET, fixed: true },
  '/.well-known/academy.json': { GET: manifest.GET, fixed: true },
  '/.well-known/api-catalog': { GET: catalog.GET, HEAD: catalog.HEAD, OPTIONS: catalog.OPTIONS },
  '/agents.md': { GET: agents.GET, fixed: true },
  '/llms.txt': { GET: llms.GET, fixed: true },
  '/api/waitlist': { GET: waitlist.GET, POST: waitlist.POST },
}

const LICENSED = '/api/licensed-resources/'

const licensedRoute = (resource: string): Route => ({
  GET: (request) => licensed.GET(request, { params: Promise.resolve({ resource }) }),
})

const worker = {
  async fetch(request: Request, env: { ASSETS: Assets }): Promise<Response> {
    const url = new URL(request.url)
    const { pathname } = url
    const resource = pathname.startsWith(LICENSED) ? pathname.slice(LICENSED.length) : ''
    const route = Object.hasOwn(routes, pathname) ? routes[pathname] : resource && !resource.includes('/') ? licensedRoute(resource) : null
    const response =
      (await redirectFor(url, nextConfig)) ?? (await (route ? callRoute(route, request) : fromExport(request, url, env.ASSETS)))
    return withSiteHeaders(response, nextConfig)
  },
}

export default worker
