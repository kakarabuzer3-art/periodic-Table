import { describe, expect, it } from 'vitest'
import { HEAT_SCALE_POINTS, sliderPosToTemp, tempToSliderPos } from './HeatDimmer.tsx'

describe('HeatDimmer piecewise scale', () => {
  it('round-trips segment points exactly', () => {
    for (const [t] of HEAT_SCALE_POINTS) expect(sliderPosToTemp(tempToSliderPos(t))).toBe(t)
  })
  it('gives the right side usable width (4000-6000 K = 11% of track)', () => {
    expect(tempToSliderPos(6000) - tempToSliderPos(4000)).toBe(1100)
    expect(tempToSliderPos(2000) - tempToSliderPos(1000)).toBe(1600)
  })
  it('keeps left side fine (0-100 K = 18% of track)', () => {
    expect(tempToSliderPos(100)).toBe(1800)
  })
  it('is monotonic and clamps', () => {
    let prev = -1
    for (let t = 0; t <= 6000; t += 137) { const p = tempToSliderPos(t); expect(p).toBeGreaterThan(prev); prev = p }
    expect(sliderPosToTemp(-50)).toBe(0)
    expect(sliderPosToTemp(99999)).toBe(6000)
  })
})
