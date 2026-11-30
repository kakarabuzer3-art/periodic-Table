import { describe, expect, it } from 'vitest'
import { elements } from '../data/index.ts'
import {
  buildLabJsonPayload,
  buildLabSummaryText,
  computeLabMeasurement,
  defaultUnitForPhase,
} from './labMeasurement.ts'

describe('labMeasurement (Solid, Liquid, Gas stoichiometry)', () => {
  it('computes accurate mass, moles, and volume for Solid Gold (Z=79)', () => {
    const gold = elements.find((e) => e.number === 79)!
    expect(defaultUnitForPhase(gold.phase)).toBe('g')
    const m = computeLabMeasurement(gold, 1, 'kg')
    expect(m.phase).toBe('Solid')
    expect(m.massGrams).toBe(1000)
    expect(m.moles).toBeCloseTo(1000 / 196.96657, 2)
    expect(m.volumeCm3).toBeCloseTo(1000 / 19.3, 1)
    const json = JSON.parse(buildLabJsonPayload(m))
    expect(json.symbol).toBe('Au')
    expect(json.massGrams).toBe(1000)
  })

  it('computes accurate mass and moles from mL for Liquid Mercury (Z=80)', () => {
    const hg = elements.find((e) => e.number === 80)!
    expect(defaultUnitForPhase(hg.phase)).toBe('mL')
    const m = computeLabMeasurement(hg, 10, 'mL')
    expect(m.phase).toBe('Liquid')
    expect(m.volumeCm3).toBe(10)
    expect(m.massGrams).toBeGreaterThan(130)
    expect(buildLabSummaryText(m)).toContain('Hg (Mercury, Z=80)')
  })

  it('computes accurate STP gas moles and mass for Gas Oxygen (Z=8)', () => {
    const o2 = elements.find((e) => e.number === 8)!
    expect(defaultUnitForPhase(o2.phase)).toBe('L')
    const m = computeLabMeasurement(o2, 22.414, 'L')
    expect(m.phase).toBe('Gas')
    expect(m.moles).toBeCloseTo(1, 3)
    expect(m.massGrams).toBeCloseTo(15.999, 1)
  })
})
