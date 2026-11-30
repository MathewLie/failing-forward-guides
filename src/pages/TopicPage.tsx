import type { Topic } from '../topics/types'
import SiteHeader from '../components/SiteHeader'
import Footer from '../components/Footer'
import PartExplorer from '../components/PartExplorer'
import PartList from '../components/PartList'
import Checklist from '../components/Checklist'
import { usePageMeta } from '../hooks/usePageMeta'

export default function TopicPage({ topic }: { topic: Topic }) {
  const { meta } = topic
  usePageMeta(`${meta.title} · Failing Forward Guides`, meta.description)
  const [first, ...rest] = meta.title.split(' for ')

  return (
    <>
      <SiteHeader crumb={meta.title} />
      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        <section className="pt-8 pb-6 sm:pt-14 sm:pb-10">
          <p className="animate-rise text-xs font-bold tracking-[0.2em] text-accent uppercase">{meta.eyebrow}</p>
          <h1 className="mt-3 animate-rise font-display text-[clamp(2.75rem,13vw,6.5rem)] leading-[0.9] font-bold tracking-tighter [animation-delay:80ms]">
            {first}
            {rest.length > 0 && (
              <>
                <br />
                <span className="text-muted">for </span>
                <span className="relative inline-block text-accent">
                  {rest.join(' for ')}
                  <svg aria-hidden viewBox="0 0 300 20" preserveAspectRatio="none" className="absolute -bottom-1 left-0 h-3 w-full sm:-bottom-2 sm:h-4">
                    <path d="M3 14 C 60 4, 140 4, 297 10" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" className="draw" pathLength={1} />
                  </svg>
                </span>
              </>
            )}
          </h1>
          <p className="mt-6 max-w-xl animate-rise text-lg leading-relaxed text-fg/80 [animation-delay:160ms] sm:text-xl">{meta.heroBlurb}</p>
          <nav aria-label="On this page" className="mt-6 flex animate-rise flex-wrap gap-2 text-sm font-semibold [animation-delay:220ms]">
            <a href="#all-parts-section" className="rounded-full border border-line px-4 py-2 text-muted transition hover:border-accent hover:text-fg">
              See all parts
            </a>
            {meta.checklist && (
              <a href="#checklist" className="rounded-full border border-line px-4 py-2 text-muted transition hover:border-accent hover:text-fg">
                Pre-race checklist
              </a>
            )}
          </nav>
        </section>

        <PartExplorer topic={topic} />

        <div className="mt-24">
          <PartList topic={topic} />
        </div>

        {meta.checklist && (
          <div className="mt-24">
            <Checklist slug={meta.slug} data={meta.checklist} />
          </div>
        )}
      </main>
      <Footer />
    </>
  )
}
