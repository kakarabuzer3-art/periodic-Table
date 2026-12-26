import { lazy, memo, Suspense, useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties } from 'react'
import {
  ArrowLeft,
  Atom,
  Flame,
  Minus,
  Plus,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Thermometer,
  Trash2,
  X,
  Zap,
} from 'lucide-react'
import { elements } from '../../data/index.ts'
import type { ElementRecord } from '../../domain/schema.ts'
import { analyzeReaction, type ReactantEntry } from '../../lib/reactionEngine.ts'
import {
  LAB_VIEWS,
  heatEnergyKJPerMol,
  heatingNote,
  heatingRows,
  lowestIe1,
  type LabView,
} from '../../lib/reactionLab.ts'
import { useFocusTrap } from '../../hooks/useFocusTrap.ts'
import { DigitalScale } from './DigitalScale.tsx'
import { EquationBalancerPanel } from './EquationBalancerPanel.tsx'
import { RealWorldPanel } from './RealWorldPanel.tsx'
import { RotateZoomControls, RotatableView, isSideways, nextRotateDeg, zoomIn, zoomOut } from './RotateZoom.tsx'

/**
 * Phase 2 (v5) — the full-screen 3D lab is lazy-loaded: Three.js is
 * fetched ONLY when the user opens Live Testing, so the main lab
 * stays exactly as fast as v4.1.
 */
const Phase2FullScreen = lazy(() =>
  import('./Phase2FullScreen.tsx').then((m) => ({ default: m.Phase2FullScreen })),
)

/**
 * Reaction Lab v4 — what changed from v3, and why:
 *
 * 1. DIGITAL SCALE (tarazo) in the Burner / Heating section. See
 *    DigitalScale.tsx + scale.ts. mass = mol x molar mass, in mol,
 *    mmol, g, kg, mg, lb, oz. Product mass only for the 12 known
 *    reactions, at the recipe ratio — otherwise "Not known".
 * 2. NO 2D ANIMATION in the main view. BondCanvas is NOT rendered
 *    here any more (the file is kept in the repo for Phase 2).
 *    The playing/speed/replay/reduced-motion state is removed too
 *    — dead state would fail noUnusedLocals. The animation now
 *    lives in the full-screen 3D lab (Phase 2, v5), with its own
 *    working controls inside it.
 * 3. PICKER BACK IN PERIODIC-TABLE SHAPE. 18 columns, group/period
 *    layout from el.position.row/col, lanthanide/actinide rows below.
 *    The v3 blank-picker fix is KEPT: no min-w, no overflow-x-auto,
 *    no gradient/backdrop-blur, solid bg-panel/bg-ink. The 18
 *    columns fit without horizontal scroll by responsive scaling
 *    (tiny tiles on phones, full tiles on desktop) and a zoom that
 *    uses width compensation instead of a scroll trap.
 * 4. ROTATE / ZOOM on the scale display and on the picker, with the
 *    same settings (shared RotateZoomControls).
 *
 * v5 — PHASE 2, FULL-SCREEN 3D LAB. The Phase 2 box below now has
 * ONE button only (the old Play/Pause, Replay, Speed and "coming in
 * Phase 2" buttons are gone). That one button opens Phase2FullScreen
 * — a full-screen 3D lab, lazy-loaded so Three.js is fetched only
 * when it opens. Every selected element (1 to 10) gets a 3D atom:
 * nucleus of protons (red) + neutrons (grey), electron shells as
 * rings, blue electrons that orbit. Bonding comes from
 * buildAnimation(), the same source as v3.
 *
 * v6 — PHASE 2, SECTION-WISE. The full-screen lab now has a section
 * bar (All, Bonding, Shells, Electrons, Ionization Energy). Each
 * section shows only its own 3D layer + aside panel; All turns all
 * four on. Nothing else in this modal changed — only this header
 * (v6) and the comment above.
 *
 * v6.1 — SIMPLER + SLOW ZOOM (see Phase2FullScreen / Phase2Scene /
 * phase2Sections / phase2). Nothing else in this modal changed —
 * only this header (v6.1) and the comment above.
 *
 * v6.2 — VIEW METHODS (see Phase2FullScreen / Phase2Scene /
 * phase2Views / phase2Sections). The full-screen lab now has a View
 * selector — Bohr, Orbital, Cloud, Lewis Dots — so the same atoms
 * can be seen four ways. Nothing else in this modal changed — only
 * this header (v6.2) and the comment above.
 *
 * reactionEngine.ts is UNCHANGED. All numbers come from the bundled
 * dataset only. Simple English everywhere, beginner-first.
 */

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

