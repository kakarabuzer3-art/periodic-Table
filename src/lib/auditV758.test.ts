import { describe, expect, it } from 'vitest'
import { parseFormula } from './equationBalancer'
import { decayLabel } from '../domain/isotopes'
import { indicatorResult, INDICATORS } from './phSimulator'
import { labMeasureOf, measureConvert } from './labMeasureData'
import { ACID_BASE_CHEMICALS } from '../data/acidBaseChemicals'

const SYMBOLS = new Set(['Au','Pt','O','S','N','H','Na','Cl'])
describe('v7.58.0 audit batch', () => {
  it('lone element plain charge parses as charge for every element', () => {
    expect(parseFormula('Au3+', SYMBOLS)).toMatchObject({ counts: { Au: 1 }, charge: 3 })
    expect(parseFormula('O2-', SYMBOLS)).toMatchObject({ counts: { O: 1 }, charge: -2 })
    expect(parseFormula('S2-', SYMBOLS)).toMatchObject({ counts: { S: 1 }, charge: -2 })
  })
  it('decay modes get plain labels', () => {
    expect(decayLabel('B-n')).toContain('neutron')
    expect(decayLabel('n')).toBe('neutron emission')
    expect(decayLabel('26Ne')).toContain('cluster')
  })
  it('phenolphthalein fades in very strong alkali', () => {
    const ind = INDICATORS.find((i) => i.name === 'Phenolphthalein')!
    expect(indicatorResult(ind, 14)).toContain('fades')
    expect(indicatorResult(ind, 11)).toBe('pink')
  })
  it('solution-only acids are liquid, gas uses room molar volume', () => {
    const perm = ACID_BASE_CHEMICALS.find((e) => e.id === 'permanganic-acid')!
    expect(labMeasureOf(perm).state).toBe('liquid')
    const methane = ACID_BASE_CHEMICALS.find((e) => e.id === 'methane')!
    const conv = measureConvert(labMeasureOf(methane), 24.45, 'L')
    expect(conv.moles).toBeCloseTo(1, 3)
  })
})
