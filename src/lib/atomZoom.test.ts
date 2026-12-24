import { describe, expect, it } from 'vitest'
import {
  ATOM_ZOOM_MAX,
  ATOM_ZOOM_MIN,
  atomFitScale,
  atomPanLimit,
  clampAtomPan,
  atomZoomDoubleTap,
  atomZoomFromWheel,
  atomZoomIn,
  atomZoomOut,
  atomZoomPercent,
  clampAtomZoom,
} from './atomZoom.ts'

describe('atom view zoom (v7.44.0 full zoom in/out)', () => {
  it('range is a full 30% to 500% and clamps hard', () => {
    expect(ATOM_ZOOM_MIN).toBe(0.3)
    expect(ATOM_ZOOM_MAX).toBe(5)
    expect(clampAtomZoom(0.01)).toBe(0.3)
    expect(clampAtomZoom(99)).toBe(5)
    expect(clampAtomZoom(Number.NaN)).toBe(1)
    expect(atomZoomPercent(0.3)).toBe(30)
    expect(atomZoomPercent(5)).toBe(500)
  })

  it('buttons step smoothly and reach both ends', () => {
    expect(atomZoomIn(1)).toBe(1.25)
    expect(atomZoomOut(1)).toBe(0.8)
    let z = 1
    for (let i = 0; i < 20; i++) z = atomZoomIn(z)
    expect(z).toBe(5)
    for (let i = 0; i < 40; i++) z = atomZoomOut(z)
    expect(z).toBe(0.3)
  })

  it('plain wheel (no Ctrl) zooms both ways, line mode normalised', () => {
    expect(atomZoomFromWheel(1, -120)).toBeGreaterThan(1)
    expect(atomZoomFromWheel(1, 120)).toBeLessThan(1)
    expect(atomZoomFromWheel(1, -3, 1)).toBeGreaterThan(1)
    expect(atomZoomFromWheel(5, -500)).toBe(5)
    expect(atomZoomFromWheel(0.3, 500)).toBe(0.3)
  })

  it('fit includes ball radius: whole model visible at 100% and 125% (v7.51.0)', () => {
    // Canvas 640x420, glucose-like span, largest ball radius in model units.
    const spanX = 3.2
    const spanY = 2.6
    const r = 0.14
    const fit = atomFitScale(640, 420, spanX, spanY, r)
    for (const zoom of [1, 1.25]) {
      expect((spanX / 2 + r) * fit * zoom).toBeLessThanOrEqual(640 / 2)
      expect((spanY / 2 + r) * fit * zoom).toBeLessThanOrEqual(420 / 2)
    }
    // Tiny molecule: cap keeps balls readable but still inside at 125%.
    const fitSmall = atomFitScale(640, 420, 1.6, 1.2, 0.13)
    expect((1.2 / 2 + 0.13) * fitSmall * 1.25).toBeLessThanOrEqual(420 / 2)
  })

  it('pan limit covers the overflow so clipped parts are reachable, model not lost', () => {
    expect(atomPanLimit(420, 180)).toBe(0) // fits: no pan needed
    expect(atomPanLimit(420, 260)).toBe(62) // 260-210+12
    expect(atomPanLimit(420, 5000)).toBe(315) // capped at 75% of canvas
    expect(clampAtomPan(999, 62)).toBe(62)
    expect(clampAtomPan(-999, 62)).toBe(-62)
  })

  it('double tap toggles fit and close-up', () => {
    expect(atomZoomDoubleTap(1)).toBe(2)
    expect(atomZoomDoubleTap(2)).toBe(1)
    expect(atomZoomDoubleTap(0.3)).toBe(2)
  })
})
