import { handleJoin, handleState } from '@/lib/demand-capture/handler'
import { forwardWaitlistFallback } from '@/lib/demand-capture/fallback'
import { readJsonObject } from '@/lib/demand-capture/body'
import { PRODUCT_ID, product } from '@/components/Waitlist'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  const body = await readJsonObject(req)
  if (body.productId !== PRODUCT_ID) return Response.json({ error: 'Unknown product' }, { status: 404 })
  try {
    const { status, body: out } = await handleJoin(product(), body, req)
    return Response.json(out, { status })
  } catch (error) {
    console.error('[waitlist] join failed, trying the relay', error)
    const fallback = await forwardWaitlistFallback(PRODUCT_ID, body)
    if (fallback.status === 200 || fallback.status === 400) {
      return Response.json(fallback.body, { status: fallback.status })
    }
    return Response.json({ error: 'The waitlist is not taking names right now. Please try again later.' }, { status: 503 })
  }
}

export async function GET(req: Request) {
  if (new URL(req.url).searchParams.get('productId') !== PRODUCT_ID) {
    return Response.json({ error: 'Unknown product' }, { status: 404 })
  }
  try {
    const { status, body } = await handleState(product())
    return Response.json(body, { status })
  } catch (error) {
    console.error('[waitlist] state failed', error)
    return Response.json({ error: 'Waitlist unavailable' }, { status: 503 })
  }
}
