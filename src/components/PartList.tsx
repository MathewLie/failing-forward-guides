import type { Topic } from '../topics/types'

/** Plain, crawlable list of every part. Links set the hash, which opens the part in the explorer. */
export default function PartList({ topic }: { topic: Topic }) {
  const { meta, parts } = topic
  return (
    <section aria-labelledby="all-parts" className="scroll-mt-16" id="all-parts-section">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-widest text-accent uppercase">The full list</p>
          <h2 id="all-parts" className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Every part, A to Z-ish
          </h2>
        </div>
        <p className="hidden text-sm text-muted sm:block">{parts.length} parts</p>
      </div>
      <div className="grid gap-x-8 gap-y-10 md:grid-cols-2">
        {meta.systems.map((s) => {
          const items = parts.filter((p) => p.system === s.id)
          if (!items.length) return null
          return (
            <div key={s.id}>
              <h3 className="mb-1 font-display text-lg font-bold">{s.label}</h3>
              <p className="mb-3 text-sm text-muted">{s.description}</p>
              <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
                {items.map((p) => (
                  <li key={p.id}>
                    <a
                      href={`#${p.id}`}
                      className="group flex items-start justify-between gap-3 px-4 py-3.5 transition hover:bg-surface-2"
                    >
                      <span>
                        <span className="block font-semibold text-fg group-hover:text-accent">{p.name}</span>
                        <span className="mt-0.5 block text-sm leading-snug text-muted">{p.oneLiner}</span>
                      </span>
                      <span aria-hidden className="mt-0.5 text-muted transition group-hover:translate-x-0.5 group-hover:text-accent">
                        →
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>
    </section>
  )
}
