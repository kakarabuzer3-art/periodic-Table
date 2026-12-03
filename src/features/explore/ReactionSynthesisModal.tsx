import { useEffect, useId, useMemo, useState } from 'react'
import { ArrowLeft, Atom, Flame, Minus, Plus, RotateCcw, ShieldAlert, Sparkles, Thermometer, Trash2, X, Zap } from 'lucide-react'
import { elements } from '../../data/index.ts'
import type { ElementRecord } from '../../domain/schema.ts'
import { analyzeReaction, type ReactantEntry } from '../../lib/reactionEngine.ts'
import { LAB_VIEWS, heatingNote, heatingRows, lowestIe1, type LabView } from '../../lib/reactionLab.ts'

interface Props {
  isOpen: boolean
  onClose: () => void
}

const MAX_ELEMENTS = 10

const PRESET_RECIPES: readonly { label: string; items: readonly { sym: string; count: number }[] }[] = [
  { label: 'H₂O (Water)', items: [{ sym: 'H', count: 2 }, { sym: 'O', count: 1 }] },
  { label: 'NaCl (Table Salt)', items: [{ sym: 'Na', count: 1 }, { sym: 'Cl', count: 1 }] },
  { label: 'CO₂ (Carbon Dioxide)', items: [{ sym: 'C', count: 1 }, { sym: 'O', count: 2 }] },
  { label: 'NH₃ (Ammonia)', items: [{ sym: 'N', count: 1 }, { sym: 'H', count: 3 }] },
  { label: 'Fe₂O₃ (Rust)', items: [{ sym: 'Fe', count: 2 }, { sym: 'O', count: 3 }] },
  { label: 'H₂SO₄ (Acid)', items: [{ sym: 'H', count: 2 }, { sym: 'S', count: 1 }, { sym: 'O', count: 4 }] },
  { label: 'NaHCO₃ (Baking Soda)', items: [{ sym: 'Na', count: 1 }, { sym: 'H', count: 1 }, { sym: 'C', count: 1 }, { sym: 'O', count: 3 }] },
]

const TEMP_PRESETS = [4, 77, 298, 1000, 3700, 6000]

