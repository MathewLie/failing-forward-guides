import { Link } from '../router'
import SiteHeader from '../components/SiteHeader'
import Footer from '../components/Footer'
import { usePageMeta } from '../hooks/usePageMeta'

export default function NotFound() {
  usePageMeta('Not found · Failing Forward Guides', 'This page took a wrong turn.')
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <p className="text-xs font-bold tracking-widest text-accent uppercase">404</p>
        <h1 className="mt-3 font-display text-5xl font-bold tracking-tight">Dropped my chain.</h1>
        <p className="mt-4 text-lg text-muted">This page doesn't exist (yet). Classic.</p>
        <Link to="/" className="mt-8 inline-block rounded-full bg-accent px-5 py-3 font-semibold text-accent-ink">
          Back to the guides
        </Link>
      </main>
      <Footer />
    </>
  )
}
