import type { Part, Topic, TopicMeta } from '../types'
import meta from './topic.json'
import parts from './parts.json'
import BikeIllustration from './BikeIllustration'

const bikes: Topic = {
  meta: meta as TopicMeta,
  parts: parts as Part[],
  Illustration: BikeIllustration,
}

export default bikes
