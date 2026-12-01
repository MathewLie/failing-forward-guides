import { topics } from '../topics/registry'
import { Link } from '../router'
import Scribble from '../components/Scribble'
import SiteHeader from '../components/SiteHeader'
import Footer from '../components/Footer'
import TopicIcon from '../components/TopicIcon'
import { usePageMeta } from '../hooks/usePageMeta'
import mattPhoto from '../assets/matt.webp'

export default function HubPage() {
  usePageMeta(
    "Failing Forward Guides · Learn it the hard way (so you don't have to)",
    'Beginner guides to triathlon gear and skills, made by someone learning it all in real time. Start with Biking for Fail-ers.',
  )

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        <section className="grid items-center gap-10 pt-12 pb-12 sm:pt-20 sm:pb-16 lg:grid-cols-[1fr_auto] lg:gap-16">
          <div>
            <p className="animate-rise text-xs font-bold tracking-[0.2em] text-accent uppercase">Failing Forward Guides</p>
            <h1 className="mt-4 animate-rise font-display text-[clamp(2.75rem,13vw,6.5rem)] leading-[0.92] font-bold tracking-tighter [animation-delay:80ms]">
              <span className="text-muted">[</span>Topic<span className="text-muted">]</span>
              <br />
              for <Scribble>Fail-ers</Scribble>
              <span className="text-accent">.</span>
            </h1>
            <p className="mt-6 max-w-xl animate-rise text-lg leading-relaxed text-fg/80 [animation-delay:160ms] sm:text-xl">
              Hey I'm Matt! I signed up for an IRONMAN 70.3 with zero triathlon experience, and I've been failing my way
              through it ever since. These are the guides I wish I had when I started - no gatekeeping, no confusing jargon, just
              what I learned the hard way.
            </p>
          </div>
          <figure className="relative mx-auto animate-rise [animation-delay:240ms] lg:mx-0">
            <div aria-hidden className="absolute -inset-6 rounded-full bg-accent/15 blur-2xl" />
            <div className="relative rounded-full bg-gradient-to-br from-accent via-accent/40 to-transparent p-1.5">
              <img
                src={mattPhoto}
                alt="Matt, the guy who made this site, throwing up a peace sign"
                width={480}
                height={480}
                className="size-52 rounded-full border-4 border-ink object-cover sm:size-64 lg:size-80"
              />
            </div>
            <figcaption className="absolute -bottom-2 left-1/2 -translate-x-1/2 -rotate-3 rounded-full bg-paper px-4 py-1 font-hand text-2xl whitespace-nowrap text-accent-ink shadow-lg lg:left-auto lg:-right-2 lg:translate-x-0">
              hi, that's me :)
            </figcaption>
          </figure>
        </section>

        <section aria-labelledby="guides-title">
          <h2 id="guides-title" className="mb-5 text-xs font-bold tracking-widest text-muted uppercase">
            The guides
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {topics.map((entry, i) =>
              entry.status === 'live' ? (
                <li key={entry.slug} className="animate-rise sm:col-span-2" style={{ animationDelay: `${200 + i * 70}ms` }}>
                  <Link
                    to={`/${entry.slug}`}
                    className="group relative flex flex-col gap-6 overflow-hidden rounded-[28px] border border-accent/40 bg-surface p-6 transition hover:border-accent sm:flex-row sm:items-center sm:p-8"
                  >
                    <div aria-hidden className="absolute -right-16 -bottom-24 size-72 rounded-full bg-accent/10 blur-3xl transition group-hover:bg-accent/20" />
                    <div className="relative grid size-20 shrink-0 place-items-center rounded-2xl bg-accent text-accent-ink">
                      <TopicIcon name={entry.icon} className="size-12" />
                    </div>
                    <div className="relative flex-1">
                      <span className="mb-2 inline-block rounded-full bg-accent/15 px-2.5 py-1 text-xs font-bold tracking-wider text-accent uppercase">
                        Live now
                      </span>
                      <h3 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{entry.topic.meta.title}</h3>
                      <p className="mt-2 max-w-lg text-fg/75">{entry.topic.meta.tagline}</p>
                      {entry.topic.quiz && (
                        <p className="mt-2 text-sm font-semibold text-accent">+ {entry.topic.quiz.questions.length}-question quiz</p>
                      )}
                    </div>
                    <span className="relative inline-flex items-center gap-2 self-start rounded-full bg-accent px-5 py-3 font-semibold text-accent-ink transition group-hover:gap-3 sm:self-center">
                      Explore {entry.topic.parts.length} parts <span aria-hidden>→</span>
                    </span>
                  </Link>
                </li>
              ) : (
                <li
                  key={entry.slug}
                  className="animate-rise rounded-[28px] border border-dashed border-line bg-surface/50 p-6"
                  style={{ animationDelay: `${200 + i * 70}ms` }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="grid size-14 place-items-center rounded-2xl bg-surface-2 text-muted">
                      <TopicIcon name={entry.icon} className="size-9" />
                    </div>
                    <span className="rounded-full border border-line px-2.5 py-1 text-xs font-bold tracking-wider text-muted uppercase">
                      Coming soon
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-bold tracking-tight text-fg/80">{entry.title}</h3>
                  <p className="mt-1 text-muted">{entry.blurb}</p>
                </li>
              ),
            )}
          </ul>
        </section>
      </main>
      <Footer />
    </>
  )
}
