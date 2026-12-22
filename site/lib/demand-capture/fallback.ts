export const DEFAULT_WAITLIST_FALLBACK_ENDPOINT = 'https://www.frankx.ai/api/waitlist'

export interface WaitlistFallbackInput {
  email?: unknown
  consent?: unknown
  name?: unknown
  role?: unknown
  pain?: unknown
  urgency?: unknown
  priceBand?: unknown
  source?: unknown
}

export interface WaitlistFallbackPayload {
  productId: string
  email: string
  consent: true
  source: string
  name?: string
  role?: string
  pain?: string
  urgency?: string
  priceBand?: string
}

export type FallbackValidation =
  | { ok: true; payload: WaitlistFallbackPayload }
  | { ok: false; error: string }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function clip(value: unknown, max: number): string | undefined {
  if (typeof value !== 'string') return undefined
  const clean = value.trim().slice(0, max)
  return clean || undefined
}

export function validateFallbackPayload(
  productId: string,
  body: WaitlistFallbackInput | null | undefined,
): FallbackValidation {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Request body must be an object' }
  }
  const email = clip(body.email, 320)?.toLowerCase()
  if (!email || !EMAIL_RE.test(email)) {
    return { ok: false, error: 'Valid email required' }
  }
  if (body.consent !== true) {
    return { ok: false, error: 'Consent required' }
  }

  return {
    ok: true,
    payload: {
      productId,
      email,
      consent: true,
      source: clip(body.source, 160) ?? 'aiarchitectacademy.com/waitlist',
      ...(clip(body.name, 100) ? { name: clip(body.name, 100) } : {}),
      ...(clip(body.role, 100) ? { role: clip(body.role, 100) } : {}),
      ...(clip(body.pain, 400) ? { pain: clip(body.pain, 400) } : {}),
      ...(clip(body.urgency, 40) ? { urgency: clip(body.urgency, 40) } : {}),
      ...(clip(body.priceBand, 40) ? { priceBand: clip(body.priceBand, 40) } : {}),
    },
  }
}

export async function forwardWaitlistFallback(
  productId: string,
  body: WaitlistFallbackInput | null | undefined,
  options: {
    endpoint?: string
    fetchImpl?: typeof fetch
  } = {},
): Promise<{ status: number; body: Record<string, unknown> }> {
  const validated = validateFallbackPayload(productId, body)
  if (!validated.ok) {
    return { status: 400, body: { error: validated.error } }
  }

  const endpoint =
    options.endpoint?.trim() ||
    process.env.WAITLIST_FALLBACK_ENDPOINT?.trim() ||
    DEFAULT_WAITLIST_FALLBACK_ENDPOINT
  const fetchFn = options.fetchImpl ?? fetch

  try {
    const upstream = await fetchFn(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validated.payload),
      signal: AbortSignal.timeout(6000),
      cache: 'no-store',
    })
    const parsed = await upstream.json().catch(() => null)
    const parsedObj = parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null
    // Success is only reported on a stated acknowledgement: a position, or an explicit success flag.
    // Any other 200 may come from something that stored nothing.
    const position = typeof parsedObj?.position === 'number' ? parsedObj.position : undefined
    const acknowledged = position !== undefined || parsedObj?.success === true || parsedObj?.ok === true
    if (!upstream.ok || !parsedObj || parsedObj.success === false || parsedObj.ok === false || !acknowledged) {
      const msg =
        parsedObj && typeof parsedObj.error === 'string' && parsedObj.error.trim()
          ? parsedObj.error
          : 'Upstream waitlist relay declined or returned an invalid acknowledgement.'
      return {
        status: !upstream.ok && upstream.status >= 400 && upstream.status < 500 ? upstream.status : 502,
        body: { error: msg },
      }
    }

    return {
      status: 200,
      body: {
        productId,
        count: null,
        position,
        publicCount: null,
        foundingCohort: null,
        foundingSeatsLeft: null,
        stage: 'concept',
        forwarded: true,
      },
    }
  } catch {
    return {
      status: 503,
      body: { error: 'Waitlist relay unreachable right now.' },
    }
  }
}
