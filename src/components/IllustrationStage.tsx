import type { MutableRefObject, ReactNode, Ref, SVGProps } from 'react'
import type { Part, Topic, Tone } from '../topics/types'
import { useMediaQuery } from '../hooks/useMediaQuery'

export type PartVisual = 'active' | 'muted' | 'dimmed' | 'focus' | 'correct' | 'wrong'

interface Props {
  topic: Topic
  showAddons: boolean
  /** Visual state for each part id (undefined = normal). */
  visualFor: (id: string) => PartVisual | undefined
  /** Hover / keyboard focus. Mouse hover only fires on devices that can hover. */
  onHover?: (id: string | null) => void
  /** Click or tap on a part or its hotspot. Omit to make the bike non-interactive. */
  onSelect?: (id: string) => void
  /** Accessible label for each hotspot button. */
  hotspotLabel: (p: Part, index: number) => string
  hotspotExpanded?: (id: string) => boolean | undefined
  showHotspots?: boolean
  stageRef?: Ref<HTMLDivElement>
  hotspotRefs?: MutableRefObject<Map<string, HTMLButtonElement>>
  /** Rendered on top of the bike, in the same box (tooltips etc.). */
  children?: ReactNode
}

/** Converts viewBox coordinates to % of the stage box. */
export function viewBoxPct(viewBox: string) {
  const [x, y, w, h] = viewBox.split(/\s+/).map(Number)
  return {
    left: (v: number) => `${((v - x) / w) * 100}%`,
    top: (v: number) => `${((v - y) / h) * 100}%`,
    xFrac: (v: number) => (v - x) / w,
    yFrac: (v: number) => (v - y) / h,
  }
}

/** The topic illustration + hotspot buttons. Shared by the explorer and the quiz. */
export default function IllustrationStage({
  topic,
  showAddons,
  visualFor,
  onHover,
  onSelect,
  hotspotLabel,
  hotspotExpanded,
  showHotspots = true,
  stageRef,
  hotspotRefs,
  children,
}: Props) {
  const { meta, parts, Illustration } = topic
  const [vbX, vbY, vbW, vbH] = meta.viewBox.split(/\s+/).map(Number)
  const pct = viewBoxPct(meta.viewBox)
  const canHover = useMediaQuery('(hover: hover) and (pointer: fine)')
  const visibleParts = parts.filter((p) => !p.addon || showAddons)
  const interactive = !!onSelect

  const partProps = (id: string, tone: Tone = 'mid'): SVGProps<SVGGElement> => {
    const v = visualFor(id)
    const cls = ['part', `tone-${tone}`]
    if (v) cls.push(`is-${v}`)
    if (!interactive) cls.push('is-static')
    return {
      id,
      'data-part': id,
      className: cls.join(' '),
      onMouseEnter: interactive && canHover ? () => onHover?.(id) : undefined,
      onMouseLeave: interactive && canHover ? () => onHover?.(null) : undefined,
      onClick: interactive ? () => onSelect?.(id) : undefined,
    } as SVGProps<SVGGElement>
  }

  return (
    <div className="relative -mx-4 sm:mx-0">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[32px] bg-[radial-gradient(60%_55%_at_50%_55%,rgba(168,216,255,0.09),transparent_70%)]"
      />
      <div ref={stageRef} className="relative w-full scroll-mt-14" style={{ aspectRatio: `${vbW} / ${vbH}` }}>
        <svg viewBox={meta.viewBox} className="absolute inset-0 h-full w-full select-none" role="img" aria-label={meta.illustrationLabel}>
          <ellipse cx={vbX + vbW / 2} cy={vbY + vbH - 12} rx={vbW * 0.44} ry={10} fill="#000" opacity={0.55} />
          <Illustration part={partProps} showAddons={showAddons} />
        </svg>

        {showHotspots &&
          visibleParts.map((p, i) => {
            const v = visualFor(p.id)
            return (
              <button
                key={p.id}
                ref={(el) => {
                  if (!hotspotRefs) return
                  if (el) hotspotRefs.current.set(p.id, el)
                  else hotspotRefs.current.delete(p.id)
                }}
                type="button"
                disabled={!interactive}
                className="hotspot absolute z-10 grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full transition-opacity duration-300 sm:size-9"
                style={{ left: pct.left(p.hotspot.x), top: pct.top(p.hotspot.y) }}
                data-active={v === 'active'}
                data-dimmed={v === 'dimmed'}
                data-state={v === 'correct' || v === 'wrong' ? v : undefined}
                aria-label={hotspotLabel(p, i)}
                aria-expanded={hotspotExpanded?.(p.id)}
                onClick={() => onSelect?.(p.id)}
                onMouseEnter={canHover ? () => onHover?.(p.id) : undefined}
                onMouseLeave={canHover ? () => onHover?.(null) : undefined}
                onFocus={() => onHover?.(p.id)}
                onBlur={() => onHover?.(null)}
              >
                <span className="hotspot-dot" />
              </button>
            )
          })}

        {children}
      </div>
    </div>
  )
}
