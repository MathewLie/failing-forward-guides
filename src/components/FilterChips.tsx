import type { Part, System } from '../topics/types'

interface Props {
  systems: System[]
  parts: Part[]
  total: number
  value: string | null
  onChange: (id: string | null) => void
}

export default function FilterChips({ systems, parts, total, value, onChange }: Props) {
  const count = (id: string) => parts.filter((p) => p.system === id || p.secondarySystems?.includes(id)).length
  const chips: { id: string | null; label: string; n: number; title?: string }[] = [
    { id: null, label: 'All parts', n: total },
    ...systems.map((s) => ({ id: s.id, label: s.label, n: count(s.id), title: s.description })),
  ]
  return (
    <div role="group" aria-label="Filter parts by system" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
      {chips.map((c) => {
        const active = value === c.id
        return (
          <button
            key={c.label}
            type="button"
            aria-pressed={active}
            title={c.title}
            onClick={() => onChange(active ? null : c.id)}
            className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition active:scale-95 ${
              active
                ? 'border-accent bg-accent text-accent-ink shadow-[0_0_24px_-6px_rgba(168,216,255,0.7)]'
                : 'border-line bg-surface text-fg/80 hover:border-accent/50 hover:text-fg'
            }`}
          >
            {c.label}
            <span className={`text-xs tabular-nums ${active ? 'text-accent-ink/70' : 'text-muted'}`}>{c.n}</span>
          </button>
        )
      })}
    </div>
  )
}
