import { useMemo, useState } from 'react'
import { ArrowLeft, BookOpen, ChevronDown, Search } from 'lucide-react'
import { ACID_BASE_CHEMICALS } from '../../data/acidBaseChemicals'
import { LEARN_SECTIONS } from './learnLessons'

/**
 * Learn view inside Acids, Bases & Chemicals (v7.40.0):
 * Four rich sections about acids, bases and chemicals in real life,
 * searchable, one open at a time (accordion).
 */
export function LearnSection({
  onBack,
  onOpenEntry,
}: {
  onBack: () => void
  onOpenEntry: (entryId: string) => void
}) {
  const [query, setQuery] = useState('')
  const [openId, setOpenId] = useState<string | null>(LEARN_SECTIONS[0]?.id ?? null)

  const entryName = useMemo(() => {
    const map = new Map(ACID_BASE_CHEMICALS.map((e) => [e.id, e.name]))
    return (id: string) => map.get(id) ?? id
  }, [])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return LEARN_SECTIONS.filter((section) => {
      if (!q) return true
      const haystack = [
        section.title,
        section.definition,
        section.points.join(' '),
        section.table?.caption ?? '',
        section.table?.rows.flat().join(' ') ?? '',
        section.examples.map((e) => `${e.text} ${entryName(e.entryId)}`).join(' '),
        section.honestLimit,
        section.keywords,
      ]
        .join(' ')
        .toLowerCase()
      return q.split(/\s+/).every((word) => haystack.includes(word))
    })
  }, [query, entryName])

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
        Learn: acids, bases &amp; chemicals
      </h3>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted sm:text-base">
        Four sections about the acids, bases and chemicals you meet in daily life — in simple
        words, point by point, with real examples from this section and an honest note about where
        each simple rule stops being exact.
      </p>

      <div className="sticky top-0 z-20 -mx-4 mt-5 border-b border-line/70 bg-ink/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <label className="relative block">
          <span className="sr-only">Search Learn sections</span>
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(ev) => {
              const value = ev.target.value
              setQuery(value)
              // Auto-open the first matching section so search results are
              // readable immediately, not hidden behind a closed accordion.
              const q = value.trim().toLowerCase()
              if (q) {
                const match = LEARN_SECTIONS.find((section) =>
                  [section.title, section.definition, section.points.join(' '), section.keywords]
                    .join(' ').toLowerCase().includes(q.split(/\s+/)[0]!))
                if (match) setOpenId(match.id)
              }
            }}
            placeholder="Search Learn — e.g. pH, vinegar, bleach, salts"
            aria-label="Search Learn sections"
            className="min-h-11 w-full rounded-lg border border-line bg-panel-2 pl-9 pr-3 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none"
          />
        </label>
        <p className="mt-2 text-xs text-muted" role="status">
          {`Showing ${visible.length} of ${LEARN_SECTIONS.length} sections.`}
        </p>
      </div>

      {visible.length === 0 ? (
        <div className="mt-4 rounded-xl border border-warn/40 bg-warn/10 p-5 text-center">
          <p className="text-base font-bold text-text">No section matches your search.</p>
          <p className="mt-1 text-sm text-muted">Try a shorter word — for example “pH”, “salt” or “bleach”.</p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="mt-3 min-h-11 rounded-lg border border-accent bg-accent/15 px-4 text-sm font-bold text-accent"
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {visible.map((section) => {
            const open = openId === section.id
            return (
              <section key={section.id} className="overflow-hidden rounded-xl border border-line bg-panel">
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={`learn-${section.id}`}
                  onClick={() => setOpenId(open ? null : section.id)}
                  className="flex min-h-11 w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-panel-2 focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full border border-line bg-panel-2 text-xs font-bold text-muted">
                    {LEARN_SECTIONS.indexOf(section) + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-bold text-text">{section.title}</span>
                    <span className="mt-0.5 block text-sm leading-relaxed text-muted">{section.definition}</span>
                  </span>
                  <ChevronDown
                    size={18}
                    aria-hidden="true"
                    className={`flex-none text-muted transition-transform ${open ? 'rotate-180' : ''}`}
                  />
                </button>
                {open && (
                  <div id={`learn-${section.id}`} role="region" className="border-t border-line/60 px-4 py-4">
                    <ul className="space-y-2">
                      {section.points.map((point) => (
                        <li key={point} className="flex gap-2.5 text-sm leading-relaxed text-text sm:text-base">
                          <span aria-hidden="true" className="mt-[0.55em] h-1.5 w-1.5 flex-none rounded-full bg-accent" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>

                    {section.table && (
                      <div className="mt-4 overflow-x-auto rounded-lg border border-line">
                        <table className="w-full min-w-[28rem] border-collapse text-left text-sm">
                          <caption className="bg-panel-2 px-3 py-2 text-left font-bold text-text">
                            {section.table.caption}
                          </caption>
                          <thead>
                            <tr>
                              {section.table.columns.map((column) => (
                                <th key={column} scope="col" className="border-t border-line px-3 py-2 font-bold text-muted">
                                  {column}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {section.table.rows.map((row) => (
                              <tr key={row.join('|')}>
                                {row.map((cell, index) => (
                                  <td
                                    key={`${index}-${cell}`}
                                    className={`border-t border-line/60 px-3 py-2 align-top ${index === 0 ? 'font-semibold text-text' : 'text-muted'}`}
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    <div className="mt-4 space-y-3">
                      {section.examples.map((example) => (
                        <div key={example.entryId} className="rounded-lg border border-accent/40 bg-accent/10 p-3">
                          <p className="text-sm leading-relaxed text-text">
                            <strong className="font-bold">Real example:</strong> {example.text}
                          </p>
                          <button
                            type="button"
                            onClick={() => onOpenEntry(example.entryId)}
                            className="mt-2 inline-flex min-h-11 items-center rounded-lg border border-accent bg-accent/15 px-3.5 text-sm font-bold text-accent transition-colors hover:bg-accent/25 focus-visible:outline-2 focus-visible:outline-accent"
                          >
                            Open {entryName(example.entryId)}
                          </button>
                        </div>
                      ))}
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-muted">
                      <strong className="font-bold text-text">Honest limit:</strong> {section.honestLimit}
                    </p>
                  </div>
                )}
              </section>
            )
          })}
        </div>
      )}

      <p className="mt-6 border-t border-line/60 pt-3 text-xs leading-relaxed text-muted">
        These sections explain the ideas behind the entries in this section. They are general
        learning information, not a safety data sheet (SDS) and not a substitute for a teacher,
        textbook or product label.
      </p>
    </div>
  )
}
