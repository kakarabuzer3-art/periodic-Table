import { lazy, Suspense, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { Pause, Play, RefreshCw, RotateCcw, RotateCw, X, ZoomIn, ZoomOut } from 'lucide-react'
import type { ReactionAnalysis, ReactantEntry } from '../../lib/reactionEngine.ts'
import {
  buildPhase2Model,
  consumeWheelNotches,
  PHASE2_MAX_ZOOM,
  PHASE2_MIN_ZOOM,
  phase2ZoomIn,
  phase2ZoomOut,
  zoomStepForSpeed,
  type Phase2Model,
  type Phase2ZoomSpeed,
} from '../../lib/phase2.ts'
import {
  PHASE2_SECTION_META,
  allSectionsOn,
  electronMoves,
  ionizationPanel,
  isAllOn,
  sectionCaption,
  sectionSteps,
  selectAllSections,
  toggleSection,
  viewHint,
  viewMethodNote,
  type SectionSelection,
} from '../../lib/phase2Sections.ts'
import {
  DEFAULT_VIEW_METHOD,
  PHASE2_VIEW_METHOD_META,
  cloudLayers,
  cloudSpeckles,
  lewisDotCount,
  lewisDotLabel,
  lewisDotPositions,
  orbitalShapes,
  type Phase2ViewMethod,
} from '../../lib/phase2Views.ts'
import type { Phase2View } from './Phase2Scene.tsx'
import { useFocusTrap } from '../../hooks/useFocusTrap.ts'

/**
 * Reaction Lab Phase 2 (v6) — the full-screen 3D lab, section-wise.
 *
 * This is the "next section" the ONE button in the Phase 2 box opens.
 * Full screen, solid background, its own Close button (always
 * visible) and Esc to close — the same pattern as the main lab.
 *
 * Three.js loads ONLY here, and ONLY when the user opens Phase 2:
 * the scene is React.lazy, so the main lab never pays for 3D.
 * If WebGL is missing, there is a clear message and a simple 2D
 * diagram instead of a blank screen — never a crash.
 *
 * What you see, in the same colours everywhere:
 *   red dot   = proton (+)
 *   grey dot  = neutron (no charge)
 *   blue dot  = electron (−)
 *   amber dot = the outermost electron (ionization layer only)
 *   green ring = the outer (valence) shell — the one that reacts
 * The legend says exactly that, in plain words, on the screen.
 *
 * v6 — SECTION BAR. All, Bonding, Shells, Electrons, Ionization
 * Energy. Deselecting a section hides ONLY that section's 3D layer
 * and its panel in the aside. All turns all four on; turning any
 * one off turns All off. Default is All on, so nothing disappears
 * for anyone who used v5.
 *
 * v6.1 — SIMPLER + SLOW ZOOM. Zoom is Slow by default: the step is
 * 0.05 per click/notch (Normal 0.1, old v6 0.25), the wheel applies
 * one step per notch through an accumulator, the range is clamped
 * to 0.75x–2x, and the camera glides to the new zoom (see
 * Phase2Scene). Each section panel starts with a numbered 1-2-3
 * "What happens" list, a "What am I looking at?" hint under the 3D
 * view follows the selected sections, and the section buttons are
 * bigger with their plain meaning under each name.
 *
 * v6.2 — VIEW METHODS. A "View" selector in the toolbar (next to
 * Zoom speed) lets the user see the same atoms four ways: Bohr
 * (rings and dots, the default), Orbital (s ball + p dumbbells),
 * Cloud (soft blur + speckles) and Lewis Dots (outer electrons as
 * dots). Switching the view only changes the drawing — the sections,
 * the numbers and the slow zoom are unchanged. The hint names the
 * current view, the legend shows one view-specific chip, and each
 * aside panel gets at most one short line about the current view.
 */

const Phase2Scene = lazy(() =>
  import('./Phase2Scene.tsx').then((m) => ({ default: m.Phase2Scene })),
)

interface Props {
  reactants: readonly ReactantEntry[]
  analysis: ReactionAnalysis
  onClose: () => void
}

/* ------------------------------------------------------------------ */
/* 2D fallback — the same atom model, drawn flat, when WebGL is       */
/* missing. No Three.js, no crash, no blank screen. It respects the   */
/* sections too: no rings when Shells is off.                          */
/*                                                                     */
/* v6.2 — it also respects the view method, drawn flat: Bohr = rings  */
/* + dots; Orbital = a ball for s + dumbbell ellipses for p; Cloud =  */
/* soft filled balls + speckles; Dots = valence dots around the       */
/* symbol (after-reaction counts, so Na shows 0 dots and Cl 8).       */
/* ------------------------------------------------------------------ */
function Fallback2D({
  model,
  sections,
  viewMethod,
}: {
  model: Phase2Model
  sections: SectionSelection
  viewMethod: Phase2ViewMethod
}) {
  return (
    <div className="flex h-full w-full items-center justify-center overflow-auto p-4">
      <svg
        viewBox="0 0 800 520"
        role="img"
        aria-label={`Flat diagram of ${model.atoms.map((a) => a.symbol).join(', ')}`}
        className="h-full w-full max-w-4xl"
      >
        {model.atoms.map((atom, i) => {
          const pos = model.layout.positions[i]
          if (!pos) return null
          const cx = 400 + pos.x * 55
          const cy = 260 - pos.y * 55
          const outerShell = atom.shells.length - 1
          const outerR = 52 + outerShell * 26
          const shapes = orbitalShapes(atom.configShort)
          return (
            <g key={atom.symbol}>
              {sections.shells && viewMethod === 'bohr' && (
                <>
                  {atom.shells.map((_, shell) => (
                    <circle
                      key={shell}
                      cx={cx}
                      cy={cy}
                      r={52 + shell * 26}
                      fill="none"
                      stroke={shell === outerShell ? '#34d399' : '#475569'}
                      strokeWidth={shell === outerShell ? 2.5 : 1.5}
                    />
                  ))}
                  {atom.shells.flatMap((count, shell) =>
                    Array.from({ length: count }, (_, j) => {
                      const angle = (j / Math.max(1, count)) * Math.PI * 2 + shell * 0.7
                      const r = 52 + shell * 26
                      return (
                        <circle
                          key={`${shell}-${j}`}
                          cx={cx + Math.cos(angle) * r}
                          cy={cy + Math.sin(angle) * r}
                          r="6"
                          fill="#38bdf8"
                        />
                      )
                    }),
                  )}
                </>
              )}
              {sections.shells && viewMethod === 'orbital' && (
                <>
                  {atom.shells.map((_, shell) =>
                    shell === outerShell ? null : (
                      <circle key={shell} cx={cx} cy={cy} r={52 + shell * 26} fill="none" stroke="#475569" strokeWidth="1" opacity="0.5" />
                    ),
                  )}
                  {shapes.sElectrons > 0 && (
                    <circle cx={cx} cy={cy} r={outerR} fill="#34d399" fillOpacity="0.12" stroke="#34d399" strokeWidth="2" />
                  )}
                  {shapes.pElectrons > 0 && (
                    <>
                      <ellipse cx={cx} cy={cy} rx={outerR * 0.9} ry={outerR * 0.35} fill="#38bdf8" fillOpacity="0.12" stroke="#38bdf8" strokeWidth="1.5" />
                      <ellipse cx={cx} cy={cy} rx={outerR * 0.35} ry={outerR * 0.9} fill="#38bdf8" fillOpacity="0.12" stroke="#38bdf8" strokeWidth="1.5" />
                    </>
                  )}
                </>
              )}
              {sections.shells && viewMethod === 'cloud' && (
                <>
                  {cloudLayers(atom).map((layer) => (
                    <circle key={layer.shell} cx={cx} cy={cy} r={52 + layer.shell * 26} fill="#38bdf8" fillOpacity={layer.opacity} />
                  ))}
                  {cloudSpeckles(14).map((p, j) => (
                    <circle key={j} cx={cx + p.x * outerR} cy={cy + p.y * outerR} r="3" fill="#7dd3fc" fillOpacity="0.55" />
                  ))}
                </>
              )}
              {sections.shells && viewMethod === 'dots' && (
                <>
                  {lewisDotPositions(lewisDotCount(atom, model)).map((d, j) => (
                    <circle key={j} cx={cx + d.x * 52} cy={cy + d.y * 52} r="6" fill="#38bdf8" />
                  ))}
                </>
              )}
              {sections.ionization && (
                <circle
                  cx={cx + (viewMethod === 'dots' ? 52 : outerR)}
                  cy={cy}
                  r="8"
                  fill="#fbbf24"
                  stroke="#f59e0b"
                  strokeWidth="1.5"
                />
              )}
              <circle cx={cx} cy={cy} r="30" fill="#1e293b" stroke="#64748b" strokeWidth="1.5" />
              <text x={cx} y={cy - 2} textAnchor="middle" fill="#f8fafc" fontSize="13" fontWeight="bold">
                {atom.symbol}
              </text>
              <text x={cx} y={cy + 14} textAnchor="middle" fill="#cbd5e1" fontSize="10">
                {atom.protons}p+ {atom.neutrons}n
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export function Phase2FullScreen({ reactants, analysis, onClose }: Props) {
  const model = useMemo(() => buildPhase2Model(reactants, analysis), [reactants, analysis])
  const [reducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [playing, setPlaying] = useState(!reducedMotion)
  const [speed, setSpeed] = useState(1)
  const [replayKey, setReplayKey] = useState(0)
  const [labelsOn, setLabelsOn] = useState(true)
  const [zoom, setZoom] = useState(1)
  // v6.1: zoom speed. Slow is the default — one click or one wheel
  // notch moves the zoom by only 0.05 (Normal: 0.1, old v6: 0.25).
  const [zoomSpeed, setZoomSpeed] = useState<Phase2ZoomSpeed>('slow')
  // v6.2 — view method. Bohr is the default — rings and dots, the
  // view since v5 — so nothing changes for anyone who used v6.1.
  // Switching the view only changes the drawing, never the numbers.
  const [viewMethod, setViewMethod] = useState<Phase2ViewMethod>(DEFAULT_VIEW_METHOD)
  // v6.1: wheel accumulator. Wheel deltaY is collected here and
  // only one step is applied per ~100 units (one notch), so a
  // trackpad swipe or a notch that fires several events cannot
  // jump the zoom by a whole range at once.
  const wheelAccRef = useRef(0)
  const [webglOK, setWebglOK] = useState<boolean | null>(null)
  // v6: which sections are showing. Default is All on (v5 behaviour).
  const [sections, setSections] = useState<SectionSelection>(() => allSectionsOn())
  const viewRef = useRef<Phase2View>({ rotX: 0.35, rotY: 0 })
  const dragRef = useRef<{ x: number; y: number } | null>(null)
  const rootRef = useRef<HTMLDivElement | null>(null)
  useFocusTrap(rootRef, true)

  // Esc closes, and the page behind cannot scroll while open.
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape' && !(ev.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName))) {
        ev.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  // WebGL check — does this device do 3D at all?
  useEffect(() => {
    try {
      const canvas = document.createElement('canvas')
      const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl')
      setWebglOK(gl !== null)
    } catch {
      setWebglOK(false)
    }
  }, [])

  const rotateLeft = () => {
    viewRef.current.rotY -= Math.PI / 6
  }
  const rotateRight = () => {
    viewRef.current.rotY += Math.PI / 6
  }

  const onPointerDown = (ev: ReactPointerEvent<HTMLDivElement>) => {
    dragRef.current = { x: ev.clientX, y: ev.clientY }
    ev.currentTarget.setPointerCapture(ev.pointerId)
  }
  const onPointerMove = (ev: ReactPointerEvent<HTMLDivElement>) => {
    const last = dragRef.current
    if (!last) return
    viewRef.current.rotY += (ev.clientX - last.x) * 0.005
    viewRef.current.rotX = Math.max(-1.2, Math.min(1.2, viewRef.current.rotX + (ev.clientY - last.y) * 0.005))
    dragRef.current = { x: ev.clientX, y: ev.clientY }
  }
  const onPointerUp = () => {
    dragRef.current = null
  }

  // v6.1 — SLOW WHEEL ZOOM. Collect the wheel delta, then apply
  // exactly one small step per notch (see consumeWheelNotches).
  // v6 applied a 0.25 step on EVERY wheel event, so one notch
  // (3–5 events) jumped the zoom by ~0.75–1.25.
  const onWheelZoom = (deltaY: number) => {
    wheelAccRef.current += deltaY
    // A huge flick cannot queue up a runaway zoom: cap the pile.
    wheelAccRef.current = Math.max(-300, Math.min(300, wheelAccRef.current))
    const { steps, rest } = consumeWheelNotches(wheelAccRef.current)
    wheelAccRef.current = rest
    if (steps === 0) return
    const step = zoomStepForSpeed(zoomSpeed)
    setZoom((z) => {
      let next = z
      const n = Math.abs(steps)
      for (let i = 0; i < n; i++) {
        next = steps > 0 ? phase2ZoomOut(next, step) : phase2ZoomIn(next, step)
      }
      return next
    })
  }

  // Section-wise data for the aside panels (pure logic, dataset only).
  const moves = useMemo(() => electronMoves(model), [model])
  const ionization = useMemo(
    () =>
      ionizationPanel(
        analysis.perElement.map((r) => ({ symbol: r.symbol, name: r.name, ie1KJPerMol: r.ie1KJPerMol })),
      ),
    [analysis],
  )
  const allOn = isAllOn(sections)
  const anyOn = sections.bonding || sections.shells || sections.electrons || sections.ionization

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Live Testing — Phase 2, full-screen 3D lab"
      className="fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-ink text-text lg:overflow-hidden"
    >
      {/* Header — always visible, Close always reachable. */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-panel px-4 py-3 sm:px-6">
        <div>
          <h2 className="text-lg font-bold leading-none sm:text-xl">Live Testing — Phase 2 · 3D Lab</h2>
          <p className="mt-1 font-mono text-sm font-bold text-emerald-300">
            {model.atoms.length > 0 ? model.formula : 'Pick 1 to 10 elements first'} · {model.productName}
          </p>
          <p className="mt-0.5 text-xs text-muted">
            Drag the picture to turn it. Scroll or use Zoom to get closer — zoom is Slow by default, so it moves a
            little at a time. Red = proton (+), grey = neutron, blue = electron (−). Use View to see the same atoms
            as rings, orbitals, a blur, or dots.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close the 3D lab and go back to the Reaction Lab"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-panel-2 px-4 text-sm font-bold hover:border-emerald-400 hover:text-emerald-300"
        >
          <X size={18} aria-hidden="true" />
          <span>Close / Back to Lab</span>
        </button>
      </header>

      {model.atoms.length === 0 ? (
        <main className="flex flex-1 items-center justify-center p-6 text-center">
          <div>
            <p className="text-lg font-bold">No elements picked yet.</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Close this screen, pick 1 to 10 elements from the periodic table on the left, then open Live Testing
              again to see them in 3D.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-4 min-h-11 rounded-lg border border-emerald-400 bg-emerald-500/25 px-4 text-sm font-bold text-emerald-200"
            >
              Back to Lab — pick elements
            </button>
          </div>
        </main>
      ) : (
        <>
          {/* Controls — all real, all working. */}
          <div className="flex flex-wrap items-center gap-1.5 border-b border-line bg-panel px-4 py-2.5 sm:px-6">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-pressed={playing}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-emerald-400/50 bg-emerald-500/20 px-3 text-xs font-bold text-emerald-200"
            >
              {playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
              <span>{playing ? 'Pause' : 'Play'}</span>
            </button>
            <button
              type="button"
              onClick={() => setReplayKey((k) => k + 1)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-line bg-panel-2 px-3 text-xs font-semibold text-text"
            >
              <RefreshCw size={14} aria-hidden="true" />
              <span>Replay</span>
            </button>
            <label className="inline-flex items-center gap-1.5 text-xs text-muted">
              Speed
              <select
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                aria-label="Animation speed"
                className="min-h-9 rounded-lg border border-line bg-panel-2 px-2 text-xs font-semibold text-text"
              >
                <option value={0.5}>0.5× slow</option>
                <option value={1}>1× normal</option>
                <option value={2}>2× fast</option>
              </select>
            </label>
            <span className="mx-1 hidden h-6 w-px bg-line sm:block" aria-hidden="true" />
            <button
              type="button"
              onClick={rotateLeft}
              aria-label="Rotate the 3D view left"
              className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-line bg-panel-2 px-2.5 text-xs font-semibold text-text hover:border-emerald-400"
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Rotate left</span>
            </button>
            <button
              type="button"
              onClick={rotateRight}
              aria-label="Rotate the 3D view right"
              className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-line bg-panel-2 px-2.5 text-xs font-semibold text-text hover:border-emerald-400"
            >
              <RotateCw size={14} aria-hidden="true" />
              <span>Rotate right</span>
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => phase2ZoomOut(z, zoomStepForSpeed(zoomSpeed)))}
              disabled={zoom <= PHASE2_MIN_ZOOM}
              aria-label="Zoom out"
              className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-panel-2 text-text hover:border-emerald-400 disabled:opacity-40"
            >
              <ZoomOut size={14} aria-hidden="true" />
            </button>
            <span className="min-w-12 text-center font-mono text-xs font-bold text-text" aria-live="polite">
              {zoom.toFixed(2).replace(/\.?0+$/, '')}×
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => phase2ZoomIn(z, zoomStepForSpeed(zoomSpeed)))}
              disabled={zoom >= PHASE2_MAX_ZOOM}
              aria-label="Zoom in"
              className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-panel-2 text-text hover:border-emerald-400 disabled:opacity-40"
            >
              <ZoomIn size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              aria-label="Reset zoom to 1x"
              className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-line bg-panel-2 px-2.5 text-xs font-semibold text-text hover:border-emerald-400"
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>Reset zoom</span>
            </button>
            {/* v6.1 — Zoom speed. Slow is the default: one click or
                one wheel notch moves the zoom by only 0.05. */}
            <label className="inline-flex items-center gap-1.5 text-xs text-muted">
              Zoom
              <select
                value={zoomSpeed}
                onChange={(e) => setZoomSpeed(e.target.value as Phase2ZoomSpeed)}
                aria-label="Zoom speed"
                className="min-h-9 rounded-lg border border-line bg-panel-2 px-2 text-xs font-semibold text-text"
              >
                <option value="slow">Slow</option>
                <option value="normal">Normal</option>
              </select>
            </label>
            {/* v6.2 — View method. Bohr is the default (rings and
                dots, the view since v5). Switching the view only
                changes the drawing — the numbers never change. */}
            <label className="inline-flex items-center gap-1.5 text-xs text-muted">
              View
              <select
                value={viewMethod}
                onChange={(e) => setViewMethod(e.target.value as Phase2ViewMethod)}
                aria-label="How to see the atoms: Bohr rings, orbitals, electron cloud, or Lewis dots"
                className="min-h-9 rounded-lg border border-line bg-panel-2 px-2 text-xs font-semibold text-text"
              >
                {PHASE2_VIEW_METHOD_META.map((meta) => (
                  <option key={meta.id} value={meta.id}>
                    {meta.label} — {meta.simple}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={() => setLabelsOn((v) => !v)}
              aria-pressed={labelsOn}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-line bg-panel-2 px-3 text-xs font-semibold text-text hover:border-emerald-400"
            >
              <span>Labels: {labelsOn ? 'On' : 'Off'}</span>
            </button>
            {reducedMotion && (
              <span className="text-xs text-muted">Reduced motion is on, so the atoms sit still until you press Play.</span>
            )}
          </div>

          {/* v6 — SECTION BAR. All turns all four on; turning any one
              off turns All off. Deselecting a section hides only
              that section's 3D layer and its panel below. */}
          <div className="border-b border-line bg-panel px-4 py-2.5 sm:px-6" role="group" aria-label="Choose which sections to show">
            {/* v6.1 — bigger buttons (min-h-11, text-sm) with the plain
                meaning under each name, so a beginner knows what each
                button shows before pressing it. */}
            <div className="flex flex-wrap items-stretch gap-1.5">
              <button
                type="button"
                onClick={() => setSections(selectAllSections())}
                aria-pressed={allOn}
                className={
                  allOn
                    ? 'inline-flex min-h-11 flex-col items-start justify-center rounded-lg border border-emerald-400 bg-emerald-500/25 px-3 py-1.5 text-left'
                    : 'inline-flex min-h-11 flex-col items-start justify-center rounded-lg border border-line bg-panel-2 px-3 py-1.5 text-left hover:border-emerald-400'
                }
              >
                <span className={allOn ? 'text-sm font-bold leading-tight text-emerald-200' : 'text-sm font-bold leading-tight text-text'}>All</span>
                <span className="text-[0.65rem] leading-tight text-muted">show everything</span>
              </button>
              {PHASE2_SECTION_META.map((meta) => {
                const on = sections[meta.id]
                return (
                  <button
                    key={meta.id}
                    type="button"
                    onClick={() => setSections((s) => toggleSection(s, meta.id))}
                    aria-pressed={on}
                    className={
                      on
                        ? 'inline-flex min-h-11 flex-col items-start justify-center rounded-lg border border-emerald-400 bg-emerald-500/25 px-3 py-1.5 text-left'
                        : 'inline-flex min-h-11 flex-col items-start justify-center rounded-lg border border-line bg-panel-2 px-3 py-1.5 text-left hover:border-emerald-400'
                    }
                  >
                    <span className={on ? 'text-sm font-bold leading-tight text-emerald-200' : 'text-sm font-bold leading-tight text-text'}>
                      {meta.label}
                    </span>
                    <span className="text-[0.65rem] leading-tight text-muted">{meta.simple}</span>
                  </button>
                )
              })}
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">
              {allOn
                ? 'All sections are on: bonding, shells, electrons and ionization energy.'
                : 'Only the sections you picked are showing. Turn a section off and it disappears from the picture and from the panels on the right.'}
            </p>
          </div>

          <main className="flex flex-col lg:min-h-0 lg:flex-1 lg:flex-row">
            {/* 3D view (or the 2D fallback). Drag rotates, wheel zooms. */}
            <div
              className="relative h-[45vh] shrink-0 touch-none select-none lg:h-auto lg:min-h-0 lg:flex-1"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onWheel={(e) => onWheelZoom(e.deltaY)}
              role="application"
              aria-label="3D atom view. Drag to rotate, scroll to zoom."
            >
              {/* v6.1 — "What am I looking at?" One short line that
                  follows the sections you picked, so the picture is
                  never unexplained. */}
              <p className="pointer-events-none absolute left-3 right-3 top-3 z-10 rounded-lg border border-line bg-ink/85 px-2.5 py-2 text-xs leading-relaxed text-text">
                <span className="font-bold text-emerald-300">What am I looking at? </span>
                {viewHint(sections, model, viewMethod)}
              </p>
              {webglOK === false ? (
                <div className="flex h-full flex-col">
                  <p className="bg-amber-950/40 px-4 py-2 text-xs leading-relaxed text-amber-200">
                    This device cannot show 3D (WebGL is not available), so here is the same picture drawn flat. The
                    numbers below are unchanged.
                  </p>
                  <Fallback2D model={model} sections={sections} viewMethod={viewMethod} />
                </div>
              ) : (
                <Suspense
                  fallback={
                    <div className="grid h-full place-items-center p-6 text-sm text-muted">
                      Loading the 3D lab…
                    </div>
                  }
                >
                  <div key={`${model.atoms.map((a) => a.symbol).join(',')}-${replayKey}`} className="h-full w-full">
                    <Phase2Scene model={model} view={viewRef} playing={playing} speed={speed} zoom={zoom} sections={sections} viewMethod={viewMethod} />
                  </div>
                </Suspense>
              )}
              {/* Legend — always on the picture, in plain words. */}
              <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap gap-2 rounded-lg border border-line bg-ink/85 px-2.5 py-2 text-[0.68rem] font-semibold text-text">
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-3 w-3 rounded-full bg-red-500" aria-hidden="true" /> Proton (+)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-3 w-3 rounded-full bg-gray-400" aria-hidden="true" /> Neutron (no charge)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-3 w-3 rounded-full bg-sky-400" aria-hidden="true" /> Electron (−)
                </span>
                {sections.shells && viewMethod === 'bohr' && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-3 w-3 rounded-full border-2 border-emerald-400" aria-hidden="true" /> Outer shell (valence)
                  </span>
                )}
                {sections.shells && viewMethod === 'orbital' && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-3 w-3 rounded-full bg-emerald-400" aria-hidden="true" /> Green ball = s orbital, blue dumbbell = p orbital
                  </span>
                )}
                {sections.shells && viewMethod === 'cloud' && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-3 w-3 rounded-full bg-sky-300/60" aria-hidden="true" /> Blur = where an electron is likely to be
                  </span>
                )}
                {sections.shells && viewMethod === 'dots' && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-3 w-3 rounded-full bg-sky-400" aria-hidden="true" /> Dot = one outer electron
                  </span>
                )}
                {sections.ionization && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-3 w-3 rounded-full bg-amber-400" aria-hidden="true" /> Outermost electron
                  </span>
                )}
              </div>
            </div>

            {/* Section-wise panels — hidden by the Labels toggle.
                Each panel shows only when its section is on. */}
            {labelsOn && (
              <aside className="w-full shrink-0 space-y-3 border-t border-line bg-panel p-4 sm:p-5 lg:w-80 lg:overflow-y-auto lg:border-l lg:border-t-0">
                {!anyOn && (
                  <p className="text-sm leading-relaxed text-muted">
                    All sections are off. Pick a section above — All, Bonding, Shells, Electrons or Ionization Energy —
                    to see it here.
                  </p>
                )}

                {sections.bonding && (
                  <section aria-label="Bonding">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-muted">Bonding — how they hold together</h3>
                    {/* v6.1 — "What happens", in 3 short steps. */}
                    <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-relaxed text-text">
                      {sectionSteps(model, 'bonding').map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                    {/* v6.2 — one short line about the current view. */}
                    {viewMethodNote(viewMethod, 'bonding') !== '' && (
                      <p className="mt-2 text-xs leading-relaxed text-muted">{viewMethodNote(viewMethod, 'bonding')}</p>
                    )}
                    <p className="mt-2 text-xs leading-relaxed text-muted">{sectionCaption(model, 'bonding')}</p>
                  </section>
                )}

                {sections.shells && (
                  <section aria-label="Shells">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-muted">Shells — only the outer ring reacts</h3>
                    {/* v6.1 — "What happens", in 3 short steps. */}
                    <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-relaxed text-text">
                      {sectionSteps(model, 'shells').map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                    {/* v6.2 — one short line about the current view. */}
                    {viewMethodNote(viewMethod, 'shells') !== '' && (
                      <p className="mt-2 text-xs leading-relaxed text-muted">{viewMethodNote(viewMethod, 'shells')}</p>
                    )}
                    <div className="mt-2 space-y-1.5">
                      {model.atoms.map((atom) => (
                        <p key={atom.symbol} className="rounded-lg bg-panel-2 px-2.5 py-2 text-xs leading-relaxed text-muted">
                          <span className="font-mono font-extrabold text-text">{atom.symbol}</span> — shells{' '}
                          {atom.shells.join(', ')} · outer shell has {atom.valence} electron{atom.valence === 1 ? '' : 's'}{' '}
                          · {atom.configShort}
                        </p>
                      ))}
                    </div>
                    {/* v6.2 — Orbital view: the outer s/p counts, from the dataset. */}
                    {viewMethod === 'orbital' && (
                      <div className="mt-2 space-y-1.5">
                        {model.atoms.map((atom) => {
                          const shapes = orbitalShapes(atom.configShort)
                          return (
                            <p key={atom.symbol} className="rounded-lg bg-panel-2 px-2.5 py-2 text-xs leading-relaxed text-muted">
                              <span className="font-mono font-extrabold text-text">{atom.symbol}</span> — outer shell:{' '}
                              {shapes.summary !== '' ? shapes.summary : 'no s or p shape'}
                              {shapes.hasDOrF ? ' · d and f shapes are not drawn in this simple view.' : ''}
                            </p>
                          )
                        })}
                      </div>
                    )}
                    <p className="mt-2 text-xs leading-relaxed text-muted">{sectionCaption(model, 'shells')}</p>
                  </section>
                )}

                {sections.electrons && (
                  <section aria-label="Electrons">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-muted">Electrons — who moves?</h3>
                    {/* v6.1 — "What happens", in 3 short steps. */}
                    <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-relaxed text-text">
                      {sectionSteps(model, 'electrons').map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                    {/* v6.2 — one short line about the current view. */}
                    {viewMethodNote(viewMethod, 'electrons') !== '' && (
                      <p className="mt-2 text-xs leading-relaxed text-muted">{viewMethodNote(viewMethod, 'electrons')}</p>
                    )}
                    <div className="mt-2 space-y-1.5">
                      {moves.map((m) => (
                        <p key={m.symbol} className="rounded-lg bg-panel-2 px-2.5 py-2 text-xs leading-relaxed text-muted">
                          <span className="font-mono font-extrabold text-text">{m.label}</span>
                          {m.action === 'loses' && ' — losing is called oxidation.'}
                          {m.action === 'gains' && ' — gaining is called reduction.'}
                          {m.action === 'shares' && ' — nobody fully gives it away.'}
                          {m.action === 'sea' && ' — they drift in the shared sea.'}
                        </p>
                      ))}
                    </div>
                    {/* v6.2 — Dots view: how many dots each atom shows now. */}
                    {viewMethod === 'dots' && (
                      <div className="mt-2 space-y-1.5">
                        {model.atoms.map((atom) => (
                          <p key={atom.symbol} className="rounded-lg bg-panel-2 px-2.5 py-2 text-xs leading-relaxed text-muted">
                            {lewisDotLabel(atom, model)}
                          </p>
                        ))}
                      </div>
                    )}
                    <p className="mt-2 text-xs leading-relaxed text-muted">{sectionCaption(model, 'electrons')}</p>
                  </section>
                )}

                {sections.ionization && (
                  <section aria-label="Ionization Energy">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
                      Ionization Energy — what it costs to pull an electron off
                    </h3>
                    {/* v6.1 — "What happens", in 3 short steps. The
                        numbers come from the dataset rows, never typed. */}
                    <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm leading-relaxed text-text">
                      {sectionSteps(
                        model,
                        'ionization',
                        ionization.rows.map((r) => ({ symbol: r.symbol, ie1KJPerMol: r.ie1KJPerMol })),
                      ).map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                    {/* v6.2 — one short line about the current view. */}
                    {viewMethodNote(viewMethod, 'ionization') !== '' && (
                      <p className="mt-2 text-xs leading-relaxed text-muted">{viewMethodNote(viewMethod, 'ionization')}</p>
                    )}
                    <p className="mt-2 text-sm leading-relaxed text-text">{sectionCaption(model, 'ionization')}</p>
                    <div className="mt-2 space-y-1.5">
                      {ionization.rows.map((row) => (
                        <div key={row.symbol} className="rounded-lg bg-panel-2 px-2.5 py-2 text-xs">
                          <p className="flex items-center justify-between gap-2">
                            <span className="font-mono font-extrabold text-text">
                              {row.symbol}
                              {row.isEasiest ? ' — easiest to remove' : ''}
                            </span>
                            <span className="font-mono text-muted">
                              {row.ie1KJPerMol !== null ? `${row.ie1KJPerMol} kJ/mol` : 'Not known'}
                            </span>
                          </p>
                          {row.ie1KJPerMol !== null && (
                            <span
                              className="mt-1.5 block h-2 rounded-full bg-amber-400/80"
                              style={{ width: `${Math.max(4, Math.min(100, row.ie1KJPerMol / 25))}%` }}
                              aria-hidden="true"
                            />
                          )}
                        </div>
                      ))}
                      {ionization.rows.length === 0 && (
                        <p className="text-xs text-muted">No elements picked, so there is nothing to measure.</p>
                      )}
                    </div>
                    {ionization.totalKJPerMol !== null && (
                      <p className="mt-2 text-xs text-muted">
                        Total for all selected atoms:{' '}
                        <span className="font-mono text-text">{ionization.totalKJPerMol.toLocaleString('en-US')} kJ/mol</span>
                      </p>
                    )}
                    <p className="mt-2 text-xs leading-relaxed text-muted">{ionization.comparison}</p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      The amber dot in the picture is the outermost electron — the one this energy is about.
                    </p>
                  </section>
                )}

                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted">What you are looking at</h3>
                  <div className="mt-2 space-y-2">
                    {model.atoms.map((atom) => (
                      <div key={atom.symbol} className="rounded-xl border border-line bg-panel-2 p-3 text-xs">
                        <p className="flex items-baseline justify-between gap-2">
                          <span className="font-mono text-base font-extrabold text-text">
                            {atom.symbol}
                            {atom.chargeAfter ? <sup className="text-emerald-300">{atom.chargeAfter.replace(atom.symbol, '')}</sup> : null}
                          </span>
                          <span className="text-muted">
                            ×{atom.count} · {atom.name}
                          </span>
                        </p>
                        <p className="mt-1 leading-relaxed text-muted">
                          {atom.protons} protons · {atom.neutrons} neutrons · {atom.electrons} electrons
                        </p>
                        <p className="leading-relaxed text-muted">
                          Shells: {atom.shells.join(', ')} · {atom.configShort}
                        </p>
                        {atom.neutronApproximate && (
                          <p className="mt-1 leading-relaxed text-amber-300">
                            Neutron count is approximate — this element has no standard atomic weight.
                          </p>
                        )}
                        {atom.drawnNucleons < atom.protons + atom.neutrons && (
                          <p className="mt-1 leading-relaxed text-muted">
                            The nucleus is drawn small: {atom.drawnNucleons} dots stand for{' '}
                            {atom.protons + atom.neutrons} particles, in the same red/grey share.
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-muted">
                    This is a learning picture, not a real lab. The atoms are drawn much bigger than real life so you can
                    see them. Real electrons live in probability clouds, not on fixed tracks. Use View above to see the
                    same atoms as rings, orbitals, a blur, or dots — the numbers never change, only the drawing.
                  </p>
                </div>
              </aside>
            )}
          </main>
        </>
      )}
    </div>
  )
}
