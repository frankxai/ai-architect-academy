/**
 * The academy's role and its neighbour, worded once. Roles: founder, 26 December 2026.
 * The JSON copies (ax/site.json and public/.well-known/agent.json) cannot import this file;
 * scripts/tests/pathway-role.test.mjs fails when they drift.
 */
export const PATHWAY_SUMMARY =
  'The advanced professional pathway in AI architecture, for people responsible for a whole AI system'

export const PATHWAY_ROLE = `AI Architect Academy is ${PATHWAY_SUMMARY.replace(/^The/, 'the')}.`

export const STARLIGHT_ACADEMY_URL = 'https://starlightintelligence.academy'

/** The sentence before the link on pages; text routes use APPLIED_LESSONS_TEXT with the plain URL. */
export const APPLIED_LESSONS_LEAD =
  'If you want to build your first AI agent or learn one technique at a time, start with the applied lessons at'

export const APPLIED_LESSONS_TEXT = `${APPLIED_LESSONS_LEAD} Starlight Academy (${STARLIGHT_ACADEMY_URL}).`
