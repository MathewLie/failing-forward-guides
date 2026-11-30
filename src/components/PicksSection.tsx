import type { Pick } from '../topics/types'

/**
 * Future "picks" block. Not shown in v1 because no part has picks yet.
 * Add a `picks` array to any part in parts.json and this renders automatically.
 */
export default function PicksSection({ picks }: { picks: Pick[] }) {
  return (
    <section>
      <h3 className="mb-2 text-xs font-bold tracking-widest text-muted uppercase">My picks</h3>
      <ul className="grid gap-2">
        {picks.map((p) => {
          const body = (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-fg">{p.name}</span>
                <span className="flex items-center gap-2 text-xs text-muted">
                  {p.tag && <span className="rounded-full border border-line px-2 py-0.5">{p.tag}</span>}
                  {p.priceRange}
                </span>
              </div>
              <p className="mt-1 text-sm leading-snug text-fg/80">{p.why}</p>
            </>
          )
          return (
            <li key={p.name} className="rounded-xl border border-line bg-surface-2 p-3">
              {p.url ? (
                <a href={p.url} target="_blank" rel="noopener noreferrer sponsored" className="block">
                  {body}
                </a>
              ) : (
                body
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
