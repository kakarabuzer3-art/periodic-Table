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

/**
 * Fit scale for the model at 100% (v7.51.0, Kakar live finding: top edge
 * clipped already at 125%). The old fit used centre-to-centre span with a
 * fixed 96px allowance and ignored ball radius, so one + step pushed the
 * top balls off-canvas. Now the fit includes the largest ball radius
 * (in model units) plus a badge/orbit margin, and 100% uses at most 78%
 * of the canvas, so 125% still shows the whole model. Deeper zoom crops
 * on purpose; atomPanLimit then lets the user reach every clipped part.
 */
export const ATOM_FIT_FRACTION = 0.78
export function atomFitScale(
  width: number,
  height: number,
  spanX: number,
  spanY: number,
  maxRadiusUnits: number,
): number {
  const extentX = Math.max(0.001, spanX) + 2 * Math.max(0, maxRadiusUnits)
  const extentY = Math.max(0.001, spanY) + 2 * Math.max(0, maxRadiusUnits)
  const fit = Math.min((width * ATOM_FIT_FRACTION) / extentX, (height * ATOM_FIT_FRACTION) / extentY)
  // Cap tiny molecules (H2O) so balls stay readable, never above the fit.
  return Math.max(1, Math.min(Math.min(width, height) * 0.4, fit))
}

/**
 * How far the model may pan on one axis: exactly the overflow past the
 * canvas edge (+12px breathing room), so a clipped top can always be
 * dragged back into view, capped so the model cannot be lost off-screen.
 */
export function atomPanLimit(canvasSize: number, halfExtentPx: number): number {
  const overflow = halfExtentPx - canvasSize / 2 + 12
  if (overflow <= 0) return 0
  return Math.min(overflow, canvasSize * 0.75)
}

export function clampAtomPan(value: number, limit: number): number {
  return Math.max(-limit, Math.min(limit, value))
}
