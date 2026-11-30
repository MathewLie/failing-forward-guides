import { usePathname } from './router'
import { getLiveTopic } from './topics/registry'
import HubPage from './pages/HubPage'
import TopicPage from './pages/TopicPage'
import NotFound from './pages/NotFound'

export default function App() {
  const path = usePathname().replace(/\/+$/, '') || '/'
  if (path === '/') return <HubPage />
  const topic = getLiveTopic(path.slice(1))
  return topic ? <TopicPage key={topic.meta.slug} topic={topic} /> : <NotFound />
}