export function ReactionSynthesisModal({ isOpen, onClose }: Props) {
  const [reactants, setReactants] = useState<ReactantEntry[]>(() => {
    const na = elements.find((e) => e.symbol === 'Na')
    const cl = elements.find((e) => e.symbol === 'Cl')
    return na && cl ? [{ element: na, count: 1 }, { element: cl, count: 1 }] : []
  })
  const [activeStage, setActiveStage] = useState<number>(4)
  const [labView, setLabView] = useState<LabView>('all')
  const [tempK, setTempK] = useState<number>(298)
  const headingId = useId()

  useEffect(() => {
    if (!isOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [isOpen])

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
  const heatRows = useMemo(() => heatingRows(reactants, tempK), [reactants, tempK])
  const heatNoteText = useMemo(() => heatingNote(tempK, lowestIe1(reactants)), [reactants, tempK])
  const ieSorted = useMemo(
    () =>
      [...analysis.perElement]
        .filter((r) => r.ie1KJPerMol !== null)
        .sort((a, b) => (a.ie1KJPerMol ?? 0) - (b.ie1KJPerMol ?? 0)),
    [analysis],
  )

  if (!isOpen) return null

  const show = (view: LabView): boolean => labView === 'all' || labView === view

  const addElement = (el: ElementRecord) => {
    setReactants((prev) => {
      const existing = prev.find((r) => r.element.number === el.number)
      if (existing) {
        return prev.map((r) => (r.element.number === el.number ? { ...r, count: Math.min(10, r.count + 1) } : r))
      }
      if (prev.length >= MAX_ELEMENTS) return prev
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
                Reaction Lab — v2
              </h1>
              <p className="mt-0.5 text-xs text-muted">
                Pick 2 to 10 elements. See, in simple words, how they bond, share electrons, and what they make.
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
          <div className="min-w-0 space-y-4">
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
                <span>Clear ({reactants.length}/{MAX_ELEMENTS})</span>
              </button>
            </div>

            <div className="rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-panel/90 via-ink/85 to-panel/90 p-3.5 sm:p-4 shadow-2xl overflow-x-auto">
              <div className="mb-2.5 flex items-center justify-between text-xs text-muted">
                <span>Click any elements below to add them into the Reaction Chamber (max {MAX_ELEMENTS} distinct elements)</span>
                <span className="font-mono text-emerald-300 font-bold">{reactants.length} / {MAX_ELEMENTS} Selected</span>
              </div>
              <div className="grid gap-1.5 min-w-[680px]" style={{ gridTemplateColumns: 'repeat(18, minmax(0, 1fr))' }}>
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
                        selectedEntry ? 'ring-2 ring-emerald-400 border-emerald-400 bg-emerald-500/25 shadow-[0_0_16px_rgba(16,185,129,0.45)]' : ''
                      }`}
                    >
                      {selectedEntry && (
                        <span className="absolute -top-1.5 -right-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-emerald-400 px-1 font-mono text-[0.55rem] font-black text-slate-950 shadow">
                          {selectedEntry.count}
                        </span>
                      )}
                      <span className="font-mono text-[0.52rem] text-muted leading-none self-start">{el.number}</span>
                      <span className="mt-0.5 text-xs sm:text-sm font-extrabold text-text leading-tight">{el.symbol}</span>
                      <span className="hidden lg:block w-full truncate text-[0.48rem] text-muted leading-tight">{el.name}</span>
                    </button>
                  )
                })}
                <div style={{ gridRow: 6, gridColumn: 3 }} className="grid place-items-center rounded-lg border border-dashed border-purple-500/40 text-[0.6rem] font-mono text-purple-300" aria-hidden="true">
                  57–71
                </div>
                <div style={{ gridRow: 7, gridColumn: 3 }} className="grid place-items-center rounded-lg border border-dashed border-purple-500/40 text-[0.6rem] font-mono text-purple-300" aria-hidden="true">
                  89–103
                </div>
              </div>
            </div>
          </div>

          <aside aria-label="Reaction Chamber & Step-by-Step Mechanism" className="observatory-card rounded-2xl border border-emerald-500/35 bg-panel p-4 sm:p-5 shadow-2xl space-y-4">
            <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/25 p-3.5">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">In simple words</p>
              <p className="mt-1 text-sm leading-relaxed text-text">{analysis.simpleSummary}</p>
            </div>

            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-muted">What do you want to see first?</h2>
              <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="What to see first">
                {LAB_VIEWS.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    aria-pressed={labView === v.id}
                    title={v.simple}
                    onClick={() => setLabView(v.id)}
                    className={`min-h-9 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                      labView === v.id ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200' : 'border-line bg-panel-2 text-text hover:border-emerald-400/50'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-muted">Reaction Chamber ({reactants.length} Elements)</h2>
              </div>
              {reactants.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {reactants.map((r) => (
                    <div key={r.element.number} className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-ink/70 px-2 py-1 text-xs">
                      <span className="font-mono font-extrabold text-emerald-300">{r.element.symbol}</span>
                      <span className="text-[0.65rem] text-muted">({r.element.phase ?? 'Unknown'})</span>
                      <button type="button" onClick={() => updateCount(r.element.number, -1)} aria-label={`Decrease ${r.element.name} count`} className="ml-1 grid h-5 w-5 place-items-center rounded bg-panel hover:text-emerald-300">
                        <Minus size={11} aria-hidden="true" />
                      </button>
                      <span className="font-mono font-bold text-text min-w-[1rem] text-center">{r.count}</span>
                      <button type="button" onClick={() => updateCount(r.element.number, 1)} aria-label={`Increase ${r.element.name} count`} className="grid h-5 w-5 place-items-center rounded bg-panel hover:text-emerald-300">
                        <Plus size={11} aria-hidden="true" />
                      </button>
                      <button type="button" onClick={() => updateCount(r.element.number, -r.count)} aria-label={`Remove ${r.element.name}`} className="ml-0.5 text-muted hover:text-rose-400">
                        <Trash2 size={12} aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 rounded-lg border border-dashed border-line p-3 text-xs text-muted">Click any 2 to 10 elements on the Periodic Table to combine them and watch how they bond.</p>
              )}
            </div>

            <div className="rounded-xl border border-emerald-500/35 bg-gradient-to-br from-emerald-950/35 via-ink/80 to-ink/90 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-2xl font-extrabold text-emerald-300 tracking-wide">{analysis.formula}</span>
                <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[0.68rem] font-extrabold uppercase text-emerald-200">Product: {analysis.productPhase}</span>
              </div>
              <p className="mt-1 text-sm font-bold text-text">{analysis.productName}</p>
              <p className="mt-0.5 text-xs font-semibold text-sky-300">{analysis.bondType}</p>
              <p className="mt-1 text-xs text-muted">{analysis.isKnown ? 'Well-known reaction — checked in this lab.' : 'Not a well-known reaction — name and safety are not verified.'}</p>
            </div>

            {show('bonding') && analysis.electronDonor && analysis.electronAcceptor && (
              <div className="rounded-xl border border-line/80 bg-ink/70 p-3">
                <div className="flex items-center justify-between text-xs pb-2 border-b border-line/50">
                  <span className="inline-flex items-center gap-1.5 font-bold text-text">
                    <Zap size={14} className="text-amber-400" aria-hidden="true" />
                    <span>Bonding — how do they hold together?</span>
                  </span>
                  {analysis.deltaElectronegativity !== null && (
                    <span className="font-mono text-[0.68rem] text-emerald-300 font-bold">Δχ = {analysis.deltaElectronegativity}</span>
                  )}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted">{analysis.bondRule} Think of electronegativity as “how hard an atom pulls on shared electrons”. A big difference means one atom pulls the electron away. A small difference means they share it.</p>
                <div className="mt-3 flex items-center justify-between gap-2 text-center">
                  <div className="flex-1 rounded-lg border border-rose-500/30 bg-rose-950/20 p-2">
                    <span className="block font-mono text-lg font-extrabold text-rose-300">{analysis.electronDonor.symbol}</span>
                    <span className="block text-[0.65rem] text-muted">Donates {analysis.electronDonor.electronsLost} e−</span>
                    <span className="block font-mono text-[0.62rem] text-rose-200 mt-0.5">IE₁: {analysis.electronDonor.ie1 ?? '—'} kJ/mol</span>
                  </div>
                  <div className="flex flex-col items-center px-1">
                    <span className="font-mono text-[0.62rem] font-bold text-amber-300">{analysis.bondType.includes('Ionic') ? 'e⁻ Transfer →' : '⇄ e⁻ Shared'}</span>
                    <div className="mt-1 flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-sky-400 motion-safe:animate-ping" />
                      <span className="h-0.5 w-8 bg-gradient-to-r from-rose-400 via-sky-400 to-emerald-400" />
                      <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    </div>
                  </div>
                  <div className="flex-1 rounded-lg border border-emerald-500/30 bg-emerald-950/20 p-2">
                    <span className="block font-mono text-lg font-extrabold text-emerald-300">{analysis.electronAcceptor.symbol}</span>
                    <span className="block text-[0.65rem] text-muted">Gains/Pulls {analysis.electronAcceptor.electronsGained} e−</span>
                    <span className="block font-mono text-[0.62rem] text-emerald-200 mt-0.5">EA: {analysis.electronAcceptor.ea ?? '—'} kJ/mol</span>
                  </div>
                </div>
                <div className="mt-2.5 flex items-center justify-between rounded-lg bg-panel/70 px-2.5 py-1.5 text-[0.7rem]">
                  <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                    <Flame size={13} aria-hidden="true" />
                    {analysis.enthalpyNature}
                  </span>
                  <span className="font-mono text-muted">Sum IE₁: {analysis.totalIonizationEnergyKjMol.toLocaleString('en-US')} kJ/mol</span>
                </div>
              </div>
            )}

            {show('electrons') && analysis.perElement.length > 0 && (
              <div className="rounded-xl border border-line/80 bg-ink/70 p-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted">Electrons — who gives, who takes?</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">An electron is a tiny negative part of an atom. “Lose” means the atom gives one away and becomes positive. “Gain” means it takes one and becomes negative. Only the outer electrons — the valence electrons — take part in bonding.</p>
                <div className="mt-2 space-y-1.5">
                  {analysis.perElement.map((row) => (
                    <div key={row.symbol} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-panel/70 px-2.5 py-2 text-xs">
                      <span className="font-mono font-extrabold text-text">{row.symbol} · {row.name} ×{row.count}</span>
                      <span className="text-muted">Outer electrons: {row.valenceElectrons} · Room state: {row.phaseAtRoom ?? 'Unknown'}</span>
                      <span className="font-mono text-muted">EN {row.electronegativity ?? '—'} · IE₁ {row.ie1KJPerMol ?? '—'} · EA {row.electronAffinityKJPerMol ?? '—'}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {show('ionization') && analysis.perElement.length > 0 && (
              <div className="rounded-xl border border-line/80 bg-ink/70 p-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted">Ionization Energy — how hard is it to pull an electron off?</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">Ionization energy is the energy you must give to pull one electron off an atom. A small number means the electron comes off easily. A big number means it holds on tight. The easiest atom here is at the top.</p>
                <div className="mt-2 space-y-1.5">
                  {ieSorted.map((row) => (
                    <div key={row.symbol} className="flex items-center justify-between gap-2 rounded-lg bg-panel/70 px-2.5 py-2 text-xs">
                      <span className="font-mono font-extrabold text-text">{row.symbol}</span>
                      <span className="font-mono text-muted">{row.ie1KJPerMol} kJ/mol</span>
                    </div>
                  ))}
                  {ieSorted.length === 0 && <p className="text-xs text-muted">No ionization energy in the dataset for these elements.</p>}
                </div>
                <p className="mt-2 text-xs text-muted">Total for all selected atoms: <span className="font-mono text-text">{analysis.totalIonizationEnergyKjMol.toLocaleString('en-US')} kJ/mol</span></p>
              </div>
            )}

            {show('heating') && (
              <div className="rounded-xl border border-line/80 bg-ink/70 p-3">
                <h3 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted">
                  <Thermometer size={14} className="text-amber-400" aria-hidden="true" />
                  <span>Heating &amp; Temperature</span>
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">Move the slider. Heat makes atoms move faster. An element melts when it passes its melting point, and boils when it passes its boiling point. The product itself has no melting or boiling point in this lab, so its phase at this temperature is Unknown.</p>
                <label htmlFor="lab-temp" className="mt-2 block text-xs font-semibold text-text">Temperature: {tempK} K ({Math.round(tempK - 273.15)} °C)</label>
                <input id="lab-temp" type="range" min={0} max={6000} step={1} value={tempK} onChange={(e) => setTempK(Number(e.target.value))} className="mt-1 w-full" aria-label="Temperature in kelvin" />
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {TEMP_PRESETS.map((k) => (
                    <button key={k} type="button" onClick={() => setTempK(k)} aria-pressed={tempK === k} className={`min-h-7 rounded-lg border px-2 py-0.5 font-mono text-[0.68rem] font-bold ${tempK === k ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200' : 'border-line bg-panel-2 text-text'}`}>
                      {k} K
                    </button>
                  ))}
                </div>
                <div className="mt-2 space-y-1.5">
                  {heatRows.map((row) => (
                    <div key={row.symbol} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-panel/70 px-2.5 py-2 text-xs">
                      <span className="font-mono font-extrabold text-text">{row.symbol} · {row.name}</span>
                      <span className="text-muted">At {tempK} K: <span className="font-semibold text-text">{row.phase}</span>{row.estimated ? ' (estimated)' : ''}</span>
                      <span className="font-mono text-muted">Melts {row.meltingPointK ?? '—'} K · Boils {row.boilingPointK ?? '—'} K</span>
                    </div>
                  ))}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted">{heatNoteText}</p>
              </div>
            )}

            {show('product') && (
              <div className="rounded-xl border border-line/80 bg-ink/70 p-3">
                <h3 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted">
                  <ShieldAlert size={14} className="text-amber-400" aria-hidden="true" />
                  <span>Product &amp; Safety — what is made?</span>
                </h3>
                <p className="mt-2 text-sm font-bold text-text">{analysis.formula} — {analysis.productName}</p>
                <p className="text-xs text-muted">Phase: {analysis.productPhase} · {analysis.isKnown ? 'Well-known reaction' : 'Not verified'}</p>
                <p className="mt-2 text-xs leading-relaxed text-text"><span className="font-semibold">Has this happened in the real world? </span>{analysis.productSafety.realWorld}</p>
                <p className="mt-1 text-xs leading-relaxed text-text"><span className="font-semibold">Safety: </span>{analysis.productSafety.safety}</p>
                <p className="mt-1 text-xs leading-relaxed text-text"><span className="font-semibold">pH: </span>{analysis.productSafety.ph}</p>
                <p className="mt-2 text-xs text-muted">This is a learning screen, not a real lab. Never mix chemicals because a screen showed a formula.</p>
              </div>
            )}

            {analysis.stages.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted">Step-by-Step Reaction Stages</h3>
                {analysis.stages.map((st) => {
                  const isHighlighted = activeStage === st.step
                  return (
                    <button
                      key={st.step}
                      type="button"
                      onClick={() => setActiveStage(st.step)}
                      className={`w-full rounded-xl border p-2.5 text-left transition ${isHighlighted ? 'border-emerald-400/60 bg-emerald-950/30 shadow-sm' : 'border-line/70 bg-ink/45 hover:border-line'}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-text">Step {st.step}: {st.title}</span>
                        <span className="font-mono text-[0.62rem] text-muted">{st.energyNote}</span>
                      </div>
                      {isHighlighted && <p className="mt-1 text-xs leading-relaxed text-muted">{st.description}</p>}
                    </button>
                  )
                })}
              </div>
            )}

            <div className="rounded-xl border border-dashed border-line p-3">
              <button type="button" disabled className="w-full min-h-10 rounded-lg border border-line bg-panel-2 px-3 text-xs font-bold text-muted cursor-not-allowed" aria-disabled="true">
                Live Testing — coming in Phase 2
              </button>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">Live Testing is not built yet. In Phase 2 it will be a separate button where you can watch a test. For now, use the sections above. Do not try real experiments from this screen.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
