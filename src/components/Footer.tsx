export default function Footer() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="text-fg">
          Built by Matthew Li - <span className="text-accent">keep failing forward.</span>
        </p>
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-muted">
          <li>
            <a href="https://www.instagram.com/mattli._/" target="_blank" rel="noopener noreferrer" className="transition hover:text-accent">
              Instagram @mattli._
            </a>
          </li>
          <li>
            <a href="https://matthewli.netlify.app" target="_blank" rel="noopener noreferrer" className="transition hover:text-accent">
              matthewli.netlify.app
            </a>
          </li>
        </ul>
      </div>
      <p className="mx-auto max-w-6xl px-4 pb-8 text-xs text-muted sm:px-6">
        Heads up: I'm a beginner too, so this is general info and not professional advice. When in doubt, ask your local bike shop (they're used to dumb questions, I promise).
      </p>
    </footer>
  )
}
