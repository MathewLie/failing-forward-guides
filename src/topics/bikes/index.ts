import type { Part, Topic, TopicMeta, TopicQuiz } from '../types'
import meta from './topic.json'
import parts from './parts.json'
import quiz from './quiz.json'
import BikeIllustration from './BikeIllustration'

const bikes: Topic = {
  meta: meta as TopicMeta,
  parts: parts as Part[],
  Illustration: BikeIllustration,
  quiz: quiz as TopicQuiz,
}

export default bikes
