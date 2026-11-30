import { useEffect, useId, useMemo, useState } from 'react'
import { ArrowLeft, Atom, Flame, Minus, Plus, RotateCcw, Sparkles, Trash2, X, Zap } from 'lucide-react'
import { elements } from '../../data/index.ts'
import type { ElementRecord } from '../../domain/schema.ts'
import { analyzeReaction, type ReactantEntry } from '../../lib/reactionEngine.ts'

interface Props {
  isOpen: boolean
  onClose: () => void
}

const PRESET_RECIPES: readonly { label: string; items: readonly { sym: string; count: number }[] }[] = [
  { label: 'H₂O (Water)', items: [{ sym: 'H', count: 2 }, { sym: 'O', count: 1 }] },
  { label: 'NaCl (Table Salt)', items: [{ sym: 'Na', count: 1 }, { sym: 'Cl', count: 1 }] },
  { label: 'CO₂ (Carbon Dioxide)', items: [{ sym: 'C', count: 1 }, { sym: 'O', count: 2 }] },
  { label: 'NH₃ (Ammonia)', items: [{ sym: 'N', count: 1 }, { sym: 'H', count: 3 }] },
  { label: 'Fe₂O₃ (Rust)', items: [{ sym: 'Fe', count: 2 }, { sym: 'O', count: 3 }] },
  { label: 'H₂SO₄ (Acid)', items: [{ sym: 'H', count: 2 }, { sym: 'S', count: 1 }, { sym: 'O', count: 4 }] },
  { label: 'NaHCO₃ (Baking Soda)', items: [{ sym: 'Na', count: 1 }, { sym: 'H', count: 1 }, { sym: 'C', count: 1 }, { sym: 'O', count: 3 }] },
]

