import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Check, Lightbulb, Search, TriangleAlert, X } from 'lucide-react'
import { STUDY_CHAPTERS, STUDY_PARTS } from './studyLessons'
import { StudyVisual } from './StudyVisual'
import { StudyFamilyExplorer } from './StudyFamilyExplorer'
import { loadJson, saveJson } from '../../lib/storage'
import { useFocusTrap } from '../../hooks/useFocusTrap'

const DONE_KEY = 'pt-study-done-v1'
const isStringArray = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((x) => typeof x === 'string')

/**
 * Chemistry Study (v7.52.0, organic basics v7.53.0): full-screen study section from the footer.
 * Chapter 1 Chemistry Basics, then the Federal Board General Science
 * chemistry chapters in book order (Periodic Table, Chemical Reactions
 * and Bonding, Acids Bases and Salts), then Chapter 5 Organic Basics
 * (methane, methyl, alkyl, alkanes) — 22 lessons, simple English, real example, a different topic-matched
 * 3D visual per lesson, remember point. No quiz. Progress saved on device.
 */
export function StudyModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [index, setIndex] = useState(0)
  const [query, setQuery] = useState('')
  const [done, setDone] = useState<string[]>(() => loadJson(DONE_KEY, isStringArray, []))
  const scrollRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  useFocusTrap(rootRef, isOpen)

  const chapter = STUDY_CHAPTERS[index]!
  const doneSet = useMemo(() => new Set(done.filter((id) => STUDY_CHAPTERS.some((c) => c.id === id))), [done])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return STUDY_CHAPTERS.map((c, i) => ({ c, i })).filter(({ c }) => {
      if (!q) return true
      const hay = `${c.title} ${c.subtitle} ${c.definition} ${c.points.join(' ')} ${c.example} ${c.keywords}`.toLowerCase()
      return q.split(/\s+/).every((w) => hay.includes(w))
    })
  }, [query])

  useEffect(() => {
    if (!isOpen) return
    closeRef.current?.focus()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      // Escape inside the search box only clears/blurs it (v7.49.0 rule),
      // it must not close the whole course and lose the typed search.
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) {
        e.stopPropagation(); setQuery(''); t.blur(); return
      }
      e.stopPropagation(); onClose()
    }
    window.addEventListener('keydown', onKey, true)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey, true)
    }
  }, [isOpen, onClose])

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0
  }, [index])

  if (!isOpen) return null

  const go = (i: number) => setIndex(Math.max(0, Math.min(STUDY_CHAPTERS.length - 1, i)))
  const toggleDone = (id: string) => {
    setDone((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      saveJson(DONE_KEY, next)
      return next
    })
  }
  const pct = Math.round((doneSet.size / STUDY_CHAPTERS.length) * 100)

  return (
    <div
      role="dialog"
      aria-modal="true"
      ref={rootRef}
      aria-label="Chemistry Study"
      className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-ink text-text"
    >
      <header className="flex flex-wrap items-center gap-3 border-b border-line/80 bg-panel/80 px-4 py-3 sm:px-6">
        <BookOpen size={24} aria-hidden="true" className="flex-none text-accent" />
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold leading-tight sm:text-xl">Chemistry Study</h2>
          <p className="text-xs text-muted sm:text-sm">
            5 chapters · 22 lessons in simple words · Basics → Periodic Table → Reactions and Bonding → Acids, Bases and Salts → Organic Basics
          </p>
        </div>
        <span className="rounded-full border border-accent/50 bg-accent/15 px-3 py-1 text-xs font-bold text-accent">
          Step {index + 1} of {STUDY_CHAPTERS.length}
        </span>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close Chemistry Study"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-line bg-panel text-text hover:border-accent"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </header>

      <div className="h-1.5 bg-panel-2" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Course progress">
        <div className="h-full bg-accent transition-all" style={{ width: `${pct}%` }} />
      </div>

      <div className="flex min-h-0 flex-1">
        <nav aria-label="Chapters" className="hidden w-80 flex-none flex-col border-r border-line/80 bg-panel/50 lg:flex">
          <label className="relative m-3 block">
            <span className="sr-only">Search lessons</span>
            <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search lessons…"
              className="min-h-11 w-full rounded-lg border border-line bg-ink/70 py-2 pl-9 pr-3 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none"
            />
          </label>
          <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
            {STUDY_PARTS.map((part) => {
              const items = visible.filter(({ c }) => c.part === part)
              if (!items.length) return null
              return (
                <div key={part} className="mt-3">
                  <p className="px-2 text-[0.7rem] font-bold uppercase tracking-wider text-accent">{part}</p>
                  <ul className="mt-1.5 space-y-1">
                    {items.map(({ c, i }) => (
                      <li key={c.id}>
                        <button
                          type="button"
                          onClick={() => go(i)}
                          aria-current={i === index ? 'step' : undefined}
                          className={`flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left text-sm leading-snug transition-colors ${
                            i === index
                              ? 'border border-accent/60 bg-accent/15 font-bold text-text'
                              : 'border border-transparent text-muted hover:bg-panel-2 hover:text-text'
                          }`}
                        >
                          <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full border border-line bg-ink/60 text-[0.65rem] font-bold">
                            {doneSet.has(c.id) ? <Check size={12} aria-hidden="true" className="text-accent" /> : i + 1}
                          </span>
                          <span>{c.title}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
            {visible.length === 0 && (
              <p className="px-2 py-6 text-sm text-muted">No lesson matches “{query}”. Try “group”, “bond” or “pH”.</p>
            )}
          </div>
          <p className="border-t border-line/70 px-4 py-3 text-xs text-muted">
            {doneSet.size} of {STUDY_CHAPTERS.length} steps done ({pct}%)
          </p>
        </nav>

        <div ref={scrollRef} className="min-w-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-4xl px-4 py-5 sm:px-6 sm:py-7">
            <label className="relative mb-4 block lg:hidden">
              <span className="sr-only">Search lessons</span>
              <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search lessons…"
                className="min-h-11 w-full rounded-lg border border-line bg-panel py-2 pl-9 pr-3 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none"
              />
            </label>
            {query.trim() && (
              <div className="mb-4 flex flex-wrap gap-2 lg:hidden">
                {visible.map(({ c, i }) => (
                  <button key={c.id} type="button" onClick={() => go(i)}
                    className="min-h-11 rounded-full border border-line bg-panel px-3 text-xs font-semibold text-text hover:border-accent">
                    {i + 1}. {c.title}
                  </button>
                ))}
                {visible.length === 0 && <p className="text-sm text-muted">No lesson matches “{query}”.</p>}
              </div>
            )}

            <p className="text-xs font-bold uppercase tracking-wider text-accent">{chapter.part}</p>
            <h3 className="mt-1.5 text-2xl font-bold leading-tight sm:text-3xl">
              Step {index + 1}: {chapter.title}
            </h3>
            <p className="mt-1 text-sm font-medium text-muted">{chapter.subtitle}</p>

            <p className="mt-4 rounded-2xl border border-accent/40 bg-accent/10 p-4 text-base leading-relaxed sm:text-lg">
              {chapter.definition}
            </p>

            <div className="mt-5">
              <StudyVisual kind={chapter.visual} caption={chapter.visualCaption} />
            </div>

            <h4 className="mt-6 text-base font-bold">Key points — simple words</h4>
            <ul className="mt-2.5 space-y-2">
              {chapter.points.map((pt) => (
                <li key={pt} className="flex gap-2.5 rounded-xl border border-line/70 bg-panel/60 px-3.5 py-2.5 text-sm leading-relaxed sm:text-base">
                  <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-accent" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>

            {(chapter.id === 'element-families' || chapter.id === 'metals-nonmetals') && (
              <StudyFamilyExplorer />
            )}

            {chapter.id === 'ph-scale' && (
              <p className="mt-5 rounded-2xl border border-line bg-panel/70 p-4 text-sm leading-relaxed text-text/90">
                Want more, without repeating this lesson? The{' '}
                <strong>Acids, Bases &amp; Chemicals</strong> section (footer card) has the full
                Learn area on acids, bases and chemicals in daily life, with 399 real chemicals,
                photos and 3D bond models.
              </p>
            )}

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-line bg-panel/70 p-4">
                <p className="flex items-center gap-2 text-sm font-bold text-accent">
                  <Lightbulb size={16} aria-hidden="true" /> Real example
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-text/90">{chapter.example}</p>
              </div>
              <div className="rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4">
                <p className="flex items-center gap-2 text-sm font-bold text-amber-300">
                  <TriangleAlert size={16} aria-hidden="true" /> Remember — common mistake / limit
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-text/90">{chapter.mistake}</p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line/70 pt-5 pb-4">
              <button
                type="button"
                onClick={() => go(index - 1)}
                disabled={index === 0}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-panel px-4 text-sm font-bold text-text hover:border-accent disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeft size={16} aria-hidden="true" /> Previous
              </button>
              <button
                type="button"
                onClick={() => toggleDone(chapter.id)}
                aria-pressed={doneSet.has(chapter.id)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 text-sm font-bold ${
                  doneSet.has(chapter.id)
                    ? 'border-accent bg-accent/25 text-accent'
                    : 'border-line bg-panel text-text hover:border-accent'
                }`}
              >
                <Check size={16} aria-hidden="true" />
                {doneSet.has(chapter.id) ? 'Done ✓' : 'Mark this step done'}
              </button>
              <button
                type="button"
                onClick={() => go(index + 1)}
                disabled={index === STUDY_CHAPTERS.length - 1}
                className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-lg border border-accent/70 bg-accent/20 px-4 text-sm font-bold text-accent hover:bg-accent/30 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next step <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
            {index === STUDY_CHAPTERS.length - 1 && (
              <p className="pb-6 text-sm leading-relaxed text-muted">
                Last step. Next, explore the main periodic table, Quantum Table and Reaction Lab on
                this site — and the Acids, Bases &amp; Chemicals section for real chemicals in daily life.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
