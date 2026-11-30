import type { ReactElement } from 'react'
import type { TopicIconName } from '../topics/types'

const paths: Record<TopicIconName, ReactElement> = {
  bike: (
    <>
      <circle cx="13" cy="34" r="9" />
      <circle cx="39" cy="34" r="9" />
      <path d="M13 34l8-15h14l4 15M21 19l7 15h-15M28 34l7-15M31 14h6M18 15h6" />
    </>
  ),
  swim: (
    <>
      <path d="M4 34c4 0 4 3 8 3s4-3 8-3 4 3 8 3 4-3 8-3 4 3 8 3 4-3 4-3" />
      <path d="M4 42c4 0 4 3 8 3s4-3 8-3 4 3 8 3 4-3 8-3 4 3 8 3" opacity=".5" />
      <circle cx="36" cy="15" r="4" />
      <path d="M10 28l10-10 8 6 6-4" />
    </>
  ),
  run: (
    <>
      <circle cx="30" cy="9" r="4" />
      <path d="M18 22l8-6 6 6 6 2M26 16l-4 12 8 6-2 10M22 28l-8 6-6-2" />
    </>
  ),
  nutrition: (
    <>
      <path d="M18 6h12v6l4 6v24a3 3 0 01-3 3H17a3 3 0 01-3-3V18l4-6z" />
      <path d="M14 26h20M18 12h12" />
    </>
  ),
}

export default function TopicIcon({ name, className = 'size-12' }: { name: TopicIconName; className?: string }) {
  return (
    <svg viewBox="0 0 52 52" className={className} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {paths[name]}
    </svg>
  )
}
