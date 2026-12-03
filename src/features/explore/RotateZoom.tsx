import type { CSSProperties } from 'react'
import { RotateCcw, RotateCw, ZoomIn, ZoomOut } from 'lucide-react'

/**
 * Reaction Lab v4 — shared Rotate / Zoom / Reset controls.
 *
 * Used by the Digital Scale display AND by the periodic-table picker,
 * so both have exactly the same settings, as Abuzer asked.
 *
 * What the buttons do (real controls, not decoration):
 * - Rotate: turns the view 0° -> 90° -> 180° -> 270° -> 0°.
 * - Zoom − / +: makes the view smaller / bigger in 0.25x steps (0.5x to 2x).
 * - Reset: back to 0° and 1x.
 *
 * Honest limit, written on the screen where these controls are used:
 * rotate and zoom are a *view* transform — they turn and scale what you
 * see, they never change the elements, the amounts, or any number.
 * At 90° / 270° the view is tall, so the page scrolls; Reset is one click.
 */

export const MIN_ZOOM = 0.5
export const MAX_ZOOM = 2
export const ZOOM_STEP = 0.25

export function nextRotateDeg(deg: number): number {
  return (deg + 90) % 360
}

export function zoomIn(zoom: number): number {
  return Math.min(MAX_ZOOM, Math.round((zoom + ZOOM_STEP) * 100) / 100)
}

export function zoomOut(zoom: number): number {
  return Math.max(MIN_ZOOM, Math.round((zoom - ZOOM_STEP) * 100) / 100)
}

/**
 * Style for the thing being rotated / zoomed. Zoom uses a width
 * compensation (width = 100% / zoom) so zooming in never pushes the
 * view into a horizontal-scroll trap — the scaled view stays as wide
 * as its container.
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
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={`${label} rotate and zoom controls`}>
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