const BLOCK_STYLE: Record<string, string> = {
  s: 'border-rose-500/40 bg-rose-950/30',
  p: 'border-emerald-500/40 bg-emerald-950/30',
  d: 'border-sky-500/40 bg-sky-950/30',
  f: 'border-purple-500/40 bg-purple-950/30',
}

/* ------------------------------------------------------------------ */
/* Table-shape picker tile — memoized, and placed by position.         */
/* The tile itself is small on purpose: on a phone the 18-column      */
/* table only fits if each tile shows its symbol and number, with     */
/* the name hidden below `sm`. On desktop the name appears.           */
/* The tile NEVER decides its own position — the grids below place    */
/* it with gridRow/gridColumn from el.position, exactly like a        */
/* printed periodic table.                                            */
/* ------------------------------------------------------------------ */
interface TileProps {
  el: ElementRecord
  tabbable: boolean
  onFocusTile: (z: number) => void
  selectedCount: number
  onAdd: (el: ElementRecord) => void
  style: CSSProperties
}

const TableTile = memo(function TableTile({ el, tabbable, onFocusTile, selectedCount, onAdd, style }: TileProps) {
  return (
    <button
      type="button"
      style={style}
      tabIndex={tabbable ? 0 : -1}
      data-z={el.number}
      onFocus={() => onFocusTile(el.number)}
      onClick={() => onAdd(el)}
      aria-pressed={selectedCount > 0}
      aria-label={`${el.number} ${el.name} (${el.symbol})${selectedCount > 0 ? `, selected ${selectedCount}` : ''}`}
      className={`relative flex min-h-9 flex-col items-center justify-center rounded-md border px-0.5 py-1 text-center transition-colors hover:border-emerald-300 sm:min-h-12 sm:rounded-lg sm:py-1.5 ${
        BLOCK_STYLE[el.block] ?? 'border-line bg-panel-2'
      } ${selectedCount > 0 ? 'ring-2 ring-emerald-400' : ''}`}
    >
      {selectedCount > 0 && (
        <span className="absolute -top-1.5 -right-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-emerald-400 px-1 font-mono text-[0.55rem] font-black text-slate-950">
          {selectedCount}
        </span>
      )}
      <span className="font-mono text-[0.5rem] leading-none text-muted sm:text-[0.55rem]">{el.number}</span>
      <span className="mt-0.5 text-[0.68rem] font-extrabold leading-tight text-text sm:text-sm">{el.symbol}</span>
      <span className="hidden w-full truncate text-[0.55rem] leading-tight text-muted sm:block">{el.name}</span>
    </button>
  )
})

