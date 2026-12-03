import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { RotateCcw, RotateCw, ZoomIn, ZoomOut } from 'lucide-react'
import {
  MAX_ZOOM,
  MIN_ZOOM,
  ZOOM_STEP,
  isSideways,
  nextRotateDeg,
  rotatableWrapperHeight,
  zoomIn,
  zoomOut,
} from '../../lib/rotateZoom.ts'

// Re-export the pure helpers so existing imports keep working.
export { MAX_ZOOM, MIN_ZOOM, ZOOM_STEP, isSideways, nextRotateDeg, zoomIn, zoomOut }

/**
 * Reaction Lab v4.1 — shared Rotate / Zoom / Reset controls + a safe
 * rotating view. Used by the Digital Scale display AND by the
 * periodic-table picker, so both have exactly the same settings, as
 * Abuzer asked.
 *
 * What the buttons do (real controls, not decoration):
 * - Rotate: turns the view 0° -> 90° -> 180° -> 270° -> 0°.
 * - Zoom − / +: makes the view smaller / bigger in 0.25x steps (0.5x to 2x).
 * - Reset: back to 0° and 1x.
 *
 * Honest limit, written on the screen where these controls are used:
 * rotate and zoom are a *view* transform — they turn and scale what you
 * see, they never change the elements, the amounts, or any number.
 * At 90° / 270° the view is sideways, so its text reads sideways;
 * Reset is one click, and it is always reachable (see RotatableView).
 */

/**
 * Style for the thing being rotated / zoomed — kept for compatibility
 * only. DO NOT use this on a div in normal flow: a CSS transform does
 * not change the element's layout box, so at 90° a wide table paints
 * ~300 px over whatever sits above it (its own Rotate / Reset buttons
 * in v4 — live test 2026-12-03 found they became unclickable and only
 * a page reload recovered). Use <RotatableView> instead; it measures
 * the content and reserves a wrapper exactly as tall as the rotated
 * picture, so nothing is ever covered.
 */
export function rotateZoomStyle(rotateDeg: number, zoom: number): CSSProperties {
  return {
    transform: `rotate(${rotateDeg}deg) scale(${zoom})`,
    transformOrigin: 'center center',
    width: `${100 / zoom}%`,
    transition: 'transform 0.2s ease',
  }
}

interface Props {
  rotateDeg: number
  zoom: number
  onRotate: () => void
  onZoomIn: () => void
  onZoomOut: () => void
  onReset: () => void
  /** Short label, e.g. "Scale view" or "Table view". */
  label: string
}

export function RotateZoomControls({ rotateDeg, zoom, onRotate, onZoomIn, onZoomOut, onReset, label }: Props) {
  return (
    // relative + z-10 + solid background: even if a rotated view below
    // ever painted outside its wrapper, these buttons stay on top and
    // clickable. (With RotatableView they never need to — belt and braces.)
    <div
      className="relative z-10 flex flex-wrap items-center gap-1.5 rounded-lg bg-panel"
      role="group"
      aria-label={`${label} rotate and zoom controls`}
    >
      <span className="text-[0.65rem] font-bold uppercase tracking-wider text-muted">{label}:</span>
      <button
        type="button"
        onClick={onRotate}
        aria-label={`Rotate ${label} (now ${rotateDeg} degrees)`}
        title="Rotate the view 90 degrees"
        className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-line bg-panel-2 px-2 text-xs font-semibold text-text hover:border-emerald-400"
      >
        <RotateCw size={13} aria-hidden="true" />
        <span>Rotate {rotateDeg}°</span>
      </button>
      <button
        type="button"
        onClick={onZoomOut}
        disabled={zoom <= MIN_ZOOM}
        aria-label={`Zoom ${label} out (now ${zoom}x)`}
        title="Zoom out"
        className="grid h-8 w-8 place-items-center rounded-lg border border-line bg-panel-2 text-text hover:border-emerald-400 disabled:opacity-40"
      >
        <ZoomOut size={14} aria-hidden="true" />
      </button>
      <span className="min-w-10 text-center font-mono text-xs font-bold text-text" aria-live="polite">
        {zoom}×
      </span>
      <button
        type="button"
        onClick={onZoomIn}
        disabled={zoom >= MAX_ZOOM}
        aria-label={`Zoom ${label} in (now ${zoom}x)`}
        title="Zoom in"
        className="grid h-8 w-8 place-items-center rounded-lg border border-line bg-panel-2 text-text hover:border-emerald-400 disabled:opacity-40"
      >
        <ZoomIn size={14} aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onReset}
        aria-label={`Reset ${label} view to 0 degrees and 1x zoom`}
        title="Reset view"
        className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-line bg-panel-2 px-2 text-xs font-semibold text-text hover:border-emerald-400"
      >
        <RotateCcw size={13} aria-hidden="true" />
        <span>Reset view</span>
      </button>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* RotatableView — the v4.1 fix.                                       */
/*                                                                     */
/* The wrapper reserves exactly the height the *rotated* picture      */
/* needs (measured with a ResizeObserver, so window resizes, zoom      */
/* changes and content changes are all handled). The rotated content  */
/* is centred inside that wrapper, so it can never paint over the     */
/* controls above it or the content below it.                          */
/*                                                                     */
/* How the numbers work (pure helpers in src/lib/rotateZoom.ts,       */
/* unit-tested there): the inner element is width 100/zoom %, so its  */
/* layout width is containerWidth / zoom. At 0°/180° the wrapper is   */
/* layoutHeight × zoom tall; at 90°/270° it is containerWidth tall.   */
/* ------------------------------------------------------------------ */
interface RotatableViewProps {
  rotateDeg: number
  zoom: number
  /** Accessible label for the rotated region. */
  label: string
  children: ReactNode
  className?: string
}

export function RotatableView({ rotateDeg, zoom, label, children, className }: RotatableViewProps) {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const [layout, setLayout] = useState<{ width: number; height: number } | null>(null)
  const [containerWidth, setContainerWidth] = useState(0)

  useEffect(() => {
    const inner = innerRef.current
    const wrapper = wrapperRef.current
    if (!inner || !wrapper) return
    const measure = () => {
      // offsetWidth / offsetHeight are the *layout* size, before the
      // transform — exactly what the geometry helpers need.
      setLayout({ width: inner.offsetWidth, height: inner.offsetHeight })
      setContainerWidth(wrapper.clientWidth)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(inner)
    observer.observe(wrapper)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  const wrapperHeight =
    layout && containerWidth > 0
      ? rotatableWrapperHeight(containerWidth, layout.height, rotateDeg, zoom)
      : undefined

  return (
    <div
      ref={wrapperRef}
      aria-label={label}
      style={wrapperHeight !== undefined ? { height: wrapperHeight } : undefined}
      className={`relative mt-2.5 ${className ?? ''}`}
    >
      <div
        ref={innerRef}
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: `${100 / zoom}%`,
          transform: `translate(-50%, -50%) rotate(${rotateDeg}deg) scale(${zoom})`,
          transformOrigin: 'center center',
          transition: 'transform 0.2s ease',
        }}
      >
        {children}
      </div>
      {isSideways(rotateDeg) && (
        <span className="sr-only">This view is turned sideways at {rotateDeg} degrees. Use Reset view to read it normally.</span>
      )}
    </div>
  )
}
