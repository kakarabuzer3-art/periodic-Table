import { memo, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { ArrowLeft, Coins, FlaskConical, Flame, Globe2, GripVertical, Orbit, Snowflake, Sparkles, X } from 'lucide-react'
import { elements } from '../../data/index.ts'
import { getElementSpecimen } from '../../data/elementSpecimensData.ts'
import { CATEGORIES } from '../../domain/classification.ts'
import type { ElementRecord } from '../../domain/schema.ts'
import { formatMassShort } from '../../lib/format.ts'
import {
  SUPPORTED_CURRENCIES,
  formatCurrencyAmount,
  useLiveCurrencyPricing,
} from '../../lib/currencyPricing.ts'
import {
  LAB_UNIT_LABELS,
  allowedUnitsForPhase,
  buildLabJsonPayload,
  buildLabSummaryText,
  amountForPhaseChange,
  computeLabMeasurement,
  convertAmount,
  defaultAmountForPhase,
  defaultUnitForPhase,
  presetsForPhase,
  type LabPhase,
  type LabUnit,
} from '../../lib/labMeasurement.ts'
import { kelvinToCelsiusRounded, phaseAtTemperature } from '../../lib/temperature.ts'
import { TemperatureBar } from '../table/TemperatureBar.tsx'
import { HeatDimmer } from '../table/HeatDimmer.tsx'
import { useFocusTrap } from '../../hooks/useFocusTrap.ts'

const PHASE_BADGE: Record<LabPhase, string> = {
  Solid: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  Liquid: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  Gas: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
  Unknown: 'bg-slate-500/20 text-slate-300 border-slate-500/40',
}
const PHASE_DOT: Record<LabPhase, string> = {
  Solid: 'bg-sky-400',
  Liquid: 'bg-amber-400',
  Gas: 'bg-rose-400',
  Unknown: 'bg-slate-500',
}
import { ElementPhotoViewer } from '../detail/ElementPhotoViewer.tsx'

const PHASE_LETTER: Record<LabPhase, string> = { Solid: 'S', Liquid: 'L', Gas: 'G', Unknown: '?' }
const BLOCK_STYLE: Record<ElementRecord['block'], string> = {
  s: 'border-rose-500/40 border-t-2 border-t-rose-400 bg-gradient-to-b from-rose-500/20 via-rose-950/35 to-ink/90 hover:border-rose-300 hover:shadow-[0_0_20px_rgba(244,63,94,0.45)]',
  p: 'border-emerald-500/40 border-t-2 border-t-emerald-400 bg-gradient-to-b from-emerald-500/20 via-emerald-950/35 to-ink/90 hover:border-emerald-300 hover:shadow-[0_0_20px_rgba(16,185,129,0.45)]',
  d: 'border-sky-500/40 border-t-2 border-t-sky-400 bg-gradient-to-b from-sky-500/20 via-sky-950/35 to-ink/90 hover:border-sky-300 hover:shadow-[0_0_20px_rgba(56,189,248,0.45)]',
  f: 'border-purple-500/40 border-t-2 border-t-purple-400 bg-gradient-to-b from-purple-500/20 via-purple-950/35 to-ink/90 hover:border-purple-300 hover:shadow-[0_0_20px_rgba(168,85,247,0.45)]',
}

interface TileProps {
  el: ElementRecord
  phase: LabPhase
  estimated: boolean
  isActive: boolean
  isDimmed: boolean
  onHover: (el: ElementRecord) => void
  onOpen: (el: ElementRecord) => void
}

const QuantumTile = memo(function QuantumTile({ el, phase, estimated, isActive, isDimmed, onHover, onOpen }: TileProps) {
  return (
    <button
      type="button"
      tabIndex={isActive ? 0 : -1}
      data-z={el.number}
      onMouseEnter={() => onHover(el)}
      onFocus={() => onHover(el)}
      onClick={() => onOpen(el)}
      aria-label={`${el.name}, ${phase.toLowerCase()}${estimated ? ' (estimated)' : ''} at the selected heat`}
      style={{ gridRow: el.position.row + 1, gridColumn: el.position.col + 1 }}
      className={`group relative flex flex-col items-center justify-center rounded-lg border p-1 sm:p-1.5 text-center shadow-sm motion-safe:transition-all duration-200 hover:-translate-y-1 hover:scale-110 hover:z-20 ${BLOCK_STYLE[el.block]} ${
        isActive ? 'ring-2 ring-accent border-accent shadow-[0_0_22px_rgba(56,189,248,0.5)] z-10' : ''
      } ${isDimmed ? 'opacity-35 grayscale-[0.6]' : 'opacity-100'}`}
    >
      <span
        className={`absolute top-0.5 left-0.5 grid h-3.5 w-3.5 place-items-center rounded-full text-[0.55rem] font-extrabold text-slate-950 ${PHASE_DOT[phase]}`}
        aria-hidden="true"
        title={`${phase}${estimated ? ' (estimated)' : ''}`}
      >
        {PHASE_LETTER[phase]}
      </span>
      <span className="font-mono text-[0.55rem] text-muted leading-none self-end">{el.number}</span>
      <span className="mt-0.5 text-xs sm:text-sm font-extrabold text-text group-hover:text-accent leading-tight">
        {el.symbol}
      </span>
      <span className="hidden lg:block w-full text-[0.46rem] text-muted leading-[1.05] break-words">{el.name}</span>
    </button>
  )
})


interface Props {
  isOpen: boolean
  onClose: () => void
  /** Main-table temperature to open at (v7.51.0). A ?temp= deep link
   * wins on first open; after that, a changed main-table value is
   * carried in, an unchanged one leaves Quantum's own heat alone. */
  carryTempK?: number
}

function urlParams(): URLSearchParams {
  return new URLSearchParams(window.location.search)
}
function elementFromUrl(): ElementRecord | null {
  const sym = urlParams().get('element')
  if (!sym) return null
  return elements.find((e) => e.symbol.toLowerCase() === sym.toLowerCase()) ?? null
}

export function QuantumPeriodicTableModal({ isOpen, onClose, carryTempK }: Props) {
  const [hoveredBlock, setHoveredBlock] = useState<'s' | 'p' | 'd' | 'f' | null>(null)
  const [hoveredElement, setHoveredElement] = useState<ElementRecord>(
    () => elementFromUrl() ?? elements[78] ?? elements[0]!,
  )
  const [clickedElement, setClickedElement] = useState<ElementRecord | null>(() => elementFromUrl())
  const [modalSection, setModalSection] = useState<'price' | 'lab'>(() =>
    urlParams().get('section') === 'lab' ? 'lab' : 'price',
  )
  const [labAmount, setLabAmount] = useState<string>(() => { const a = Number(urlParams().get('amount')); return Number.isFinite(a) && a > 0 && a <= 1e9 ? String(a) : '10' })
  const [labUnit, setLabUnit] = useState<LabUnit>(() => { const u = urlParams().get('unit'); return u && Object.hasOwn(LAB_UNIT_LABELS, u) ? (u as LabUnit) : 'g' })
  const lastTriggerRef = useRef<HTMLElement | null>(null)
  const dialogRef = useRef<HTMLDivElement | null>(null)
  const rootRef = useRef<HTMLDivElement | null>(null)
  useFocusTrap(rootRef, isOpen && !clickedElement)
  const [currencyOverride, setCurrencyOverride] = useState<string>('AUTO')
  // One heat setting for the whole Quantum Table: tiles, preview and the
  // Lab Measure section all read the phase at this temperature.
  const [tempK, setTempK] = useState<number>(() => {
    const t = Number(urlParams().get('temp'))
    if (Number.isFinite(t) && t >= 0 && t <= 6000 && urlParams().get('temp')) return Math.round(t)
    return carryTempK !== undefined && Number.isFinite(carryTempK) ? Math.round(carryTempK) : 298
  })
  // Carry main-table heat in on open (Kakar live finding: main table at
  // 4525 K, Quantum opened at 298 K). Only when the main value changed
  // since the last carry, so Quantum's own heat survives a reopen.
  const lastCarriedTempRef = useRef<number | null>(null)
  const wasOpenRef = useRef(false)
  useEffect(() => {
    if (isOpen && !wasOpenRef.current && carryTempK !== undefined && Number.isFinite(carryTempK)) {
      const carried = Math.round(carryTempK)
      const urlTemp = urlParams().get('temp')
      if (lastCarriedTempRef.current === null && urlTemp) {
        // Deep link wins first open; remember main value as baseline.
        lastCarriedTempRef.current = carried
      } else if (carried !== lastCarriedTempRef.current) {
        lastCarriedTempRef.current = carried
        setTempK(carried)
      }
    }
    wasOpenRef.current = isOpen
  }, [isOpen, carryTempK])
  const [pressureAtm, setPressureAtm] = useState<string>(() => { const pr = Number(urlParams().get('pressure')); return Number.isFinite(pr) && pr >= 0.001 && pr <= 100 ? String(pr) : '1' })
  // Drag-and-drop specimen: the measured element becomes a draggable object,
  // like lab equipment. The tray below is the test drop target; Chemistry Lab
  // will read the same drag data when this section lives inside the Lab.
  const [isDraggingSpecimen, setIsDraggingSpecimen] = useState(false)
  const [trayHot, setTrayHot] = useState(false)
  const [trayItems, setTrayItems] = useState<
    Array<{
      id: number
      symbol: string
      name: string
      phase: string
      amountLabel: string
      massLabel: string
      color?: string
    }>
  >([])
  const headingId = useId()
  const priceModalHeadingId = useId()
  const amountInputId = useId()

  const currency = useLiveCurrencyPricing(currencyOverride)

  const openElementModal = useCallback(
    (el: ElementRecord) => {
      lastTriggerRef.current = document.activeElement as HTMLElement | null
      const phase = phaseAtTemperature(el, tempK).phase
      setHoveredElement(el)
      setClickedElement(el)
      setLabUnit(defaultUnitForPhase(phase))
      setLabAmount(String(defaultAmountForPhase(phase)))
    },
    [tempK],
  )
  const hoverElement = useCallback((el: ElementRecord) => setHoveredElement(el), [])

  const closeElementModal = useCallback(() => {
    setClickedElement(null)
    lastTriggerRef.current?.focus?.()
  }, [])

  // Heating/cooling can melt or boil the open element: when its phase
  // changes, the measurement section switches to that phase's own units
  // (solid g/kg, liquid mL/L, gas L at temperature + pressure).
  const handleTempChange = (nextK: number) => {
    if (clickedElement) {
      const pressure = Number.parseFloat(pressureAtm)
      const usablePressure = Number.isFinite(pressure) && pressure > 0 ? pressure : 1
      const before = phaseAtTemperature(clickedElement, tempK, usablePressure).phase
      const after = phaseAtTemperature(clickedElement, nextK, usablePressure).phase
      if (before !== after) {
        // Keep the SAME sample: 10 g solid iron becomes about 1.27 mL liquid
        // iron, not a fresh 10 mL (78.7 g) default.
        const currentAmount = Number.parseFloat(labAmount)
        const current = computeLabMeasurement(
          clickedElement,
          Number.isFinite(currentAmount) ? currentAmount : 0,
          labUnit,
          { temperatureK: tempK, pressureAtm: usablePressure },
        )
        const next = amountForPhaseChange(current, nextK, usablePressure)
        setLabUnit(next.unit)
        setLabAmount(String(next.amount))
      }
    }
    setTempK(nextK)
  }

  // Lock background body scroll while modal is open (single clean scrollbar)
  useEffect(() => {
    if (!isOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [isOpen])

  // Escape key closes centered price dialog first, or the modal if none is open
  useEffect(() => {
    if (!isOpen) return
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape' && document.querySelector('dialog[open], [aria-label^="High-resolution macro photo"]')) return
      if (ev.key === 'Escape' && !(ev.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName))) {
        ev.preventDefault()
        if (clickedElement) {
          closeElementModal()
        } else {
          onClose()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, clickedElement, onClose, closeElementModal])


  // Focus the element dialog when it opens and keep Tab inside it.
  useEffect(() => {
    if (!isOpen || !clickedElement) return
    const node = dialogRef.current
    node?.querySelector<HTMLElement>('button, input, select')?.focus()
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key !== 'Tab' || !node) return
      const focusables = [...node.querySelectorAll<HTMLElement>('button, input, select, [tabindex]')].filter(
        (el) => !el.hasAttribute('disabled'),
      )
      if (focusables.length === 0) return
      const first = focusables[0]!
      const last = focusables[focusables.length - 1]!
      if (ev.shiftKey && document.activeElement === first) {
        ev.preventDefault()
        last.focus()
      } else if (!ev.shiftKey && document.activeElement === last) {
        ev.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, clickedElement])

  // Shareable state: ?quantum=1&element=Fe&temp=2000&section=lab&amount=10&unit=g&pressure=1
  // (initial state above reads it; this effect writes it back as it changes)
  useEffect(() => {
    if (!isOpen) return
    // Debounced: rewriting the URL on every drag tick made the dimmer lag.
    const timer = window.setTimeout(() => {
    const params = new URLSearchParams(window.location.search)
    params.set('quantum', '1')
    params.set('temp', String(tempK))
    if (clickedElement) {
      params.set('element', clickedElement.symbol)
      params.set('section', modalSection)
      params.set('amount', labAmount)
      params.set('unit', labUnit)
      params.set('pressure', pressureAtm)
    } else {
      params.delete('element')
      params.delete('section')
      params.delete('amount')
      params.delete('unit')
      params.delete('pressure')
    }
    window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}${window.location.hash}`)
    }, 400)
    return () => window.clearTimeout(timer)
  }, [isOpen, tempK, clickedElement, modalSection, labAmount, labUnit, pressureAtm])

  const tilePhases = useMemo(() => {
    const map = new Map<number, { phase: LabPhase; estimated: boolean }>()
    for (const el of elements) {
      const reading = phaseAtTemperature(el, tempK)
      map.set(el.number, { phase: reading.phase, estimated: reading.estimated })
    }
    return map
  }, [tempK])

  const phaseCounts = useMemo(() => {
    const out = { Solid: 0, Liquid: 0, Gas: 0, Unknown: 0 }
    for (const reading of tilePhases.values()) out[reading.phase]++
    return out
  }, [tilePhases])

  if (!isOpen) return null

  const hoveredReading = phaseAtTemperature(hoveredElement, tempK)
  const hoveredSpec = getElementSpecimen(hoveredElement.number)
  const hoveredCat = CATEGORIES[hoveredElement.category]
  const hoveredUsd = hoveredSpec?.priceBenchmark.usdPerKg

  const clickedSpec = clickedElement ? getElementSpecimen(clickedElement.number) : undefined
  const clickedUsd = clickedSpec?.priceBenchmark.usdPerKg

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={headingId}
      className={`fixed inset-0 z-50 flex flex-col bg-ink/96 text-text backdrop-blur-2xl ${
        clickedElement ? 'overflow-hidden' : 'overflow-y-auto'
      }`}
    >
      {/* Top Bar */}
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-panel/95 px-4 py-3 sm:px-6 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back to Main Periodic Table"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-panel-2 px-3 text-sm font-semibold hover:border-accent hover:text-accent"
          >
            <ArrowLeft size={18} aria-hidden="true" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2.5">
            <div className="grid h-10 w-10 place-items-center rounded-xl border border-accent/40 bg-accent/15 text-accent">
              <Orbit size={21} aria-hidden="true" />
            </div>
            <div>
              <h2 id={headingId} className="text-lg font-bold leading-none sm:text-xl text-text">
                Quantum Architecture Periodic Table
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                Hover for live specimen &amp; {currency.currencyCode} / USD pricing &middot; Click any element for full valuation
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Currency Selector */}
          <label className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-line bg-ink/60 px-2.5 py-1 text-xs focus-within:ring-2 focus-within:ring-accent">
            <Globe2 size={14} className="text-accent" aria-hidden="true" />
            <span className="sr-only">Select display currency</span>
            <select
              aria-label="Display currency"
              value={currencyOverride}
              onChange={(ev) => setCurrencyOverride(ev.target.value)}
              className="min-h-11 bg-transparent font-mono text-xs font-bold text-text cursor-pointer"
            >
              <option value="AUTO" className="bg-panel text-text">
                Auto ({currency.detectedCode})
              </option>
              {SUPPORTED_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code} className="bg-panel text-text">
                  {c.code}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Quantum Periodic Table"
            className="grid h-11 w-11 place-items-center rounded-lg border border-line bg-panel hover:bg-panel-2"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="mx-auto w-full max-w-[1720px] flex-1 px-4 py-6 sm:px-6">
        {/* Heat: scrub temperature and watch solids melt / liquids boil.
            The Lab Measure section measures the phase at this temperature. */}
        <div className="mb-5 rounded-2xl border border-line bg-panel p-3.5 sm:p-4">
          <TemperatureBar elements={elements} tempK={tempK} onChangeTemp={handleTempChange} phaseCounts={phaseCounts} />
          <p className="mt-1.5 text-xs text-muted">
            Letter on each tile = phase at this heat: <span className="text-sky-300 font-semibold">S solid</span> ·{' '}
            <span className="text-amber-300 font-semibold">L liquid</span> ·{' '}
            <span className="text-rose-300 font-semibold">G gas</span> ·{' '}
            <span className="text-slate-300 font-semibold">? unknown (no measured data)</span>. Click an element, then
            Lab Measure measures it in that phase.
          </p>
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_24rem] items-start gap-5">
          {/* LEFT: 18-Column Quantum Periodic Table with Advanced Coloring & Animations */}
          <div className="min-w-0">
            <div className="rounded-2xl border border-accent/30 bg-gradient-to-br from-panel/90 via-ink/85 to-panel/90 p-3.5 sm:p-5 shadow-2xl overflow-x-auto">
              <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-2 font-bold text-text">
                  <Sparkles size={14} className="text-accent motion-safe:animate-pulse" aria-hidden="true" />
                  <span>18-Column Quantum Periodic Table (Color-coded by s · p · d · f Blocks)</span>
                </span>
                <div className="flex flex-wrap items-center gap-1.5 font-mono text-[0.68rem]">
                  {(
                    [
                      ['s', 's-block', 'border-rose-400/50 bg-rose-500/15 text-rose-300 hover:bg-rose-500/30'],
                      ['p', 'p-block', 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/30'],
                      ['d', 'd-block', 'border-sky-400/50 bg-sky-500/15 text-sky-300 hover:bg-sky-500/30'],
                      ['f', 'f-block', 'border-purple-400/50 bg-purple-500/15 text-purple-300 hover:bg-purple-500/30'],
                    ] as const
                  ).map(([b, label, cls]) => (
                    <button
                      key={b}
                      type="button"
                      onMouseEnter={() => setHoveredBlock(b)}
                      onMouseLeave={() => setHoveredBlock(null)}
                      onClick={() => setHoveredBlock((prev) => (prev === b ? null : b))}
                      aria-pressed={hoveredBlock === b}
                      className={`min-h-8 rounded-md border px-2.5 py-1 font-bold motion-safe:transition ${cls} ${
                        hoveredBlock === b ? 'ring-2 ring-accent scale-105' : ''
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div
                role="group" aria-label="Quantum periodic table. Use arrow keys to move between elements."
                onKeyDown={(ev) => {
                  const delta = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : ev.key === 'ArrowDown' ? 18 : ev.key === 'ArrowUp' ? -18 : 0
                  if (!delta || ev.altKey || ev.ctrlKey || ev.metaKey) return
                  const next = elements.find((e) => e.number === hoveredElement.number + delta) ?? elements[delta > 0 ? elements.length - 1 : 0]!
                  ev.preventDefault(); hoverElement(next)
                  const grid = ev.currentTarget; requestAnimationFrame(() => grid.querySelector<HTMLElement>(`[data-z="${next.number}"]`)?.focus())
                }}
                className="grid gap-1.5 min-w-[680px]"
                style={{ gridTemplateColumns: 'repeat(18, minmax(0, 1fr))' }}
              >
                {elements.map((el) => {
                  const reading = tilePhases.get(el.number) ?? { phase: 'Unknown' as LabPhase, estimated: true }
                  return (
                    <QuantumTile
                      key={el.number}
                      el={el}
                      phase={reading.phase}
                      estimated={reading.estimated}
                      isActive={hoveredElement.number === el.number}
                      isDimmed={hoveredBlock !== null && hoveredBlock !== el.block}
                      onHover={hoverElement}
                      onOpen={openElementModal}
                    />
                  )
                })}
                <div
                  style={{ gridRow: 6, gridColumn: 3 }}
                  className="grid place-items-center rounded-lg border border-dashed border-purple-500/45 bg-purple-950/20 text-[0.6rem] font-mono text-purple-300"
                  aria-hidden="true"
                >
                  57–71
                </div>
                <div
                  style={{ gridRow: 7, gridColumn: 3 }}
                  className="grid place-items-center rounded-lg border border-dashed border-purple-500/45 bg-purple-950/20 text-[0.6rem] font-mono text-purple-300"
                  aria-hidden="true"
                >
                  89–103
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Docked Hover Spotlight with Live Updated Price */}
          <aside
            aria-label="Quantum Element Live Preview"
            data-cat={hoveredElement.category}
            className="observatory-card sticky top-20 rounded-2xl border border-line bg-panel p-5 shadow-xl"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-muted">
                Live Element Preview
              </span>
              <span className="rounded-full border border-line bg-panel-2 px-2.5 py-0.5 font-mono text-xs font-bold text-accent tabular-nums">
                Z = {hoveredElement.number}
              </span>
            </div>

            <div className="mt-3 flex items-center gap-3">
              <div className="grid h-14 w-14 flex-none place-items-center rounded-xl border-2 border-accent/60 bg-ink/80 font-mono text-2xl font-extrabold text-accent">
                {hoveredElement.symbol}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-xl font-extrabold leading-tight text-text">{hoveredElement.name}</h2>
                <p className="mt-0.5 text-xs font-medium text-accent">{hoveredCat.label}</p>
                <p className="mt-0.5 font-mono text-xs text-muted truncate">
                  {hoveredElement.electronConfigurationShort}
                </p>
              </div>
            </div>

            <dl className="mt-3.5 grid grid-cols-2 gap-2 border-t border-line/60 pt-3 text-xs">
              <div>
                <dt className="text-muted">Atomic weight</dt>
                <dd className="font-mono font-semibold text-text tabular-nums">{formatMassShort(hoveredElement)} u</dd>
              </div>
              <div>
                <dt className="text-muted">State at {tempK.toLocaleString('en-US')} K</dt>
                <dd className="font-semibold text-text">
                  {hoveredReading.phase}
                  {hoveredReading.estimated ? ' (estimated)' : ''}
                  <span className="text-muted font-normal">
                    {' '}
                    (room: {phaseAtTemperature(hoveredElement, 298.15).phase})
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-muted">Melting point</dt>
                <dd className="font-mono text-text tabular-nums">
                  {hoveredElement.meltingPointK !== null ? `${hoveredElement.meltingPointK} K` : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-muted">Boiling point</dt>
                <dd className="font-mono text-text tabular-nums">
                  {hoveredElement.boilingPointK !== null ? `${hoveredElement.boilingPointK} K` : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-muted">Quantum block</dt>
                <dd className="font-mono font-semibold text-text uppercase">{hoveredElement.block}-block</dd>
              </div>
            </dl>

            {/* Full HD Real-World Specimen Photo */}
            <div className="mt-3.5">
              <ElementPhotoViewer element={hoveredElement} size="spotlight" showCaption={false} />
              <p className="mt-1 text-[0.68rem] text-muted">
                Room-temperature specimen photo — not how it looks at {tempK.toLocaleString('en-US')} K.
              </p>
            </div>

            {/* Live Updated World Price Box (USD + Local IP/Locale Currency) */}
            <div className="mt-3.5 rounded-xl border border-accent/35 bg-ink/60 p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-bold text-accent">
                  <Coins size={14} aria-hidden="true" />
                  <span>Live World Market Price (1 kg, room-temperature material)</span>
                </span>
                <span className="rounded bg-panel border border-line px-1.5 py-0.5 font-mono text-[0.62rem] text-muted">
                  {currency.source === 'live-api' ? 'Live FX' : currency.currencyCode}
                </span>
              </div>

              {hoveredUsd ? (
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <div className="rounded-lg border border-line/60 bg-panel/70 p-2">
                    <span className="block text-[0.62rem] text-muted uppercase">USD Price</span>
                    <span className="font-mono text-sm font-extrabold text-text">
                      {formatCurrencyAmount(hoveredUsd, 'USD', 1)}
                    </span>
                  </div>
                  <div className="rounded-lg border border-accent/40 bg-accent/10 p-2">
                    <span className="block text-[0.62rem] text-accent uppercase">
                      {currency.currencyCode} ({currency.countryName})
                    </span>
                    <span className="font-mono text-sm font-extrabold text-accent">
                      {formatCurrencyAmount(hoveredUsd, currency.currencyCode, currency.rateFromUsd)}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="mt-1.5 font-mono text-xs font-semibold text-text">
                  {hoveredSpec?.priceBenchmark.formattedPrice ?? 'Non-commercial / Research Synthesis'}
                </p>
              )}

              <button
                type="button"
                onClick={() => openElementModal(hoveredElement)}
                className="mt-2.5 inline-flex w-full min-h-9 items-center justify-center gap-1.5 rounded-lg border border-accent/40 bg-accent/15 px-3 py-1.5 text-xs font-bold text-accent hover:bg-accent hover:text-slate-950 transition-colors"
              >
                <Sparkles size={13} aria-hidden="true" />
                <span>Open Exact Price &amp; Currency Breakdown</span>
              </button>
            </div>
          </aside>
        </div>
      </div>

      {/* CENTERED ELEMENT MODAL (2 Sections: Market Price & Lab Measure) */}
      {clickedElement && (() => {
        const parsedAmount = Number.parseFloat(labAmount)
        const parsedPressure = Number.parseFloat(pressureAtm)
        const measurement = computeLabMeasurement(
          clickedElement,
          Number.isFinite(parsedAmount) ? parsedAmount : 0,
          labUnit,
          {
            temperatureK: tempK,
            // Pass the typed pressure through: invalid values are flagged by
            // the measurement instead of silently becoming 1 atm.
            pressureAtm: parsedPressure,
          },
        )
        const phasePresets = presetsForPhase(measurement.phase, clickedElement)
        const unitOptions = allowedUnitsForPhase(measurement.phase)
        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={priceModalHeadingId}
            onClick={(ev) => {
              if (ev.target === ev.currentTarget) closeElementModal()
            }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md overscroll-contain"
          >
            <div ref={dialogRef} className="w-full max-w-2xl max-h-[94vh] overflow-y-auto overscroll-contain rounded-2xl border border-accent/45 bg-panel p-4 sm:p-5 shadow-2xl">
              <div className="flex items-start justify-between gap-3 border-b border-line pb-4">
                <div className="flex items-center gap-3">
                  <div className="grid h-12 w-12 flex-none place-items-center rounded-xl border-2 border-accent/60 bg-ink font-mono text-xl font-extrabold text-accent">
                    {clickedElement.symbol}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 id={priceModalHeadingId} className="text-xl font-extrabold text-text">
                        {clickedElement.name} ({clickedElement.symbol})
                      </h2>
                      <span
                        className={`rounded-full px-2.5 py-0.5 font-mono text-[0.68rem] font-extrabold uppercase tracking-wider border ${PHASE_BADGE[measurement.phase]}`}
                      >
                        {measurement.phase}
                        {measurement.phaseEstimated ? ' (estimated)' : ''} · {tempK.toLocaleString('en-US')} K
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-muted">
                      Z = {clickedElement.number} &middot; {clickedSpec?.commercialStatusLabel ?? 'Elemental Reagent'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeElementModal}
                  aria-label="Close Element Action Dialog"
                  className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-ink/60 hover:border-accent hover:text-accent"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>

              {/* Element Real-World Specimen Picture & Physical State */}
              <div className="mt-3">
                <ElementPhotoViewer element={clickedElement} size="normal" showCaption={false} />
                <p className="mt-1 text-[0.68rem] text-muted">
                  Room-temperature specimen photo. At {tempK.toLocaleString('en-US')} K this element is{' '}
                  {measurement.phase.toLowerCase()}
                  {measurement.phaseEstimated ? ' (estimated)' : ''} — the photo does not change with heat.
                </p>
              </div>

              {/* 2-Section Switcher: Market Price vs Lab Measure */}
              <div
                role="tablist"
                aria-label="Element modal sections"
                className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl border border-line bg-ink/60 p-1"
              >
                <button
                  role="tab"
                  id={`${amountInputId}-tab-price`}
                  aria-controls={`${amountInputId}-panel-price`}
                  type="button"
                  aria-selected={modalSection === 'price'}
                  onClick={() => setModalSection('price')}
                  className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    modalSection === 'price'
                      ? 'bg-accent text-[var(--on-accent)] shadow-sm'
                      : 'text-muted hover:text-text hover:bg-panel/60'
                  }`}
                >
                  <Coins size={14} aria-hidden="true" />
                  <span>Market Price</span>
                </button>
                <button
                  role="tab"
                  id={`${amountInputId}-tab-lab`}
                  aria-controls={`${amountInputId}-panel-lab`}
                  type="button"
                  aria-selected={modalSection === 'lab'}
                  onClick={() => setModalSection('lab')}
                  className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    modalSection === 'lab'
                      ? 'bg-accent text-[var(--on-accent)] shadow-sm'
                      : 'text-muted hover:text-text hover:bg-panel/60'
                  }`}
                >
                  <FlaskConical size={14} aria-hidden="true" />
                  <span>Lab Measure</span>
                </button>
              </div>

              {modalSection === 'price' ? (
                <div role="tabpanel" id={`${amountInputId}-panel-price`} aria-labelledby={`${amountInputId}-tab-price`}>
                  <p className="mt-3 text-xs text-muted">
                    Prices are for room-temperature material per kilogram. At {tempK.toLocaleString('en-US')} K this
                    element is {measurement.phase.toLowerCase()} — heating it does not change the market price below.
                  </p>
                  {/* Auto-Detected Location & Live FX Rate Banner */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line/70 bg-ink/55 px-3.5 py-2.5 text-xs">
                    <div className="flex items-center gap-2">
                      <Globe2 size={15} className="text-accent" aria-hidden="true" />
                      <span>
                        Region: <strong className="text-text">{currency.countryName}</strong> &middot;{' '}
                        <span className="font-mono text-accent">
                          1 USD = {currency.rateFromUsd.toLocaleString('en-US', { maximumFractionDigits: 2 })} {currency.currencyCode}
                        </span>
                      </span>
                    </div>
                    <span className="font-mono text-[0.65rem] text-muted">{currency.lastUpdated}</span>
                  </div>

                  {/* Price Grid: 1 kg, 100 g, 1 g in USD & Local Currency */}
                  {clickedUsd ? (
                    <div className="mt-4 space-y-2.5">
                      {[
                        { label: '1 Kilogram (1 kg)', factor: 1 },
                        { label: '100 Grams (100 g)', factor: 0.1 },
                        { label: '1 Gram (1 g)', factor: 0.001 },
                      ].map((tier) => (
                        <div
                          key={tier.label}
                          className="grid grid-cols-1 sm:grid-cols-3 items-center gap-2 rounded-xl border border-line/70 bg-ink/45 p-3"
                        >
                          <span className="text-xs font-bold text-text">{tier.label}</span>
                          <div>
                            <span className="block text-[0.62rem] text-muted uppercase">US Dollar (USD)</span>
                            <span className="font-mono text-sm font-extrabold text-text">
                              {formatCurrencyAmount(clickedUsd * tier.factor, 'USD', 1)}
                            </span>
                          </div>
                          <div className="sm:text-right">
                            <span className="block text-[0.62rem] text-accent uppercase">
                              Local ({currency.currencyCode})
                            </span>
                            <span className="font-mono text-sm font-extrabold text-accent">
                              {formatCurrencyAmount(
                                clickedUsd * tier.factor,
                                currency.currencyCode,
                                currency.rateFromUsd,
                              )}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-4 rounded-xl border border-line bg-ink/45 p-4 text-center">
                      <p className="font-mono text-base font-bold text-accent">
                        {clickedSpec?.priceBenchmark.formattedPrice ?? 'Non-commercial / Research Synthesis'}
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        {clickedSpec?.priceBenchmark.marketNote ??
                          'Produced exclusively in nuclear reactors or particle accelerators.'}
                      </p>
                    </div>
                  )}

                  {clickedSpec && (
                    <div className="mt-4 rounded-xl border border-line/60 bg-ink/35 p-3 text-xs text-muted">
                      <div className="flex flex-wrap justify-between gap-2">
                        <span>
                          Standard Trade Unit: <strong className="text-text">{clickedSpec.priceBenchmark.standardTradeUnit}</strong>
                        </span>
                        <span>
                          Specimen: <strong className="text-text">{clickedSpec.specimenLabel}</strong>
                        </span>
                      </div>
                      <p className="mt-1.5 leading-relaxed">{clickedSpec.priceBenchmark.marketNote}</p>
                    </div>
                  )}
                </div>
              ) : (
                /* SECTION 2: Lab Measure */
                <div
                  role="tabpanel"
                  id={`${amountInputId}-panel-lab`}
                  aria-labelledby={`${amountInputId}-tab-lab`}
                  className="mt-4 space-y-3"
                >
                  <div className="rounded-xl border border-line/70 bg-ink/50 p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label htmlFor={amountInputId} className="text-xs font-bold text-text">
                        Measure element — {measurement.phase} at {tempK.toLocaleString('en-US')} K
                        ({kelvinToCelsiusRounded(tempK)} °C)
                      </label>
                      <span className="rounded bg-panel border border-line px-2 py-0.5 font-mono text-[0.65rem] text-accent">
                        {measurement.method}
                      </span>
                    </div>

                    {/* Heat inside the section too — same setting as the Quantum Table bar.
                        Crossing melting/boiling switches the whole measurement below. */}
                    <div className="mt-3 rounded-lg border border-line/60 bg-panel/60 p-2.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        {tempK < 200 ? (
                          <Snowflake size={15} className="text-sky-400" aria-hidden="true" />
                        ) : (
                          <Flame size={15} className="text-amber-400" aria-hidden="true" />
                        )}
                        <span className="font-bold text-text">Heat Dimmer</span>
                        <span className="font-mono font-bold text-accent tabular-nums">
                          {tempK.toLocaleString('en-US')} K ({kelvinToCelsiusRounded(tempK)} °C)
                        </span>
                        <div className="ml-auto flex flex-wrap gap-1.5">
                          <button type="button" onClick={() => handleTempChange(298)} className="min-h-8 rounded-md border border-line px-2 font-mono text-[0.68rem] font-semibold text-muted hover:border-accent hover:text-accent">
                            Room 298 K
                          </button>
                          {measurement.sublimationPointK !== null ? (
                            <button type="button" onClick={() => handleTempChange(measurement.sublimationPointK as number)} className="min-h-8 rounded-md border border-line px-2 font-mono text-[0.68rem] font-semibold text-muted hover:border-accent hover:text-accent">
                              Sublime ~{measurement.sublimationPointK.toLocaleString('en-US')} K
                            </button>
                          ) : clickedElement.meltingPointK !== null ? (
                            <button type="button" onClick={() => handleTempChange(Math.ceil(clickedElement.meltingPointK as number))} className="min-h-8 rounded-md border border-line px-2 font-mono text-[0.68rem] font-semibold text-muted hover:border-accent hover:text-accent">
                              Melt {Math.round(clickedElement.meltingPointK)} K
                            </button>
                          ) : null}
                          {measurement.boilingPointAtPressureK !== null && measurement.sublimationPointK === null && (
                            <button type="button" onClick={() => handleTempChange(Math.ceil(measurement.boilingPointAtPressureK as number))} className="min-h-8 rounded-md border border-line px-2 font-mono text-[0.68rem] font-semibold text-muted hover:border-accent hover:text-accent">
                              Boil {measurement.boilingEstimated ? '~' : ''}
                              {Math.round(measurement.boilingPointAtPressureK)} K
                            </button>
                          )}
                        </div>
                      </div>
                      <HeatDimmer
                        tempK={tempK}
                        onChangeTemp={handleTempChange}
                        label={`Heat dimmer for ${clickedElement.name} in kelvin`}
                        snapPoints={[
                          298,
                          ...(measurement.sublimationPointK !== null
                            ? [measurement.sublimationPointK]
                            : [
                                ...(clickedElement.meltingPointK !== null ? [clickedElement.meltingPointK] : []),
                                ...(measurement.boilingPointAtPressureK !== null
                                  ? [measurement.boilingPointAtPressureK]
                                  : []),
                              ]),
                        ]}
                        showFineButtons
                      />
                      <p className="mt-1 text-[0.68rem] text-muted">
                        Drag fast or slow — the dimmer snaps to the real melt/boil point. Type exact kelvin and press
                        Enter, or use −100…+100 for fine setting.
                      </p>
                      {/* Phase timeline: Solid --melt--> Liquid --boil--> Gas */}
                      <div
                        className="flex items-center gap-1 text-[0.68rem] font-bold"
                        role="img"
                        aria-label={`Phase timeline: currently ${measurement.phase} at ${tempK} kelvin`}
                      >
                        {(measurement.sublimationPointK !== null
                          ? (['Solid', 'Gas'] as const)
                          : (['Solid', 'Liquid', 'Gas', 'Unknown'] as const)
                        ).map((ph, i, arr) => (
                          <span key={ph} className="flex flex-1 items-center gap-1">
                            <span className={`flex-1 rounded-md border px-2 py-1 text-center ${measurement.phase === ph ? PHASE_BADGE[ph] : 'border-line/60 text-muted'}`}>
                              {ph}
                            </span>
                            {i < arr.length - 1 && ph !== 'Gas' && (
                              <span className="flex-none font-mono text-[0.6rem] text-muted">
                                {measurement.sublimationPointK !== null
                                  ? `sublimes ~${measurement.sublimationPointK.toLocaleString('en-US')} K →`
                                  : ph === 'Solid'
                                    ? clickedElement.meltingPointK !== null
                                      ? `${Math.round(clickedElement.meltingPointK)} K →`
                                      : 'melt ? →'
                                    : measurement.boilingPointAtPressureK !== null
                                      ? `${measurement.boilingEstimated ? '~' : ''}${Math.round(measurement.boilingPointAtPressureK)} K →`
                                      : 'boil ? →'}
                              </span>
                            )}
                          </span>
                        ))}
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-muted">
                        {measurement.measureHow}
                        {measurement.sublimesNote && measurement.phase === 'Gas'
                          ? ' Note: this element sublimes — solid turns straight to gas at normal pressure.'
                          : ''}
                        {measurement.phaseEstimated ? ' Phase data here is predicted/estimated, not measured.' : ''}
                        {measurement.phase !== measurement.roomPhase
                          ? ` At room temperature it is ${measurement.roomPhase.toLowerCase()}.`
                          : ''}
                        {measurement.boilingEstimated
                          ? ' Boiling point at this pressure is a Trouton-rule estimate, not measured data.'
                          : ''}
                        {tempK >= 4000
                          ? ' At this heat real matter can dissociate and ionise — treat the gas numbers as an ideal model.'
                          : ''}
                      </p>
                      {measurement.hazardNote && (
                        <p className="mt-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 text-xs font-semibold text-amber-200">
                          {measurement.hazardNote}
                        </p>
                      )}
                    </div>

                    {/* Numeric Input + Unit Selector */}
                    <div className="mt-2.5 flex items-center gap-2">
                      <input
                        id={amountInputId}
                        type="number"
                        min="0.001"
                        step="any"
                        value={labAmount}
                        onChange={(ev) => {
                          setLabAmount(ev.target.value)
                        }}
                        aria-invalid={!measurement.valid}
                        className="h-10 w-full rounded-lg border border-line bg-panel px-3 font-mono text-sm font-bold text-text focus:border-accent focus:outline-none"
                      />
                      <select
                        aria-label="Measurement unit"
                        value={labUnit}
                        onChange={(ev) => {
                          const nextUnit = ev.target.value as LabUnit
                          const converted = convertAmount(measurement, nextUnit)
                          if (converted !== null && Number.isFinite(converted)) {
                            setLabAmount(String(Number(converted.toPrecision(6))))
                          }
                          setLabUnit(nextUnit)
                        }}
                        className="h-10 rounded-lg border border-line bg-panel px-3 font-mono text-sm font-bold text-accent focus:border-accent focus:outline-none"
                      >
                        {unitOptions.map((u) => (
                          <option key={u} value={u}>
                            {LAB_UNIT_LABELS[u]}
                          </option>
                        ))}
                      </select>
                    </div>

                    {measurement.validationError && (
                      <p role="alert" className="mt-2 text-xs font-bold text-rose-300">
                        {measurement.validationError}
                      </p>
                    )}

                    {/* Quick Presets tailored to Solid, Liquid, or Gas */}
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {phasePresets.map((p) => (
                        <button
                          key={p.label}
                          type="button"
                          aria-pressed={labUnit === p.unit && Number.parseFloat(labAmount) === p.amount}
                          onClick={() => {
                            setLabAmount(String(p.amount))
                            setLabUnit(p.unit)                          }}
                          className={`min-h-8 rounded-md border px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                            labUnit === p.unit && Number.parseFloat(labAmount) === p.amount
                              ? 'border-accent bg-accent/15 text-accent'
                              : 'border-line/70 bg-panel/70 text-muted hover:border-accent hover:text-accent'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {(
                    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-line/70 bg-ink/50 p-3 text-xs">
                      <label htmlFor={`${amountInputId}-pressure`} className="font-bold text-text">
                        Pressure (boiling point + gas volume)
                      </label>
                      <input
                        id={`${amountInputId}-pressure`}
                        type="number"
                        min="0.001"
                        max="100"
                        step="any"
                        value={pressureAtm}
                        aria-invalid={!measurement.pressureValid}
                        onChange={(ev) => setPressureAtm(ev.target.value)}
                        className="h-10 w-24 rounded-lg border border-line bg-panel px-3 font-mono text-sm font-bold text-text focus:border-accent focus:outline-none"
                      />
                      <span className="font-mono font-bold text-accent">atm</span>
                      <span className="text-muted">
                        = {(measurement.pressureAtm * 1.01325).toPrecision(4)} bar · {(measurement.pressureAtm * 101.325).toPrecision(4)} kPa
                        {measurement.molarVolumeLiters !== null
                          ? ` · 1 mol = ${measurement.molarVolumeLiters.toPrecision(4)} L here`
                          : ''}
                        {measurement.pressureAtm > 10 ? ' · High pressure — estimate only, real equipment rating matters.' : ''}
                      </span>
                    </div>
                  )}

                  {/* Phase properties readout — tiles switch with Solid / Liquid / Gas */}
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 text-xs">
                    {[
                      {
                        label: measurement.densityApprox ? 'Mass (approx.)' : measurement.phase === 'Solid' ? 'Mass (balance)' : 'Mass',
                        value: measurement.massKnown
                          ? `${measurement.densityApprox ? '~' : ''}${
                              measurement.massGrams >= 1000
                                ? `${measurement.massKg.toPrecision(measurement.densityApprox ? 3 : 4)} kg`
                                : `${measurement.massGrams.toPrecision(measurement.densityApprox ? 3 : 4)} g`
                            }`
                          : '— unknown',
                      },
                      { label: measurement.atomsPerParticle > 1 ? `Moles of ${measurement.particleFormula}` : 'Moles (n)', value: `${measurement.molesParticles.toPrecision(4)} mol`, accent: true },
                      {
                        label:
                          measurement.phase === 'Gas'
                            ? 'Volume (at heat + pressure)'
                            : measurement.phase === 'Liquid'
                              ? 'Volume (cylinder)'
                              : 'Volume (from density)',
                        value:
                          measurement.volumeLiters !== null
                            ? `${measurement.densityApprox ? '~' : ''}${
                                measurement.volumeLiters >= 1 || measurement.phase === 'Gas'
                                  ? `${measurement.volumeLiters.toPrecision(measurement.densityApprox ? 3 : 4)} L`
                                  : `${(measurement.volumeCm3 ?? 0).toPrecision(measurement.densityApprox ? 3 : 4)} mL`
                              }`
                            : '— unknown',
                      },
                      { label: 'Atoms', value: measurement.atomCountLabel },
                      {
                        label: measurement.phase === 'Gas' ? 'Gas density here' : 'Density',
                        value:
                          measurement.phaseDensityGPerL !== null
                            ? measurement.phase === 'Gas'
                              ? `${measurement.phaseDensityGPerL.toPrecision(4)} g/L`
                              : `${(measurement.phaseDensityGPerL / 1000).toPrecision(4)} g/cm³`
                            : '— unknown',
                      },
                      {
                        label: measurement.atomsPerParticle > 1 ? `Molar mass (${measurement.particleFormula})` : 'Molar mass',
                        value: `${measurement.particleMolarMass.toPrecision(6)} g/mol`,
                      },
                      {
                        label: measurement.sublimationPointK !== null ? 'Triple point (high pressure)' : 'Melting point',
                        value:
                          measurement.meltingPointK !== null
                            ? `${measurement.meltingPointK} K (${kelvinToCelsiusRounded(measurement.meltingPointK)} °C)`
                            : '— not measured',
                      },
                      measurement.phase === 'Gas' && measurement.molarVolumeLiters !== null
                        ? {
                            label: '1 mole here',
                            value: `${measurement.molarVolumeLiters.toPrecision(4)} L`,
                            accent: true,
                          }
                        : {
                            label: measurement.boilingEstimated ? 'Boiling point here (est.)' : 'Boiling point',
                            value:
                              measurement.boilingPointAtPressureK !== null && measurement.sublimationPointK === null
                                ? `${measurement.boilingEstimated ? '~' : ''}${Math.round(measurement.boilingPointAtPressureK)} K (${kelvinToCelsiusRounded(measurement.boilingPointAtPressureK)} °C)`
                                : measurement.sublimesNote
                                  ? `sublimes ~${measurement.sublimationPointK?.toLocaleString('en-US')} K`
                                  : '— not measured',
                          },
                    ].map((tile) => (
                      <div key={tile.label} className="rounded-xl border border-line/70 bg-ink/45 p-2.5">
                        <span className="block text-[0.68rem] font-semibold tracking-wide text-muted">{tile.label}</span>
                        <span
                          className={`whitespace-nowrap font-mono text-[0.83rem] font-extrabold tabular-nums ${tile.accent ? 'text-accent' : 'text-text'}`}
                        >
                          {tile.value.includes(' × 10^') ? (
                            <>
                              {tile.value.split(' × 10^')[0]} × 10<sup>{tile.value.split(' × 10^')[1]}</sup>
                            </>
                          ) : (
                            tile.value
                          )}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Draggable specimen — measured element as equipment.
                      Advanced visual: element colour system + phase art
                      (solid crystal / liquid vial / gas bubbles) so the user
                      sees WHAT the element looks like before dragging it. */}
                  <div className="grid gap-2 sm:grid-cols-2">
                    <div
                      role="button"
                      tabIndex={measurement.valid ? 0 : -1}
                      aria-label={`Drag ${clickedElement.name} specimen, ${labAmount} ${LAB_UNIT_LABELS[labUnit]}, ${measurement.phase}. Press Enter to put it in the tray.`}
                      draggable={measurement.valid}
                      onDragStart={(ev) => {
                        ev.dataTransfer.effectAllowed = 'copy'
                        ev.dataTransfer.setData(
                          'application/x-periodic-element+json',
                          buildLabJsonPayload(measurement, clickedSpec?.colors.primary),
                        )
                        ev.dataTransfer.setData('text/plain', buildLabSummaryText(measurement))
                        setIsDraggingSpecimen(true)
                      }}
                      onDragEnd={() => {
                        setIsDraggingSpecimen(false)
                        setTrayHot(false)
                      }}
                      onClick={() => {
                        // Touch/phone: tap puts the specimen in the tray (HTML5 drag is desktop-only).
                        if (!measurement.valid) return
                        setTrayItems((items) => [...items, { id: Date.now() + items.length, symbol: clickedElement.symbol, name: clickedElement.name, phase: measurement.phase, amountLabel: `${labAmount} ${LAB_UNIT_LABELS[labUnit]}`, massLabel: measurement.massKnown ? `${measurement.densityApprox ? '~' : ''}${measurement.massGrams.toPrecision(4)} g` : 'mass unknown', color: clickedSpec?.colors.primary }])
                      }}
                      onKeyDown={(ev) => {
                        if ((ev.key === 'Enter' || ev.key === ' ') && measurement.valid) {
                          ev.preventDefault()
                          setTrayItems((items) => [
                            ...items,
                            {
                              id: Date.now() + items.length,
                              symbol: clickedElement.symbol,
                              name: clickedElement.name,
                              phase: measurement.phase,
                              amountLabel: `${labAmount} ${LAB_UNIT_LABELS[labUnit]}`,
                              massLabel: measurement.massKnown
                                ? `${measurement.densityApprox ? '~' : ''}${measurement.massGrams.toPrecision(4)} g`
                                : 'mass unknown',
                              color: clickedSpec?.colors.primary,
                            },
                          ])
                        }
                      }}
                      className={`group relative overflow-hidden rounded-2xl border-2 p-3 select-none transition duration-200 ${
                        measurement.valid
                          ? 'cursor-grab hover:-translate-y-0.5 active:cursor-grabbing'
                          : 'cursor-not-allowed opacity-60'
                      } ${isDraggingSpecimen ? 'scale-[0.98] opacity-60' : ''}`}
                      style={{
                        borderColor: clickedSpec?.colors.primary ?? 'var(--color-accent)',
                        background: `linear-gradient(135deg, ${clickedSpec?.colors.shadow ?? '#0f172a'}55, var(--color-ink) 55%, ${clickedSpec?.colors.primary ?? '#22d3ee'}33)`,
                        boxShadow: `0 10px 32px -12px ${clickedSpec?.colors.glow ?? 'rgba(34,211,238,0.5)'}, inset 0 1px 0 rgba(255,255,255,0.14)`,
                      }}
                    >
                      {/* shine sweep */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 rotate-12 bg-white/10 blur-md transition-transform duration-700 group-hover:translate-x-[320%]"
                      />
                      <div className="relative flex items-center gap-3">
                        {/* Phase art chamber */}
                        <div
                          aria-hidden="true"
                          className="relative grid h-20 w-16 flex-none place-items-center overflow-hidden rounded-xl border border-white/25 bg-black/45"
                          style={{ boxShadow: `inset 0 0 24px ${clickedSpec?.colors.glow ?? 'transparent'}` }}
                        >
                          {measurement.phase === 'Solid' && (
                            <>
                              <div
                                className="absolute h-11 w-11 rotate-45 rounded-[0.65rem] border border-white/50"
                                style={{
                                  background: `linear-gradient(135deg, ${clickedSpec?.colors.specular ?? '#fff'} 0%, ${clickedSpec?.colors.secondary ?? '#94a3b8'} 28%, ${clickedSpec?.colors.primary ?? '#64748b'} 62%, ${clickedSpec?.colors.shadow ?? '#334155'} 100%)`,
                                  boxShadow: `0 8px 18px -6px ${clickedSpec?.colors.glow ?? 'transparent'}`,
                                }}
                              />
                              <div className="absolute h-11 w-px rotate-45 bg-white/50" />
                              <div className="absolute h-px w-11 rotate-45 bg-black/25" />
                            </>
                          )}
                          {measurement.phase === 'Liquid' && (
                            <div className="relative h-14 w-9 overflow-hidden rounded-b-2xl rounded-t-md border-2 border-white/45 bg-white/5">
                              <div
                                className="absolute inset-x-0 bottom-0 h-[68%]"
                                style={{
                                  background: `linear-gradient(180deg, ${clickedSpec?.colors.secondary ?? '#7dd3fc'}, ${clickedSpec?.colors.primary ?? '#0284c7'} 55%, ${clickedSpec?.colors.shadow ?? '#075985'})`,
                                }}
                              />
                              <div className="absolute inset-x-0 bottom-[62%] h-2 rounded-[100%] bg-white/45" />
                              <div className="absolute left-1 top-1 h-10 w-1 rounded-full bg-white/35" />
                            </div>
                          )}
                          {measurement.phase === 'Gas' && (
                            <>
                              {[
                                { left: '18%', size: 14, delay: '0s' },
                                { left: '44%', size: 20, delay: '0.35s' },
                                { left: '66%', size: 11, delay: '0.7s' },
                                { left: '34%', size: 8, delay: '1.05s' },
                              ].map((b, i) => (
                                <span
                                  key={i}
                                  className="absolute bottom-2 animate-bounce rounded-full border border-white/60"
                                  style={{
                                    left: b.left,
                                    width: b.size,
                                    height: b.size,
                                    animationDelay: b.delay,
                                    background: `radial-gradient(circle at 32% 30%, rgba(255,255,255,0.95), ${clickedSpec?.colors.secondary ?? '#bae6fd'}88 45%, ${clickedSpec?.colors.primary ?? '#38bdf8'}55)`,
                                  }}
                                />
                              ))}
                            </>
                          )}
                          {measurement.phase === 'Unknown' && (
                            <span className="font-mono text-3xl font-extrabold text-muted">?</span>
                          )}
                          <span className="absolute bottom-1 rounded-full bg-black/65 px-1.5 py-px font-mono text-[0.58rem] font-extrabold uppercase tracking-wider text-white">
                            {measurement.phase}
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="flex items-baseline gap-1.5 truncate text-sm font-extrabold text-text">
                            <span
                              className="font-mono text-lg leading-none"
                              style={{ color: clickedSpec?.colors.secondary ?? 'var(--color-accent)' }}
                            >
                              {clickedElement.symbol}
                            </span>
                            {clickedElement.name}
                            <span className="font-mono text-[0.65rem] font-bold text-muted">
                              Z={clickedElement.number}
                            </span>
                          </p>
                          <p className="mt-0.5 font-mono text-xl font-extrabold leading-tight tabular-nums text-text">
                            {labAmount} {LAB_UNIT_LABELS[labUnit]}
                            {measurement.massKnown && labUnit !== 'g' && labUnit !== 'kg' && (
                              <span className="ml-1.5 text-xs font-bold text-muted">
                                = {measurement.densityApprox ? '~' : ''}
                                {measurement.massGrams.toPrecision(4)} g
                              </span>
                            )}
                          </p>
                          {/* Colour system: swatches + hex, so colour is clear */}
                          <p className="mt-1 flex items-center gap-1 font-mono text-[0.6rem] font-bold uppercase text-muted">
                            {[clickedSpec?.colors.primary, clickedSpec?.colors.secondary, clickedSpec?.colors.shadow]
                              .filter(Boolean)
                              .map((c) => (
                                <span
                                  key={c}
                                  className="inline-block h-3 w-3 rounded-full border border-white/40"
                                  style={{ background: c }}
                                />
                              ))}
                            <span className="ml-0.5 normal-case">{clickedSpec?.colors.primary ?? ''}</span>
                          </p>
                          <p className="mt-1 flex items-center gap-1 text-[0.68rem] font-bold text-accent">
                            <GripVertical size={13} aria-hidden="true" />
                            {measurement.valid ? 'Drag me into the tray →' : 'Fix the amount above, then drag'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div
                      aria-label="Lab drop tray"
                      onDragOver={(ev) => {
                        if (ev.dataTransfer.types.includes('application/x-periodic-element+json')) {
                          ev.preventDefault()
                          ev.dataTransfer.dropEffect = 'copy'
                          setTrayHot(true)
                        }
                      }}
                      onDragLeave={() => setTrayHot(false)}
                      onDrop={(ev) => {
                        ev.preventDefault()
                        setTrayHot(false)
                        setIsDraggingSpecimen(false)
                        const raw = ev.dataTransfer.getData('application/x-periodic-element+json')
                        if (!raw) return
                        try {
                          const data = JSON.parse(raw) as {
                            element?: string
                            symbol?: string
                            state?: string
                            selectedAmount?: number
                            selectedUnit?: string
                            massGrams?: number | null
                            colorHex?: string | null
                          }
                          setTrayItems((items) => [
                            ...items,
                            {
                              id: Date.now() + items.length,
                              symbol: data.symbol ?? '?',
                              name: data.element ?? 'Element',
                              phase: data.state ? data.state[0]!.toUpperCase() + data.state.slice(1) : '',
                              amountLabel: `${data.selectedAmount ?? ''} ${data.selectedUnit ?? ''}`.trim(),
                              massLabel:
                                typeof data.massGrams === 'number'
                                  ? `${data.massGrams.toPrecision(4)} g`
                                  : 'mass unknown',
                              color: data.colorHex ?? undefined,
                            },
                          ])
                        } catch {
                          // Not our specimen data: ignore the drop.
                        }
                      }}
                      className={`relative overflow-hidden rounded-2xl border-2 border-dashed p-3 transition duration-200 ${
                        trayHot
                          ? 'scale-[1.01] border-accent bg-accent/15 shadow-[0_0_32px_-8px_var(--color-accent)]'
                          : 'border-line/70 bg-gradient-to-b from-panel/80 to-ink/70'
                      }`}
                    >
                      {/* bench rim */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-3 top-1.5 h-1 rounded-full bg-white/10"
                      />
                      <p className="flex items-center gap-1.5 text-xs font-extrabold text-text">
                        <FlaskConical size={14} className="text-accent" aria-hidden="true" />
                        Lab drop tray
                        {trayItems.length > 0 && (
                          <span className="rounded-full bg-accent px-1.5 py-px font-mono text-[0.62rem] font-extrabold text-slate-950">
                            {trayItems.length}
                          </span>
                        )}
                      </p>
                      {trayItems.length === 0 ? (
                        <p className="mt-1.5 text-[0.68rem] leading-relaxed text-muted">
                          {trayHot
                            ? 'Release to drop the specimen here.'
                            : 'Drop the specimen here to test. In Chemistry Lab this same drop will place the element into equipment. Touch / keyboard: focus the specimen and press Enter.'}
                        </p>
                      ) : (
                        <ul className="mt-2 flex flex-wrap gap-1.5">
                          {trayItems.map((item) => (
                            <li
                              key={item.id}
                              className="inline-flex items-center gap-1.5 rounded-full border bg-panel px-2.5 py-1 text-xs font-bold text-text shadow"
                              style={{ borderColor: item.color ?? 'var(--color-accent)' }}
                            >
                              <span
                                className="grid h-5 w-5 place-items-center rounded-md font-mono text-[0.62rem] font-extrabold text-white"
                                style={{ background: item.color ?? 'var(--color-accent)' }}
                              >
                                {item.symbol}
                              </span>
                              {item.amountLabel} · {item.phase} · {item.massLabel}
                              <button
                                type="button"
                                aria-label={`Remove ${item.name} from tray`}
                                onClick={() => setTrayItems((items) => items.filter((i) => i.id !== item.id))}
                                className="ml-0.5 grid h-8 w-8 place-items-center rounded-md text-muted hover:text-text"
                              >
                                <X size={13} aria-hidden="true" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )
      })()}
    </div>
  )
}
