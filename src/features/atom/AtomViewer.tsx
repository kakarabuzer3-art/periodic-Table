import { Info } from 'lucide-react'
import { Suspense, lazy, useCallback, useEffect, useId, useMemo, useRef, useState, type RefObject } from 'react'
import type { Isotope } from '../../domain/isotopes.ts'
import type { ElementRecord } from '../../domain/schema.ts'
import { AtomControls } from './AtomControls.tsx'
import { AtomErrorBoundary } from './AtomErrorBoundary.tsx'
import { AtomFallback } from './AtomFallback.tsx'
import { AtomLegend } from './AtomLegend.tsx'
import { buildAtomModel, type AtomModel } from './atomModel.ts'
import type { AtomViewMode, CameraControlHandle, CameraSnapshot } from './AtomScene.tsx'
import type { OrbitalStyle } from './OrbitalViewer3D.tsx'
import {
  ORBITAL_FAMILY_INFO,
  buildAtomOrbitals,
  defaultSubshellId,
  shellLetter,
  type OrbitalShapeId,
} from './orbitalOccupancy.ts'
import { detectWebGL2, resetWebGL2Cache } from './webglSupport.ts'

// Lazy-loaded so Three.js and React Three Fiber never bloat the initial 118-element periodic table bundle.
const AtomCanvas = lazy(() => import('./AtomCanvas.tsx'))

export interface OrbitalSelection {
  elementNumber: number
  subshellId: string
  orbitalId: OrbitalShapeId
}

export interface AtomViewState {
  mode: AtomViewMode
  orbitalSelection: OrbitalSelection | null
  electronMotion: boolean
}

interface Props {
  element: ElementRecord
  selectedIsotope: Isotope | null
  isotopesLoading: boolean
  isotopesFailed: boolean
  /** Optional integer ion charge (0 = neutral). Preserves AtomModel ion safety when supplied. */
  charge?: number
  /** Optional lifted view state owned above responsive container boundaries (e.g. DetailContainer). */
  viewState?: AtomViewState
  /** Tall or fullscreen stage height for dedicated observatory views */
  stageHeight?: 'standard' | 'tall' | 'fullscreen'
  onLaunchFullscreen3D?: () => void
  cameraSnapshotRef?: RefObject<CameraSnapshot | null>
  onModeChange?: (mode: AtomViewMode) => void
  onOrbitalSelectionChange?: (selection: OrbitalSelection | null) => void
  onElectronMotionChange?: (enabled: boolean) => void
}

