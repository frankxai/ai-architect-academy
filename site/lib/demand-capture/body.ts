/** The request body as an object. Broken JSON, null, arrays and scalars all count as an empty object. */
export async function readJsonObject(req: Request): Promise<Record<string, unknown>> {
  const parsed: unknown = await req.json().catch(() => null)
  return parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)
    ? (parsed as Record<string, unknown>)
    : {}
}
