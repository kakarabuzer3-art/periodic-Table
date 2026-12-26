import { describe, expect, it } from 'vitest'
import { elements } from '../data/index.ts'
import { isComplexStructure } from './chemicalDetail.ts'
import { balanceEquation, parseFormula, prettyFormula } from './equationBalancer.ts'

const valid = new Set(elements.map((e) => e.symbol))

describe('v7.49.0 ten-mistake round', () => {
  it('balancer reads plain multi-charge ions students type', () => {
    expect(parseFormula('Ba2+', valid)).toMatchObject({ counts: { Ba: 1 }, charge: 2 })
    expect(parseFormula('Fe3+', valid)).toMatchObject({ counts: { Fe: 1 }, charge: 3 })
    expect(parseFormula('SO42-', valid)).toMatchObject({ counts: { S: 1, O: 4 }, charge: -2 })
    expect(parseFormula('CO32-', valid)).toMatchObject({ counts: { C: 1, O: 3 }, charge: -2 })
    expect(parseFormula('PO43-', valid)).toMatchObject({ counts: { P: 1, O: 4 }, charge: -3 })
    // Charge-1 conventions must not regress.
    expect(parseFormula('NH4+', valid)).toMatchObject({ counts: { N: 1, H: 4 }, charge: 1 })
    expect(parseFormula('NO3-', valid)).toMatchObject({ counts: { N: 1, O: 3 }, charge: -1 })
    expect(parseFormula('O2-', valid)).toMatchObject({ counts: { O: 1 }, charge: -2 }) // oxide; superoxide is O2^-
    expect(balanceEquation('Ba2+ + SO42- -> BaSO4', elements).ok).toBe(true)
    expect(balanceEquation('Fe3+ + e- -> Fe2+', elements).ok).toBe(true)
  })

  it('prettyFormula puts bracket-ion charge up, not down', () => {
    expect(prettyFormula('[Fe(CN)6]4-')).toBe('[Fe(CN)₆]⁴⁻')
  })

  it('triflic acid and glyphosate draw curated true bonds, no false sticks (v7.55.0)', () => {
    expect(isComplexStructure('CF3SO3H')).toBe(false)
    expect(isComplexStructure('C3H8NO5P')).toBe(false)
  })

  it('indium seawater abundance is the measured trace value', () => {
    const indium = elements.find((e) => e.symbol === 'In')!
    expect(indium.abundanceSeaMgPerKg).toBe(1e-7)
  })
})

import { ACID_BASE_CHEMICALS } from '../data/acidBaseChemicals.ts'
import { strengthOf } from './chemicalDetail.ts'

describe('v7.49.0 Kakar round', () => {
  it('aqua regia is not a superacid; graphite/diamond are not metals', () => {
    const aqua = ACID_BASE_CHEMICALS.find((e) => e.id === 'aqua-regia')!
    expect(strengthOf(aqua.section, aqua.typeLabel)).toBe('Strong')
    for (const id of ['graphite', 'diamond']) {
      expect(ACID_BASE_CHEMICALS.find((e) => e.id === id)!.typeLabel).toContain('non-metal')
    }
    // Only true superbase-class entries keep the Superbases group.
    const superbaseGroup = ACID_BASE_CHEMICALS.filter((e) => e.typeLabel.startsWith('Superbases'))
    expect(superbaseGroup.every((e) => /superbase/i.test(e.typeLabel.split('·')[1] ?? ''))).toBe(true)
  })

  it('insoluble bases claim no meaningful pH; H2Se/H2Te are not pH 4-7', () => {
    for (const id of ['iron-iii-hydroxide', 'aluminium-hydroxide', 'zinc-oxide']) {
      expect(ACID_BASE_CHEMICALS.find((e) => e.id === id)!.ph).toContain('No meaningful pH')
    }
    expect(ACID_BASE_CHEMICALS.find((e) => e.id === 'hydroselenic-acid')!.ph).toContain('2–3')
    expect(ACID_BASE_CHEMICALS.find((e) => e.id === 'hydrotelluric-acid')!.ph).toContain('1–2')
  })

  it('nobelium credit is Dubna 1966; astatine occurs naturally in traces', () => {
    const no = elements.find((e) => e.symbol === 'No')!
    expect(no.discovery.year).toBe(1966)
    expect(no.discovery.discoverers).toContain('Dubna')
    const at = elements.find((e) => e.symbol === 'At')!
    expect(at.occurrence).toContain('Rarest natural element')
    expect(elements.some((e) => e.occurrence?.includes('typicallyy'))).toBe(false)
  })
})