export function AtomViewer({
  element,
  selectedIsotope,
  isotopesLoading,
  isotopesFailed,
  charge = 0,
  viewState,
  stageHeight = 'standard',
  onLaunchFullscreen3D,
  cameraSnapshotRef,
  onModeChange,
  onOrbitalSelectionChange,
  onElectronMotionChange,
}: Props) {
  // Uncontrolled fallbacks when AtomViewer is rendered standalone (e.g. unit tests);
  // when hosted in DetailContainer/DetailPanel, DetailContainer is the single state owner.
  const [localMode, setLocalMode] = useState<AtomViewMode>('shell')
  const [localElectronMotion, setLocalElectronMotion] = useState(() => {
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return false
    }
    return true
  })
  const [localOrbitalSelection, setLocalOrbitalSelection] = useState<OrbitalSelection | null>(null)

  const mode = viewState ? viewState.mode : localMode
  const electronMotion = viewState ? viewState.electronMotion : localElectronMotion
  const orbitalSelection = viewState ? viewState.orbitalSelection : localOrbitalSelection

  const setMode = useCallback(
    (next: AtomViewMode) => {
      if (onModeChange) onModeChange(next)
      else setLocalMode(next)
    },
    [onModeChange],
  )

  const setOrbitalSelection = useCallback(
    (next: OrbitalSelection | null) => {
      if (onOrbitalSelectionChange) onOrbitalSelectionChange(next)
      else setLocalOrbitalSelection(next)
    },
    [onOrbitalSelectionChange],
  )

  const setElectronMotion = useCallback(
    (next: boolean) => {
      if (onElectronMotionChange) onElectronMotionChange(next)
      else setLocalElectronMotion(next)
    },
    [onElectronMotionChange],
  )

  const [showMotionInfo, setShowMotionInfo] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [pinned, setPinned] = useState(() => {
    if (typeof window === 'undefined') return false
    try {
      const saved = localStorage.getItem('pt-pin-3d-v1')
      return saved === 'true'
    } catch {
      return false
    }
  })

  const togglePin = useCallback(() => {
    setPinned((prev) => {
      const next = !prev
      try {
        localStorage.setItem('pt-pin-3d-v1', String(next))
      } catch {}
      return next
    })
  }, [])

  const [highlightedShell, setHighlightedShell] = useState<number | null>(null)
  const [orbitalStyle, setOrbitalStyle] = useState<OrbitalStyle>('lobe')
  const [isInViewport, setIsInViewport] = useState(true)
  const [isPageVisible, setIsPageVisible] = useState(
    () => typeof document === 'undefined' || !document.hidden,
  )
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [contextLost, setContextLost] = useState(false)

  const motionInfoId = useId()
  const viewportRef = useRef<HTMLDivElement | null>(null)
  const cameraControlsRef = useRef<CameraControlHandle | null>(null)
  const registerControls = useCallback((handle: CameraControlHandle | null) => {
    cameraControlsRef.current = handle
  }, [])
  const handleContextLost = useCallback(() => setContextLost(true), [])
  const handleContextRestored = useCallback(() => setContextLost(false), [])

  const [webglRetry, setWebglRetry] = useState(0)
  // Retry must re-probe: a cached "unsupported" from a transient failure
  // otherwise locks the user into 2D for the whole session.
  const webgl = useMemo(() => detectWebGL2(), [webglRetry])
  const handleRetry3D = useCallback(() => {
    resetWebGL2Cache()
    setContextLost(false)
    setWebglRetry((n) => n + 1)
  }, [])

  // Build validated AtomModel strictly through buildAtomModel() when an isotope mass number is known.
  const model: AtomModel | null = useMemo(() => {
    if (!selectedIsotope) return null
    try {
      return buildAtomModel(element, selectedIsotope.a, charge)
    } catch {
      return null
    }
  }, [element, selectedIsotope, charge])

  const hasViewport = Boolean(model)

  // Track viewport visibility so animation pauses whenever the viewer scrolls out of sight.
  useEffect(() => {
    const node = viewportRef.current
    if (!hasViewport || !node || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry) setIsInViewport(entry.isIntersecting)
      },
      { threshold: 0.05 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [hasViewport, mode])

  // Pause animation automatically when the browser tab is hidden.
  useEffect(() => {
    if (typeof document === 'undefined') return
    const onVisibilityChange = () => setIsPageVisible(!document.hidden)
    document.addEventListener('visibilitychange', onVisibilityChange)
    return () => document.removeEventListener('visibilitychange', onVisibilityChange)
  }, [])

  // Respect prefers-reduced-motion changes dynamically: automatically turn motion OFF if reduced motion is enabled.
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches)
      if (event.matches) setElectronMotion(false)
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [setElectronMotion])

  const subshells = useMemo(() => (model ? buildAtomOrbitals(model) : null), [model])

  // Resolve active subshell cleanly for the current element (resets to valence subshell when element changes).
  const scopedSelection =
    orbitalSelection && orbitalSelection.elementNumber === element.number ? orbitalSelection : null

  const activeSubshell = useMemo(() => {
    if (!subshells || subshells.length === 0) return null
    const found = scopedSelection
      ? subshells.find((s) => s.id === scopedSelection.subshellId)
      : undefined
    if (found) return found
    const defId = defaultSubshellId(subshells)
    return subshells.find((s) => s.id === defId) ?? subshells[0] ?? null
  }, [subshells, scopedSelection])

  // Resolve active individual orbital shape within the selected subshell.
  const activeOrbital = useMemo(() => {
    if (!activeSubshell) return null
    const found = scopedSelection
      ? activeSubshell.orbitals.find((o) => o.id === scopedSelection.orbitalId)
      : undefined
    return found ?? activeSubshell.orbitals[0] ?? null
  }, [activeSubshell, scopedSelection])

  const canRenderOrbital = Boolean(model && activeSubshell && activeOrbital)
  const effectiveMode: AtomViewMode = mode === 'orbital' && canRenderOrbital ? 'orbital' : 'shell'

  // Unknown isotope fallback state: never invent a mass number or neutron count.
  if (!model) {
    return (
      <section aria-label={`3D atom viewer for ${element.name}`} className="mt-3 rounded-xl border border-line bg-ink/35 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">Interactive 3D Atom</h3>
          {!element.electronConfigurationConfirmed && (
            <span className="rounded border border-warn/60 bg-warn/10 px-2 py-0.5 text-[0.7rem] font-semibold text-warn">
              Configuration unconfirmed
            </span>
          )}
        </div>
        {isotopesLoading ? (
          <div role="status" className="mt-2 flex h-52 items-center justify-center rounded-lg border border-line/60 bg-ink/70 text-sm text-muted">
            Loading isotope and atomic structure&hellip;
          </div>
        ) : (
          <div className="mt-2 rounded-lg border border-line/60 bg-ink/70 p-3 text-sm">
            <p className="font-medium text-text">Nucleus details unavailable for {element.name}</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              {isotopesFailed
                ? 'Isotope data could not be loaded, so no mass number or neutron count is assumed.'
                : 'No established isotope record is available for this element, so neutron counts are not invented from atomic weight.'}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-3 text-xs text-muted">
              <span>Protons: <strong className="font-mono text-text">{element.number}</strong></span>
              <span>Electrons (neutral): <strong className="font-mono text-text">{element.number}</strong></span>
              <span>Shells: <strong className="font-mono text-text">{element.shells.join(', ')}</strong></span>
            </div>
          </div>
        )}
      </section>
    )
  }

  const isotopeLabel = `${element.name}-${model.nucleus.massNumber}`
  const showFallback = !webgl.supported || contextLost
  const fallbackReason = !webgl.supported ? 'unsupported' : 'context-lost'
  const orbitalTitle =
    activeSubshell && activeOrbital ? `${activeSubshell.n}${activeOrbital.label}` : undefined
  const familyInfo = activeSubshell ? ORBITAL_FAMILY_INFO[activeSubshell.letter] : null
  const animateShellElectrons =
    effectiveMode === 'shell' && electronMotion && isInViewport && isPageVisible && !showFallback

  return (
    <section
      aria-label={`3D atom viewer for ${isotopeLabel}`}
      data-testid="atom-viewer"
      data-element={element.symbol}
      data-isotope={model.nucleus.massNumber}
      data-mode={mode}
      data-motion={effectiveMode === 'shell' && electronMotion ? 'on' : 'off'}
      className="mt-3 rounded-xl border border-line bg-ink/35 p-3"
    >
      {/* Header row: semantic section heading + isotope badge + unconfirmed badge */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
            Interactive 3D Atom
          </h3>
          <span className="text-xs font-semibold text-text" data-testid="atom-isotope-label">
            {isotopeLabel}
            {model.charge !== 0 && (
              <span className="ml-1 font-mono text-warn">
                ({model.charge > 0 ? `${model.charge}+` : `${Math.abs(model.charge)}\u2212`})
              </span>
            )}
          </span>
        </div>
        {!model.configurationConfirmed && (
          <span
            data-testid="atom-unconfirmed-badge"
            className="rounded border border-warn/60 bg-warn/10 px-2 py-0.5 text-[0.7rem] font-semibold text-warn"
          >
            Configuration unconfirmed
          </span>
        )}
      </div>
      <p className="sr-only" data-testid="atom-sr-summary">
        {element.name} (atomic number {element.number}), isotope {isotopeLabel}: {model.nucleus.protons} protons,{' '}
        {model.nucleus.neutrons} neutrons, {model.electrons} electrons across {model.shells.length}{' '}
        {model.shells.length === 1 ? 'shell' : 'shells'} ({model.shells.join(', ')}). Active view:{' '}
        {effectiveMode === 'orbital' && orbitalTitle
          ? `Orbital Model showing ${orbitalTitle} (${familyInfo?.typeLabel ?? 'orbital'})`
          : electronMotion
            ? 'Shell Model (animated Bohr-style diagram)'
            : 'Shell Model (static Bohr-style diagram)'}
        .
      </p>

      {/* Compact Shell / Orbital mode selector */}
      <div role="group" aria-label="Atomic model mode" className="mt-2 grid grid-cols-2 overflow-hidden rounded-lg border border-line">
        <button
          type="button"
          aria-pressed={mode === 'shell'}
          onClick={() => setMode('shell')}
          className="inline-flex min-h-11 items-center justify-center bg-panel px-3 text-xs font-medium hover:bg-panel-2 aria-pressed:bg-panel-2 aria-pressed:font-semibold"
        >
          Shell Model
        </button>
        <button
          type="button"
          aria-pressed={mode === 'orbital'}
          onClick={() => setMode('orbital')}
          className="inline-flex min-h-11 items-center justify-center border-l border-line bg-panel px-3 text-xs font-medium hover:bg-panel-2 aria-pressed:bg-panel-2 aria-pressed:font-semibold"
        >
          Orbital Model
        </button>
      </div>

      {/* Unconfirmed configuration notice */}
      {!model.configurationConfirmed && (
        <p className="mt-2 rounded-md border border-warn/40 bg-warn/10 px-2.5 py-1.5 text-xs leading-relaxed text-text">
          Electron configuration for {element.name} is theoretical and not yet experimentally confirmed.
          {mode === 'orbital'
            ? ' This orbital visualization is illustrative and relies on a predicted neutral configuration.'
            : ' Shell counts shown below reflect the predicted configuration.'}
        </p>
      )}

      {/* Ion orbital withholding safeguard (never fabricate ion subshell configurations) */}
      {mode === 'orbital' && !canRenderOrbital ? (
        <div
          data-testid="ion-orbital-withheld"
          className="mt-2.5 rounded-lg border border-warn/40 bg-warn/10 p-3 text-xs leading-relaxed text-text"
        >
          <p className="font-semibold">Orbital visualization withheld for ions</p>
          <p className="mt-1 text-muted">
            Validated ion-specific subshell configurations are not included in this dataset, and removing outer electrons in simple aufbau order is scientifically inaccurate for many elements. Switch to Shell Model for the approximate electron count ({model.electrons} electrons).
          </p>
        </div>
      ) : (
        <div
          data-pinned-3d={pinned ? 'true' : 'false'}
          className={
            pinned
              ? 'sticky top-0 z-20 -mx-3.5 sm:-mx-4 px-3.5 sm:px-4 py-2 bg-panel/95 backdrop-blur-md border-b border-line shadow-md transition-all duration-200'
              : 'relative mt-2'
          }
        >
          {pinned && (
            <div className="mb-1.5 flex items-center justify-between text-[0.68rem] text-muted">
              <span className="inline-flex items-center gap-1 font-semibold text-accent">
                <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" aria-hidden="true" />
                Live 3D View Pinned to Top
              </span>
              <span className="text-muted/80">Scrolls freely with inspector</span>
            </div>
          )}

          {/* 3D Viewport (lazy-loaded R3F Canvas or accessible 2D SVG fallback) */}
          <div
            ref={viewportRef}
            className={`relative w-full overflow-hidden rounded-lg border border-line bg-[#09101a] transition-[height] duration-200 ${
              stageHeight === 'fullscreen'
                ? 'h-[calc(100vh-140px)] min-h-[500px]'
                : stageHeight === 'tall'
                  ? expanded
                    ? 'h-[600px] sm:h-[720px]'
                    : pinned
                      ? 'h-48 sm:h-56'
                      : 'h-[440px] sm:h-[520px] md:h-[600px]'
                  : expanded
                    ? 'h-80 sm:h-96'
                    : pinned
                      ? 'h-40 sm:h-48'
                      : 'h-52 sm:h-56'
            }`}
          >
            {showFallback ? (
              <AtomFallback
                model={model}
                mode={effectiveMode}
                orbitalLabel={orbitalTitle}
                orbitalShape={activeOrbital?.id}
                reason={fallbackReason}
                onRetry={handleRetry3D}
              />
            ) : (
              <AtomErrorBoundary
                resetKey={`${element.symbol}-${model.nucleus.massNumber}-${effectiveMode}`}
                fallback={
                  <AtomFallback
                    model={model}
                    mode={effectiveMode}
                    orbitalLabel={orbitalTitle}
                    orbitalShape={activeOrbital?.id}
                    reason="error"
                    onRetry={handleRetry3D}
                  />
                }
              >
                <Suspense
                  fallback={
                    <div
                      role="status"
                      className="flex h-full w-full items-center justify-center bg-[#09101a] text-xs text-muted"
                    >
                      Loading 3D atomic viewer&hellip;
                    </div>
                  }
                >
                  <AtomCanvas
                    key={webglRetry}
                    model={model}
                    mode={effectiveMode}
                    orbitalN={activeSubshell?.n ?? 1}
                    orbitalShape={activeOrbital?.id ?? 's'}
                    orbitalStyle={orbitalStyle}
                    highlightedShell={highlightedShell}
                    animateElectrons={animateShellElectrons}
                    isSoftwareGl={webgl.isSoftwareGl}
                    cameraSnapshotRef={cameraSnapshotRef}
                    onRegisterControls={registerControls}
                    onContextLost={handleContextLost}
                    onContextRestored={handleContextRestored}
                  />
                </Suspense>
              </AtomErrorBoundary>
            )}
          </div>

          {/* Single compact camera controls row */}
          <AtomControls
            disabled={showFallback}
            expanded={expanded}
            pinned={pinned}
            onTogglePin={togglePin}
            onToggleExpand={() => setExpanded((prev) => !prev)}
            onLaunchFullscreen3D={onLaunchFullscreen3D}
            onZoomIn={() => cameraControlsRef.current?.zoomIn()}
            onZoomOut={() => cameraControlsRef.current?.zoomOut()}
            onReset={() => cameraControlsRef.current?.resetView()}
          />
        </div>
      )}

      {/* Particle counts and scale / wavefunction-phase legend */}
      <AtomLegend
        protons={model.nucleus.protons}
        neutrons={model.nucleus.neutrons}
        electrons={model.electrons}
        mode={effectiveMode}
        hasNegativePhase={effectiveMode === 'orbital' && activeOrbital?.id !== 's'}
      />

      {/* Mode-specific scientific readouts */}
      {mode === 'shell' ? (
        <div className="mt-2.5 space-y-2 rounded-lg border border-line/70 bg-panel/60 p-2.5 text-xs">
          {/* Electron Motion OFF/ON toggle & accessible scientific info tooltip */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/50 pb-2">
            <button
              type="button"
              data-testid="electron-motion-toggle"
              aria-pressed={electronMotion}
              disabled={showFallback}
              onClick={() => setElectronMotion(!electronMotion)}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-panel px-3 text-xs font-medium text-text hover:bg-panel-2 aria-pressed:border-sky-400/70 aria-pressed:bg-panel-2 aria-pressed:font-semibold disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${electronMotion ? 'bg-sky-400' : 'bg-muted/60'}`}
              />
              Electron Motion: {electronMotion ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              data-testid="electron-motion-info-btn"
              aria-expanded={showMotionInfo}
              aria-controls={motionInfoId}
              aria-label="Model info: about animated Bohr-style shell model"
              onClick={() => setShowMotionInfo((prev) => !prev)}
              className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-line bg-ink/50 px-2.5 text-xs text-muted hover:border-text hover:text-text"
            >
              <Info size={14} aria-hidden="true" />
              <span>Model info</span>
            </button>
          </div>

          {showMotionInfo && (
            <div
              id={motionInfoId}
              role="note"
              data-testid="electron-motion-info"
              className="rounded-md border border-line bg-ink/70 p-2 text-xs leading-relaxed text-muted"
            >
              <p className="font-semibold text-text">
                Animated Bohr-Style Shell Model &mdash; Educational Approximation
              </p>
              <ul className="mt-1 list-disc space-y-0.5 pl-4">
                <li>This animation is an illustrative visualization only.</li>
                <li>It does not show the exact physical trajectory of electrons.</li>
                <li>
                  Actual atomic electron distributions are described by quantum orbitals, bound to the nucleus by electrostatic attraction.
                </li>
              </ul>
              {prefersReducedMotion && (
                <p className="mt-1 text-warn">
                  Reduced motion is enabled on this device, so motion starts OFF by default.
                </p>
              )}
            </div>
          )}

          <p className="font-medium text-text" data-testid="shell-model-label">
            {electronMotion
              ? 'Animated Bohr-Style Shell Model \u2014 Educational Approximation'
              : 'Educational shell model \u2014 a simplified representation, not literal electron orbits.'}
          </p>
          {model.charge !== 0 && (
            <p className="rounded border border-warn/40 bg-warn/10 px-2 py-1 text-text">
              Approximate ion shell distribution ({model.electrons} electrons). Subshell electron removal is not inferred.
            </p>
          )}
          <div role="group" className="flex flex-wrap gap-1.5" aria-label="Electrons per shell">
            {model.shells.map((count, idx) => {
              const n = idx + 1
              const active = highlightedShell === n
              return (
                <button
                  key={idx}
                  type="button"
                  aria-pressed={active}
                  onMouseEnter={() => setHighlightedShell(n)}
                  onMouseLeave={() => setHighlightedShell(null)}
                  onClick={() => setHighlightedShell((prev) => (prev === n ? null : n))}
                  title={`Spotlight ${shellLetter(n)} shell (n=${n}) in 3D`}
                  className={`inline-flex min-h-9 items-center gap-1 rounded border px-2 py-0.5 font-mono text-[0.72rem] transition ${
                    active
                      ? 'border-accent bg-panel-2 text-text'
                      : 'border-line bg-ink/50 hover:border-text'
                  }`}
                >
                  <span className="text-muted">{shellLetter(n)} (n={n}):</span>
                  <strong className="text-text tabular-nums">{count}</strong>
                </button>
              )
            })}
          </div>
          <p className="text-muted">
            Total electrons: <strong className="font-mono text-text">{model.electrons}</strong> across{' '}
            {model.shells.length} occupied {model.shells.length === 1 ? 'shell' : 'shells'}.
          </p>
        </div>
      ) : canRenderOrbital && activeSubshell && activeOrbital && familyInfo ? (
        <div className="mt-2.5 space-y-2.5 rounded-lg border border-line/70 bg-panel/60 p-2.5 text-xs">
          {/* Orbital visual representation style: Smooth harmonic lobes vs 3D |psi|^2 cloud with radial nodes */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/50 pb-2">
            <span className="font-semibold text-muted">Surface representation</span>
            <div role="group" aria-label="Orbital representation style" className="inline-flex overflow-hidden rounded-md border border-line">
              <button
                type="button"
                aria-pressed={orbitalStyle === 'lobe'}
                onClick={() => setOrbitalStyle('lobe')}
                className="min-h-9 bg-panel px-2.5 text-xs hover:bg-panel-2 aria-pressed:bg-panel-2 aria-pressed:font-semibold"
              >
                Smooth lobes
              </button>
              <button
                type="button"
                aria-pressed={orbitalStyle === 'cloud'}
                onClick={() => setOrbitalStyle('cloud')}
                className="min-h-9 border-l border-line bg-panel px-2.5 text-xs hover:bg-panel-2 aria-pressed:bg-panel-2 aria-pressed:font-semibold"
              >
                Probability cloud |&psi;|&sup2;
              </button>
            </div>
          </div>

          {/* Occupied neutral subshell selector */}
          <div>
            <p className="mb-1.5 font-semibold text-muted">Occupied subshells ({element.symbol} neutral)</p>
            <div role="group" aria-label="Occupied subshells" className="flex flex-wrap gap-1">
              {subshells!.map((sub) => {
                const selected = sub.id === activeSubshell.id
                return (
                  <button
                    key={sub.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setOrbitalSelection({
                        elementNumber: element.number,
                        subshellId: sub.id,
                        orbitalId: sub.orbitals[0]?.id ?? 's',
                      })
                    }}
                    className={`min-h-11 min-w-11 rounded-md border px-2 font-mono text-xs hover:border-text ${
                      selected
                        ? 'border-text bg-panel-2 font-bold text-text'
                        : 'border-line bg-ink/50 text-muted'
                    }`}
                  >
                    {sub.id}
                    <sup className="ml-0.5 text-[0.65rem]">{sub.electrons}</sup>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Degenerate orbital selector + Pauli/Hund spin occupancy boxes */}
          <div>
            <p className="mb-1.5 font-semibold text-muted">
              {activeSubshell.id} orbitals &amp; spin occupancy (Pauli exclusion &amp; Hund&rsquo;s rule)
            </p>
            <div
              role="group"
              aria-label={`Orbitals in ${activeSubshell.id}`}
              className="flex flex-wrap gap-1.5"
            >
              {activeSubshell.orbitals.map((orb) => {
                const selected = orb.id === activeOrbital.id
                const spinText =
                  orb.electrons === 2 ? '\u2191\u2193' : orb.electrons === 1 ? '\u2191' : '\u2014'
                const spinAria =
                  orb.electrons === 2
                    ? '2 paired opposite-spin electrons'
                    : orb.electrons === 1
                      ? '1 unpaired spin-up electron'
                      : 'empty'
                return (
                  <button
                    key={orb.id}
                    type="button"
                    aria-pressed={selected}
                    aria-label={`${activeSubshell.n}${orb.label}, ${activeSubshell.n} ${orb.ariaLabel}, ${spinAria}`}
                    onClick={() =>
                      setOrbitalSelection({
                        elementNumber: element.number,
                        subshellId: activeSubshell.id,
                        orbitalId: orb.id,
                      })
                    }
                    className={`flex min-h-11 min-w-12 flex-col items-center justify-center rounded-md border px-2 py-1 hover:border-text ${
                      selected
                        ? 'border-text bg-panel-2 text-text'
                        : 'border-line bg-ink/50 text-muted'
                    }`}
                  >
                    <span className="font-mono text-sm leading-none text-text" aria-hidden="true">
                      {spinText}
                    </span>
                    <span className="mt-1 font-mono text-[0.68rem] leading-none">
                      {activeSubshell.n}
                      {activeSubshell.letter}
                      {orb.subscript ? <sub className="text-[0.6rem]">{orb.subscript}</sub> : null}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Subshell scientific details */}
          <dl className="grid grid-cols-2 gap-x-3 gap-y-1 border-t border-line/50 pt-2">
            <div>
              <dt className="text-muted">Principal quantum no.</dt>
              <dd className="font-mono font-semibold text-text">n = {activeSubshell.n}</dd>
            </div>
            <div>
              <dt className="text-muted">Orbital type</dt>
              <dd className="font-semibold text-text">{familyInfo.typeLabel}</dd>
            </div>
            <div>
              <dt className="text-muted">Electron occupancy</dt>
              <dd className="font-mono font-semibold text-text">
                {activeSubshell.electrons} / {activeSubshell.capacity}
                {activeSubshell.unpairedElectrons > 0
                  ? ` (${activeSubshell.unpairedElectrons} unpaired)`
                  : ' (filled)'}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Orbitals in subshell</dt>
              <dd className="font-mono font-semibold text-text">
                {activeSubshell.orbitalCount} (max {activeSubshell.capacity} e&minus;)
              </dd>
            </div>
          </dl>

          <p className="leading-relaxed text-muted">{familyInfo.summary}</p>
          <p className="border-t border-line/50 pt-1.5 leading-relaxed text-muted">
            {orbitalStyle === 'cloud'
              ? `Hydrogenic radial × real spherical-harmonic probability cloud |ψ|² for ${element.name} (${activeSubshell.n}${activeSubshell.letter} has ${Math.max(0, activeSubshell.n - activeSubshell.l - 1)} radial ${activeSubshell.n - activeSubshell.l - 1 === 1 ? 'node' : 'nodes'}) — illustrative single-electron approximation.`
              : `Scientific visualization of angular shape using real spherical harmonics with a simplified radial envelope — not an ab initio quantum wavefunction for ${element.name}. Surface lobes indicate angular distribution (probability density ∝ |Y|²) and wavefunction phase sign.`}
          </p>
        </div>
      ) : null}
    </section>
  )
}
