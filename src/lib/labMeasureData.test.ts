import { describe, expect, it } from 'vitest'
import { ACID_BASE_CHEMICALS } from '../data/acidBaseChemicals.ts'
import { labMeasureOf, measureConvert } from './labMeasureData.ts'

const byId = (id: string) => ACID_BASE_CHEMICALS.find((e) => e.id === id)!

describe('labMeasureData — every compound measurable (v7.57.9)', () => {
  it('all 399 entries have a state and amount units, no unknown', () => {
    expect(ACID_BASE_CHEMICALS).toHaveLength(399)
    for (const entry of ACID_BASE_CHEMICALS) {
      const m = labMeasureOf(entry)
      expect(['solid', 'liquid', 'gas'], entry.id).toContain(m.state)
      expect(m.units.length, entry.id).toBeGreaterThan(1)
      expect(m.formLabel, entry.id).not.toContain('unknown')
    }
  })
  it('DNA is a solid polymer measured in grams, no fake molar mass', () => {
    const m = labMeasureOf(byId('dna'))
    expect(m.state).toBe('solid')
    expect(m.units).toEqual(['mg', 'g', 'kg', 'tonne'])
    expect(m.molarMass).toBeNull()
    expect(m.molarMassNote).toContain('No single molar mass')
    const c = measureConvert(m, 10, 'g')
    expect(c.massG).toBe(10)
    expect(c.moles).toBeNull()
  })
  it('gas measured by volume/mol at room-temperature molar volume', () => {
    const m = labMeasureOf(byId('methane'))
    expect(m.state).toBe('gas')
    const c = measureConvert(m, 24.45, 'L')
    expect(c.moles).toBeCloseTo(1, 5)
    expect(c.massG).toBeCloseTo(16.04, 1)
  })
  it('liquid petrol mixture by mL with approx density, no molar mass', () => {
    const m = labMeasureOf(byId('petrol'))
    expect(m.state).toBe('liquid')
    expect(m.molarMass).toBeNull()
    expect(measureConvert(m, 1000, 'mL').massG).toBeCloseTo(740, 0)
  })
  it('solid salt grams to moles exact from formula', () => {
    const m = labMeasureOf(byId('sodium-chloride'))
    expect(m.molarMass).toBeCloseTo(58.44, 1)
    expect(measureConvert(m, 58.44, 'g').moles).toBeCloseTo(1, 2)
    expect(measureConvert(m, 1, 'tonne').massG).toBe(1e6)
  })
})