/* ------------------------------------------------------------------ */
/* Periodic-table-shape picker.                                        */
/*                                                                     */
/* Main grid: rows 1-7, cols 1-18, placed from el.position.           */
/* Then a labelled gap, then the two f-rows below (row 9 lanthanoid,  */
/* row 10 actinoid, cols 3-17), each with a clear label.               */
/*                                                                     */
/* The v3 fix is kept on purpose: NO min-w, NO overflow-x-auto, NO    */
/* gradient / backdrop-blur, solid bg-panel. The 18 columns fit       */
/* because the grid is repeat(18, minmax(0, 1fr)) and the tiles       */
/* shrink on narrow screens — nothing is ever painted off-screen.    */
/* Zoom uses the same width-compensation trick as the scale, so       */
/* zooming in never creates a horizontal-scroll trap.                 */
/* ------------------------------------------------------------------ */
function TablePicker({
  selectedCounts,
  onAdd,
  selectedTotal,
}: {
  selectedCounts: ReadonlyMap<number, number>
  onAdd: (el: ElementRecord) => void
  selectedTotal: number
}) {
  const [focusZ, setFocusZ] = useState(1)
  const [rotateDeg, setRotateDeg] = useState(0)
  const [zoom, setZoom] = useState(1)

  const main = useMemo(() => elements.filter((el) => el.position.section === 'main'), [])
  const lanthanoids = useMemo(() => elements.filter((el) => el.position.section === 'lanthanoid'), [])
  const actinoids = useMemo(() => elements.filter((el) => el.position.section === 'actinoid'), [])

  const renderTiles = (list: readonly ElementRecord[], rowOffset: number) =>
    list.map((el) => (
      <TableTile
        key={el.number}
        el={el}
        tabbable={focusZ === el.number}
        onFocusTile={setFocusZ}
        selectedCount={selectedCounts.get(el.number) ?? 0}
        onAdd={onAdd}
        style={{ gridRow: el.position.row - rowOffset, gridColumn: el.position.col }}
      />
    ))

  return (
    <section aria-label="Step 1 — pick elements. Use arrow keys to move between elements."
      onKeyDown={(ev) => {
        const delta = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : ev.key === 'ArrowDown' ? 18 : ev.key === 'ArrowUp' ? -18 : 0
        if (!delta || ev.altKey || ev.ctrlKey || ev.metaKey) return
        const next = Math.min(118, Math.max(1, focusZ + delta))
        ev.preventDefault(); setFocusZ(next)
        const grid = ev.currentTarget; requestAnimationFrame(() => grid.querySelector<HTMLElement>(`[data-z="${next}"]`)?.focus())
      }} className="rounded-2xl border border-emerald-500/25 bg-panel p-3.5 sm:p-4">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
        <span>
          <span className="font-bold text-text">Step 1 — Pick 2 to 10 elements.</span> This is the periodic table
          itself: rows are periods, columns are groups. Click any tile to add it.
        </span>
        <span className="font-mono font-bold text-emerald-300">
          {selectedTotal} / {MAX_ELEMENTS} Selected
        </span>
      </div>

      <RotateZoomControls
        label="Table view"
        rotateDeg={rotateDeg}
        zoom={zoom}
        onRotate={() => setRotateDeg((d) => nextRotateDeg(d))}
        onZoomIn={() => setZoom((z) => zoomIn(z))}
        onZoomOut={() => setZoom((z) => zoomOut(z))}
        onReset={() => {
          setRotateDeg(0)
          setZoom(1)
        }}
      />

      {/* v4.1: RotatableView reserves the rotated height, so a 90° table
          can never paint over the controls above it (the v4 bug). */}
      <RotatableView rotateDeg={rotateDeg} zoom={zoom} label="Periodic table picker" className="mt-2.5">
        {/* Main table: periods 1-7, groups 1-18 */}
        <div
          className="grid gap-1"
          style={{ gridTemplateColumns: 'repeat(18, minmax(0, 1fr))' }}
          role="group"
          aria-label="Periodic table, main rows"
        >
          {renderTiles(main, 0)}
        </div>

        <p className="mt-2 text-[0.65rem] text-muted">
          The two rows below sit under the main table, as in a printed periodic table. Rotate and zoom only turn this
          table — they never change the elements you picked.
        </p>

        {/* Lanthanides */}
        <p className="mt-2 text-[0.65rem] font-bold uppercase tracking-wider text-purple-300">Lanthanides (La–Lu)</p>
        <div
          className="mt-1 grid gap-1"
          style={{ gridTemplateColumns: 'repeat(18, minmax(0, 1fr))' }}
          role="group"
          aria-label="Lanthanides"
        >
          {renderTiles(lanthanoids, 8)}
        </div>

        {/* Actinides */}
        <p className="mt-2 text-[0.65rem] font-bold uppercase tracking-wider text-purple-300">Actinides (Ac–Lr)</p>
        <div
          className="mt-1 grid gap-1"
          style={{ gridTemplateColumns: 'repeat(18, minmax(0, 1fr))' }}
          role="group"
          aria-label="Actinides"
        >
          {renderTiles(actinoids, 8)}
        </div>
      </RotatableView>

      {/* Second Reset, below the view: reachable even if the top controls
          were ever covered again, and it explains the sideways reading. */}
      {isSideways(rotateDeg) && (
        <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-amber-300">
          <span>The table is sideways at {rotateDeg}° — the symbols read sideways.</span>
          <button
            type="button"
            onClick={() => {
              setRotateDeg(0)
              setZoom(1)
            }}
            className="inline-flex min-h-8 items-center rounded-lg border border-line bg-panel-2 px-2.5 text-xs font-semibold text-text hover:border-emerald-400"
          >
            Reset view
          </button>
        </p>
      )}

      <p className="mt-2 text-xs text-muted">
        Tip: on a phone the tiles are small so all 18 columns fit on one screen — tap a tile to add it, then zoom in
        with the buttons above if you want it bigger.
      </p>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Heating + Burner panel — owns its own temperature state AND the     */
/* Digital Scale. Moving the slider re-renders ONLY this panel,       */
/* never the 118-tile picker or the chamber above it. The scale has   */
/* its own state too, so weighing never re-renders the picker.        */
/* ------------------------------------------------------------------ */
function HeatingPanel({
  reactants,
  isKnown,
  productFormula,
  productName,
}: {
  reactants: readonly ReactantEntry[]
  isKnown: boolean
  productFormula: string
  productName: string
}) {
  const [tempK, setTempK] = useState(298)
  const rows = useMemo(() => heatingRows(reactants, tempK), [reactants, tempK])
  const note = useMemo(() => heatingNote(tempK, lowestIe1(reactants)), [reactants, tempK])
  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-line bg-panel p-3">
        <h3 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted">
          <Thermometer size={14} className="text-amber-400" aria-hidden="true" />
          <span>Burner — Heating &amp; Temperature</span>
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          Move the slider. Heat makes atoms move faster. An element melts when it passes its melting point, and boils
          when it passes its boiling point.
        </p>
        <label htmlFor="lab-temp" className="mt-2 block text-xs font-semibold text-text">
          Temperature: {tempK} K ({Math.round(tempK - 273.15)} °C) · Heat energy: about {heatEnergyKJPerMol(tempK)} kJ/mol
        </label>
        <input
          id="lab-temp"
          type="range"
          min={0}
          max={6000}
          step={10}
          value={tempK}
          onChange={(e) => setTempK(Number(e.target.value))}
          className="mt-1 w-full"
          aria-label="Temperature in kelvin"
        />
        <div className="mt-1 flex flex-wrap gap-1.5">
          {TEMP_PRESETS.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setTempK(k)}
              aria-pressed={tempK === k}
              className={`min-h-7 rounded-lg border px-2 py-0.5 font-mono text-[0.68rem] font-bold ${
                tempK === k ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200' : 'border-line bg-panel-2 text-text'
              }`}
            >
              {k} K
            </button>
          ))}
        </div>
        <div className="mt-2 space-y-1.5">
          {rows.map((row) => (
            <div key={row.symbol} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-panel-2 px-2.5 py-2 text-xs">
              <span className="font-mono font-extrabold text-text">
                {row.symbol} · {row.name}
              </span>
              <span className="text-muted">
                At {tempK} K: <span className="font-semibold text-text">{row.phase}</span>
                {row.estimated ? ' (estimated)' : ''}
              </span>
              <span className="font-mono text-muted">
                Melts {row.meltingPointK ?? '—'} K · Boils {row.boilingPointK ?? '—'} K
              </span>
            </div>
          ))}
          {rows.length === 0 && <p className="text-xs text-muted">Pick 2 or more elements first.</p>}
        </div>
        <p className="mt-2 text-xs leading-relaxed text-muted">{note}</p>
      </div>

      {/* Digital Scale lives in the Burner section, under the heating rows. */}
      <DigitalScale reactants={reactants} isKnown={isKnown} productFormula={productFormula} productName={productName} />
    </div>
  )
}

