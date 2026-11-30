import { useEffect, useId, useMemo, useState, type RefObject } from 'react'
import {
  ArrowLeft,
  Atom,
  BookOpen,
  Flame,
  Maximize2,
  Sparkles,
  X,
} from 'lucide-react'
import type { ElementRecord } from '../../domain/schema.ts'
import type { Isotope, IsotopeFile } from '../../domain/isotopes.ts'
import { CATEGORIES } from '../../domain/classification.ts'
import { getElementSpecimen } from '../../data/elementSpecimensData.ts'
import { formatDensity, formatInterval, formatMassShort, formatUncertainty } from '../../lib/format.ts'
import { AtomViewer, type AtomViewState, type OrbitalSelection } from '../atom/AtomViewer.tsx'
import type { AtomViewMode, CameraSnapshot } from '../atom/AtomScene.tsx'
import { IonizationLadder } from './IonizationLadder.tsx'
import { ThermalPhaseTransformer } from './ThermalPhaseTransformer.tsx'

interface Props {
  element: ElementRecord
  isOpen?: boolean
  onClose: () => void
  selectedIsotope: Isotope | undefined
  isotopeFile: IsotopeFile | null
  isotopesFailed: boolean
  atomViewState: AtomViewState
  cameraSnapshotRef: RefObject<CameraSnapshot | null>
  onModeChange: (mode: AtomViewMode) => void
  onOrbitalSelectionChange: (selection: OrbitalSelection | null) => void
  onElectronMotionChange: (enabled: boolean) => void
}

