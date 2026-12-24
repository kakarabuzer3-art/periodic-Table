/** Zoom maths for the Chemicals 3D atom view (v7.44.0).
 * Abuzer reported zoom in/out was not working: wheel zoom secretly
 * required Ctrl, pinch was blocked by touch-pan-y, and there were no
 * visible buttons. Range is now a full 30%–500%. */
export const ATOM_ZOOM_MIN = 0.3
export const ATOM_ZOOM_MAX = 5
export const ATOM_ZOOM_STEP = 1.25

export function clampAtomZoom(value: number): number {
  if (!Number.isFinite(value)) return 1
  return Math.min(ATOM_ZOOM_MAX, Math.max(ATOM_ZOOM_MIN, Math.round(value * 100) / 100))
}

export function atomZoomIn(current: number): number {
  return clampAtomZoom(current * ATOM_ZOOM_STEP)
}

export function atomZoomOut(current: number): number {
  return clampAtomZoom(current / ATOM_ZOOM_STEP)
}

/** Wheel: deltaMode 0 = pixels, 1 = lines, 2 = pages. Smooth factor. */
export function atomZoomFromWheel(current: number, deltaY: number, deltaMode = 0): number {
  const pixels = deltaMode === 1 ? deltaY * 33 : deltaMode === 2 ? deltaY * 400 : deltaY
  return clampAtomZoom(current * Math.exp(-pixels * 0.0015))
}

/** Double-click / double-tap toggles between fit (100%) and close-up (200%). */
export function atomZoomDoubleTap(current: number): number {
  return current > 1.5 ? 1 : 2
}

export function atomZoomPercent(current: number): number {
  return Math.round(clampAtomZoom(current) * 100)
}