export function ReactionSynthesisModal({ isOpen, onClose }: Props) {
  const [reactants, setReactants] = useState<ReactantEntry[]>(() => {
    const na = elements.find((e) => e.symbol === 'Na')
    const cl = elements.find((e) => e.symbol === 'Cl')
    return na && cl ? [{ element: na, count: 1 }, { element: cl, count: 1 }] : []
  })
  const [activeStage, setActiveStage] = useState<number>(4)
  const [labView, setLabView] = useState<LabView>('all')
  const [phase2Open, setPhase2Open] = useState(false)
  const headingId = useId()
  const dialogRef = useRef<HTMLDivElement | null>(null)
  useFocusTrap(dialogRef, isOpen && !phase2Open)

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
      if (ev.key === 'Escape' && !phase2Open && !(ev.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName))) {
        ev.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose, phase2Open])

  const analysis = useMemo(() => analyzeReaction(reactants), [reactants])
  const ieSorted = useMemo(
    () =>
      [...analysis.perElement]
        .filter((r) => r.ie1KJPerMol !== null)
        .sort((a, b) => (a.ie1KJPerMol ?? 0) - (b.ie1KJPerMol ?? 0)),
    [analysis],
  )
  const selectedCounts = useMemo(() => {
    const m = new Map<number, number>()
    for (const r of reactants) m.set(r.element.number, r.count)
    return m
  }, [reactants])

  // Hook must run on every render, so it lives above the early return.
  // Only stable setState functions are used, hence no dependencies.
  const handleAdd = useCallback((el: ElementRecord) => {
    setReactants((prev) => {
      const existing = prev.find((r) => r.element.number === el.number)
      if (existing) {
        return prev.map((r) => (r.element.number === el.number ? { ...r, count: Math.min(10, r.count + 1) } : r))
      }
      if (prev.length >= MAX_ELEMENTS) return prev
      return [...prev, { element: el, count: 1 }]
    })
    setActiveStage(4)
  }, [])

  if (!isOpen) return null

  const show = (view: LabView): boolean => labView === 'all' || labView === view

  const MAX_COUNT_PER_ELEMENT = 10
  const updateCount = (z: number, delta: number) => {
    setReactants((prev) =>
      prev.map((r) => (r.element.number === z ? { ...r, count: Math.min(MAX_COUNT_PER_ELEMENT, r.count + delta) } : r)).filter((r) => r.count > 0),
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
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={headingId} className="reaction-lab fixed inset-0 z-50 flex flex-col overflow-y-auto bg-ink text-text">
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-panel px-4 py-3 sm:px-6">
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
              <h2 id={headingId} className="text-lg font-bold leading-none sm:text-xl text-text">
                Reaction Lab — v7.13 Real World + Balancer
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                Pick 2 to 10 elements from the table. Weigh them on the digital scale, heat them on the burner, and see
                what they make — in simple words. Open Live Testing to see them in 3D, full screen.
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

      <div className="mx-auto w-full max-w-[1720px] flex-1 px-4 py-5 sm:px-6">
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_29rem]">
          {/* LEFT: Step 1 — pick elements, in periodic-table shape.
              v4.1: sticky on wide screens, so scrolling down to the
              scale / Phase 2 sections on the right no longer leaves a
              large empty dark area here — the picker stays in view.
              max-h + its own scroll is the safety: on a short screen
              the picker can still be scrolled to its bottom. */}
          <div className="min-w-0 space-y-4 xl:sticky xl:top-20 xl:max-h-[calc(100dvh-6rem)] xl:overflow-y-auto xl:pr-1">
            <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-line bg-panel p-3 text-xs">
              <span className="mr-1 inline-flex items-center gap-1 font-bold text-emerald-300">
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

            <TablePicker selectedCounts={selectedCounts} onAdd={handleAdd} selectedTotal={reactants.length} />

            <p className="text-xs leading-relaxed text-muted">
              The bonding animation now lives in Live Testing (Phase 2) — one button at the bottom of the right-hand
              panel opens it full screen, in 3D. The bonding numbers below are unchanged — they come from the same
              reaction engine.
            </p>
          </div>

          {/* RIGHT: chamber, views, tables, product, stages. */}
          <aside aria-label="Reaction Chamber" className="rounded-2xl border border-emerald-500/35 bg-panel p-4 sm:p-5 shadow-2xl space-y-4">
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
                      labView === v.id
                        ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200'
                        : 'border-line bg-panel-2 text-text hover:border-emerald-400/50'
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-muted">Reaction Chamber ({reactants.length} Elements)</h2>
              {reactants.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {reactants.map((r) => (
                    <div
                      key={r.element.number}
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-ink px-2 py-1 text-xs"
                    >
                      <span className="font-mono font-extrabold text-emerald-300">{r.element.symbol}</span>
                      <span className="text-[0.65rem] text-muted">({r.element.phase ?? 'Unknown'})</span>
                      <button
                        type="button"
                        onClick={() => updateCount(r.element.number, -1)}
                        aria-label={`Decrease ${r.element.name} count`}
                        className="ml-1 grid h-8 w-8 place-items-center rounded bg-panel hover:text-emerald-300"
                      >
                        <Minus size={11} aria-hidden="true" />
                      </button>
                      <span className="min-w-[1rem] text-center font-mono font-bold text-text">{r.count}</span>
                      <button
                        type="button"
                        disabled={r.count >= 10}
                        title={r.count >= 10 ? 'Maximum 10 of one element in this lab' : undefined}
                        onClick={() => updateCount(r.element.number, 1)}
                        aria-label={`Increase ${r.element.name} count`}
                        className="grid h-8 w-8 place-items-center rounded bg-panel hover:text-emerald-300 disabled:opacity-40"
                      >
                        <Plus size={11} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateCount(r.element.number, -r.count)}
                        aria-label={`Remove ${r.element.name}`}
                        className="ml-0.5 grid h-8 w-8 place-items-center text-muted hover:text-rose-400"
                      >
                        <Trash2 size={12} aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-2 rounded-lg border border-dashed border-line p-3 text-xs text-muted">
                  Click any 2 to 10 elements on the left to combine them and watch how they bond.
                </p>
              )}
            </div>

            <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/25 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-2xl font-extrabold tracking-wide text-emerald-300">{analysis.formula}</span>
                <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[0.68rem] font-extrabold uppercase text-emerald-200">
                  {analysis.isKnown ? `Product: ${analysis.productPhase}` : 'Product: Not known'}
                </span>
              </div>
              <p className="mt-1 text-sm font-bold text-text">{analysis.productName}</p>
              <p className="mt-0.5 text-xs font-semibold text-sky-300">{analysis.bondType}</p>
              <p className="mt-1 text-xs text-muted">
                {analysis.isKnown ? 'Well-known reaction — checked in this lab.' : 'Not verified — this lab does not know a product for this mix. Do not try it.'}
              </p>
            </div>

            {show('bonding') && analysis.perElement.length >= 2 && (
              <div className="rounded-xl border border-line bg-panel p-3">
                <div className="flex items-center justify-between border-b border-line/50 pb-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-bold text-text">
                    <Zap size={14} className="text-amber-400" aria-hidden="true" />
                    <span>Bonding — how do they hold together?</span>
                  </span>
                  {analysis.deltaElectronegativity !== null && (
                    <span className="font-mono text-[0.68rem] font-bold text-emerald-300">Δχ = {analysis.deltaElectronegativity}</span>
                  )}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  {analysis.bondRule} Think of electronegativity as “how hard an atom pulls on shared electrons”. A big difference
                  means one atom pulls the electron away. A small difference means they share it.
                </p>
                {analysis.electronDonor && analysis.electronAcceptor && (
                <div className="mt-3 flex items-center justify-between gap-2 text-center">
                  <div className="flex-1 rounded-lg border border-rose-500/30 bg-rose-950/20 p-2">
                    <span className="block font-mono text-lg font-extrabold text-rose-300">{analysis.electronDonor.symbol}</span>
                    <span className="block text-[0.65rem] text-muted">Forms {analysis.electronDonor.symbol}{analysis.electronDonor.electronsLost > 1 ? analysis.electronDonor.electronsLost : ''}+ · loses {analysis.electronDonor.electronsLost} e−</span>
                    <span className="mt-0.5 block font-mono text-[0.62rem] text-rose-200">IE₁: {analysis.electronDonor.ie1 ?? '—'} kJ/mol</span>
                  </div>
                  <div className="flex flex-col items-center px-1">
                    <span className="font-mono text-[0.62rem] font-bold text-amber-300">
                      {analysis.bondType.includes('Ionic') ? 'e⁻ Transfer →' : '⇄ e⁻ Shared'}
                    </span>
                  </div>
                  <div className="flex-1 rounded-lg border border-emerald-500/30 bg-emerald-950/20 p-2">
                    <span className="block font-mono text-lg font-extrabold text-emerald-300">{analysis.electronAcceptor.symbol}</span>
                    <span className="block text-[0.65rem] text-muted">Forms {analysis.electronAcceptor.symbol}{analysis.electronAcceptor.electronsGained > 1 ? analysis.electronAcceptor.electronsGained : ''}− · gains {analysis.electronAcceptor.electronsGained} e−</span>
                    <span className="mt-0.5 block font-mono text-[0.62rem] text-emerald-200">EA: {analysis.electronAcceptor.ea ?? '—'} kJ/mol</span>
                  </div>
                </div>
                )}
                <div className="mt-2.5 flex items-center justify-between rounded-lg bg-panel-2 px-2.5 py-1.5 text-[0.7rem]">
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
                    <Flame size={13} aria-hidden="true" />
                    {analysis.enthalpyNature}
                  </span>
                  <span className="font-mono text-muted">Sum of first IE of selected atoms (not reaction energy): {analysis.totalIonizationEnergyKjMol.toLocaleString('en-US')} kJ/mol{analysis.missingIeCount > 0 ? ` · IE missing for ${analysis.missingIeCount} atom(s), not counted` : ''}</span>
                </div>
              </div>
            )}

            {show('electrons') && analysis.perElement.length > 0 && (
              <div className="rounded-xl border border-line bg-panel p-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted">Electrons — who gives, who takes?</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  An electron is a tiny negative part of an atom. “Lose” means the atom gives one away and becomes positive.
                  “Gain” means it takes one and becomes negative. Only the outer electrons — the valence electrons — take part in
                  bonding.
                </p>
                <div className="mt-2 space-y-1.5">
                  {analysis.perElement.map((row) => (
                    <div key={row.symbol} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-panel-2 px-2.5 py-2 text-xs">
                      <span className="font-mono font-extrabold text-text">
                        {row.symbol} · {row.name} ×{row.count}
                      </span>
                      <span className="text-muted">
                        Outer electrons: {row.valenceElectrons === null ? 'depends on compound' : row.valenceElectrons} · Room state: {row.phaseAtRoom ?? 'Unknown'}
                      </span>
                      <span className="font-mono text-muted">
                        EN {row.electronegativity ?? '—'} · IE₁ {row.ie1KJPerMol ?? '—'} · EA {row.electronAffinityKJPerMol ?? '—'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {show('ionization') && analysis.perElement.length > 0 && (
              <div className="rounded-xl border border-line bg-panel p-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
                  Ionization Energy — how hard is it to pull an electron off?
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Ionization energy is the energy you must give to pull one electron off an atom. A small number means the
                  electron comes off easily. A big number means it holds on tight. The easiest atom here is at the top.
                </p>
                <div className="mt-2 space-y-1.5">
                  {ieSorted.map((row) => (
                    <div key={row.symbol} className="flex items-center justify-between gap-2 rounded-lg bg-panel-2 px-2.5 py-2 text-xs">
                      <span className="font-mono font-extrabold text-text">{row.symbol}</span>
                      <span className="font-mono text-muted">{row.ie1KJPerMol} kJ/mol</span>
                    </div>
                  ))}
                  {ieSorted.length === 0 && <p className="text-xs text-muted">No ionization energy in the dataset for these elements.</p>}
                </div>
                <p className="mt-2 text-xs text-muted">
                  Sum of first ionization energies of the selected atoms (this is not the reaction energy):{' '}
                  <span className="font-mono text-text">{analysis.totalIonizationEnergyKjMol.toLocaleString('en-US')} kJ/mol</span>
                  {analysis.missingIeCount > 0 && (
                    <span className="text-amber-300"> — IE is missing in the dataset for {analysis.missingIeCount} selected atom(s); they are not counted as zero-energy, the sum is incomplete.</span>
                  )}
                </p>
              </div>
            )}

            {show('heating') && (
              <HeatingPanel
                reactants={reactants}
                isKnown={analysis.isKnown}
                productFormula={analysis.formula}
                productName={analysis.productName}
              />
            )}

            {show('product') && (
              <div className="rounded-xl border border-line bg-panel p-3">
                <h3 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted">
                  <ShieldAlert size={14} className="text-amber-400" aria-hidden="true" />
                  <span>Product &amp; Safety — what is made?</span>
                </h3>
                <p className="mt-2 text-sm font-bold text-text">
                  {analysis.formula} — {analysis.productName}
                </p>
                <p className="text-xs text-muted">
                  Phase: {analysis.isKnown ? analysis.productPhase : 'Not known'} · {analysis.isKnown ? 'Well-known reaction' : 'Not verified — product not known, do not try'}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-text">
                  <span className="font-semibold">Has this happened in the real world? </span>
                  {analysis.productSafety.realWorld}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-text">
                  <span className="font-semibold">Safety: </span>
                  {analysis.productSafety.safety}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-text">
                  <span className="font-semibold">pH: </span>
                  {analysis.productSafety.ph}
                </p>
                <p className="mt-2 text-xs text-muted">
                  This is a learning screen, not a real lab. Never mix chemicals because a screen showed a formula.
                </p>
              </div>
            )}

            <EquationBalancerPanel />

            <RealWorldPanel
              knownKey={analysis.knownKey}
              formula={analysis.formula}
              exothermic={analysis.enthalpyNature.startsWith('Exothermic')}
            />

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
                      aria-pressed={isHighlighted}
                      className={`w-full rounded-xl border p-3 text-left transition ${
                        isHighlighted ? 'border-emerald-400 bg-emerald-500/10' : 'border-line bg-panel hover:border-emerald-400/50'
                      }`}
                    >
                      <span className="flex items-center justify-between gap-2 text-xs font-bold text-text">
                        <span>
                          Step {st.step} · {st.title}
                        </span>
                        <span className="font-mono text-[0.65rem] text-muted">{st.energyNote}</span>
                      </span>
                      {isHighlighted && <span className="mt-1 block text-xs leading-relaxed text-muted">{st.description}</span>}
                    </button>
                  )
                })}
              </div>
            )}

            {/* Phase 2 (v5) — ONE button only. It opens the full-screen
                3D lab. The old Play/Pause, Replay, Speed and "coming in
                Phase 2" buttons are gone — the 3D lab has its own
                working controls inside. */}
            <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/25 p-3 text-xs text-muted">
              <p className="font-bold text-text">Live Testing — Phase 2</p>
              <p className="mt-1 leading-relaxed">
                See the atoms in 3D, full screen — protons, neutrons and electrons, with the bond happening in front of
                you. Drag to turn it, scroll to zoom in.
              </p>
              <button
                type="button"
                onClick={() => setPhase2Open(true)}
                className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-lg border border-emerald-400 bg-emerald-500/25 px-4 text-sm font-bold text-emerald-200 hover:bg-emerald-500/35"
              >
                <Atom size={16} aria-hidden="true" />
                <span>Open Live Testing — Phase 2 (Full Screen)</span>
              </button>
            </div>
          </aside>
        </div>
      </div>

      {/* Phase 2 full-screen 3D lab — lazy, so Three.js loads only when opened. */}
      {phase2Open && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-[60] grid place-items-center bg-ink text-sm text-muted">
              Loading the 3D lab…
            </div>
          }
        >
          <Phase2FullScreen reactants={reactants} analysis={analysis} onClose={() => setPhase2Open(false)} />
        </Suspense>
      )}
    </div>
  )
}
