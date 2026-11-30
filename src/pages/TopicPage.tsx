import type { Topic } from '../topics/types'
import SiteHeader from '../components/SiteHeader'
import Footer from '../components/Footer'
import PartExplorer from '../components/PartExplorer'
import PartList from '../components/PartList'
import Checklist from '../components/Checklist'
import { usePageMeta } from '../hooks/usePageMeta'
import { Link } from '../router'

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
            {topic.quiz && (
              <Link to={`/${meta.slug}/quiz`} className="rounded-full bg-accent px-4 py-2 text-accent-ink transition active:scale-95">
                Take the quiz →
              </Link>
            )}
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

        {topic.quiz && (
          <section className="mt-20">
            <Link
              to={`/${meta.slug}/quiz`}
              className="group relative flex flex-col gap-4 overflow-hidden rounded-[28px] border border-accent/40 bg-surface p-6 transition hover:border-accent sm:flex-row sm:items-center sm:justify-between sm:p-8"
            >
              <div aria-hidden className="absolute -right-16 -bottom-24 size-72 rounded-full bg-accent/10 blur-3xl transition group-hover:bg-accent/20" />
              <div className="relative">
                <p className="text-xs font-bold tracking-widest text-accent uppercase">Think you've got it?</p>
                <h2 className="mt-1 font-display text-3xl font-bold tracking-tight">Take the quiz</h2>
                <p className="mt-1 max-w-md text-fg/75">{topic.quiz.tagline}</p>
              </div>
              <span className="relative inline-flex items-center gap-2 self-start rounded-full bg-accent px-5 py-3 font-semibold text-accent-ink transition group-hover:gap-3 sm:self-center">
                Start <span aria-hidden>→</span>
              </span>
            </Link>
          </section>
        )}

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
