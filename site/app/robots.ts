import type { MetadataRoute } from 'next'

export const dynamic = 'force-static'

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://aiarchitectacademy.com'

// Specific user-agent groups do not inherit the wildcard group's exclusions,
// so every explicit group repeats the private API boundary.
const disallow = ['/api/']

const AI_SEARCH_CRAWLERS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
]

const AI_TRAINING_CRAWLERS = [
  'GPTBot',
  'ClaudeBot',
  'Google-Extended',
  'CCBot',
]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow },
      { userAgent: AI_SEARCH_CRAWLERS, allow: '/', disallow },
      { userAgent: AI_TRAINING_CRAWLERS, allow: '/', disallow },
    ],
    sitemap: `${SITE}/sitemap.xml`,
  }
}
