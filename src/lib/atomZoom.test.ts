import { describe, expect, it } from 'vitest'
import {
  ATOM_ZOOM_MAX,
  ATOM_ZOOM_MIN,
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

  it('double tap toggles fit and close-up', () => {
    expect(atomZoomDoubleTap(1)).toBe(2)
    expect(atomZoomDoubleTap(2)).toBe(1)
    expect(atomZoomDoubleTap(0.3)).toBe(2)
  })
})