export function FullScreenDetailModal({
  element: e,
  isOpen = true,
  onClose,
  selectedIsotope,
  isotopeFile,
  isotopesFailed,
  atomViewState,
  cameraSnapshotRef,
  onModeChange,
  onOrbitalSelectionChange,
  onElectronMotionChange,
}: Props) {
  const [is3DFullscreen, setIs3DFullscreen] = useState(false)
  const headingId = useId()

  const cat = CATEGORIES[e.category]
  const specimen = useMemo(() => getElementSpecimen(e.number), [e.number])

  // Lock background body scroll while Full-Screen Modal is open (prevents double scrollbar)
  useEffect(() => {
    if (!isOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [isOpen])

  // Handle ESC key to close modal (or exit 3D fullscreen if active)
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Backspace' || ev.key === 'Escape') {
        if (is3DFullscreen) {
          ev.preventDefault()
          setIs3DFullscreen(false)
          return
        }
        if (ev.key === 'Escape') {
          ev.preventDefault()
          onClose()
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, is3DFullscreen, onClose])

  if (!isOpen) return null

  // Highly accessible readable typography (locked to Extra Large for maximum study comfort)
  const fontClass = 'text-lg sm:text-xl leading-relaxed'
  const titleClass = 'text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight'
  const sectionHeadingClass = 'text-2xl sm:text-3xl font-bold'

  // Kelvin to Celsius helper
  const kelvinToCelsius = (k: number | null) => {
    if (k === null) return null
    return (k - 273.15).toFixed(1)
  }

  // 1 kg volume in cm3
  const volumeCm3 = e.density?.unit === 'g/cm3' && e.density.value > 0 ? (1000 / e.density.value).toFixed(1) : null

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-text-scale="xlarge"
      aria-label={`Full-Screen Observatory for ${e.name}`}
      aria-labelledby={headingId}
      className="fixed inset-0 z-50 flex flex-col bg-ink text-text overflow-y-auto animate-in fade-in duration-200"
    >
      {/* Top sticky navigation bar */}
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-panel px-4 py-3 sm:px-6 shadow-md">
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close Full View for ${e.name}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-panel-2 px-3.5 text-sm font-semibold hover:border-accent hover:text-accent shadow-sm transition-colors"
          >
            <ArrowLeft size={18} aria-hidden="true" />
            <span>Close Full View</span>
          </button>

          {/* Psychology-Based Visual Element Emblem & Typography Banner */}
          <div className="flex items-center gap-3">
            <div
              className="relative flex h-14 w-14 sm:h-16 sm:w-16 flex-none flex-col items-center justify-between rounded-xl border p-1 shadow-lg transition-transform hover:scale-105"
              style={{
                borderColor: 'var(--cat, #38bdf8)',
                background: 'linear-gradient(135deg, color-mix(in oklab, var(--cat, #38bdf8) 25%, var(--color-ink)) 0%, var(--color-panel) 100%)',
                boxShadow: '0 0 16px -2px color-mix(in oklab, var(--cat, #38bdf8) 35%, transparent), inset 0 1px 1px rgba(255,255,255,0.2)',
              }}
              aria-hidden="true"
            >
              <span className="self-start text-[0.65rem] font-bold font-mono text-muted pl-0.5">
                {e.number}
              </span>
              <span className="text-2xl sm:text-3xl font-black tracking-tight" style={{ color: 'var(--cat, #38bdf8)' }}>
                {e.symbol}
              </span>
              <span className="text-[0.6rem] font-mono text-muted/80 truncate max-w-full">
                {formatMassShort(e)}
              </span>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 id={headingId} className={titleClass}>
                  {e.name}
                </h1>
                <span className="font-mono text-lg font-bold text-accent">({e.symbol})</span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-panel-2 px-2.5 py-0.5 text-xs font-semibold text-text shadow-sm">
                  <span
                    className="h-2 w-2 rounded-full flex-none"
                    style={{ background: 'var(--cat, #38bdf8)' }}
                    aria-hidden="true"
                  />
                  <span>{cat.label}</span>
                </span>
              </div>
              <p className="mt-0.5 text-xs text-muted flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span>Atomic #{e.number}</span>
                <span>&middot;</span>
                <span>Weight: {formatMassShort(e)} u</span>
                <span>&middot;</span>
                <span>{e.shells.length} Occupied Shells ({e.shells.join(', ')})</span>
                <span>&middot;</span>
                <span className="capitalize">{e.phase ?? 'Unknown Phase'} (298 K)</span>
              </p>
            </div>
          </div>
        </div>

        {/* Clean Right Controls (Removed Clutter as Requested) */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close fullscreen view"
            className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-panel hover:bg-panel-2 hover:border-accent shadow-sm transition-colors"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Main Full-Screen Body */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <div data-text-scale="xlarge" className="w-full">
        {/* Hero 3D Stage Section with Generous Vertical Height and Fullscreen Theater Launcher */}
        <section aria-label="3D Quantum Theater" className="mb-8 rounded-2xl border border-line bg-panel p-4 shadow-xl sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
            <div className="flex items-center gap-2">
              <Atom size={22} className="text-accent" aria-hidden="true" />
              <h3 className="text-lg font-bold text-text sm:text-xl">
                Interactive 3D Quantum Laboratory ({e.name})
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
                Active Orbiting Electrons &middot; Drag to Rotate
              </span>
              <button
                type="button"
                data-testid="fullscreen-3d-btn"
                onClick={() => setIs3DFullscreen(true)}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-accent/80 bg-accent/20 px-3.5 text-xs font-bold text-accent shadow-sm hover:bg-accent/30 hover:border-accent transition-colors"
              >
                <Maximize2 size={16} aria-hidden="true" />
                <span>Fullscreen 3D Theater</span>
              </button>
            </div>
          </div>

          <div className="mt-4">
            {!is3DFullscreen ? (
              <AtomViewer
                element={e}
                selectedIsotope={selectedIsotope ?? null}
                isotopesLoading={!isotopeFile && !isotopesFailed}
                isotopesFailed={isotopesFailed}
                viewState={atomViewState}
                stageHeight="tall"
                onLaunchFullscreen3D={() => setIs3DFullscreen(true)}
                cameraSnapshotRef={cameraSnapshotRef}
                onModeChange={onModeChange}
                onOrbitalSelectionChange={onOrbitalSelectionChange}
                onElectronMotionChange={onElectronMotionChange}
              />
            ) : (
              <div className="h-[460px] rounded-xl border border-dashed border-accent/40 bg-accent/5 flex flex-col items-center justify-center p-6 text-center text-xs text-muted">
                <Sparkles size={28} className="text-accent animate-pulse mb-2" />
                <p className="font-semibold text-text text-sm">Fullscreen 3D Quantum Theater Active</p>
                <p className="mt-1">Controls and live WebGL canvas transferred to fullscreen theater view.</p>
              </div>
            )}
          </div>
        </section>

        {/* Content Flow Container: Basic Fundamentals & Everyday Chemistry */}
        <div className={`space-y-8 ${fontClass}`}>
          {/* BLOCK 1: Basic / Plain Words & Real-World Form */}
          <BasicFundamentalsSection
            e={e}
            specimen={specimen}
            volumeCm3={volumeCm3}
            sectionHeadingClass={sectionHeadingClass}
            fontClass={fontClass}
          />

          {/* BLOCK 2: Intermediate Everyday Chemistry */}
          <IntermediateChemistrySection
            e={e}
            cat={cat}
            sectionHeadingClass={sectionHeadingClass}
            fontClass={fontClass}
            kelvinToCelsius={kelvinToCelsius}
          />

          {/* BLOCK 3: Advanced Quantum & Nuclear Science */}
          <AdvancedQuantumSection
            e={e}
            sectionHeadingClass={sectionHeadingClass}
            fontClass={fontClass}
          />
        </div>
        </div>
      </main>

      {/* Fullscreen 3D Quantum Theater Dedicated Modal */}
      {is3DFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Fullscreen 3D Quantum Theater for ${e.name}`}
          className="fixed inset-0 z-[100] flex flex-col bg-[#070b14] text-text animate-in fade-in duration-200"
        >
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line/80 bg-panel px-4 py-3 sm:px-6 shadow-md">
            <div className="flex items-center gap-3 sm:gap-4">
              <button
                type="button"
                data-testid="back-to-details-btn"
                onClick={() => setIs3DFullscreen(false)}
                aria-label="Back to Element Details"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-panel-2 px-3.5 text-xs font-bold text-text hover:border-accent hover:text-accent shadow-sm transition-colors"
              >
                <ArrowLeft size={16} aria-hidden="true" />
                <span>Back to Details</span>
                <kbd className="hidden sm:inline-block rounded border border-line/80 bg-ink px-1.5 py-0.5 font-mono text-[0.65rem] text-muted">
                  Backspace / Esc
                </kbd>
              </button>
              <div className="flex items-center gap-2.5">
                <span
                  className="grid h-9 w-9 place-items-center rounded-lg border font-bold text-base"
                  style={{
                    borderColor: 'var(--cat, #38bdf8)',
                    background: 'color-mix(in oklab, var(--cat, #38bdf8) 20%, transparent)',
                    color: 'var(--cat, #38bdf8)',
                  }}
                  aria-hidden="true"
                >
                  {e.symbol}
                </span>
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-text leading-tight">
                    {e.name} ({e.symbol})
                  </h2>
                  <p className="text-[0.7rem] text-muted">
                    Atomic #{e.number} &middot; {cat.label} &middot; 3D Quantum Theater
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden sm:inline-flex rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
                100% Fullscreen Theater Active
              </span>
              <button
                type="button"
                onClick={() => setIs3DFullscreen(false)}
                aria-label="Close Fullscreen 3D view"
                className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-panel hover:bg-panel-2 hover:border-accent shadow-sm transition-colors"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>
          </header>

          <div className="flex-1 w-full p-2 sm:p-4 min-h-0 flex flex-col overflow-hidden">
            <AtomViewer
              element={e}
              selectedIsotope={selectedIsotope ?? null}
              isotopesLoading={!isotopeFile && !isotopesFailed}
              isotopesFailed={isotopesFailed}
              viewState={atomViewState}
              stageHeight="fullscreen"
              cameraSnapshotRef={cameraSnapshotRef}
              onModeChange={onModeChange}
              onOrbitalSelectionChange={onOrbitalSelectionChange}
              onElectronMotionChange={onElectronMotionChange}
            />
          </div>
        </div>
      )}

      {/* Footer Return Action */}
      <footer className="border-t border-line bg-panel p-4 text-center">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-accent bg-accent px-6 text-base font-bold text-slate-950 shadow-lg hover:brightness-110"
        >
          <ArrowLeft size={18} aria-hidden="true" />
          <span>Return to Periodic Table Explorer</span>
        </button>
      </footer>
    </div>
  )
}

function BasicFundamentalsSection({
  e,
  specimen,
  volumeCm3: _volumeCm3,
  sectionHeadingClass,
  fontClass,
}: {
  e: ElementRecord
  specimen: ReturnType<typeof getElementSpecimen>
  volumeCm3: string | null
  sectionHeadingClass: string
  fontClass: string
}) {
  return (
    <section aria-labelledby="heading-fundamentals" className={`rounded-2xl border border-line bg-panel p-6 shadow-sm ${fontClass}`}>
      <div className="flex items-center gap-2 border-b border-line pb-3">
        <BookOpen size={22} className="text-accent" aria-hidden="true" />
        <h3 id="heading-fundamentals" className={sectionHeadingClass}>
          1. Everyday Practical Essentials
        </h3>
      </div>

      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        {/* Simple Plain-English Explanation */}
        <div className="rounded-xl border border-line bg-ink/40 p-4">
          <h4 className="font-bold text-accent">What is this element in plain words?</h4>
          <p className="mt-2 text-text/90">
            {e.uses
              ? e.uses
              : `${e.name} is a chemical element with symbol ${e.symbol} and atomic number ${e.number}. It is fundamental to modern industry and natural planetary chemistry.`}
          </p>

          <h4 className="mt-4 font-bold text-accent">Where is it found in nature?</h4>
          <p className="mt-2 text-text/90">
            {e.occurrence
              ? e.occurrence
              : 'Dispersed across the planetary crust and geological formations.'}
          </p>
        </div>

        {/* Real-World Natural Specimen, Photo & Thermal Transformation Engine */}
        {specimen && (
          <div className="w-full">
            <ThermalPhaseTransformer element={e} specimen={specimen} size="large" showOresAndEconomics={true} />
          </div>
        )}
      </div>
    </section>
  )
}

function IntermediateChemistrySection({
  e,
  cat,
  sectionHeadingClass,
  fontClass,
  kelvinToCelsius,
}: {
  e: ElementRecord
  cat: { label: string }
  sectionHeadingClass: string
  fontClass: string
  kelvinToCelsius: (k: number | null) => string | null
}) {
  return (
    <section aria-labelledby="heading-chemistry" className={`rounded-2xl border border-line bg-panel p-6 shadow-sm ${fontClass}`}>
      <div className="flex items-center justify-between border-b border-line pb-3">
        <div className="flex items-center gap-2">
          <Flame size={22} className="text-accent" aria-hidden="true" />
          <h3 id="heading-chemistry" className={sectionHeadingClass}>
            2. Physical State &amp; Intermediate Chemistry
          </h3>
        </div>
        <span className="text-xs font-semibold text-muted uppercase">Family: {cat.label}</span>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-line bg-ink/40 p-4">
          <span className="block text-xs font-semibold uppercase text-muted">Room State (298 K)</span>
          <span className="mt-1 block font-bold text-text text-xl">{e.phase ?? 'Unknown'}</span>
          <span className="text-xs text-muted">Solid, liquid, or gas at 1 atmosphere</span>
        </div>

        <div className="rounded-xl border border-line bg-ink/40 p-4">
          <span className="block text-xs font-semibold uppercase text-muted">Melting Point</span>
          <span className="mt-1 block font-mono font-bold text-text text-xl">
            {e.meltingPointK !== null ? `${e.meltingPointK} K` : 'Unmeasured'}
          </span>
          <span className="text-xs text-muted">
            {e.meltingPointK !== null ? `~${kelvinToCelsius(e.meltingPointK)} °C` : 'High decay / synthetic'}
          </span>
        </div>

        <div className="rounded-xl border border-line bg-ink/40 p-4">
          <span className="block text-xs font-semibold uppercase text-muted">Boiling Point</span>
          <span className="mt-1 block font-mono font-bold text-text text-xl">
            {e.boilingPointK !== null ? `${e.boilingPointK} K` : 'Unmeasured'}
          </span>
          <span className="text-xs text-muted">
            {e.boilingPointK !== null ? `~${kelvinToCelsius(e.boilingPointK)} °C` : 'High decay / synthetic'}
          </span>
        </div>

        <div className="rounded-xl border border-line bg-ink/40 p-4">
          <span className="block text-xs font-semibold uppercase text-muted">Density</span>
          <span className="mt-1 block font-mono font-bold text-text text-xl">
            {e.density ? formatDensity(e.density) : 'Unmeasured'}
          </span>
          <span className="text-xs text-muted">Mass per unit volume</span>
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-ink/40 p-4">
          <span className="block text-xs font-semibold uppercase text-muted">Common Oxidation States</span>
          <span className="mt-1 block font-mono font-bold text-text text-lg">
            {e.oxidationStates.common.length > 0
              ? e.oxidationStates.common.map((s) => (s > 0 ? `+${s}` : s)).join(', ')
              : 'None standard'}
          </span>
          <span className="text-xs text-muted">How many electrons it loses or gains in bonds</span>
        </div>

        <div className="rounded-xl border border-line bg-ink/40 p-4">
          <span className="block text-xs font-semibold uppercase text-muted">Paulings Electronegativity</span>
          <span className="mt-1 block font-mono font-bold text-text text-lg">
            {e.electronegativityPauling !== null ? `${e.electronegativityPauling}` : 'Unmeasured'}
          </span>
          <span className="text-xs text-muted">Chemical tendency to attract bonding electrons</span>
        </div>
      </div>
    </section>
  )
}

function AdvancedQuantumSection({
  e,
  sectionHeadingClass,
  fontClass,
}: {
  e: ElementRecord
  sectionHeadingClass: string
  fontClass: string
}) {
  return (
    <section aria-labelledby="heading-quantum" className={`rounded-2xl border border-line bg-panel p-6 shadow-sm ${fontClass}`}>
      <div className="flex items-center gap-2 border-b border-line pb-3">
        <Sparkles size={22} className="text-accent" aria-hidden="true" />
        <h3 id="heading-quantum" className={sectionHeadingClass}>
          3. Quantum Mechanics &amp; Ionization Cliff
        </h3>
      </div>

      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        {/* Electron Shells & Orbitals */}
        <div className="rounded-xl border border-line bg-ink/40 p-4">
          <h4 className="font-bold text-accent">Electron Configuration</h4>
          <div className="mt-2 rounded-lg border border-line bg-panel/80 p-3 font-mono text-base font-bold text-text">
            {e.electronConfiguration}
          </div>
          <div className="mt-2 text-xs text-muted">
            <span>Shorthand: </span>
            <span className="font-mono font-semibold text-text">{e.electronConfigurationShort}</span>
          </div>
          <div className="mt-1 text-xs text-muted">
            <span>Shell distribution (K, L, M, N...): </span>
            <span className="font-mono font-semibold text-text">{e.shells.join(', ')}</span>
          </div>

          <h4 className="mt-4 font-bold text-accent">CIAAW 2024 Atomic Mass</h4>
          <div className="mt-1 font-mono font-bold text-text text-lg">
            {e.atomicMass.kind === 'standard' ? (
              <span>{e.atomicMass.value} u &plusmn; {formatUncertainty(e.atomicMass.uncertainty)}</span>
            ) : e.atomicMass.kind === 'interval' ? (
              <span>{formatInterval(e.atomicMass)} u (Conventional: {e.atomicMass.value} u)</span>
            ) : (
              <span>[{e.atomicMass.value}] mass number</span>
            )}
          </div>
          <span className="text-xs text-muted">&copy; CIAAW 2024 &middot; IUPAC Verified</span>
        </div>

        {/* NIST Ionization Energy Ladder */}
        <div className="rounded-xl border border-line bg-ink/40 p-4">
          <IonizationLadder element={e} />
        </div>
      </div>
    </section>
  )
}
