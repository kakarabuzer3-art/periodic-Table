import { useEffect, useId, useMemo, useState } from 'react'
import {
  AlertOctagon,
  ArrowLeft,
  Check,
  Dna,
  Filter,
  Flame,
  FlaskConical,
  HeartPulse,
  Info,
  Search,
  ShieldAlert,
  Sparkles,
  Trees,
  Utensils,
  X,
  Zap,
} from 'lucide-react'
import { EVERYDAY_FORMULAS } from '../../data/everydayFormulasData.ts'
import {
  BEGINNER_GLOSSARY,
  CHEM_CLASSES,
  FORMULA_CATEGORIES,
  type ChemClass,
  type FormulaCategory,
  type ReactionType,
} from '../../domain/formulas.ts'
import { InteractiveMolecule3D } from './InteractiveMolecule3D.tsx'

interface Props {
  isOpen: boolean
  onClose: () => void
}

const CATEGORY_ICONS: Record<FormulaCategory, typeof Utensils> = {
  'kitchen-food': Utensils,
  'health-medicine': HeartPulse,
  'cleaning-household': Sparkles,
  'nature-atmosphere': Trees,
  'industry-energy': Zap,
  biochemistry: Dna,
}

const REACTION_TYPE_STYLES: Record<ReactionType, { bg: string; text: string; border: string }> = {
  Synthesis: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/30' },
  Decomposition: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/30' },
  Neutralization: { bg: 'bg-sky-500/10', text: 'text-sky-400', border: 'border-sky-500/30' },
  Redox: { bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/30' },
  Combustion: { bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'border-rose-500/30' },
  Precipitation: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/30' },
  Biochemical: { bg: 'bg-teal-500/10', text: 'text-teal-400', border: 'border-teal-500/30' },
  Hydration: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/30' },
  Photochemical: { bg: 'bg-yellow-500/10', text: 'text-yellow-400', border: 'border-yellow-500/30' },
}

const FOUNDATION_PRIORITY: readonly string[] = [
  'water',
  'sodium-chloride',
  'carbon-dioxide',
  'methane',
  'baking-soda',
  'sucrose',
  'acetic-acid',
  'calcium-carbonate',
  'hydrogen-peroxide',
  'ethanol',
]

const PHASE_RANK: Record<'basic' | 'intermediate' | 'advanced', number> = {
  basic: 0,
  intermediate: 1,
  advanced: 2,
}

type DiscoveryFocus = 'progressive' | 'essentials' | 'hazards'

export function FormulasObservatoryModal({ isOpen, onClose }: Props) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<FormulaCategory | 'all'>('all')
  const [selectedSection, setSelectedSection] = useState<ChemClass | 'all'>('all')
  const [discoveryFocus, setDiscoveryFocus] = useState<DiscoveryFocus>('progressive')
  const [expandedReactions, setExpandedReactions] = useState<Record<string, boolean>>({
    water: true,
    'sodium-chloride': true,
    'baking-soda': true,
    bleach: true,
    ammonia: true,
  })
  const [showSafetyBanner, setShowSafetyBanner] = useState(true)

  const headingId = useId()

  // Filter & progressively sort formulas from simplest everyday compounds (H2O, NaCl, CO2) to complex ones
  const filteredFormulas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const filtered = EVERYDAY_FORMULAS.filter((f) => {
      if (discoveryFocus === 'essentials' && f.phase !== 'basic') {
        return false
      }
      if (discoveryFocus === 'hazards' && !f.hazardInfo) {
        return false
      }
      // Category filter
      if (selectedCategory !== 'all' && f.category !== selectedCategory) {
        return false
      }
      if (selectedSection !== 'all' && f.chemClass !== selectedSection) {
        return false
      }
      // Query filter
      if (q) {
        const matchesName = f.commonName.toLowerCase().includes(q)
        const matchesIupac = f.iupacName.toLowerCase().includes(q)
        const matchesFormula = f.formula.toLowerCase().includes(q)
        const matchesDesc = f.everydayDescription.toLowerCase().includes(q)
        const matchesElement = f.elements.some(
          (el) => el.symbol.toLowerCase() === q || el.name.toLowerCase().includes(q),
        )
        const matchesReaction = f.reactions.some(
          (rx) =>
            rx.name.toLowerCase().includes(q) ||
            rx.equation.toLowerCase().includes(q) ||
            rx.everydayRelevance.toLowerCase().includes(q),
        )
        const matchesHazard = f.hazardInfo?.dangerousMixings
          ? f.hazardInfo.dangerousMixings.some(
              (dm) =>
                dm.mixWith.toLowerCase().includes(q) ||
                dm.resultingHazard.toLowerCase().includes(q) ||
                dm.injuryOrDisease.toLowerCase().includes(q),
            )
          : false

        if (
          !matchesName &&
          !matchesIupac &&
          !matchesFormula &&
          !matchesDesc &&
          !matchesElement &&
          !matchesReaction &&
          !matchesHazard
        ) {
          return false
        }
      }
      return true
    })

    return [...filtered].sort((a, b) => {
      const aPri = FOUNDATION_PRIORITY.indexOf(a.id)
      const bPri = FOUNDATION_PRIORITY.indexOf(b.id)
      if (aPri !== -1 && bPri !== -1) return aPri - bPri
      if (aPri !== -1) return -1
      if (bPri !== -1) return 1

      const phaseDiff = PHASE_RANK[a.phase] - PHASE_RANK[b.phase]
      if (phaseDiff !== 0) return phaseDiff

      const aAtoms = a.elements.reduce((sum, el) => sum + el.count, 0)
      const bAtoms = b.elements.reduce((sum, el) => sum + el.count, 0)
      if (aAtoms !== bAtoms) return aAtoms - bAtoms

      return (a.molarMassGmol ?? Number.POSITIVE_INFINITY) - (b.molarMassGmol ?? Number.POSITIVE_INFINITY)
    })
  }, [searchQuery, selectedCategory, selectedSection, discoveryFocus])

  // Total reaction count in filtered list
  const totalReactionsCount = useMemo(() => {
    return filteredFormulas.reduce((acc, f) => acc + f.reactions.length, 0)
  }, [filteredFormulas])

  // Lock background body scroll while Observatory Modal is open (prevents double scrollbar)
  useEffect(() => {
    if (!isOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [isOpen])

  // ESC key listener to close
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const toggleReactionExpansion = (id: string) => {
    setExpandedReactions((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const resetFilters = () => {
    setSearchQuery('')
    setSelectedCategory('all')
    setSelectedSection('all')
    setDiscoveryFocus('progressive')
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Real World Chemistry"
      className="fixed inset-0 z-50 flex flex-col bg-ink/95 backdrop-blur-2xl text-text overflow-y-auto animate-in fade-in duration-200"
    >
      {/* Sticky Action Header */}
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-panel/95 px-4 py-3 sm:px-6 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Observatory"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-panel-2 px-3 text-sm font-semibold hover:border-accent hover:text-accent"
          >
            <ArrowLeft size={18} aria-hidden="true" />
            <span>Close Observatory</span>
          </button>

          <div className="flex items-center gap-2.5">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent/15 border border-accent/40 text-accent">
              <FlaskConical size={22} aria-hidden="true" />
            </div>
            <div>
              <h1 id={headingId} className="text-lg font-bold leading-none sm:text-xl text-text">
                Real World Chemistry
              </h1>
              <span className="text-xs text-muted">
                Acids, bases, salts, oxides and fuels in simple words &middot; Balanced equations &middot; Safety first
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="grid h-11 w-11 place-items-center rounded-lg border border-line bg-panel hover:bg-panel-2"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </header>

      {/* Main Observatory Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {/* Critical Household Mixing Safety Rules Card */}
        {showSafetyBanner && (
          <aside
            aria-label="Critical Household Chemical Mixing Safety Rules"
            className="mb-6 rounded-2xl border border-rose-500/40 bg-gradient-to-r from-rose-950/40 via-panel to-amber-950/30 p-5 shadow-xl relative"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-400 flex-none">
                  <ShieldAlert size={22} aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-rose-300 flex items-center gap-2">
                    <span>Critical Household Mixing Warnings &amp; Chemical Injury Prevention</span>
                    <span className="rounded bg-rose-500/20 border border-rose-500/40 px-2 py-0.5 text-[0.68rem] font-extrabold uppercase tracking-wider text-rose-400">
                      Life Safety Advisory
                    </span>
                  </h2>
                  <p className="mt-1 text-xs text-text/85 leading-relaxed">
                    Never mix household cleaning products together. Common cleaning chemicals react violently to produce lethal chemical-warfare grade toxic gases, severe lung edema, corneal blindness, and thermal splash explosions.
                  </p>

                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 p-3 text-xs">
                      <div className="font-bold text-rose-400">1. Bleach + Ammonia</div>
                      <div className="font-semibold text-text mt-0.5">&rarr; Lethal Chloramine Gas (NH₂Cl)</div>
                      <div className="text-muted text-[0.72rem] mt-1 leading-snug">
                        Destroys lung alveoli; causes acute toxic pulmonary edema and chemical pneumonia.
                      </div>
                    </div>

                    <div className="rounded-xl border border-amber-500/30 bg-amber-950/30 p-3 text-xs">
                      <div className="font-bold text-amber-400">2. Bleach + Vinegar / Acids</div>
                      <div className="font-semibold text-text mt-0.5">&rarr; Toxic Chlorine Gas (Cl₂)</div>
                      <div className="text-muted text-[0.72rem] mt-1 leading-snug">
                        Turns into hydrochloric acid inside moist lung tissue, triggering violent suffocation.
                      </div>
                    </div>

                    <div className="rounded-xl border border-purple-500/30 bg-purple-950/30 p-3 text-xs">
                      <div className="font-bold text-purple-400">3. Bleach + Rubbing Alcohol</div>
                      <div className="font-semibold text-text mt-0.5">&rarr; Toxic Chloroform (CHCl₃)</div>
                      <div className="text-muted text-[0.72rem] mt-1 leading-snug">
                        Causes sudden loss of consciousness, central nervous system shutdown, and liver injury.
                      </div>
                    </div>

                    <div className="rounded-xl border border-sky-500/30 bg-sky-950/30 p-3 text-xs">
                      <div className="font-bold text-sky-400">4. Peroxide + Vinegar</div>
                      <div className="font-semibold text-text mt-0.5">&rarr; Corrosive Peracetic Acid</div>
                      <div className="text-muted text-[0.72rem] mt-1 leading-snug">
                        Extremely aggressive oxidizer that burns skin and causes permanent corneal eye damage.
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowSafetyBanner(false)}
                aria-label="Dismiss safety banner"
                className="rounded p-1 text-muted hover:text-text"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          </aside>
        )}

        {/* Beginner sections: choose a type first */}
        <section aria-label="Real World Chemistry sections" className="mb-6">
          <h2 className="text-base font-bold text-text">Choose a section</h2>
          <p className="mt-1 text-xs text-muted">Chemicals are divided honestly: acids with acids, fuels with fuels. Fuels like petrol are mixtures, not one formula.</p>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {(Object.keys(CHEM_CLASSES) as ChemClass[]).map((key) => {
              const meta = CHEM_CLASSES[key]
              const count = EVERYDAY_FORMULAS.filter((f) => f.chemClass === key).length
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedSection(selectedSection === key ? 'all' : key)}
                  aria-label={`Section: ${meta.label}`}
                  aria-pressed={selectedSection === key}
                  className={`rounded-xl border p-3 text-left transition ${selectedSection === key ? 'border-accent bg-accent/15' : 'border-line bg-panel hover:border-accent/60'}`}
                >
                  <span className="flex items-center justify-between gap-2">
                    <strong className="text-sm text-text">{meta.label}</strong>
                    <span className="rounded-full bg-ink/60 px-2 py-0.5 text-[0.68rem] font-bold text-accent">{count}</span>
                  </span>
                  <span className="mt-1 block text-[0.72rem] leading-snug text-muted">{meta.beginnerLine}</span>
                </button>
              )
            })}
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Beginner glossary">
            {BEGINNER_GLOSSARY.map((g) => (
              <span key={g.term} className="rounded-lg border border-line bg-ink/40 px-2 py-1 text-[0.72rem] text-muted">
                <strong className="text-text">{g.term}:</strong> {g.meaning}
              </span>
            ))}
          </div>
          {selectedSection !== 'all' && (
            <p className="mt-3 text-xs font-semibold text-accent">
              Showing: {CHEM_CLASSES[selectedSection].label} ({filteredFormulas.length}){' '}
              <button type="button" onClick={() => setSelectedSection('all')} className="underline">show all sections</button>
            </p>
          )}
        </section>

        {/* Psychological Hero & Search Bar */}
        <section aria-label="Formula Explorer Controls" className="mb-6 rounded-2xl border border-line bg-panel p-5 shadow-lg">
          <div className="flex flex-col gap-4">
            {/* Search Input */}
            <div className="relative w-full">
              <Search
                size={18}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search compounds, formulas, hazards, reactions (e.g. H2O, Bleach, Chloramine, Ammonia, HCl)..."
                aria-label="Search real world chemicals and reactions"
                className="w-full rounded-xl border border-line bg-ink/50 py-3 pl-10 pr-10 text-sm font-medium text-text placeholder-muted transition focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search query"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-muted hover:text-text"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Guided Learning Focus Pills */}
            <div className="flex flex-wrap items-center gap-2 border-t border-line/60 pt-3">
              <span className="text-xs font-semibold text-muted flex items-center gap-1 mr-1">
                <Sparkles size={14} className="text-accent" aria-hidden="true" />
                <span>Explore Order:</span>
              </span>
              <button
                type="button"
                onClick={() => setDiscoveryFocus('progressive')}
                aria-pressed={discoveryFocus === 'progressive'}
                className={`min-h-[30px] rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  discoveryFocus === 'progressive'
                    ? 'bg-accent text-slate-950 shadow-sm font-bold'
                    : 'border border-line bg-ink/30 text-muted hover:text-text'
                }`}
              >
                All (Simple &rarr; Complex)
              </button>
              <button
                type="button"
                onClick={() => setDiscoveryFocus('essentials')}
                aria-pressed={discoveryFocus === 'essentials'}
                className={`min-h-[30px] rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  discoveryFocus === 'essentials'
                    ? 'bg-accent text-slate-950 shadow-sm font-bold'
                    : 'border border-line bg-ink/30 text-muted hover:text-text'
                }`}
              >
                Real World Essentials (H&#x2082;O, NaCl&hellip;)
              </button>
              <button
                type="button"
                onClick={() => setDiscoveryFocus('hazards')}
                aria-pressed={discoveryFocus === 'hazards'}
                className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  discoveryFocus === 'hazards'
                    ? 'bg-rose-500 text-white shadow-sm font-bold'
                    : 'border border-rose-500/30 bg-rose-950/20 text-rose-300 hover:bg-rose-950/40'
                }`}
              >
                <ShieldAlert size={13} aria-hidden="true" />
                <span>Safety &amp; Mixing Warnings</span>
              </button>
            </div>

            {/* Category Filter Pills & Summary */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line/60 pt-3">
              <div
                role="group"
                aria-label="Life category filters"
                className="flex flex-wrap items-center gap-1.5"
              >
                <span className="text-xs font-semibold text-muted flex items-center gap-1 mr-1">
                  <Filter size={14} aria-hidden="true" />
                  <span>Category:</span>
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  aria-pressed={selectedCategory === 'all'}
                  className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
                    selectedCategory === 'all'
                      ? 'bg-accent/20 border border-accent font-bold text-accent'
                      : 'border border-line bg-ink/30 text-muted hover:text-text'
                  }`}
                >
                  All Categories
                </button>
                {(Object.keys(FORMULA_CATEGORIES) as FormulaCategory[]).map((catKey) => {
                  const catMeta = FORMULA_CATEGORIES[catKey]
                  const IconComponent = CATEGORY_ICONS[catKey]
                  return (
                    <button
                      key={catKey}
                      type="button"
                      onClick={() => setSelectedCategory(catKey)}
                      aria-pressed={selectedCategory === catKey}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-medium transition ${
                        selectedCategory === catKey
                          ? 'bg-accent/20 border border-accent font-bold text-accent shadow-sm'
                          : 'border border-line bg-ink/30 text-muted hover:text-text'
                      }`}
                    >
                      <IconComponent size={13} aria-hidden="true" />
                      <span>{catMeta.label}</span>
                    </button>
                  )
                })}
              </div>

              {/* Status summary & reset */}
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-accent/10 border border-accent/30 px-3 py-1 text-xs font-semibold text-accent">
                  {filteredFormulas.length} Chemical Compounds &middot; {totalReactionsCount} Reactions
                </span>
                {(searchQuery || selectedCategory !== 'all' || selectedSection !== 'all' || discoveryFocus !== 'progressive') && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-xs font-medium text-warn hover:underline"
                  >
                    Reset filters
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Results Grid */}
        {filteredFormulas.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-line bg-panel p-12 text-center shadow-md">
            <FlaskConical size={48} className="text-muted/60" aria-hidden="true" />
            <h2 className="mt-4 text-lg font-bold text-text">No formulas matching your filters</h2>
            <p className="mt-1 max-w-md text-sm text-muted">
              We couldn’t find any real world chemicals matching &ldquo;{searchQuery}&rdquo;. Try
              clearing the search query or selecting &ldquo;All Categories&rdquo;.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-xl border border-accent bg-accent/15 px-4 py-2 text-xs font-bold text-accent hover:bg-accent/25"
            >
              Reset all search filters
            </button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {filteredFormulas.map((formula) => {
              const isExpanded = Boolean(expandedReactions[formula.id])
              const CatIcon = CATEGORY_ICONS[formula.category]
              const hasHazard = Boolean(formula.hazardInfo)

              return (
                <article
                  key={formula.id}
                  className="flex flex-col justify-between rounded-2xl border border-line bg-panel p-5 shadow-lg transition hover:border-line/80"
                >
                  <div>
                    {/* Top Meta Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/60 pb-3">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full border border-line bg-ink/50 px-2.5 py-0.5 text-xs text-muted">
                          <CatIcon size={12} aria-hidden="true" />
                          <span>{FORMULA_CATEGORIES[formula.category].label}</span>
                        </span>
                        <span className="inline-flex items-center rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 text-xs font-semibold text-accent">
                          {CHEM_CLASSES[formula.chemClass].label}
                        </span>
                        {formula.isMixture && (
                          <span className="inline-flex items-center rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                            Mixture
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="rounded bg-ink/60 border border-line px-2 py-0.5 font-mono text-[0.68rem] text-muted">
                          {formula.stateAt298K.toUpperCase()}
                        </span>
                      </div>
                    </div>

                    {/* Chemical Identity & Interactive 3D Molecule */}
                    <div className="mt-4 flex flex-col gap-4">
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex items-baseline gap-2">
                            <span className="font-mono text-3xl font-extrabold text-accent tracking-wide">
                              {formula.formulaFormatted}
                            </span>
                            <span className="font-mono text-xs text-muted">
                              {formula.molarMassGmol !== null
                                ? `(${formula.molarMassGmol} g/mol)`
                                : '(molar mass not applicable — mixture)'}
                            </span>
                          </div>
                          <h2 className="mt-1 text-xl font-bold text-text">{formula.commonName}</h2>
                          <p className="text-xs italic text-muted">{formula.iupacName}</p>
                        </div>
                      </div>

                      {formula.isMixture ? (
                        <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-3 text-xs leading-relaxed text-text/90">
                          <strong className="text-amber-300">Mixture — no single formula.</strong>{' '}
                          {formula.compositionNote}
                        </div>
                      ) : (
                        <InteractiveMolecule3D formula={formula} />
                      )}
                    </div>

                    {/* Real world description */}
                    <p className="mt-3 text-sm leading-relaxed text-text/90">
                      {formula.everydayDescription}
                    </p>

                    {/* Constituent Elements Badges */}
                    {formula.elements.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-semibold text-muted">Elements:</span>
                      {formula.elements.map((el) => (
                        <span
                          key={el.symbol}
                          className="inline-flex items-center gap-1 rounded-md border border-line bg-ink/60 px-2 py-0.5 text-xs text-text"
                        >
                          <strong className="font-mono text-accent">{el.symbol}</strong>
                          <span className="text-muted">
                            &times;{el.count} {el.name}
                          </span>
                        </span>
                      ))}
                    </div>
                    )}

                    {/* Detailed Chemical Hazard & Dangerous Mixing Advisory */}
                    {hasHazard && formula.hazardInfo && (
                      <div className="mt-4 rounded-xl border border-rose-500/35 bg-rose-950/20 p-4 shadow-inner">
                        <div className="flex items-center justify-between gap-2 border-b border-rose-500/20 pb-2">
                          <div className="flex items-center gap-2">
                            <AlertOctagon size={16} className="text-rose-400 flex-none" aria-hidden="true" />
                            <h3 className="text-xs font-bold uppercase tracking-wider text-rose-300">
                              Chemical Safety &amp; Dangerous Mixing Hazards
                            </h3>
                          </div>
                          <span
                            className={`rounded px-2 py-0.5 text-[0.65rem] font-black uppercase tracking-wider ${
                              formula.hazardInfo.severity === 'danger'
                                ? 'bg-rose-500/30 text-rose-300 border border-rose-500/50'
                                : 'bg-amber-500/25 text-amber-300 border border-amber-500/40'
                            }`}
                          >
                            {formula.hazardInfo.severity === 'danger' ? 'FATAL RISK' : 'HEALTH HAZARD'}
                          </span>
                        </div>

                        {/* Dangerous Mixing Combinations */}
                        {formula.hazardInfo.dangerousMixings && formula.hazardInfo.dangerousMixings.length > 0 && (
                          <div className="mt-3 space-y-2.5">
                            <span className="text-[0.7rem] font-bold uppercase tracking-wider text-muted">
                              Dangerous Combinations (Never Combine!):
                            </span>
                            {formula.hazardInfo.dangerousMixings.map((mix, idx) => (
                              <div
                                key={idx}
                                className="rounded-lg border border-rose-500/20 bg-ink/60 p-2.5 text-xs"
                              >
                                <div className="flex flex-wrap items-baseline justify-between gap-1">
                                  <span className="font-bold text-rose-300">
                                    Mix with: {mix.mixWith}
                                  </span>
                                  <span className="rounded bg-rose-500/15 px-2 py-0.5 font-mono text-[0.68rem] font-bold text-rose-400 border border-rose-500/30">
                                    {mix.resultingHazard}
                                  </span>
                                </div>
                                <div className="mt-1.5 text-text/90 text-[0.75rem] leading-relaxed">
                                  <strong className="text-rose-400">Mechanism of Harm: </strong>
                                  {mix.healthDamage}
                                </div>
                                <div className="mt-1 text-warn text-[0.75rem] leading-relaxed">
                                  <strong className="text-amber-400">Resulting Injury / Illness: </strong>
                                  {mix.injuryOrDisease}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Health Risks & Safe Handling */}
                        <div className="mt-3 grid gap-2 sm:grid-cols-2 text-[0.75rem] pt-2 border-t border-rose-500/20">
                          <div>
                            <span className="font-bold text-amber-300">Direct Health Risks:</span>
                            <p className="mt-0.5 text-text/80 leading-snug">
                              {formula.hazardInfo.healthRisks}
                            </p>
                          </div>
                          <div>
                            <span className="font-bold text-emerald-400">Safe Handling Protocol:</span>
                            <p className="mt-0.5 text-text/80 leading-snug">
                              {formula.hazardInfo.safeHandling}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Chemical Reactions Section */}
                  <div className="mt-5 border-t border-line/60 pt-4">
                    <div className="flex items-center justify-between">
                      <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent">
                        <Flame size={15} aria-hidden="true" />
                        <span>Reactions in Action ({formula.reactions.length})</span>
                      </h3>
                      <button
                        type="button"
                        onClick={() => toggleReactionExpansion(formula.id)}
                        aria-expanded={isExpanded}
                        className="text-xs font-semibold text-accent hover:underline"
                      >
                        {isExpanded ? 'Hide reactions' : 'Show balanced reactions'}
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="mt-3 space-y-3 animate-in fade-in duration-150">
                        {formula.reactions.map((rx) => {
                          const badge = REACTION_TYPE_STYLES[rx.type]
                          return (
                            <div
                              key={rx.id}
                              className="rounded-xl border border-line bg-ink/40 p-3.5 text-xs"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-1.5">
                                <span className="font-bold text-text text-sm">{rx.name}</span>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[0.68rem] font-bold border ${badge.bg} ${badge.text} ${badge.border}`}
                                >
                                  {rx.type}
                                </span>
                              </div>

                              {/* Balanced Equation Display */}
                              <div className="mt-2 rounded-lg border border-line bg-[#090f18] px-3 py-2 text-center font-mono font-bold text-sm text-accent tracking-wide overflow-x-auto">
                                {rx.equation}
                              </div>

                              {/* Conditions if present */}
                              {rx.conditions && (
                                <p className="mt-1.5 text-[0.72rem] text-muted italic">
                                  Conditions: {rx.conditions}
                                </p>
                              )}

                              {/* Plain-Language Explanation */}
                              <p className="mt-2 text-text/90 leading-relaxed">
                                {rx.plainExplanation}
                              </p>

                              {/* Everyday Relevance Callout */}
                              <div className="mt-2.5 flex items-start gap-1.5 rounded-lg border border-accent/20 bg-accent/5 p-2 text-text">
                                <Check size={14} className="mt-0.5 text-accent flex-none" aria-hidden="true" />
                                <div>
                                  <strong className="text-accent font-semibold">Real World Use: </strong>
                                  <span>{rx.everydayRelevance}</span>
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}

                    {/* Safety note / Fun fact */}
                    <div className="mt-3 space-y-1 text-xs">
                      {formula.safetyNote && (
                        <p className="text-amber-400 font-medium flex items-start gap-1">
                          <Info size={14} className="mt-0.5 flex-none text-amber-400" aria-hidden="true" />
                          <span>{formula.safetyNote}</span>
                        </p>
                      )}
                      <p className="text-muted italic">
                        <strong>Did you know?</strong> {formula.funFact}
                      </p>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}

        {/* Footer Return Action */}
        <div className="mt-8 flex justify-center pb-8">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-accent bg-accent px-6 text-base font-bold text-slate-950 shadow-lg hover:brightness-110"
          >
            <ArrowLeft size={18} aria-hidden="true" />
            <span>Return to Periodic Table Explorer</span>
          </button>
        </div>
      </main>
    </div>
  )
}
