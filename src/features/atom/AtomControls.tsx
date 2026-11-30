import { Maximize2, Minimize2, Pin, PinOff, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react'

interface Props {
  disabled: boolean
  expanded?: boolean
  pinned?: boolean
  onToggleExpand?: () => void
  onTogglePin?: () => void
  onLaunchFullscreen3D?: () => void
  onZoomIn: () => void
  onZoomOut: () => void
  onReset: () => void
}

/**
 * Single compact camera-controls row for the 3D atom viewport.
 * Keeps interactive targets at 44px height (min-h-11) for comfortable touch and keyboard use.
 */
export function AtomControls({
  disabled,
  expanded = false,
  pinned = false,
  onToggleExpand,
  onTogglePin,
  onLaunchFullscreen3D,
  onZoomIn,
  onZoomOut,
  onReset,
}: Props) {
  return (
    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
      <p className="text-xs text-muted">
        {disabled ? 'Static 2D schematic fallback' : 'Drag to rotate \u00B7 Scroll or pinch to zoom'}
      </p>
      <div role="group" aria-label="3D camera controls" className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={onZoomIn}
          disabled={disabled}
          aria-label="Zoom in 3D atom"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-line bg-panel px-2.5 text-sm hover:bg-panel-2 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ZoomIn size={16} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onZoomOut}
          disabled={disabled}
          aria-label="Zoom out 3D atom"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-line bg-panel px-2.5 text-sm hover:bg-panel-2 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ZoomOut size={16} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onReset}
          disabled={disabled}
          aria-label="Reset view of 3D atom"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line bg-panel px-3 text-xs font-medium hover:bg-panel-2 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <RotateCcw size={14} aria-hidden="true" />
          Reset view
        </button>
        {onTogglePin && (
          <button
            type="button"
            onClick={onTogglePin}
            aria-pressed={pinned}
            aria-label={pinned ? 'Pinned 3D atom view, click to unpin' : 'Pin 3D atom view to top while scrolling'}
            title={pinned ? 'Pinned 3D atom view, click to unpin' : 'Pin 3D atom view to top while scrolling'}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line bg-panel px-2.5 text-xs font-medium hover:bg-panel-2 aria-pressed:border-accent aria-pressed:bg-accent/15 aria-pressed:text-accent"
          >
            {pinned ? <PinOff size={14} aria-hidden="true" /> : <Pin size={14} aria-hidden="true" />}
            <span className="hidden sm:inline">{pinned ? 'Pinned' : 'Pin 3D'}</span>
          </button>
        )}
        {onLaunchFullscreen3D && (
          <button
            type="button"
            onClick={onLaunchFullscreen3D}
            aria-label="Launch Fullscreen 3D Quantum Theater"
            title="Launch Fullscreen 3D Quantum Theater"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-accent/70 bg-accent/15 px-3 text-xs font-bold text-accent hover:bg-accent/25 hover:border-accent shadow-sm"
          >
            <Maximize2 size={15} aria-hidden="true" />
            <span className="hidden xs:inline sm:inline">Fullscreen 3D</span>
          </button>
        )}
        {onToggleExpand && (
          <button
            type="button"
            onClick={onToggleExpand}
            aria-pressed={expanded}
            aria-label={expanded ? 'Compact 3D atom viewport' : 'Expand 3D atom viewport'}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-line bg-panel px-2.5 text-xs font-medium hover:bg-panel-2 aria-pressed:border-accent aria-pressed:bg-panel-2"
          >
            {expanded ? <Minimize2 size={15} aria-hidden="true" /> : <Maximize2 size={15} aria-hidden="true" />}
          </button>
        )}
      </div>
    </div>
  )
}
