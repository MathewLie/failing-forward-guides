import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Part, QuizQuestion, Topic, TopicQuiz } from '../topics/types'
import SiteHeader from '../components/SiteHeader'
import Footer from '../components/Footer'
import IllustrationStage, { viewBoxPct, type PartVisual } from '../components/IllustrationStage'
import { Link } from '../router'
import { usePageMeta } from '../hooks/usePageMeta'

// ---------------------------------------------------------------------------
// Types & helpers
// ---------------------------------------------------------------------------

interface Opt {
  text: string
  correct: boolean
}

interface Prepared {
  q: QuizQuestion
  /** shuffled main options (identify / choice) */
  main?: Opt[]
  /** shuffled follow-up options */
  fu?: Opt[]
}

interface Result {
  mainCorrect?: boolean
  /** part id tapped (locate / diagnose) or option text picked */
  mainPick?: string
  fuCorrect?: boolean
  fuPick?: string
}

type Phase = 'start' | 'play' | 'done'
type Step = 'main' | 'followUp'

const QUICK = 10
const isTapKind = (q: QuizQuestion) => q.kind === 'locate' || q.kind === 'diagnose'

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const toOpts = (options: string[]) => shuffle(options.map((text, i) => ({ text, correct: i === 0 })))

function prepare(questions: QuizQuestion[]): Prepared[] {
  return questions.map((q) => ({
    q,
    main: q.options ? toOpts(q.options) : undefined,
    fu: q.followUp ? toOpts(q.followUp.options) : undefined,
  }))
}

/** The part a question is "about" (for highlights and Learn-more links). */
const focusPart = (q: QuizQuestion) => (isTapKind(q) ? q.answer?.[0] : q.part)

const KIND_LABEL: Record<QuizQuestion['kind'], string> = {
  locate: 'Find it',
  diagnose: 'Diagnose',
  identify: 'Name it',
  choice: 'Know it',
}

function verdict(pct: number) {
  if (pct >= 90) return 'Okay you actually know your stuff. Teach me??'
  if (pct >= 70) return "Solid! You'd survive a bike shop conversation."
  if (pct >= 40) return "Failing forward - which is literally the whole point :)"
  return 'Peak failure. Honestly the perfect place to start.'
}

