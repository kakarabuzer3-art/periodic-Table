import { ArrowUp, ChevronDown, FlaskConical, Search, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ACID_BASE_CHEMICALS,
  CHEMICAL_SECTIONS,
  countBySection,
  type ChemicalEntry,
  type ChemicalSection,
} from '../../data/acidBaseChemicals.ts'

/**
 * Acids, Bases & Chemicals (v7.17.0) — new beginner section, built from
 * scratch. Opens with three big option cards (Acids / Bases / Chemicals),
 * a simple pH scale, search, and expandable cards. Mixtures are labelled
 * as mixtures; pH values are approximate ranges with their condition.
 */

type Filter = ChemicalSection | 'all'

const SECTION_DOT: Record<ChemicalSection, string> = {
  acids: 'bg-rose-400',
  bases: 'bg-violet-400',
  chemicals: 'bg-emerald-400',
}

const SECTION_CARD: Record<ChemicalSection, string> = {
  acids: 'border-rose-400/50 hover:border-rose-400',
  bases: 'border-violet-400/50 hover:border-violet-400',
  chemicals: 'border-emerald-400/50 hover:border-emerald-400',
}

const SECTION_ACTIVE: Record<ChemicalSection, string> = {
  acids: 'bg-rose-400/15',
  bases: 'bg-violet-400/15',
  chemicals: 'bg-emerald-400/15',
}

/** Renders a plain formula like "H2SO4" / "Ca(OH)2" with subscript numbers. */
function FormulaText({ formula }: { formula: string }) {
  return (
    <span className="font-mono">
      {formula.split(/(\d+)/g).map((seg, i) =>
        /^\d+$/.test(seg) ? <sub key={i}>{seg}</sub> : <span key={i}>{seg}</span>,
      )}
    </span>
  )
}

