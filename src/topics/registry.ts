import type { TopicEntry } from './types'
import bikes from './bikes'

/**
 * Every topic on the hub, in display order.
 * To launch a new topic: build its folder (topic.json + parts.json + illustration + index.ts),
 * then swap its "coming-soon" entry for { status: 'live', slug, topic, icon }.
 */
export const topics: TopicEntry[] = [
  { status: 'live', slug: 'bikes', topic: bikes, icon: 'bike' },
  {
    status: 'coming-soon',
    slug: 'swimming',
    title: 'Swimming for Failures',
    blurb: 'Breathing, sighting, and not panicking in open water.',
    icon: 'swim',
  },
  {
    status: 'coming-soon',
    slug: 'running',
    title: 'Running for Failures',
    blurb: 'Pacing, shoes, and running off the bike on dead legs.',
    icon: 'run',
  },
  {
    status: 'coming-soon',
    slug: 'nutrition',
    title: 'Nutrition for Failures',
    blurb: 'Carbs, electrolytes, and how not to bonk.',
    icon: 'nutrition',
  },
]

export function getLiveTopic(slug: string) {
  const entry = topics.find((t) => t.slug === slug)
  return entry && entry.status === 'live' ? entry.topic : undefined
}
