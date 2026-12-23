import { useMemo, useState } from 'react'
import { ArrowLeft, BookOpen, ChevronDown, Search } from 'lucide-react'
import { ACID_BASE_CHEMICALS } from '../../data/acidBaseChemicals'
import { LEARN_LESSONS, LEARN_LEVELS, type LearnLevel } from './learnLessons'

const LEVEL_STYLE: Record<LearnLevel, string> = {
  Basic: 'border-emerald-400/60 bg-emerald-400/10 text-emerald-300',
  Intermediate: 'border-sky-400/60 bg-sky-400/10 text-sky-300',
  Advanced: 'border-violet-400/60 bg-violet-400/10 text-violet-300',
}

/**
 * Learn view inside Acids, Bases & Chemicals (v7.37.0):
 * basic → advanced lessons, searchable, one open at a time (accordion).
 */
export function LearnSection({
  onBack,
  onOpenEntry,
}: {
  onBack: () => void
  onOpenEntry: (entryId: string) => void
}) {
  const [query, setQuery] = useState('')
  const [level, setLevel] = useState<LearnLevel | 'all'>('all')
  const [openId, setOpenId] = useState<string | null>(LEARN_LESSONS[0]?.id ?? null)

  const entryName = useMemo(() => {
    const map = new Map(ACID_BASE_CHEMICALS.map((e) => [e.id, e.name]))
    return (id: string) => map.get(id) ?? id
  }, [])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return LEARN_LESSONS.filter((lesson) => {
      if (level !== 'all' && lesson.level !== level) return false
      if (!q) return true
      const haystack = [lesson.title, lesson.definition, lesson.explanation, lesson.keywords, entryName(lesson.exampleEntryId)]
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [query, level, entryName])

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-10 sm:px-6">
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-panel-2 px-3.5 text-sm font-bold text-text transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-accent"
        >
          <ArrowLeft size={16} aria-hidden="true" /> Back to list
        </button>
        <p className="text-sm text-muted">Acids, Bases &amp; Chemicals › Learn</p>
      </div>

      <h3 className="mt-5 flex items-center gap-2 text-2xl font-bold text-text sm:text-3xl">
        <BookOpen size={26} aria-hidden="true" className="flex-none text-accent" />
        Learn: acids, bases &amp; bonding
      </h3>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted sm:text-base">
        Start from the basics and go step by step to advanced ideas. Every lesson is in simple words,
        with a real example from this section and an honest note about where the simple rule stops
        being exact.
      </p>

      <div className="sticky top-0 z-20 -mx-4 mt-5 border-b border-line/70 bg-ink/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <label className="relative block">
          <span className="sr-only">Search lessons</span>
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(ev) => setQuery(ev.target.value)}
            placeholder="Search lessons — e.g. pH, lone pair, ionic"
            aria-label="Search lessons"
            className="min-h-11 w-full rounded-lg border border-line bg-panel-2 pl-9 pr-3 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none"
          />
        </label>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Lesson level">
          {(['all', ...LEARN_LEVELS] as const).map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={level === l}
              onClick={() => setLevel(l)}
              className={`min-h-9 rounded-full border px-3 text-xs font-bold transition-colors ${
                level === l
                  ? 'border-accent bg-accent/15 text-accent'
                  : 'border-line bg-panel-2 text-muted hover:border-accent'
              }`}
            >
              {l === 'all' ? `All levels (${LEARN_LESSONS.length})` : `${l} (${LEARN_LESSONS.filter((x) => x.level === l).length})`}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted" role="status">
          {`Showing ${visible.length} of ${LEARN_LESSONS.length} lessons.`}
        </p>
      </div>

      {visible.length === 0 ? (
        <div className="mt-4 rounded-xl border border-warn/40 bg-warn/10 p-5 text-center">
          <p className="text-base font-bold text-text">No lesson matches your search.</p>
          <p className="mt-1 text-sm text-muted">Try a shorter word — for example “pH”, “bond” or “electron”.</p>
          <button
            type="button"
            onClick={() => { setQuery(''); setLevel('all') }}
            className="mt-3 min-h-11 rounded-lg border border-accent bg-accent/15 px-4 text-sm font-bold text-accent"
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {visible.map((lesson, index) => {
            const open = openId === lesson.id
            return (
              <section key={lesson.id} className="overflow-hidden rounded-xl border border-line bg-panel">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenId(open ? null : lesson.id)}
                  className="flex min-h-11 w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-panel-2 focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full border border-line bg-panel-2 text-xs font-bold text-muted">
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-bold text-text">{lesson.title}</span>
                    <span className="mt-0.5 block truncate text-sm text-muted">{lesson.definition}</span>
                  </span>
                  <span className={`flex-none rounded-full border px-2 py-0.5 text-[0.7rem] font-bold ${LEVEL_STYLE[lesson.level]}`}>
                    {lesson.level}
                  </span>
                  <ChevronDown
                    size={18}
                    aria-hidden="true"
                    className={`flex-none text-muted transition-transform ${open ? 'rotate-180' : ''}`}
                  />
                </button>
                {open && (
                  <div className="border-t border-line/60 px-4 py-4">
                    <p className="text-sm leading-relaxed text-text sm:text-base">
                      <strong className="font-bold">In simple words:</strong> {lesson.definition}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">{lesson.explanation}</p>
                    <div className="mt-3 rounded-lg border border-accent/40 bg-accent/10 p-3">
                      <p className="text-sm leading-relaxed text-text">
                        <strong className="font-bold">Real example:</strong> {lesson.exampleText}
                      </p>
                      <button
                        type="button"
                        onClick={() => onOpenEntry(lesson.exampleEntryId)}
                        className="mt-2 inline-flex min-h-11 items-center rounded-lg border border-accent bg-accent/15 px-3.5 text-sm font-bold text-accent transition-colors hover:bg-accent/25 focus-visible:outline-2 focus-visible:outline-accent"
                      >
                        Open {entryName(lesson.exampleEntryId)}
                      </button>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-muted">
                      <strong className="font-bold text-text">Honest limit:</strong> {lesson.honestLimit}
                    </p>
                  </div>
                )}
              </section>
            )
          })}
        </div>
      )}

      <p className="mt-6 border-t border-line/60 pt-3 text-xs leading-relaxed text-muted">
        These lessons explain the ideas behind the entries in this section. They are general learning
        information, not a safety data sheet (SDS) and not a substitute for a teacher or textbook.
      </p>
    </div>
  )
}
