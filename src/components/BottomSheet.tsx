import { useEffect, useRef, useState, type ReactNode, type TouchEvent } from 'react'

interface Props {
  open: boolean
  onClose: () => void
  label: string
  /** Changing this scrolls the sheet back to the top (e.g. the part id). */
  contentKey?: string
  children: ReactNode
}

/** Mobile bottom sheet: backdrop tap, Esc, close button, or swipe the handle down to dismiss. */
export default function BottomSheet({ open, onClose, label, contentKey, children }: Props) {
  const panelRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const startY = useRef<number | null>(null)
  const [dragY, setDragY] = useState(0)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [contentKey])

  // Lock page scroll while open
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  // Simple focus trap
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || !panelRef.current) return
      const items = panelRef.current.querySelectorAll<HTMLElement>(
        'button, a[href], [tabindex]:not([tabindex="-1"]), input',
      )
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  if (!open) return null

  const onTouchStart = (e: TouchEvent) => {
    startY.current = e.touches[0].clientY
  }
  const onTouchMove = (e: TouchEvent) => {
    if (startY.current === null) return
    setDragY(Math.max(0, e.touches[0].clientY - startY.current))
  }
  const onTouchEnd = () => {
    if (dragY > 90) onClose()
    startY.current = null
    setDragY(0)
  }

  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label={label}>
      <button
        type="button"
        aria-label="Close"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 animate-fade-in bg-gradient-to-b from-transparent via-black/30 to-black/70"
      />
      <div
        ref={panelRef}
        className="absolute inset-x-0 bottom-0 flex max-h-[62dvh] animate-sheet-up flex-col rounded-t-[28px] border-t border-line bg-surface shadow-[0_-20px_60px_-10px_rgba(0,0,0,0.7)]"
        style={dragY ? { transform: `translateY(${dragY}px)`, transition: 'none' } : undefined}
      >
        <div
          className="flex shrink-0 justify-center pt-3 pb-2"
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          <span className="h-1.5 w-12 rounded-full bg-line" />
        </div>
        <div ref={scrollRef} className="overflow-y-auto overscroll-contain px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">{children}</div>
      </div>
    </div>
  )
}