export function ReactionSynthesisModal({ isOpen, onClose }: Props) {
  const [reactants, setReactants] = useState<ReactantEntry[]>(() => {
    const na = elements.find((e) => e.symbol === 'Na')
    const cl = elements.find((e) => e.symbol === 'Cl')
    return na && cl ? [{ element: na, count: 1 }, { element: cl, count: 1 }] : []
  })
  const [activeStage, setActiveStage] = useState<number>(4)
  const headingId = useId()

  // Lock background body scroll while open
  useEffect(() => {
    if (!isOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [isOpen])

  // Escape to close
  useEffect(() => {
    if (!isOpen) return
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        ev.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  const analysis = useMemo(() => analyzeReaction(reactants), [reactants])

  if (!isOpen) return null

  const addElement = (el: ElementRecord) => {
    setReactants((prev) => {
      const existing = prev.find((r) => r.element.number === el.number)
      if (existing) {
        return prev.map((r) => (r.element.number === el.number ? { ...r, count: Math.min(24, r.count + 1) } : r))
      }
      if (prev.length >= 20) return prev
      return [...prev, { element: el, count: 1 }]
    })
    setActiveStage(4)
  }

  const updateCount = (z: number, delta: number) => {
    setReactants((prev) =>
      prev
        .map((r) => (r.element.number === z ? { ...r, count: r.count + delta } : r))
        .filter((r) => r.count > 0),
    )
  }

  const applyPreset = (items: readonly { sym: string; count: number }[]) => {
    const next: ReactantEntry[] = []
    for (const item of items) {
      const found = elements.find((e) => e.symbol === item.sym)
      if (found) next.push({ element: found, count: item.count })
    }
    setReactants(next)
    setActiveStage(4)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={headingId}
      className="fixed inset-0 z-50 flex flex-col bg-ink/96 text-text backdrop-blur-2xl overflow-y-auto"
    >
      {/* Top Bar */}
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-panel/95 px-4 py-3 sm:px-6 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back to Main Periodic Table"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-panel-2 px-3 text-sm font-semibold hover:border-emerald-400 hover:text-emerald-300"
          >
            <ArrowLeft size={18} aria-hidden="true" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2.5">
            <div className="grid h-10 w-10 place-items-center rounded-xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-300">
              <Atom size={21} aria-hidden="true" />
            </div>
            <div>
              <h1 id={headingId} className="text-lg font-bold leading-none sm:text-xl text-text">
                Multi-Element Bonding &amp; Reaction Lab
              </h1>
              <p className="mt-0.5 text-xs text-muted">
                Combine 2 to 20 elements (Solid, Liquid, Gas) &middot; Watch Electron Transfer, Ionization Energy &amp; Bonding Steps
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close Reaction Lab"
          className="grid h-11 w-11 place-items-center rounded-lg border border-line bg-panel hover:bg-panel-2"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </header>

      <main className="mx-auto w-full max-w-[1720px] flex-1 px-4 py-5 sm:px-6">
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_29rem] items-start gap-5">
          {/* LEFT: 18-Column Interactive Multi-Select Periodic Table */}
          <div className="min-w-0 space-y-4">
            {/* Quick Real-World Presets Bar */}
            <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-line/80 bg-panel/70 p-3 text-xs">
              <span className="font-bold text-emerald-300 mr-1 inline-flex items-center gap-1">
                <Sparkles size={13} aria-hidden="true" />
                <span>Quick Mixes:</span>
              </span>
              {PRESET_RECIPES.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => applyPreset(p.items)}
                  className="min-h-8 rounded-lg border border-emerald-500/30 bg-emerald-950/25 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-200 hover:border-emerald-400 hover:bg-emerald-500/20 transition"
                >
                  {p.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setReactants([])}
                className="ml-auto inline-flex min-h-8 items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-950/20 px-2.5 py-1 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 transition"
              >
                <RotateCcw size={12} aria-hidden="true" />
                <span>Clear ({reactants.length}/20)</span>
              </button>
            </div>

            <div className="rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-panel/90 via-ink/85 to-panel/90 p-3.5 sm:p-4 shadow-2xl overflow-x-auto">
              <div className="mb-2.5 flex items-center justify-between text-xs text-muted">
                <span>Click any elements below to add them into the Reaction Chamber (max 20 distinct elements)</span>
                <span className="font-mono text-emerald-300 font-bold">{reactants.length} / 20 Selected</span>
              </div>

              <div
                className="grid gap-1.5 min-w-[680px]"
                style={{ gridTemplateColumns: 'repeat(18, minmax(0, 1fr))' }}
              >
                {elements.map((el) => {
                  const selectedEntry = reactants.find((r) => r.element.number === el.number)
                  const blockStyle =
                    el.block === 's'
                      ? 'border-rose-500/35 border-t-2 border-t-rose-400 bg-rose-950/25'
                      : el.block === 'p'
                        ? 'border-emerald-500/35 border-t-2 border-t-emerald-400 bg-emerald-950/25'
                        : el.block === 'd'
                          ? 'border-sky-500/35 border-t-2 border-t-sky-400 bg-sky-950/25'
                          : 'border-purple-500/35 border-t-2 border-t-purple-400 bg-purple-950/25'

                  return (
                    <button
                      key={el.number}
                      type="button"
                      onClick={() => addElement(el)}
                      style={{ gridRow: el.position.row + 1, gridColumn: el.position.col + 1 }}
                      className={`group relative flex flex-col items-center justify-center rounded-lg border p-1 sm:p-1.5 text-center motion-safe:transition-all duration-150 hover:-translate-y-0.5 hover:scale-105 hover:border-emerald-300 hover:z-10 ${blockStyle} ${
                        selectedEntry
                          ? 'ring-2 ring-emerald-400 border-emerald-400 bg-emerald-500/25 shadow-[0_0_16px_rgba(16,185,129,0.45)]'
                          : ''
                      }`}
                    >
                      {selectedEntry && (
                        <span className="absolute -top-1.5 -right-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-emerald-400 px-1 font-mono text-[0.55rem] font-black text-slate-950 shadow">
                          {selectedEntry.count}
                        </span>
                      )}
                      <span className="font-mono text-[0.52rem] text-muted leading-none self-start">{el.number}</span>
                      <span className="mt-0.5 text-xs sm:text-sm font-extrabold text-text leading-tight">
                        {el.symbol}
                      </span>
                      <span className="hidden lg:block w-full truncate text-[0.48rem] text-muted leading-tight">
                        {el.name}
                      </span>
                    </button>
                  )
                })}
                <div
                  style={{ gridRow: 6, gridColumn: 3 }}
                  className="grid place-items-center rounded-lg border border-dashed border-purple-500/40 text-[0.6rem] font-mono text-purple-300"
                  aria-hidden="true"
                >
                  57–71
                </div>
                <div
                  style={{ gridRow: 7, gridColumn: 3 }}
                  className="grid place-items-center rounded-lg border border-dashed border-purple-500/40 text-[0.6rem] font-mono text-purple-300"
                  aria-hidden="true"
                >
                  89–103
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Reaction Chamber, Electron Transfer Visualizer & Step-by-Step Mechanism */}
          <aside
            aria-label="Reaction Chamber & Step-by-Step Mechanism"
            className="observatory-card rounded-2xl border border-emerald-500/35 bg-panel p-4 sm:p-5 shadow-2xl space-y-4"
          >
            {/* Selected Reactants Chips with + / - Count */}
            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-muted">
                  Reaction Chamber ({reactants.length} Elements)
                </h2>
              </div>
              {reactants.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {reactants.map((r) => (
                    <div
                      key={r.element.number}
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-ink/70 px-2 py-1 text-xs"
                    >
                      <span className="font-mono font-extrabold text-emerald-300">{r.element.symbol}</span>
                      <span className="text-[0.65rem] text-muted">({r.element.phase ?? 'Solid'})</span>
                      <button
                        type="button"
                        onClick={() => updateCount(r.element.number, -1)}
                        aria-label={`Decrease ${r.element.name} count`}
                        className="ml-1 grid h-5 w-5 place-items-center rounded bg-panel hover:text-emerald-300"
                      >
                        <Minus size={11} aria-hidden="true" />
                      </button>
                      <span className="font-mono font-bold text-text min-w-[1rem] text-center">{r.count}</span>
                      <button
                        type="button"
                        onClick={() => updateCount(r.element.number, 1)}
                        aria-label={`Increase ${r.element.name} count`}
                        className="grid h-5 w-5 place-items-center rounded bg-panel hover:text-emerald-300"
                      >
                        <Plus size={11} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateCount(r.element.number, -r.count)}
                        aria-label={`Remove ${r.element.name}`}
                        className="ml-0.5 text-muted hover:text-rose-400"
                      >
                        <Trash2 size={12} aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 rounded-lg border border-dashed border-line p-3 text-xs text-muted">
                  Click any 2 to 20 elements on the Periodic Table to combine them and watch how they bond.
                </p>
              )}
            </div>

            {/* Resulting Product Card */}
            <div className="rounded-xl border border-emerald-500/35 bg-gradient-to-br from-emerald-950/35 via-ink/80 to-ink/90 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-2xl font-extrabold text-emerald-300 tracking-wide">
                  {analysis.formula}
                </span>
                <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[0.68rem] font-extrabold uppercase text-emerald-200">
                  Product: {analysis.productPhase}
                </span>
              </div>
              <p className="mt-1 text-sm font-bold text-text">{analysis.productName}</p>
              <p className="mt-0.5 text-xs font-semibold text-sky-300">{analysis.bondType}</p>
            </div>

            {/* Animated Electron Transfer / Sharing Diagram (when 2+ reactants) */}
            {analysis.electronDonor && analysis.electronAcceptor && (
              <div className="rounded-xl border border-line/80 bg-ink/70 p-3">
                <div className="flex items-center justify-between text-xs pb-2 border-b border-line/50">
                  <span className="inline-flex items-center gap-1.5 font-bold text-text">
                    <Zap size={14} className="text-amber-400" aria-hidden="true" />
                    <span>Electron Flow &amp; Ionization</span>
                  </span>
                  {analysis.deltaElectronegativity !== null && (
                    <span className="font-mono text-[0.68rem] text-emerald-300 font-bold">
                      &Delta;&chi; = {analysis.deltaElectronegativity}
                    </span>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 text-center">
                  <div className="flex-1 rounded-lg border border-rose-500/30 bg-rose-950/20 p-2">
                    <span className="block font-mono text-lg font-extrabold text-rose-300">
                      {analysis.electronDonor.symbol}
                    </span>
                    <span className="block text-[0.65rem] text-muted">
                      Donates {analysis.electronDonor.electronsLost} e&minus;
                    </span>
                    <span className="block font-mono text-[0.62rem] text-rose-200 mt-0.5">
                      IE₁: {analysis.electronDonor.ie1 ?? '—'} kJ/mol
                    </span>
                  </div>

                  <div className="flex flex-col items-center px-1">
                    <span className="font-mono text-[0.62rem] font-bold text-amber-300">
                      {analysis.bondType.includes('Ionic') ? 'e⁻ Transfer →' : '⇄ e⁻ Shared'}
                    </span>
                    <div className="mt-1 flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-sky-400 motion-safe:animate-ping" />
                      <span className="h-0.5 w-8 bg-gradient-to-r from-rose-400 via-sky-400 to-emerald-400" />
                      <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    </div>
                  </div>

                  <div className="flex-1 rounded-lg border border-emerald-500/30 bg-emerald-950/20 p-2">
                    <span className="block font-mono text-lg font-extrabold text-emerald-300">
                      {analysis.electronAcceptor.symbol}
                    </span>
                    <span className="block text-[0.65rem] text-muted">
                      Gains/Pulls {analysis.electronAcceptor.electronsGained} e&minus;
                    </span>
                    <span className="block font-mono text-[0.62rem] text-emerald-200 mt-0.5">
                      EA: {analysis.electronAcceptor.ea ?? '—'} kJ/mol
                    </span>
                  </div>
                </div>

                <div className="mt-2.5 flex items-center justify-between rounded-lg bg-panel/70 px-2.5 py-1.5 text-[0.7rem]">
                  <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                    <Flame size={13} aria-hidden="true" />
                    {analysis.enthalpyNature}
                  </span>
                  <span className="font-mono text-muted">
                    Sum IE₁: {analysis.totalIonizationEnergyKjMol.toLocaleString('en-US')} kJ/mol
                  </span>
                </div>
              </div>
            )}

            {/* Step-by-Step Reaction Stages */}
            {analysis.stages.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
                  Step-by-Step Reaction Stages
                </h3>
                {analysis.stages.map((st) => {
                  const isHighlighted = activeStage === st.step
                  return (
                    <button
                      key={st.step}
                      type="button"
                      onClick={() => setActiveStage(st.step)}
                      className={`w-full rounded-xl border p-2.5 text-left transition ${
                        isHighlighted
                          ? 'border-emerald-400/60 bg-emerald-950/30 shadow-sm'
                          : 'border-line/70 bg-ink/45 hover:border-line'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-emerald-300">{st.title}</span>
                      </div>
                      <p className="mt-1 text-xs text-text/90 leading-relaxed">{st.description}</p>
                      <span className="mt-1 block font-mono text-[0.65rem] text-amber-300/90">
                        {st.energyNote}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          </aside>
        </div>
      </main>
    </div>
  )
}
