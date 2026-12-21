import assert from 'node:assert/strict'
import test from 'node:test'

import robots from '../../app/robots.ts'
import nextConfig from '../../next.config.ts'

const REQUIRED_AI_CRAWLERS = [
  'OAI-SearchBot',
  'Claude-SearchBot',
  'GPTBot',
  'Google-Extended',
  'CCBot',
  'PerplexityBot',
]

const agentsFor = (rule) =>
  Array.isArray(rule.userAgent) ? rule.userAgent : [rule.userAgent]

test('robots.txt explicitly allows AI search and training crawlers while keeping /api/ private', () => {
  const result = robots()
  const rules = Array.isArray(result.rules) ? result.rules : [result.rules]

  const wildcard = rules.find((rule) => agentsFor(rule).includes('*'))
  assert.ok(wildcard, 'wildcard rule missing')
  assert.equal(wildcard.allow, '/')
  assert.deepEqual(wildcard.disallow, ['/api/'])

  for (const bot of REQUIRED_AI_CRAWLERS) {
    const rule = rules.find((rule) => agentsFor(rule).includes(bot))
    assert.ok(rule, `${bot} must have an explicit robots group`)
    assert.equal(rule.allow, '/', `${bot} must be allowed`)
    assert.deepEqual(rule.disallow, ['/api/'], `${bot} must keep the /api/ boundary`)
  }

  assert.equal(result.sitemap, 'https://aiarchitectacademy.com/sitemap.xml')
})

test('www.aiarchitectacademy.com permanently redirects to the apex host', async () => {
  const redirects = await nextConfig.redirects()
  const www = redirects.find((redirect) =>
    (redirect.has ?? []).some(
      (condition) =>
        condition.type === 'host' &&
        typeof condition.value === 'string' &&
        condition.value.includes('www') &&
        condition.value.includes('aiarchitectacademy'),
    ),
  )

  assert.ok(www, 'www.aiarchitectacademy.com redirect missing')
  assert.equal(www.source, '/:path*')
  assert.equal(www.destination, 'https://aiarchitectacademy.com/:path*')
  assert.equal(www.permanent, true)
})
