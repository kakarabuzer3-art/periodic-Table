import { useEffect, useId, useState } from 'react'
import { ArrowLeft, Check, Coins, Copy, FlaskConical, Flame, Globe2, Orbit, Snowflake, Sparkles, X } from 'lucide-react'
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
  allowedUnitsForPhase,
  buildLabJsonPayload,
  buildLabSummaryText,
  computeLabMeasurement,
  defaultAmountForPhase,
  defaultUnitForPhase,
  presetsForPhase,
  type LabPhase,
  type LabUnit,
} from '../../lib/labMeasurement.ts'
import { kelvinToCelsiusRounded, phaseAtTemperature } from '../../lib/temperature.ts'
import { TemperatureBar } from '../table/TemperatureBar.tsx'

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

interface Props {
  isOpen: boolean
  onClose: () => void
}

export function QuantumPeriodicTableModal({ isOpen, onClose }: Props) {
  const [hoveredBlock, setHoveredBlock] = useState<'s' | 'p' | 'd' | 'f' | null>(null)
  const [hoveredElement, setHoveredElement] = useState<ElementRecord>(() => elements[78] ?? elements[0]!)
  const [clickedElement, setClickedElement] = useState<ElementRecord | null>(null)
  const [modalSection, setModalSection] = useState<'price' | 'lab'>('price')
  const [labAmount, setLabAmount] = useState<string>('10')
  const [labUnit, setLabUnit] = useState<LabUnit>('g')
  const [copyFormat, setCopyFormat] = useState<'json' | 'text'>('json')
  const [copied, setCopied] = useState<boolean>(false)
  const [currencyOverride, setCurrencyOverride] = useState<string>('AUTO')
  // One heat setting for the whole Quantum Table: tiles, preview and the
  // Lab Measure section all read the phase at this temperature.
  const [tempK, setTempK] = useState<number>(298)
  const [pressureAtm, setPressureAtm] = useState<string>('1')
  const headingId = useId()
  const priceModalHeadingId = useId()
  const amountInputId = useId()

  const currency = useLiveCurrencyPricing(currencyOverride)

  const openElementModal = (el: ElementRecord) => {
    const phase = phaseAtTemperature(el, tempK).phase
    setHoveredElement(el)
    setClickedElement(el)
    setLabUnit(defaultUnitForPhase(phase))
    setLabAmount(String(defaultAmountForPhase(phase)))
    setCopied(false)
  }

  // Heating/cooling can melt or boil the open element: when its phase
  // changes, the measurement section switches to that phase's own units
  // (solid g/kg, liquid mL/L, gas L at temperature + pressure).
  const handleTempChange = (nextK: number) => {
    if (clickedElement) {
      const before = phaseAtTemperature(clickedElement, tempK).phase
      const after = phaseAtTemperature(clickedElement, nextK).phase
      if (before !== after) {
        setLabUnit(defaultUnitForPhase(after))
        setLabAmount(String(defaultAmountForPhase(after)))
        setCopied(false)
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
      if (ev.key === 'Escape') {
        ev.preventDefault()
        if (clickedElement) {
          setClickedElement(null)
        } else {
          onClose()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, clickedElement, onClose])

  if (!isOpen) return null

  const hoveredSpec = getElementSpecimen(hoveredElement.number)
  const hoveredCat = CATEGORIES[hoveredElement.category]
  const hoveredUsd = hoveredSpec?.priceBenchmark.usdPerKg

  const clickedSpec = clickedElement ? getElementSpecimen(clickedElement.number) : undefined
  const clickedUsd = clickedSpec?.priceBenchmark.usdPerKg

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
              <h1 id={headingId} className="text-lg font-bold leading-none sm:text-xl text-text">
                Quantum Architecture Periodic Table
              </h1>
              <p className="mt-0.5 text-xs text-muted">
                Hover for live specimen &amp; {currency.currencyCode} / USD pricing &middot; Click any element for full valuation
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Currency Selector */}
          <label className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-ink/60 px-2.5 py-1 text-xs">
            <Globe2 size={14} className="text-accent" aria-hidden="true" />
            <span className="sr-only">Select display currency</span>
            <select
              aria-label="Display currency"
              value={currencyOverride}
              onChange={(ev) => setCurrencyOverride(ev.target.value)}
              className="bg-transparent font-mono text-xs font-bold text-text focus:outline-none cursor-pointer"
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

      <main className="mx-auto w-full max-w-[1720px] flex-1 px-4 py-6 sm:px-6">
        {/* Heat: scrub temperature and watch solids melt / liquids boil.
            The Lab Measure section measures the phase at this temperature. */}
        <div className="mb-5 rounded-2xl border border-line bg-panel p-3.5 sm:p-4">
          <TemperatureBar elements={elements} tempK={tempK} onChangeTemp={handleTempChange} />
          <p className="mt-1.5 text-xs text-muted">
            Dot on each tile = phase at this heat: <span className="text-sky-300 font-semibold">solid</span> ·{' '}
            <span className="text-amber-300 font-semibold">liquid</span> ·{' '}
            <span className="text-rose-300 font-semibold">gas</span>. Click an element, then Lab Measure &amp; Copy
            measures it in that phase.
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
                      className={`rounded-md border px-2 py-0.5 font-bold motion-safe:transition ${cls} ${
                        hoveredBlock === b ? 'ring-2 ring-accent scale-105' : ''
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div
                className="grid gap-1.5 min-w-[680px]"
                style={{ gridTemplateColumns: 'repeat(18, minmax(0, 1fr))' }}
              >
                {elements.map((el) => {
                  const tilePhase = phaseAtTemperature(el, tempK).phase
                  const isActive = hoveredElement.number === el.number
                  const isDimmed = hoveredBlock !== null && hoveredBlock !== el.block
                  const blockStyle =
                    el.block === 's'
                      ? 'border-rose-500/40 border-t-2 border-t-rose-400 bg-gradient-to-b from-rose-500/20 via-rose-950/35 to-ink/90 hover:border-rose-300 hover:shadow-[0_0_20px_rgba(244,63,94,0.45)]'
                      : el.block === 'p'
                        ? 'border-emerald-500/40 border-t-2 border-t-emerald-400 bg-gradient-to-b from-emerald-500/20 via-emerald-950/35 to-ink/90 hover:border-emerald-300 hover:shadow-[0_0_20px_rgba(16,185,129,0.45)]'
                        : el.block === 'd'
                          ? 'border-sky-500/40 border-t-2 border-t-sky-400 bg-gradient-to-b from-sky-500/20 via-sky-950/35 to-ink/90 hover:border-sky-300 hover:shadow-[0_0_20px_rgba(56,189,248,0.45)]'
                          : 'border-purple-500/40 border-t-2 border-t-purple-400 bg-gradient-to-b from-purple-500/20 via-purple-950/35 to-ink/90 hover:border-purple-300 hover:shadow-[0_0_20px_rgba(168,85,247,0.45)]'

                  return (
                    <button
                      key={el.number}
                      type="button"
                      onMouseEnter={() => setHoveredElement(el)}
                      onFocus={() => setHoveredElement(el)}
                      onClick={() => openElementModal(el)}
                      aria-label={`${el.name}, ${tilePhase.toLowerCase()} at ${tempK} kelvin`}
                      style={{ gridRow: el.position.row + 1, gridColumn: el.position.col + 1 }}
                      className={`group relative flex flex-col items-center justify-center rounded-lg border p-1 sm:p-1.5 text-center shadow-sm motion-safe:transition-all duration-200 hover:-translate-y-1 hover:scale-110 hover:z-20 ${blockStyle} ${
                        isActive ? 'ring-2 ring-accent border-accent shadow-[0_0_22px_rgba(56,189,248,0.5)] z-10' : ''
                      } ${isDimmed ? 'opacity-35 grayscale-[0.6]' : 'opacity-100'}`}
                    >
                      <span
                        className={`absolute top-1 left-1 h-1.5 w-1.5 rounded-full ${PHASE_DOT[tilePhase]}`}
                        aria-hidden="true"
                      />
                      {isActive && (
                        <span
                          className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-accent motion-safe:animate-ping"
                          aria-hidden="true"
                        />
                      )}
                      <span className="font-mono text-[0.55rem] text-muted leading-none self-start">
                        {el.number}
                      </span>
                      <span className="mt-0.5 text-xs sm:text-sm font-extrabold text-text group-hover:text-accent leading-tight">
                        {el.symbol}
                      </span>
                      <span className="hidden lg:block w-full truncate text-[0.5rem] text-muted leading-tight">
                        {el.name}
                      </span>
                    </button>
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
                  {phaseAtTemperature(hoveredElement, tempK).phase}
                  <span className="text-muted font-normal"> (room: {hoveredElement.phase ?? 'Unknown'})</span>
                </dd>
              </div>
              <div>
                <dt className="text-muted">Melting point</dt>
                <dd className="font-mono text-text tabular-nums">
                  {hoveredElement.meltingPointK !== null ? `${hoveredElement.meltingPointK} K` : '—'}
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
            </div>

            {/* Live Updated World Price Box (USD + Local IP/Locale Currency) */}
            <div className="mt-3.5 rounded-xl border border-accent/35 bg-ink/60 p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-bold text-accent">
                  <Coins size={14} aria-hidden="true" />
                  <span>Live World Market Price (1 kg)</span>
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
      </main>

      {/* CENTERED ELEMENT MODAL (2 Sections: Market Price & 3D Lab Measure + Copy) */}
      {clickedElement && (() => {
        const parsedAmount = Number.parseFloat(labAmount)
        const parsedPressure = Number.parseFloat(pressureAtm)
        const measurement = computeLabMeasurement(
          clickedElement,
          Number.isFinite(parsedAmount) ? parsedAmount : 0,
          labUnit,
          {
            temperatureK: tempK,
            pressureAtm: Number.isFinite(parsedPressure) && parsedPressure > 0 ? parsedPressure : 1,
          },
        )
        const phasePresets = presetsForPhase(measurement.phase)
        const unitOptions = allowedUnitsForPhase(measurement.phase)
        const copyPayload =
          copyFormat === 'json'
            ? buildLabJsonPayload(measurement, clickedSpec?.colors.primary)
            : buildLabSummaryText(measurement)

        const handleCopyForLab = async () => {
          try {
            if (navigator.clipboard?.writeText) {
              await navigator.clipboard.writeText(copyPayload)
            }
          } catch {
            // Fallback still sets copied feedback for preview/test environments
          }
          setCopied(true)
          window.setTimeout(() => setCopied(false), 2500)
        }

        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={priceModalHeadingId}
            onClick={(ev) => {
              if (ev.target === ev.currentTarget) setClickedElement(null)
            }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-accent/45 bg-panel p-5 sm:p-6 shadow-2xl">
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
                        {measurement.phase} · {tempK.toLocaleString('en-US')} K
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-muted">
                      Z = {clickedElement.number} &middot; {clickedSpec?.commercialStatusLabel ?? 'Elemental Reagent'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setClickedElement(null)}
                  aria-label="Close Element Action Dialog"
                  className="grid h-10 w-10 place-items-center rounded-lg border border-line bg-ink/60 hover:border-accent hover:text-accent"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>

              {/* Element Real-World Specimen Picture & Physical State */}
              <div className="mt-4">
                <ElementPhotoViewer element={clickedElement} size="spotlight" showCaption={false} />
              </div>

              {/* 2-Section Switcher: Market Price vs Lab Measure & Copy */}
              <div
                role="tablist"
                aria-label="Element modal sections"
                className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl border border-line bg-ink/60 p-1"
              >
                <button
                  role="tab"
                  type="button"
                  aria-selected={modalSection === 'price'}
                  onClick={() => setModalSection('price')}
                  className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    modalSection === 'price'
                      ? 'bg-accent text-slate-950 shadow-sm'
                      : 'text-muted hover:text-text hover:bg-panel/60'
                  }`}
                >
                  <Coins size={14} aria-hidden="true" />
                  <span>Market Price</span>
                </button>
                <button
                  role="tab"
                  type="button"
                  aria-selected={modalSection === 'lab'}
                  onClick={() => setModalSection('lab')}
                  className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    modalSection === 'lab'
                      ? 'bg-accent text-slate-950 shadow-sm'
                      : 'text-muted hover:text-text hover:bg-panel/60'
                  }`}
                >
                  <FlaskConical size={14} aria-hidden="true" />
                  <span>Lab Measure &amp; Copy</span>
                </button>
              </div>

              {modalSection === 'price' ? (
                <>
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
                </>
              ) : (
                /* SECTION 2: 3D Lab Measure & Copy */
                <div className="mt-4 space-y-4">
                  <div className="rounded-xl border border-line/70 bg-ink/50 p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label htmlFor={amountInputId} className="text-xs font-bold text-text">
                        Measure Reagent for 3D Lab — {measurement.phase} at {tempK.toLocaleString('en-US')} K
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
                        <span className="font-bold text-text">Heat</span>
                        <span className="font-mono font-bold text-accent tabular-nums">
                          {tempK.toLocaleString('en-US')} K ({kelvinToCelsiusRounded(tempK)} °C)
                        </span>
                        <div className="ml-auto flex flex-wrap gap-1.5">
                          <button type="button" onClick={() => handleTempChange(298)} className="min-h-8 rounded-md border border-line px-2 font-mono text-[0.68rem] font-semibold text-muted hover:border-accent hover:text-accent">
                            Room 298 K
                          </button>
                          {clickedElement.meltingPointK !== null && (
                            <button type="button" onClick={() => handleTempChange(Math.round(clickedElement.meltingPointK as number))} className="min-h-8 rounded-md border border-line px-2 font-mono text-[0.68rem] font-semibold text-muted hover:border-accent hover:text-accent">
                              {clickedElement.number === 6 || clickedElement.number === 33 ? 'Sublime' : 'Melt'} {Math.round(clickedElement.meltingPointK)} K
                            </button>
                          )}
                          {clickedElement.boilingPointK !== null && (
                            <button type="button" onClick={() => handleTempChange(Math.round(clickedElement.boilingPointK as number))} className="min-h-8 rounded-md border border-line px-2 font-mono text-[0.68rem] font-semibold text-muted hover:border-accent hover:text-accent">
                              Boil {Math.round(clickedElement.boilingPointK)} K
                            </button>
                          )}
                        </div>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={6000}
                        step={1}
                        value={tempK}
                        onChange={(ev) => handleTempChange(Number(ev.target.value))}
                        aria-label={`Heat for ${clickedElement.name} in kelvin`}
                        aria-valuetext={`${tempK} kelvin, ${measurement.phase}`}
                        className="mt-1 h-10 w-full cursor-pointer accent-amber-400"
                      />
                      {/* Phase timeline: Solid --melt--> Liquid --boil--> Gas */}
                      <div className="flex items-center gap-1 text-[0.68rem] font-bold" aria-hidden="true">
                        {(['Solid', 'Liquid', 'Gas'] as const).map((ph, i) => (
                          <span key={ph} className="flex flex-1 items-center gap-1">
                            <span className={`flex-1 rounded-md border px-2 py-1 text-center ${measurement.phase === ph ? PHASE_BADGE[ph] : 'border-line/60 text-muted'}`}>
                              {ph}
                            </span>
                            {i < 2 && (
                              <span className="flex-none font-mono text-[0.6rem] text-muted">
                                {i === 0
                                  ? clickedElement.meltingPointK !== null ? `${Math.round(clickedElement.meltingPointK)} K →` : 'melt ? →'
                                  : clickedElement.boilingPointK !== null ? `${Math.round(clickedElement.boilingPointK)} K →` : 'boil ? →'}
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
                      </p>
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
                          setCopied(false)
                        }}
                        className="h-10 w-full rounded-lg border border-line bg-panel px-3 font-mono text-sm font-bold text-text focus:border-accent focus:outline-none"
                      />
                      <select
                        aria-label="Measurement unit"
                        value={labUnit}
                        onChange={(ev) => {
                          setLabUnit(ev.target.value as LabUnit)
                          setCopied(false)
                        }}
                        className="h-10 rounded-lg border border-line bg-panel px-3 font-mono text-sm font-bold text-accent focus:border-accent focus:outline-none"
                      >
                        {unitOptions.map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Quick Presets tailored to Solid, Liquid, or Gas */}
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {phasePresets.map((p) => (
                        <button
                          key={p.label}
                          type="button"
                          onClick={() => {
                            setLabAmount(String(p.amount))
                            setLabUnit(p.unit)
                            setCopied(false)
                          }}
                          className="min-h-8 rounded-md border border-line/70 bg-panel/70 px-2.5 py-1 font-mono text-xs font-semibold text-muted hover:border-accent hover:text-accent transition-colors"
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {measurement.phase === 'Gas' && (
                    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-rose-500/35 bg-ink/50 p-3 text-xs">
                      <label htmlFor={`${amountInputId}-pressure`} className="font-bold text-text">
                        Gas pressure
                      </label>
                      <input
                        id={`${amountInputId}-pressure`}
                        type="number"
                        min="0.01"
                        step="any"
                        value={pressureAtm}
                        onChange={(ev) => { setPressureAtm(ev.target.value); setCopied(false) }}
                        className="h-10 w-24 rounded-lg border border-line bg-panel px-3 font-mono text-sm font-bold text-text focus:border-accent focus:outline-none"
                      />
                      <span className="font-mono font-bold text-accent">atm</span>
                      <span className="text-muted">
                        = {(measurement.pressureAtm * 1.01325).toPrecision(4)} bar · {(measurement.pressureAtm * 101.325).toPrecision(5)} kPa
                        {measurement.molarVolumeLiters !== null
                          ? ` · 1 mol = ${measurement.molarVolumeLiters.toPrecision(4)} L here`
                          : ''}
                      </span>
                    </div>
                  )}

                  {/* Phase properties readout — tiles switch with Solid / Liquid / Gas */}
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 text-xs">
                    {[
                      {
                        label: measurement.phase === 'Solid' ? 'Exact Mass (balance)' : 'Exact Mass',
                        value: measurement.massKnown
                          ? measurement.massGrams >= 1000
                            ? `${measurement.massKg.toPrecision(4)} kg`
                            : `${measurement.massGrams.toPrecision(4)} g`
                          : '— unknown',
                      },
                      { label: 'Moles (n)', value: `${measurement.moles.toPrecision(4)} mol`, accent: true },
                      {
                        label:
                          measurement.phase === 'Gas'
                            ? 'Volume (at heat + pressure)'
                            : measurement.phase === 'Liquid'
                              ? 'Volume (cylinder)'
                              : 'Volume (from density)',
                        value:
                          measurement.volumeLiters !== null
                            ? measurement.volumeLiters >= 1 || measurement.phase === 'Gas'
                              ? `${measurement.volumeLiters.toPrecision(4)} L`
                              : `${(measurement.volumeCm3 ?? 0).toPrecision(4)} mL`
                            : '— unknown',
                      },
                      { label: 'Atoms', value: measurement.atomCountLabel },
                      {
                        label: measurement.phase === 'Gas' ? 'Gas density here' : 'Density ρ',
                        value:
                          measurement.phaseDensityGPerL !== null
                            ? measurement.phase === 'Gas'
                              ? `${measurement.phaseDensityGPerL.toPrecision(4)} g/L`
                              : `${(measurement.phaseDensityGPerL / 1000).toPrecision(4)} g/cm³`
                            : '— unknown',
                      },
                      {
                        label: 'Molar mass',
                        value: measurement.molarMassGmol !== null ? `${measurement.molarMassGmol} g/mol` : '—',
                      },
                      {
                        label: 'Melting point',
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
                            label: 'Boiling point',
                            value:
                              measurement.boilingPointK !== null
                                ? `${measurement.boilingPointK} K (${kelvinToCelsiusRounded(measurement.boilingPointK)} °C)`
                                : measurement.sublimesNote
                                  ? 'sublimes (no normal boiling)'
                                  : '— not measured',
                          },
                    ].map((tile) => (
                      <div key={tile.label} className="rounded-xl border border-line/70 bg-ink/45 p-2.5">
                        <span className="block text-[0.62rem] text-muted uppercase">{tile.label}</span>
                        <span className={`font-mono text-sm font-extrabold ${tile.accent ? 'text-accent' : 'text-text'}`}>
                          {tile.value}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Lab Paste Format & Copy Payload Preview */}
                  <div className="rounded-xl border border-line/70 bg-ink/60 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-line/50">
                      <span className="text-xs font-bold text-text">3D Lab Paste Payload</span>
                      <div className="flex rounded-lg border border-line bg-panel p-0.5 gap-1 text-xs">
                        <button
                          type="button"
                          onClick={() => setCopyFormat('json')}
                          className={`rounded px-2 py-0.5 font-mono text-[0.68rem] font-bold ${
                            copyFormat === 'json' ? 'bg-accent text-slate-950' : 'text-muted hover:text-text'
                          }`}
                        >
                          Lab JSON
                        </button>
                        <button
                          type="button"
                          onClick={() => setCopyFormat('text')}
                          className={`rounded px-2 py-0.5 font-mono text-[0.68rem] font-bold ${
                            copyFormat === 'text' ? 'bg-accent text-slate-950' : 'text-muted hover:text-text'
                          }`}
                        >
                          Summary Text
                        </button>
                      </div>
                    </div>

                    <pre className="mt-2 max-h-32 overflow-y-auto rounded-lg bg-black/50 p-2.5 font-mono text-[0.68rem] text-sky-200 leading-relaxed whitespace-pre-wrap">
                      {copyPayload}
                    </pre>

                    <button
                      type="button"
                      onClick={handleCopyForLab}
                      className="mt-3 inline-flex w-full min-h-11 items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-extrabold text-slate-950 shadow-md hover:brightness-110 transition"
                    >
                      {copied ? (
                        <>
                          <Check size={17} aria-hidden="true" />
                          <span>Copied for 3D Lab! Ready to Paste</span>
                        </>
                      ) : (
                        <>
                          <Copy size={17} aria-hidden="true" />
                          <span>Copy Element &amp; Measurement for 3D Lab</span>
                        </>
                      )}
                    </button>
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
