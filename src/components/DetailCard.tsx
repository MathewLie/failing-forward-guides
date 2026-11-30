import { useState, type ReactNode, type RefObject } from 'react'
import type { Part, System } from '../topics/types'
import PicksSection from './PicksSection'

interface Props {
  part: Part
  systems: System[]
  index: number
  total: number
  onClose: () => void
  onPrev: () => void
  onNext: () => void
  headingRef?: RefObject<HTMLHeadingElement>
}

export default function DetailCard({ part, systems, index, total, onClose, onPrev, onNext, headingRef }: Props) {
  const system = systems.find((s) => s.id === part.system)
  const [copied, setCopied] = useState(false)

  const copyLink = async () => {
    const url = `${window.location.origin}${window.location.pathname}#${part.id}`
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) {
        await navigator.share({ title: part.name, url })
        return
      }
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      /* user cancelled share, or clipboard unavailable */
    }
  }

  return (
    <article aria-labelledby={`detail-${part.id}`} className="flex flex-col gap-5">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-semibold tracking-wider uppercase">
            <span className="rounded-full bg-accent px-2.5 py-1 text-accent-ink">{system?.label}</span>
            {part.addon && <span className="rounded-full border border-line px-2.5 py-1 text-muted">Add-on</span>}
            <span className="text-muted tabular-nums">
              {index + 1}/{total}
            </span>
          </div>
          <h2
            id={`detail-${part.id}`}
            ref={headingRef}
            tabIndex={-1}
            className="font-display text-3xl leading-[1.05] font-bold tracking-tight text-fg outline-none"
          >
            {part.name}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close details"
          className="-mt-1 -mr-1 grid size-10 shrink-0 place-items-center rounded-full text-muted transition hover:bg-surface-2 hover:text-fg"
        >
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </header>

      <p className="text-lg leading-snug text-fg">{part.oneLiner}</p>

      <Section title="Why it matters">
        <p className="leading-relaxed text-fg/85">{part.whyItMatters}</p>
      </Section>

      <Section title="Signs it's acting up" icon="⚠">
        <ul className="space-y-2">
          {part.signsOfTrouble.map((s) => (
            <li key={s} className="flex gap-2.5 leading-snug text-fg/85">
              <span aria-hidden className="mt-[0.45em] size-1.5 shrink-0 rounded-full bg-accent" />
              {s}
            </li>
          ))}
        </ul>
      </Section>

      <div className="rounded-2xl border border-accent/30 bg-accent/[0.07] p-4">
        <h3 className="mb-1.5 text-xs font-bold tracking-widest text-accent uppercase">Quick maintenance tip</h3>
        <p className="leading-relaxed text-fg/90">{part.quickMaintenanceTip}</p>
      </div>

      <Section title="Buying tips (what actually matters)">
        <ul className="space-y-2">
          {part.buyingTips.map((s) => (
            <li key={s} className="flex gap-2.5 leading-snug text-fg/85">
              <span aria-hidden className="mt-[0.1em] shrink-0 font-bold text-accent">→</span>
              {s}
            </li>
          ))}
        </ul>
      </Section>

      <FailureNote note={part.myFailureNote} />

      {part.picks && part.picks.length > 0 && <PicksSection picks={part.picks} />}

      <footer className="flex items-center justify-between gap-2 border-t border-line pt-4">
        <NavButton onClick={onPrev} label="Previous part">
          <path d="M15 6l-6 6 6 6" />
        </NavButton>
        <button
          type="button"
          onClick={copyLink}
          className="rounded-full border border-line px-4 py-2 text-sm font-semibold text-muted transition hover:border-accent hover:text-fg"
        >
          {copied ? 'Link copied ✓' : 'Share this part'}
        </button>
        <NavButton onClick={onNext} label="Next part">
          <path d="M9 6l6 6-6 6" />
        </NavButton>
      </footer>
    </article>
  )
}

function Section({ title, icon, children }: { title: string; icon?: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold tracking-widest text-muted uppercase">
        {icon && <span aria-hidden className="text-accent">{icon}</span>}
        {title}
      </h3>
      {children}
    </section>
  )
}

function FailureNote({ note }: { note: string }) {
  const empty = !note.trim()
  return (
    <section
      aria-label="My failure note"
      className="relative -rotate-1 rounded-sm bg-paper px-5 pt-6 pb-4 text-[#2a2410] shadow-[0_10px_30px_-12px_rgba(0,0,0,0.8)]"
    >
      <span aria-hidden className="absolute -top-2.5 left-1/2 h-5 w-20 -translate-x-1/2 rotate-2 bg-accent/80" />
      <h3 className="mb-1 text-[11px] font-bold tracking-widest text-[#7a6a1f] uppercase">How I failed at this</h3>
      <p className={`font-hand text-2xl leading-tight ${empty ? 'opacity-60' : ''}`}>
        {empty ? 'Story coming soon (trust me, I have one)' : note}
      </p>
    </section>
  )
}

function NavButton({ onClick, label, children }: { onClick: () => void; label: string; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid size-10 place-items-center rounded-full border border-line text-muted transition hover:border-accent hover:text-fg"
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
        {children}
      </svg>
    </button>
  )
}
