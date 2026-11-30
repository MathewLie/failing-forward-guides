import { Link } from '../router'
import Logo from './Logo'

export default function SiteHeader({ crumb }: { crumb?: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-ink/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/" className="flex min-w-0 items-center gap-2.5 font-display font-bold tracking-tight">
          <Logo className="size-7 shrink-0" />
          <span className="truncate">
            Failing Forward<span className="hidden text-muted sm:inline"> Guides</span>
          </span>
        </Link>
        <nav aria-label="Primary" className="flex items-center gap-1 text-sm font-semibold">
          {crumb && (
            <span className="hidden rounded-full bg-surface px-3 py-1.5 text-fg sm:inline" aria-current="page">
              {crumb}
            </span>
          )}
          <Link to="/" className="rounded-full px-3 py-1.5 text-muted transition hover:text-fg">
            All guides
          </Link>
        </nav>
      </div>
    </header>
  )
}