function ChemicalCard({ entry }: { entry: ChemicalEntry }) {
  const [open, setOpen] = useState(false)
  const sectionLabel = CHEMICAL_SECTIONS.find((s) => s.id === entry.section)?.label ?? entry.section
  return (
    <article className="flex flex-col rounded-xl border border-line bg-panel p-4 transition-colors hover:border-accent/60">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="text-left"
      >
        <span className="flex items-start justify-between gap-2">
          <span className="min-w-0">
            <span className="block text-base font-bold text-text">{entry.name}</span>
            <span className="mt-0.5 block text-sm text-muted">
              {entry.isMixture || entry.formula === null ? (
                <span className="font-semibold">Mixture — no single formula</span>
              ) : (
                <FormulaText formula={entry.formula} />
              )}
            </span>
          </span>
          <ChevronDown
            size={18}
            aria-hidden="true"
            className={`mt-1 flex-none text-muted transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </span>
        <span className="mt-2.5 flex flex-wrap gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-panel-2 px-2 py-0.5 text-[0.68rem] font-bold text-text">
            <span className={`h-2 w-2 rounded-full ${SECTION_DOT[entry.section]}`} aria-hidden="true" />
            {sectionLabel}
          </span>
          <span className="rounded-full border border-line bg-panel-2 px-2 py-0.5 text-[0.68rem] font-semibold text-muted">
            {entry.typeLabel}
          </span>
          {entry.isMixture && (
            <span className="rounded-full border border-amber-400/60 bg-amber-400/15 px-2 py-0.5 text-[0.68rem] font-bold text-text">
              Mixture
            </span>
          )}
        </span>
        <span className="mt-2.5 block text-sm text-muted">
          <strong className="font-semibold text-text">Where you meet it: </strong>
          {entry.where}
        </span>
        <span className="mt-1.5 block text-sm text-muted">
          <strong className="font-semibold text-text">Safety: </strong>
          {entry.safety}
        </span>
        <span className="mt-2 block text-xs font-semibold text-accent">
          {open ? 'Hide details' : 'Tap for details'}
        </span>
      </button>

      {open && (
        <div className="mt-3 space-y-2 border-t border-line/60 pt-3 text-sm leading-relaxed text-muted">
          <p>
            <strong className="font-semibold text-text">What it is: </strong>
            {entry.what}
          </p>
          <p>
            <strong className="font-semibold text-text">Uses: </strong>
            {entry.uses}
          </p>
          {entry.ph && (
            <p>
              <strong className="font-semibold text-text">pH: </strong>
              {entry.ph}
            </p>
          )}
          {entry.reaction && (
            <p>
              <strong className="font-semibold text-text">Example reaction: </strong>
              <FormulaText formula={entry.reaction} />
            </p>
          )}
        </div>
      )}
    </article>
  )
}

export function ChemicalsModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [filter, setFilter] = useState<Filter>('all')
  const [acidGroup, setAcidGroup] = useState<string>('all')
  const [baseGroup, setBaseGroup] = useState<string>('all')
  const [chemGroup, setChemGroup] = useState<string>('all')
  const [query, setQuery] = useState('')
  const [showTop, setShowTop] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const clearFilters = () => { setFilter('all'); setAcidGroup('all'); setBaseGroup('all'); setChemGroup('all'); setQuery('') }
  const hasActiveFilter = filter !== 'all' || query.trim() !== ''

  useEffect(() => {
    if (!isOpen) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKey = (ev: KeyboardEvent) => ev.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
      previouslyFocused?.focus?.()
    }
  }, [isOpen, onClose])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ACID_BASE_CHEMICALS.filter((e) => {
      if (filter !== 'all' && e.section !== filter) return false
      if (filter === 'acids' && acidGroup !== 'all' && !e.typeLabel.startsWith(acidGroup)) return false
      if (filter === 'bases' && baseGroup !== 'all' && !e.typeLabel.startsWith(baseGroup)) return false
      if (filter === 'chemicals' && chemGroup !== 'all' && !e.typeLabel.startsWith(chemGroup)) return false
      if (!q) return true
      const haystack = [e.name, e.formula ?? 'mixture', e.typeLabel, e.where, e.what, e.uses]
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [filter, acidGroup, baseGroup, chemGroup, query])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-ink text-text"
      role="dialog"
      aria-modal="true"
      aria-label="Acids, Bases & Chemicals"
      data-fullscreen="true"
    >
      <header className="flex-none border-b border-line bg-panel/95 px-4 py-3 backdrop-blur sm:px-6">
        <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 text-xl font-bold text-text sm:text-2xl">
              <FlaskConical size={24} aria-hidden="true" className="flex-none text-accent" />
              Acids, Bases &amp; Chemicals
              <span className="hidden rounded-full border border-line bg-panel-2 px-2.5 py-0.5 text-xs font-bold text-muted sm:inline-flex">
                {ACID_BASE_CHEMICALS.length} entries
              </span>
            </h2>
            <p className="mt-0.5 hidden max-w-3xl text-sm text-muted md:block">
              Real chemicals from home, kitchen, farm and factory — in simple words. Pick a section,
              search, then tap any card for details. Mixtures like petrol honestly have no single formula.
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close Acids, Bases & Chemicals"
            className="inline-flex h-11 w-11 flex-none items-center justify-center rounded-lg border border-line text-text transition-colors hover:border-accent hover:bg-panel-2 focus-visible:outline-2 focus-visible:outline-accent"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div
        ref={scrollRef}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
        onScroll={(ev) => setShowTop(ev.currentTarget.scrollTop > 600)}
      >
        <div className="mx-auto w-full max-w-[1600px] px-4 pb-10 sm:px-6">
        {/* Simple pH scale for beginners */}
        <div className="mt-4 rounded-xl border border-line bg-panel p-3.5" aria-label="Simple pH scale">
          <div
            className="h-3 rounded-full"
            style={{
              background:
                'linear-gradient(to right, #f43f5e 0%, #fb923c 25%, #facc15 42%, #4ade80 50%, #38bdf8 65%, #818cf8 82%, #a78bfa 100%)',
            }}
            aria-hidden="true"
          />
          <div className="mt-1.5 flex justify-between text-[0.7rem] font-bold text-muted">
            <span>0 · Strong acid</span>
            <span>7 · Neutral (pure water)</span>
            <span>14 · Strong base</span>
          </div>
          <p className="mt-1 text-xs text-muted">
            pH below 7 = acid, above 7 = base. The exact pH depends on how concentrated (strong) the
            solution is, so cards give approximate ranges, not fake exact numbers.
          </p>
        </div>

        <p className="mt-3 rounded-lg border border-rose-400/40 bg-rose-400/10 p-3 text-xs leading-relaxed text-muted">
          <strong className="font-semibold text-text">Major known acids:</strong> chemistry mein hazaron
          organic acids hain — literally all acids list karna mumkin nahi. Ye section sab se mashhoor
          aur important acids ka hai (inorganic, organic, fatty, amino aur superacids).
          <strong className="font-semibold text-text"> Major known bases:</strong> isi tarah hazaron
          organic bases bhi hain — literally all bases list karna mumkin nahi. Bases section mein
          hydroxides, oxides/carbonates, amines, superbases aur amphoteric bases ke sab se mashhoor
          aur important naam hain.
          <strong className="font-semibold text-text"> Major known chemicals:</strong> sources ke
          mutabiq PubChem par approx. 119 million compounds aur CAS registry mein approx. 300
          million substances hain, aur market mein 350,000 se zyada registered chemicals hain —
          natural aur artificial, literally sab list karna mumkin nahi. Chemicals section mein har
          subject se sab se mashhoor aur important chemicals hain: salts/minerals, gases, fuels,
          metals/alloys, fertilizers, medicine, plastics, food, cleaning, industry/lab aur
          natural/body.
        </p>

        {/* Three big option cards */}
        <div className="mt-4 grid gap-3 sm:grid-cols-3" role="group" aria-label="Choose a section">
          {CHEMICAL_SECTIONS.map((section) => {
            const active = filter === section.id
            return (
              <button
                key={section.id}
                type="button"
                aria-pressed={active}
                aria-label={`${section.label}, ${countBySection(section.id)} items`}
                onClick={() => setFilter(active ? 'all' : section.id)}
                className={`rounded-xl border-2 bg-ink/40 p-4 text-left transition-colors ${SECTION_CARD[section.id]} ${
                  active ? SECTION_ACTIVE[section.id] : ''
                }`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-lg font-bold text-text">
                    <span className={`h-3 w-3 rounded-full ${SECTION_DOT[section.id]}`} aria-hidden="true" />
                    {section.label}
                  </span>
                  <span className="rounded-full border border-line bg-panel-2 px-2 py-0.5 text-xs font-bold text-text">
                    {countBySection(section.id)}
                  </span>
                </span>
                <span className="mt-1.5 block text-sm leading-relaxed text-muted">{section.meaning}</span>
                <span className="mt-2 block text-xs font-semibold text-accent">
                  {active ? 'Showing this section — tap to show all' : `Show ${section.label.toLowerCase()}`}
                </span>
              </button>
            )
          })}
        </div>

        <div className="sticky top-0 z-20 -mx-4 mt-4 border-b border-line/70 bg-ink/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-56 flex-1">
            <span className="sr-only">Search acids, bases and chemicals</span>
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={query}
              onChange={(ev) => setQuery(ev.target.value)}
              placeholder="Search name, formula or use — e.g. vinegar, NaOH, petrol"
              aria-label="Search acids, bases and chemicals"
              className="min-h-11 w-full rounded-lg border border-line bg-panel-2 pl-9 pr-3 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none"
            />
          </label>
          <button
            type="button"
            aria-pressed={filter === 'all'}
            onClick={() => setFilter('all')}
            className={`min-h-11 rounded-lg border px-3.5 text-sm font-bold transition-colors ${
              filter === 'all'
                ? 'border-accent bg-accent/15 text-accent'
                : 'border-line bg-panel-2 text-text hover:border-accent'
            }`}
          >
            Show all ({ACID_BASE_CHEMICALS.length})
          </button>
          {hasActiveFilter && (
            <button type="button" onClick={clearFilters} className="min-h-11 rounded-lg border border-line bg-panel-2 px-3.5 text-sm font-bold text-text transition-colors hover:border-accent">
              Clear filters
            </button>
          )}
        </div>

        {filter === 'bases' && (
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Base groups">
            {['all', 'Hydroxides', 'Oxides & carbonates', 'Amines & organic', 'Superbases', 'Amphoteric & special'].map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={baseGroup === g}
                onClick={() => setBaseGroup(g)}
                className={`min-h-9 rounded-full border px-3 text-xs font-bold transition-colors ${
                  baseGroup === g
                    ? 'border-violet-400 bg-violet-400/15 text-text'
                    : 'border-line bg-panel-2 text-muted hover:border-violet-400'
                }`}
              >
                {g === 'all' ? 'All bases' : g}
              </button>
            ))}
          </div>
        )}

        {filter === 'acids' && (
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Acid groups">
            {['all', 'Inorganic', 'Organic', 'Fatty acid', 'Amino acid', 'Superacid & special'].map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={acidGroup === g}
                onClick={() => setAcidGroup(g)}
                className={`min-h-9 rounded-full border px-3 text-xs font-bold transition-colors ${
                  acidGroup === g
                    ? 'border-rose-400 bg-rose-400/15 text-text'
                    : 'border-line bg-panel-2 text-muted hover:border-rose-400'
                }`}
              >
                {g === 'all' ? 'All acids' : g}
              </button>
            ))}
          </div>
        )}

        {filter === 'chemicals' && (
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Chemical groups">
            {['all', 'Salts & minerals', 'Gases', 'Fuels & energy', 'Metals & alloys/compounds', 'Fertilizers & agriculture', 'Medicine & health', 'Plastics & polymers', 'Food & kitchen', 'Cleaning & home', 'Industry & lab', 'Natural & body'].map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={chemGroup === g}
                onClick={() => setChemGroup(g)}
                className={`min-h-9 rounded-full border px-3 text-xs font-bold transition-colors ${
                  chemGroup === g
                    ? 'border-emerald-400 bg-emerald-400/15 text-text'
                    : 'border-line bg-panel-2 text-muted hover:border-emerald-400'
                }`}
              >
                {g === 'all' ? 'All chemicals' : g}
              </button>
            ))}
          </div>
        )}

        <p className="mt-3 text-xs text-muted" role="status">
          {`Showing ${visible.length} of ${ACID_BASE_CHEMICALS.length}${
            filter !== 'all'
              ? ` in ${CHEMICAL_SECTIONS.find((s) => s.id === filter)?.label ?? filter}`
              : ''
          }${query.trim() ? ` matching “${query.trim()}”` : ''}.`}
        </p>
        </div>

        {visible.length === 0 ? (
          <div className="mt-4 rounded-xl border border-warn/40 bg-warn/10 p-5 text-center">
            <p className="text-base font-bold text-text">Nothing matches your search.</p>
            <p className="mt-1 text-sm text-muted">Try a shorter word — for example “acid”, “NaOH” or “petrol” — or clear the filters.</p>
            <button type="button" onClick={clearFilters} className="mt-3 min-h-11 rounded-lg border border-accent bg-accent/15 px-4 text-sm font-bold text-accent">Clear search and filters</button>
          </div>
        ) : (
          <div className="mt-4 grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((entry) => (
              <ChemicalCard key={entry.id} entry={entry} />
            ))}
          </div>
        )}

        <p className="mt-6 border-t border-line/60 pt-3 text-xs leading-relaxed text-muted">
          General learning information only — not a safety data sheet (SDS). For real handling, always
          read the product label and official safety instructions.
        </p>
        </div>
      </div>
      {showTop && (
        <button
          type="button"
          aria-label="Back to top"
          onClick={() => scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
          className="absolute bottom-5 right-5 z-30 inline-flex h-11 w-11 items-center justify-center rounded-full border border-accent bg-panel text-accent shadow-xl transition-colors hover:bg-panel-2"
        >
          <ArrowUp size={20} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
