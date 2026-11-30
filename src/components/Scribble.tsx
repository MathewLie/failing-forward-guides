import type { ReactNode } from 'react'

/** Accent text with the hand-drawn underline that draws itself in on load. */
export default function Scribble({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline-block text-accent">
      {children}
      <svg aria-hidden viewBox="0 0 300 20" preserveAspectRatio="none" className="absolute -bottom-1 left-0 h-3 w-full sm:-bottom-2 sm:h-4">
        <path d="M3 14 C 60 4, 140 4, 297 10" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" className="draw" pathLength={1} />
      </svg>
    </span>
  )
}
