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
    title: 'Swimming for Fail-ers',
    blurb: "When I started I could barely swim 25 meters. So yeah, this one's personal.",
    icon: 'swim',
  },
  {
    status: 'coming-soon',
    slug: 'running',
    title: 'Running for Fail-ers',
    blurb: 'Pacing, shoes, and how to run on dead legs right after the bike.',
    icon: 'run',
  },
  {
    status: 'coming-soon',
    slug: 'nutrition',
    title: 'Nutrition for Fail-ers',
    blurb: 'Gels, carbs, sodium, and how not to run out of fuel 2 hours into a ride.',
    icon: 'nutrition',
  },
]

export function getLiveTopic(slug: string) {
  const entry = topics.find((t) => t.slug === slug)
  return entry && entry.status === 'live' ? entry.topic : undefined
}
