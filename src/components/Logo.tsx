/** "FF" mark: Failing Forward. Keep in sync with public/favicon.svg and scripts/generate-og.mjs. */
export default function Logo({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="9" fill="#a8d8ff" />
      <path d="M6 24V8h7M6 15.5h5M19 24V8h7M19 15.5h5" stroke="#06192b" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  )
}
