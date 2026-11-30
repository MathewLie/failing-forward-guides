import { useEffect, useState } from 'react'
import type { TopicMeta } from '../topics/types'

type ChecklistData = NonNullable<TopicMeta['checklist']>

/** Screenshot-friendly checklist card. Checked state is remembered on this device only. */
export default function Checklist({ slug, data }: { slug: string; data: ChecklistData }) {
  const key = `ffg:checklist:${slug}`
  const all = data.groups.flatMap((g) => g.items)
  const [done, setDone] = useState<Set<string>>(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem(key) ?? '[]') as string[])
    } catch {
      return new Set()
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify([...done]))
    } catch {
      /* storage unavailable: fine, it just won't persist */
    }
  }, [key, done])

  const toggle = (item: string) =>
    setDone((prev) => {
      const next = new Set(prev)
      if (next.has(item)) next.delete(item)
      else next.add(item)
      return next
    })

  const n = all.filter((i) => done.has(i)).length
  const pct = Math.round((n / all.length) * 100)

  return (
    <section aria-labelledby="checklist-title" id="checklist" className="scroll-mt-16">
      <div className="mx-auto max-w-md">
        <div className="relative overflow-hidden rounded-[32px] border border-line bg-surface p-5 shadow-[0_30px_80px_-30px_rgba(168,216,255,0.25)] sm:p-8">
          <div aria-hidden className="absolute -top-24 -right-20 size-64 rounded-full bg-accent/15 blur-3xl" />
          <p className="relative text-xs font-bold tracking-[0.2em] text-accent uppercase">Failing Forward Guides</p>
          <h2 id="checklist-title" className="relative mt-2 font-display text-[2.5rem] leading-[0.92] font-bold tracking-tight uppercase">
            {data.title}
          </h2>
          <p className="relative mt-2 text-sm leading-snug text-muted">{data.subtitle}</p>

          <div className="relative mt-4 flex items-center gap-3" aria-live="polite">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2">
              <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${pct}%` }} />
            </div>
            <span className="text-sm font-semibold tabular-nums">
              {n}/{all.length}
            </span>
          </div>

          <div className="relative mt-4 space-y-4">
            {data.groups.map((g) => (
              <fieldset key={g.title}>
                <legend className="mb-1 text-[11px] font-bold tracking-widest text-accent/80 uppercase">{g.title}</legend>
                <ul>
                  {g.items.map((item) => {
                    const checked = done.has(item)
                    return (
                      <li key={item}>
                        <label className="flex cursor-pointer items-start gap-3 -mx-1 rounded-lg px-1 py-1.5 transition hover:bg-surface-2">
                          <input type="checkbox" className="peer sr-only" checked={checked} onChange={() => toggle(item)} />
                          <span
                            aria-hidden
                            className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border-2 transition peer-focus-visible:ring-2 peer-focus-visible:ring-accent ${
                              checked ? 'scale-105 border-accent bg-accent' : 'border-line'
                            }`}
                          >
                            {checked && (
                              <svg viewBox="0 0 16 16" className="size-3.5 text-accent-ink" fill="none" stroke="currentColor" strokeWidth={2.6}>
                                <path d="M3.5 8.5l3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            )}
                          </span>
                          <span className={`text-[15px] leading-snug transition ${checked ? 'text-muted line-through decoration-accent/70' : 'text-fg'}`}>
                            {item}
                          </span>
                        </label>
                      </li>
                    )
                  })}
                </ul>
              </fieldset>
            ))}
          </div>

          <div className="relative mt-5 flex items-center justify-between border-t border-line pt-4 text-xs text-muted">
            <span>Keep failing forward.</span>
            <span className="font-semibold text-fg">@mattli._</span>
          </div>
        </div>
        {n > 0 && (
          <div className="mt-3 text-center">
            <button type="button" onClick={() => setDone(new Set())} className="text-sm text-muted underline-offset-4 hover:text-fg hover:underline">
              Reset checklist
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
