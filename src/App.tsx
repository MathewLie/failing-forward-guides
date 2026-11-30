import { usePathname } from './router'
import { getLiveTopic } from './topics/registry'
import HubPage from './pages/HubPage'
import TopicPage from './pages/TopicPage'
import QuizPage from './pages/QuizPage'
import NotFound from './pages/NotFound'

export default function App() {
  const path = usePathname().replace(/\/+$/, '') || '/'
  if (path === '/') return <HubPage />
  const [slug, sub, ...rest] = path.slice(1).split('/')
  const topic = getLiveTopic(slug)
  if (!topic || rest.length) return <NotFound />
  if (!sub) return <TopicPage key={slug} topic={topic} />
  if (sub === 'quiz' && topic.quiz) return <QuizPage key={`${slug}-quiz`} topic={topic} />
  return <NotFound />
}