function readBest(key: string): number | null {
  try {
    const v = localStorage.getItem(key)
    return v ? Number(v) : null
  } catch {
    return null
  }
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function QuizPage({ topic }: { topic: Topic }) {
  const quiz = topic.quiz as TopicQuiz
  const { meta, parts } = topic
  usePageMeta(`${quiz.title} · Failing Forward Guides`, quiz.description)

  const byId = useMemo(() => new Map(parts.map((p) => [p.id, p])), [parts])
  const bestKey = `ffg:quiz-best:${meta.slug}`

  const [phase, setPhase] = useState<Phase>('start')
  const [deck, setDeck] = useState<Prepared[]>([])
  const [idx, setIdx] = useState(0)
  const [step, setStep] = useState<Step>('main')
  const [results, setResults] = useState<Result[]>([])
  const [hovered, setHovered] = useState<string | null>(null)
  const [best, setBest] = useState<number | null>(() => readBest(bestKey))

  const topRef = useRef<HTMLDivElement>(null)
  const promptRef = useRef<HTMLHeadingElement>(null)
  const answersRef = useRef<HTMLDivElement>(null)

  const cur = deck[idx]
  const res: Result = results[idx] ?? {}
  const answered = step === 'main' ? res.mainCorrect !== undefined : res.fuCorrect !== undefined

  const start = useCallback((questions: QuizQuestion[]) => {
    setDeck(prepare(shuffle(questions)))
    setIdx(0)
    setStep('main')
    setResults([])
    setPhase('play')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  // Points: one per step (main + optional follow-up)
  const totalPoints = deck.reduce((n, d) => n + 1 + (d.q.followUp ? 1 : 0), 0)
  const earned = results.reduce((n, r) => n + (r?.mainCorrect ? 1 : 0) + (r?.fuCorrect ? 1 : 0), 0)
  const answeredSteps = results.reduce((n, r) => n + (r?.mainCorrect !== undefined ? 1 : 0) + (r?.fuCorrect !== undefined ? 1 : 0), 0)

  const record = (patch: Result) =>
    setResults((prev) => {
      const next = [...prev]
      next[idx] = { ...next[idx], ...patch }
      return next
    })

  const afterAnswer = () =>
    requestAnimationFrame(() => answersRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }))

  const pickPart = (id: string) => {
    if (!cur || step !== 'main' || answered || !isTapKind(cur.q)) return
    record({ mainPick: id, mainCorrect: !!cur.q.answer?.includes(id) })
    setHovered(null)
    afterAnswer()
  }

  const pickOption = (i: number) => {
    if (!cur || answered) return
    const opts = step === 'main' ? cur.main : cur.fu
    const o = opts?.[i]
    if (!o) return
    if (step === 'main') record({ mainPick: o.text, mainCorrect: o.correct })
    else record({ fuPick: o.text, fuCorrect: o.correct })
    afterAnswer()
  }

  const finish = useCallback(() => {
    setPhase('done')
    const pct = totalPoints ? Math.round((earned / totalPoints) * 100) : 0
    if (deck.length >= QUICK && (best === null || pct > best)) {
      setBest(pct)
      try {
        localStorage.setItem(bestKey, String(pct))
      } catch {
        /* ignore */
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [best, bestKey, deck.length, earned, totalPoints])

  const next = useCallback(() => {
    if (!cur) return
    if (step === 'main' && cur.q.followUp) {
      setStep('followUp')
    } else if (idx + 1 < deck.length) {
      setIdx(idx + 1)
      setStep('main')
      topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } else {
      finish()
      return
    }
    requestAnimationFrame(() => promptRef.current?.focus({ preventScroll: true }))
  }, [cur, deck.length, finish, idx, step])

  // Keyboard: 1–4 pick an option, Enter continues
  useEffect(() => {
    if (phase !== 'play') return
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const n = Number(e.key)
      if (!answered && n >= 1 && n <= 4) pickOption(n - 1)
      else if (answered && e.key === 'Enter' && !(document.activeElement instanceof HTMLButtonElement)) next()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  })

  // ----- what the bike shows -----
  const q = cur?.q
  const tapMode = !!q && isTapKind(q) && step === 'main'
  const correctPart = q ? (isTapKind(q) && res.mainCorrect ? res.mainPick : focusPart(q)) : undefined
  const showAddons = !!q && (isTapKind(q) || !!(q.part && byId.get(q.part)?.addon))

  const visualFor = (id: string): PartVisual | undefined => {
    if (!q) return undefined
    if (tapMode && !answered) return hovered === id ? 'active' : hovered ? 'muted' : undefined
    if (tapMode && answered) {
      if (q.answer?.includes(id) && (res.mainCorrect ? id === res.mainPick : id === q.answer[0])) return 'correct'
      if (!res.mainCorrect && id === res.mainPick) return 'wrong'
      return 'muted'
    }
    // follow-up after a tap question, identify, or choice with context
    const target = isTapKind(q) ? correctPart : q.part
    if (!target) return undefined
    if (id === target) return isTapKind(q) ? 'correct' : 'active'
    return 'muted'
  }

  // ---------------------------------------------------------------------------
  return (
    <>
      <SiteHeader crumb={`${meta.shortTitle} quiz`} />
      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        <div ref={topRef} className="scroll-mt-14" />

        {phase === 'start' && (
          <StartScreen
            topic={topic}
            quiz={quiz}
            best={best}
            onStart={(n) => start(n ? shuffle(quiz.questions).slice(0, n) : quiz.questions)}
          />
        )}

        {phase === 'play' && cur && q && (
          <section aria-label="Quiz" className="min-h-[calc(100dvh-3.5rem)] pt-5 pb-10 sm:pt-8">
            <ProgressBar
              index={idx}
              total={deck.length}
              earned={earned}
              answered={answeredSteps}
              onQuit={() => setPhase('start')}
            />

            <div className="mt-5 grid gap-x-8 gap-y-4 lg:grid-cols-[minmax(0,1fr)_420px] lg:grid-rows-[auto_1fr]">
              {/* Prompt */}
              <div className="lg:col-start-2 lg:row-start-1" key={`${idx}-${step}`}>
                <div className="animate-rise">
                  <div className="mb-2 flex items-center gap-2 text-xs font-bold tracking-widest uppercase">
                    <span className="rounded-full bg-accent px-2.5 py-1 text-accent-ink">
                      {step === 'followUp' ? 'Follow-up' : KIND_LABEL[q.kind]}
                    </span>
                    {step === 'followUp' && correctPart && (
                      <span className="text-muted normal-case tracking-normal">{byId.get(correctPart)?.name}</span>
                    )}
                  </div>
                  <h1
                    ref={promptRef}
                    tabIndex={-1}
                    className="font-display text-2xl leading-tight font-bold tracking-tight outline-none sm:text-3xl"
                  >
                    {step === 'followUp' ? q.followUp?.prompt : q.prompt}
                  </h1>
                  {tapMode && !answered && (
                    <p className="mt-2 text-sm text-muted">
                      Tap the part on the bike.{' '}
                      <span className="hidden lg:inline">Hover to see its outline first.</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Bike */}
              <div className="lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:pt-6">
                <IllustrationStage
                  topic={topic}
                  showAddons={showAddons}
                  visualFor={visualFor}
                  onHover={tapMode && !answered ? setHovered : undefined}
                  onSelect={tapMode && !answered ? pickPart : undefined}
                  hotspotLabel={(_p, i) => `Bike part ${i + 1}`}
                  showHotspots={tapMode && !answered}
                >
                  {tapMode && answered && (
                    <>
                      {!res.mainCorrect && res.mainPick && <PartTag part={byId.get(res.mainPick)} topic={topic} tone="bad" />}
                      <PartTag part={byId.get(correctPart ?? '')} topic={topic} tone="good" />
                    </>
                  )}
                </IllustrationStage>
              </div>

              {/* Answers + feedback */}
              <div ref={answersRef} className="scroll-mb-4 lg:col-start-2 lg:row-start-2">
                {(step === 'followUp' ? cur.fu : cur.main) && (
                  <Options
                    key={`${idx}-${step}`}
                    opts={(step === 'followUp' ? cur.fu : cur.main)!}
                    picked={step === 'followUp' ? res.fuPick : res.mainPick}
                    answered={answered}
                    onPick={pickOption}
                  />
                )}

                {answered && (
                  <Feedback
                    key={`fb-${idx}-${step}`}
                    correct={!!(step === 'main' ? res.mainCorrect : res.fuCorrect)}
                    tappedWrong={tapMode && !res.mainCorrect ? byId.get(res.mainPick ?? '')?.name : undefined}
                    explanation={step === 'followUp' ? q.followUp!.explanation : q.explanation}
                    learnPart={correctPart ? byId.get(correctPart) : undefined}
                    slug={meta.slug}
                  />
                )}

                {answered && (
                  <div className="sticky bottom-0 -mx-4 mt-4 bg-gradient-to-t from-ink via-ink to-transparent px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] lg:static lg:mx-0 lg:bg-none lg:p-0">
                    <button
                      type="button"
                      onClick={next}
                      className="w-full animate-fade-in rounded-full bg-accent px-6 py-3.5 font-semibold text-accent-ink transition active:scale-[0.98]"
                    >
                      {step === 'main' && q.followUp
                        ? 'Next: the follow-up →'
                        : idx + 1 < deck.length
                          ? 'Next question →'
                          : 'See my results →'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {phase === 'done' && (
          <DoneScreen
            topic={topic}
            deck={deck}
            results={results}
            earned={earned}
            total={totalPoints}
            best={best}
            onRetryMissed={(qs) => start(qs)}
            onNewRound={() => start(shuffle(quiz.questions).slice(0, QUICK))}
          />
        )}
      </main>
      <Footer />
    </>
  )
}

// ---------------------------------------------------------------------------
// Pieces
// ---------------------------------------------------------------------------

function ProgressBar({
  index,
  total,
  earned,
  answered,
  onQuit,
}: {
  index: number
  total: number
  earned: number
  answered: number
  onQuit: () => void
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="font-semibold tabular-nums">
          Question {index + 1} <span className="text-muted">/ {total}</span>
        </span>
        <span className="flex items-center gap-4">
          <span className="text-muted tabular-nums" aria-live="polite">
            <span className="font-semibold text-fg">{earned}</span>/{answered} correct
          </span>
          <button type="button" onClick={onQuit} className="text-muted underline-offset-4 hover:text-fg hover:underline">
            Quit
          </button>
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={index}>
        <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${(index / total) * 100}%` }} />
      </div>
    </div>
  )
}

function Options({ opts, picked, answered, onPick }: { opts: Opt[]; picked?: string; answered: boolean; onPick: (i: number) => void }) {
  return (
    <ul className="grid gap-2.5" aria-label="Answer options">
      {opts.map((o, i) => {
        const isPicked = picked === o.text
        let cls = 'border-line bg-surface hover:border-accent/60 hover:bg-surface-2'
        if (answered) {
          if (o.correct) cls = 'border-good bg-good/10 text-fg'
          else if (isPicked) cls = 'border-bad bg-bad/10 text-fg animate-shake'
          else cls = 'border-line bg-surface opacity-45'
        }
        return (
          <li key={o.text} className="animate-rise" style={{ animationDelay: `${i * 50}ms` }}>
            <button
              type="button"
              disabled={answered}
              onClick={() => onPick(i)}
              className={`flex w-full items-start gap-3 rounded-2xl border px-4 py-3.5 text-left leading-snug transition active:scale-[0.99] ${cls}`}
            >
              <span
                aria-hidden
                className={`grid size-6 shrink-0 place-items-center rounded-full border text-xs font-bold ${
                  answered && o.correct
                    ? 'border-good bg-good text-ink'
                    : answered && isPicked
                      ? 'border-bad bg-bad text-ink'
                      : 'border-line text-muted'
                }`}
              >
                {answered && o.correct ? '✓' : answered && isPicked ? '✗' : i + 1}
              </span>
              <span className="pt-0.5">{o.text}</span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

function Feedback({
  correct,
  tappedWrong,
  explanation,
  learnPart,
  slug,
}: {
  correct: boolean
  tappedWrong?: string
  explanation: string
  learnPart?: Part
  slug: string
}) {
  return (
    <div
      role="status"
      className={`mt-4 animate-rise rounded-2xl border p-4 ${correct ? 'border-good/40 bg-good/[0.07]' : 'border-bad/40 bg-bad/[0.07]'}`}
    >
      <p className={`font-display text-lg font-bold ${correct ? 'text-good' : 'text-bad'}`}>
        {correct ? "✓ Let's gooo!" : '✗ Not quite (been there).'}
        {tappedWrong && <span className="font-sans text-base font-normal text-fg/80"> You tapped the {tappedWrong.toLowerCase()}.</span>}
      </p>
      <p className="mt-1.5 leading-relaxed text-fg/85">{explanation}</p>
      {learnPart && (
        <a
          href={`/${slug}#${learnPart.id}`}
          target="_blank"
          rel="noopener"
          className="mt-3 inline-block text-sm font-semibold text-accent underline-offset-4 hover:underline"
        >
          Read the full {learnPart.name} card ↗
        </a>
      )}
    </div>
  )
}

/** Small name tag pinned to a part on the bike after a tap answer. */
function PartTag({ part, topic, tone }: { part?: Part; topic: Topic; tone: 'good' | 'bad' }) {
  if (!part) return null
  const pct = viewBoxPct(topic.meta.viewBox)
  const above = pct.yFrac(part.hotspot.y) > 0.3
  const xf = pct.xFrac(part.hotspot.x)
  return (
    <div
      className={`pointer-events-none absolute z-20 animate-fade-in rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap shadow-lg sm:text-sm ${
        tone === 'good' ? 'bg-good text-ink' : 'bg-bad text-ink'
      }`}
      style={{
        // anchor toward the inside of the bike so long names never run off-screen
        ...(xf > 0.6
          ? { right: `max(0.5rem, calc(${(1 - xf) * 100}% - 2.5rem))` }
          : xf < 0.4
            ? { left: `max(0.5rem, calc(${xf * 100}% - 2.5rem))` }
            : { left: pct.left(part.hotspot.x), translate: '-50% 0' }),
        top: pct.top(part.hotspot.y),
        transform: above ? 'translateY(calc(-100% - 12px))' : 'translateY(12px)',
      }}
    >
      {tone === 'good' ? '✓ ' : '✗ '}
      {part.name}
    </div>
  )
}

function StartScreen({ topic, quiz, best, onStart }: { topic: Topic; quiz: TopicQuiz; best: number | null; onStart: (n?: number) => void }) {
  const counts = quiz.questions.reduce<Record<string, number>>((m, q) => ((m[q.kind] = (m[q.kind] ?? 0) + 1), m), {})
  const kinds: { kind: QuizQuestion['kind']; text: string }[] = [
    { kind: 'locate', text: 'Find the part on the bike, then tell me what it actually does.' },
    { kind: 'diagnose', text: "Something's wrong with the bike. Tap the part that's causing it." },
    { kind: 'identify', text: 'A part lights up. Name it (the wrong answers are sneaky).' },
    { kind: 'choice', text: 'Gears, wear and tear, fit, and race-day calls.' },
  ]
  return (
    <section className="grid items-center gap-10 pt-8 pb-6 sm:pt-14 lg:grid-cols-[1fr_minmax(0,1fr)]">
      <div>
        <p className="animate-rise text-xs font-bold tracking-[0.2em] text-accent uppercase">{topic.meta.title} · Quiz</p>
        <h1 className="mt-3 animate-rise font-display text-[clamp(2.5rem,11vw,5rem)] leading-[0.92] font-bold tracking-tighter [animation-delay:80ms]">
          Can you find the <span className="text-accent">front derailleur?</span>
        </h1>
        <p className="mt-5 max-w-lg animate-rise text-lg leading-relaxed text-fg/80 [animation-delay:140ms]">{quiz.tagline}</p>

        <ul className="mt-6 grid animate-rise gap-2.5 [animation-delay:200ms] sm:grid-cols-2">
          {kinds
            .filter((k) => counts[k.kind])
            .map((k) => (
              <li key={k.kind} className="rounded-2xl border border-line bg-surface p-3.5">
                <p className="text-xs font-bold tracking-widest text-accent uppercase">
                  {KIND_LABEL[k.kind]} <span className="text-muted">· {counts[k.kind]}</span>
                </p>
                <p className="mt-1 text-sm leading-snug text-fg/80">{k.text}</p>
              </li>
            ))}
        </ul>

        <div className="mt-7 flex animate-rise flex-wrap items-center gap-3 [animation-delay:260ms]">
          <button
            type="button"
            onClick={() => onStart(QUICK)}
            className="rounded-full bg-accent px-6 py-3.5 font-semibold text-accent-ink shadow-[0_0_40px_-10px_rgba(168,216,255,0.8)] transition active:scale-[0.98]"
          >
            Quick round · {QUICK} questions
          </button>
          <button
            type="button"
            onClick={() => onStart()}
            className="rounded-full border border-line px-6 py-3.5 font-semibold text-fg/90 transition hover:border-accent"
          >
            All {quiz.questions.length}
          </button>
        </div>
        <p className="mt-4 text-sm text-muted">
          {best !== null ? (
            <>
              Your best: <span className="font-semibold text-fg">{best}%</span> ·{' '}
            </>
          ) : null}
          Desktop: press <kbd className="rounded border border-line px-1">1</kbd>–<kbd className="rounded border border-line px-1">4</kbd> to
          answer, <kbd className="rounded border border-line px-1">Enter</kbd> for next.
        </p>
      </div>
      <div className="hidden lg:block">
        <IllustrationStage topic={topic} showAddons={false} visualFor={() => undefined} hotspotLabel={(p) => p.name} showHotspots={false} />
      </div>
    </section>
  )
}

function DoneScreen({
  topic,
  deck,
  results,
  earned,
  total,
  best,
  onRetryMissed,
  onNewRound,
}: {
  topic: Topic
  deck: Prepared[]
  results: Result[]
  earned: number
  total: number
  best: number | null
  onRetryMissed: (qs: QuizQuestion[]) => void
  onNewRound: () => void
}) {
  const byId = new Map(topic.parts.map((p) => [p.id, p]))
  const pct = total ? Math.round((earned / total) * 100) : 0
  const missed = deck.filter((d, i) => !results[i]?.mainCorrect || (d.q.followUp && !results[i]?.fuCorrect))
  const [shared, setShared] = useState(false)

  const share = async () => {
    const url = `${window.location.origin}/${topic.meta.slug}/quiz`
    const text = `I got ${earned}/${total} on the ${topic.meta.title} quiz. Can you find the front derailleur?`
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) await navigator.share({ text, url })
      else {
        await navigator.clipboard.writeText(`${text} ${url}`)
        setShared(true)
        setTimeout(() => setShared(false), 1800)
      }
    } catch {
      /* cancelled */
    }
  }

  return (
    <section className="mx-auto max-w-2xl pt-10 pb-6 sm:pt-16">
      <div className="relative overflow-hidden rounded-[32px] border border-line bg-surface p-6 text-center sm:p-10">
        <div aria-hidden className="absolute -top-24 left-1/2 size-72 -translate-x-1/2 rounded-full bg-accent/15 blur-3xl" />
        <p className="relative text-xs font-bold tracking-[0.2em] text-accent uppercase">{topic.meta.title} · Quiz</p>
        <p className="relative mt-4 font-display text-7xl font-bold tracking-tighter tabular-nums sm:text-8xl">
          {earned}
          <span className="text-muted">/{total}</span>
        </p>
        <p className="relative mt-1 text-sm text-muted">answers correct · {pct}%</p>
        <p className="relative mt-5 font-hand text-3xl leading-tight text-fg">{verdict(pct)}</p>
        {best !== null && <p className="relative mt-3 text-sm text-muted">Best full round: {best}%</p>}

        <div className="relative mt-7 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          {missed.length > 0 && (
            <button
              type="button"
              onClick={() => onRetryMissed(missed.map((d) => d.q))}
              className="rounded-full bg-accent px-5 py-3 font-semibold text-accent-ink transition active:scale-[0.98]"
            >
              Retry the {missed.length} I missed
            </button>
          )}
          <button type="button" onClick={onNewRound} className="rounded-full border border-line px-5 py-3 font-semibold transition hover:border-accent">
            New round
          </button>
          <button type="button" onClick={share} className="rounded-full border border-line px-5 py-3 font-semibold transition hover:border-accent">
            {shared ? 'Copied ✓' : 'Share score'}
          </button>
        </div>
      </div>

      {missed.length > 0 && (
        <div className="mt-10">
          <h2 className="font-display text-2xl font-bold">Stuff to go over</h2>
          <ul className="mt-4 space-y-3">
            {missed.map((d) => {
              const i = deck.indexOf(d)
              const r = results[i] ?? {}
              const partId = focusPart(d.q)
              const part = partId ? byId.get(partId) : undefined
              const mainAnswer = isTapKind(d.q) ? (d.q.answer ?? []).map((id) => byId.get(id)?.name).join(' or ') : d.q.options?.[0]
              return (
                <li key={d.q.id} className="rounded-2xl border border-line bg-surface p-4">
                  {!r.mainCorrect && (
                    <>
                      <p className="font-semibold leading-snug">{d.q.prompt}</p>
                      <p className="mt-1 text-sm text-good">✓ {mainAnswer}</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-fg/75">{d.q.explanation}</p>
                    </>
                  )}
                  {d.q.followUp && !r.fuCorrect && (
                    <div className={!r.mainCorrect ? 'mt-3 border-t border-line pt-3' : ''}>
                      <p className="font-semibold leading-snug">
                        {part ? `${part.name}: ` : ''}
                        {d.q.followUp.prompt}
                      </p>
                      <p className="mt-1 text-sm text-good">✓ {d.q.followUp.options[0]}</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-fg/75">{d.q.followUp.explanation}</p>
                    </div>
                  )}
                  {part && (
                    <Link to={`/${topic.meta.slug}#${part.id}`} className="mt-3 inline-block text-sm font-semibold text-accent hover:underline">
                      Open the {part.name} card →
                    </Link>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      )}

      <div className="mt-10 text-center">
        <Link to={`/${topic.meta.slug}`} className="text-sm font-semibold text-muted underline-offset-4 hover:text-fg hover:underline">
          ← Back to the bike explorer
        </Link>
      </div>
    </section>
  )
}
