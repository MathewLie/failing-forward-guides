import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Part, Topic } from '../topics/types'
import { useMediaQuery } from '../hooks/useMediaQuery'
import DetailCard from './DetailCard'
import BottomSheet from './BottomSheet'
import FilterChips from './FilterChips'
import IllustrationStage, { viewBoxPct, type PartVisual } from './IllustrationStage'

/**
 * Generic, data-driven explorer. Works for any topic that provides
 * topic.json + parts.json + an Illustration component.
 */
export default function PartExplorer({ topic }: { topic: Topic }) {
  const { meta, parts } = topic

  const [filter, setFilter] = useState<string | null>(null)
  const [showAddons, setShowAddons] = useState(false)
  const [hovered, setHovered] = useState<string | null>(null)
  const [selected, setSelected] = useState<string | null>(null)

  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const canHover = useMediaQuery('(hover: hover) and (pointer: fine)')

  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const asideRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const hotspotRefs = useRef(new Map<string, HTMLButtonElement>())

  const byId = useMemo(() => new Map(parts.map((p) => [p.id, p])), [parts])
  const visibleParts = useMemo(() => parts.filter((p) => !p.addon || showAddons), [parts, showAddons])
  const hasAddons = !!meta.addonSystem && parts.some((p) => p.addon)

  const inFilter = useCallback(
    (p: Part) => !filter || p.system === filter || !!p.secondarySystems?.includes(filter),
    [filter],
  )

  const activeId = hovered ?? selected

  // ---------- open / close ----------
  const open = useCallback(
    (id: string, opts: { scroll?: boolean } = {}) => {
      const p = byId.get(id)
      if (!p) return
      if (p.addon) setShowAddons(true)
      setSelected(id)
      setHovered(null)
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#${id}`)
      // On phones, park the bike at the top so the highlighted part stays visible above the sheet
      const mobile = !window.matchMedia('(min-width: 1024px)').matches
      if (mobile) stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      else if (opts.scroll) sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    },
    [byId],
  )

  const close = useCallback(() => {
    setSelected((prev) => {
      if (prev) hotspotRefs.current.get(prev)?.focus({ preventScroll: true })
      return null
    })
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`)
  }, [])

  // Move focus into the card when a part opens (keyboard + screen-reader friendly)
  useEffect(() => {
    asideRef.current?.scrollTo({ top: 0 })
    if (selected) requestAnimationFrame(() => headingRef.current?.focus({ preventScroll: true }))
  }, [selected])

  // Deep links: /bikes#rear-derailleur, and in-page links from the list view
  useEffect(() => {
    const fromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1))
      if (id && byId.has(id)) open(id, { scroll: true })
    }
    fromHash()
    window.addEventListener('hashchange', fromHash)
    return () => window.removeEventListener('hashchange', fromHash)
  }, [byId, open])

  // Esc closes
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setHovered(null)
        if (selected) close()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [selected, close])

  // ---------- filters & add-on overlay ----------
  const chooseFilter = (id: string | null) => {
    setFilter(id)
    if (id && id === meta.addonSystem) setShowAddons(true)
  }

  const toggleAddons = () => {
    const next = !showAddons
    setShowAddons(next)
    if (!next) {
      if (filter === meta.addonSystem) setFilter(null)
      if (selected && byId.get(selected)?.addon) close()
    }
  }

  // ---------- prev / next ----------
  const step = (dir: 1 | -1) => {
    if (!selected) return
    const i = visibleParts.findIndex((p) => p.id === selected)
    const next = visibleParts[(i + dir + visibleParts.length) % visibleParts.length]
    open(next.id)
  }

  // ---------- visual state per part ----------
  const visualFor = (id: string): PartVisual | undefined => {
    const p = byId.get(id)
    if (p && !inFilter(p)) return 'dimmed'
    if (activeId === id) return 'active'
    if (filter) return 'focus'
    if (activeId) return 'muted'
    return undefined
  }

  const pct = viewBoxPct(meta.viewBox)

  const selectedPart = selected ? byId.get(selected) : undefined
  const selectedIndex = selectedPart ? visibleParts.findIndex((p) => p.id === selectedPart.id) : -1
  const preview = canHover && hovered ? byId.get(hovered) : undefined

  const card = selectedPart && (
    <DetailCard
      key={selectedPart.id}
      part={selectedPart}
      systems={meta.systems}
      index={Math.max(0, selectedIndex)}
      total={visibleParts.length}
      onClose={close}
      onPrev={() => step(-1)}
      onNext={() => step(1)}
      headingRef={headingRef}
    />
  )

  return (
    <section ref={sectionRef} id="explorer" aria-labelledby="explorer-title" className="scroll-mt-16">
      <h2 id="explorer-title" className="sr-only">
        Interactive {meta.shortTitle.toLowerCase()} explorer
      </h2>

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <FilterChips systems={meta.systems} parts={parts} total={visibleParts.length} value={filter} onChange={chooseFilter} />
        {hasAddons && (
          <button
            type="button"
            role="switch"
            aria-checked={showAddons}
            onClick={toggleAddons}
            className="group flex shrink-0 items-center gap-3 self-start rounded-full border border-line bg-surface py-1.5 pr-4 pl-1.5 text-sm font-semibold transition hover:border-accent/60"
          >
            <span
              className={`relative h-6 w-11 rounded-full transition-colors ${showAddons ? 'bg-accent' : 'bg-surface-2 ring-1 ring-line'}`}
            >
              <span
                className={`absolute top-1 left-1 size-4 rounded-full transition-transform duration-300 ${showAddons ? 'translate-x-5 bg-accent-ink' : 'bg-muted'}`}
              />
            </span>
            {meta.addonToggleLabel ?? 'Add-ons'}
          </button>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
        {/* ---------- Illustration + hotspots ---------- */}
        <div>
          <IllustrationStage
            topic={topic}
            showAddons={showAddons}
            visualFor={visualFor}
            onHover={setHovered}
            onSelect={(id) => open(id)}
            hotspotLabel={(p) => `${p.name}: ${p.oneLiner}`}
            hotspotExpanded={(id) => selected === id}
            stageRef={stageRef}
            hotspotRefs={hotspotRefs}
          >
            {preview && (
              <div
                key={preview.id}
                role="tooltip"
                className="pointer-events-none absolute z-20 w-60 animate-fade-in rounded-xl border border-line bg-surface/95 p-3 shadow-2xl backdrop-blur"
                style={{
                  left: `clamp(0px, calc(${pct.left(preview.hotspot.x)} - 7.5rem), calc(100% - 15rem))`,
                  top: pct.top(preview.hotspot.y),
                  transform: pct.yFrac(preview.hotspot.y) < 0.35 ? 'translateY(26px)' : 'translateY(calc(-100% - 26px))',
                }}
              >
                <p className="font-display text-base font-bold text-accent">{preview.name}</p>
                <p className="mt-0.5 text-sm leading-snug text-fg/85">{preview.oneLiner}</p>
                <p className="mt-2 text-[11px] font-semibold tracking-wider text-muted uppercase">Click to pin details</p>
              </div>
            )}
          </IllustrationStage>
          <p className="mt-2 px-4 text-center text-sm text-muted sm:px-0 lg:hidden">
            Tap a glowing dot (or the part itself) to learn what it does.
          </p>
        </div>

        {/* ---------- Desktop pinned panel ---------- */}
        <aside
          ref={asideRef}
          className="hidden max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-3xl border border-line bg-surface p-6 lg:sticky lg:top-20 lg:block"
          aria-live="polite"
        >
          {isDesktop && card ? (
            <div className="animate-slide-in">{card}</div>
          ) : (
            <EmptyPanel topicTitle={meta.shortTitle} count={visibleParts.length} />
          )}
        </aside>
      </div>

      {/* ---------- Mobile bottom sheet ---------- */}
      <BottomSheet open={!isDesktop && !!card} onClose={close} label={selectedPart?.name ?? 'Part details'} contentKey={selectedPart?.id}>
        {card}
      </BottomSheet>
    </section>
  )
}

function EmptyPanel({ topicTitle, count }: { topicTitle: string; count: number }) {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-xs font-bold tracking-widest text-accent uppercase">{count} parts to explore</p>
      <h3 className="font-display text-3xl leading-tight font-bold">
        Hover a part.
        <br />
        Click to pin it.
      </h3>
      <p className="leading-relaxed text-muted">
        Every glowing dot is a part of the {topicTitle.toLowerCase()} setup. You'll get what it is, why it matters on race day, what
        going wrong looks like, and what to look for when buying.
      </p>
      <ul className="mt-2 space-y-2 text-sm text-muted">
        <li>
          <Kbd>Tab</Kbd> through parts, <Kbd>Enter</Kbd> to open, <Kbd>Esc</Kbd> to close
        </li>
        <li>Use the filters to light up one system at a time</li>
      </ul>
    </div>
  )
}

function Kbd({ children }: { children: string }) {
  return <kbd className="rounded-md border border-line bg-surface-2 px-1.5 py-0.5 font-sans text-xs text-fg">{children}</kbd>
}
