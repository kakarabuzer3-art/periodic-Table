import { lazy, Suspense, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { Pause, Play, RefreshCw, RotateCcw, RotateCw, X, ZoomIn, ZoomOut } from 'lucide-react'
import type { ReactionAnalysis, ReactantEntry } from '../../lib/reactionEngine.ts'
import { buildPhase2Model, phase2ZoomIn, phase2ZoomOut, type Phase2Model } from '../../lib/phase2.ts'
import type { Phase2View } from './Phase2Scene.tsx'

/**
 * Reaction Lab Phase 2 (v5) — the full-screen 3D lab.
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
 * The legend says exactly that, in plain words, on the screen.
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
/* missing. No Three.js, no crash, no blank screen.                    */
/* ------------------------------------------------------------------ */
function Fallback2D({ model }: { model: Phase2Model }) {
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
          return (
            <g key={atom.symbol}>
              {atom.shells.map((_, shell) => (
                <circle
                  key={shell}
                  cx={cx}
                  cy={cy}
                  r={52 + shell * 26}
                  fill="none"
                  stroke="#475569"
                  strokeWidth="1.5"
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
  const [webglOK, setWebglOK] = useState<boolean | null>(null)
  const viewRef = useRef<Phase2View>({ rotX: 0.35, rotY: 0 })
  const dragRef = useRef<{ x: number; y: number } | null>(null)

  // Esc closes, and the page behind cannot scroll while open.
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Live Testing — Phase 2, full-screen 3D lab"
      className="fixed inset-0 z-[60] flex flex-col overflow-hidden bg-ink text-text"
    >
      {/* Header — always visible, Close always reachable. */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-panel px-4 py-3 sm:px-6">
        <div>
          <h2 className="text-lg font-bold leading-none sm:text-xl">Live Testing — Phase 2 · 3D Lab</h2>
          <p className="mt-1 font-mono text-sm font-bold text-emerald-300">
            {model.atoms.length > 0 ? model.formula : 'Pick 1 to 10 elements first'} · {model.productName}
          </p>
          <p className="mt-0.5 text-xs text-muted">
            Drag the picture to turn it. Scroll or use Zoom to get closer. Red = proton (+), grey = neutron, blue =
            electron (−).
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          autoFocus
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
              onClick={() => setZoom((z) => phase2ZoomOut(z))}
              disabled={zoom <= 0.5}
              aria-label="Zoom out"
              className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-panel-2 text-text hover:border-emerald-400 disabled:opacity-40"
            >
              <ZoomOut size={14} aria-hidden="true" />
            </button>
            <span className="min-w-10 text-center font-mono text-xs font-bold text-text" aria-live="polite">
              {zoom}×
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => phase2ZoomIn(z))}
              disabled={zoom >= 3}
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

          <main className="flex min-h-0 flex-1 flex-col lg:flex-row">
            {/* 3D view (or the 2D fallback). Drag rotates, wheel zooms. */}
            <div
              className="relative min-h-[45vh] flex-1 touch-none select-none lg:min-h-0"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onWheel={(e) => setZoom((z) => (e.deltaY > 0 ? phase2ZoomOut(z) : phase2ZoomIn(z)))}
              role="application"
              aria-label="3D atom view. Drag to rotate, scroll to zoom."
            >
              {webglOK === false ? (
                <div className="flex h-full flex-col">
                  <p className="bg-amber-950/40 px-4 py-2 text-xs leading-relaxed text-amber-200">
                    This device cannot show 3D (WebGL is not available), so here is the same picture drawn flat. The
                    numbers below are unchanged.
                  </p>
                  <Fallback2D model={model} />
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
                    <Phase2Scene model={model} view={viewRef} playing={playing} speed={speed} zoom={zoom} />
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
              </div>
            </div>

            {/* Labels + caption — hidden by the Labels toggle. */}
            {labelsOn && (
              <aside className="w-full shrink-0 overflow-y-auto border-t border-line bg-panel p-4 sm:p-5 lg:w-80 lg:border-l lg:border-t-0">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted">What you are looking at</h3>
                <p className="mt-2 text-sm leading-relaxed text-text">{model.caption}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {model.kind === 'ionic' &&
                    'One electron flies from the donor to the acceptor. After it moves, the donor is positive (+) and the acceptor is negative (−), and the opposite charges hold them together.'}
                  {model.kind === 'covalent' &&
                    'The shared pair of electrons spends time between the two atoms. Nobody fully gives it away — that sharing is the bond.'}
                  {model.kind === 'metallic' &&
                    'The outer electrons do not belong to one atom. They drift in a shared sea between all the metal atoms.'}
                  {model.kind === 'inert' &&
                    'Nothing moves. A full outer shell does not give away or share electrons here.'}
                  {(model.kind === 'single' || model.kind === 'multi' || model.kind === 'none') &&
                    'There is no single bond to show here. The tables in the main lab show the real numbers.'}
                </p>
                <div className="mt-3 space-y-2">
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
                  see them.
                </p>
              </aside>
            )}
          </main>
        </>
      )}
    </div>
  )
}
