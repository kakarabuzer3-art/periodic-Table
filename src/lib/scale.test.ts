import { describe, expect, it } from 'vitest'
import { elements } from '../data/index.ts'
import {
  amountFromGrams,
  convertAmount,
  formatAmount,
  gramsForAmount,
  molarMassGPerMol,
  molarMassIsApproximate,
  productMass,
  productMolarMassGPerMol,
  scaleTotals,
  type ScaleRowInput,
} from './scale.ts'

function bySymbol(sym: string) {
  return elements.find((e) => e.symbol === sym)!
}

function row(sym: string, count: number, mol: number): ScaleRowInput {
  return { element: bySymbol(sym), count, mol }
}

describe('digital scale — mol to grams (v4)', () => {
  it('1 mol of sodium weighs about 22.99 g (dataset molar mass)', () => {
    expect(molarMassGPerMol(bySymbol('Na'))).toBeCloseTo(22.99, 1)
    expect(gramsForAmount(1, 'mol', molarMassGPerMol(bySymbol('Na')))).toBeCloseTo(22.99, 1)
  })

  it('1 mol of chlorine weighs about 35.45 g (dataset molar mass)', () => {
    expect(molarMassGPerMol(bySymbol('Cl'))).toBeCloseTo(35.45, 1)
    expect(gramsForAmount(1, 'mol', molarMassGPerMol(bySymbol('Cl')))).toBeCloseTo(35.45, 1)
  })

  it('2 mol of sodium weighs twice as much as 1 mol', () => {
    const m = molarMassGPerMol(bySymbol('Na'))
    expect(gramsForAmount(2, 'mol', m)).toBeCloseTo(2 * gramsForAmount(1, 'mol', m), 6)
  })

  it('1000 mmol is the same as 1 mol', () => {
    const m = molarMassGPerMol(bySymbol('Na'))
    expect(gramsForAmount(1000, 'mmol', m)).toBeCloseTo(gramsForAmount(1, 'mol', m), 6)
  })
})

describe('digital scale — grams back to mol, and mass units', () => {
  it('22.99 g of sodium is about 1 mol', () => {
    expect(amountFromGrams(22.99, 'mol', molarMassGPerMol(bySymbol('Na')))).toBeCloseTo(1, 2)
  })

  it('1 kg is 1000 g and 1000 g is 1 kg', () => {
    const m = molarMassGPerMol(bySymbol('Fe'))
    expect(gramsForAmount(1, 'kg', m)).toBe(1000)
    expect(amountFromGrams(1000, 'kg', m)).toBe(1)
    expect(convertAmount(2, 'kg', 'g', m)).toBe(2000)
  })

  it('1 lb is 453.59237 g and 16 oz make 1 lb', () => {
    const m = molarMassGPerMol(bySymbol('Fe'))
    expect(gramsForAmount(1, 'lb', m)).toBeCloseTo(453.59237, 4)
    expect(convertAmount(16, 'oz', 'lb', m)).toBeCloseTo(1, 6)
    expect(convertAmount(1, 'lb', 'oz', m)).toBeCloseTo(16, 6)
  })

  it('1 g is 1000 mg', () => {
    const m = molarMassGPerMol(bySymbol('Fe'))
    expect(convertAmount(1, 'g', 'mg', m)).toBe(1000)
    expect(convertAmount(500, 'mg', 'g', m)).toBe(0.5)
  })

  it('changing the unit does not change the amount', () => {
    const m = molarMassGPerMol(bySymbol('Cl'))
    const grams = gramsForAmount(2, 'mol', m)
    expect(amountFromGrams(grams, 'mol', m)).toBeCloseTo(2, 6)
    expect(convertAmount(convertAmount(2, 'mol', 'g', m), 'g', 'mol', m)).toBeCloseTo(2, 6)
  })
})

describe('digital scale — totals', () => {
  it('NaCl, 1 mol each: total 2 mol and about 58.44 g', () => {
    const totals = scaleTotals([row('Na', 1, 1), row('Cl', 1, 1)])
    expect(totals.totalMoles).toBeCloseTo(2, 6)
    expect(totals.totalGrams).toBeCloseTo(58.44, 1)
  })

  it('empty scale totals zero', () => {
    expect(scaleTotals([])).toEqual({ totalMoles: 0, totalGrams: 0 })
  })

  it('formatAmount trims trailing zeros', () => {
    expect(formatAmount(22.99)).toBe('22.99')
    expect(formatAmount(2)).toBe('2')
    expect(formatAmount(0.1)).toBe('0.1')
  })
})

describe('digital scale — product mass honesty (v4)', () => {
  it('known reaction at recipe ratio: NaCl product is about 58.44 g', () => {
    const rows = [row('Na', 1, 1), row('Cl', 1, 1)]
    expect(productMolarMassGPerMol(rows)).toBeCloseTo(58.44, 1)
    const result = productMass(rows, true)
    expect(result.status).toBe('known')
    if (result.status === 'known') {
      expect(result.productMoles).toBeCloseTo(1, 6)
      expect(result.productGrams).toBeCloseTo(58.44, 1)
    }
  })

  it('known reaction, double amounts: product mass doubles', () => {
    // One recipe of water is H 2 mol + O 1 mol = 1 mol H2O, about 18.02 g.
    // Double the recipe (H 4 mol + O 2 mol) makes 2 mol H2O, about 36.03 g.
    const single = productMass([row('H', 2, 2), row('O', 1, 1)], true)
    expect(single.status).toBe('known')
    if (single.status === 'known') expect(single.productGrams).toBeCloseTo(18.02, 1)
    const result = productMass([row('H', 2, 4), row('O', 1, 2)], true)
    expect(result.status).toBe('known')
    if (result.status === 'known') {
      expect(result.productMoles).toBeCloseTo(2, 6)
      expect(result.productGrams).toBeCloseTo(36.03, 1)
    }
  })

  it('unknown mix never gets a product mass, even at a neat ratio', () => {
    const result = productMass([row('Na', 1, 1), row('Fe', 1, 1)], false)
    expect(result.status).toBe('not-known')
    if (result.status === 'not-known') {
      expect(result.reason).toContain('Not known')
    }
  })

  it('known reaction off-ratio: no product mass, with a recipe hint', () => {
    const result = productMass([row('Na', 1, 2), row('Cl', 1, 1)], true)
    expect(result.status).toBe('not-in-ratio')
    if (result.status === 'not-in-ratio') {
      expect(result.reason).toContain('recipe')
    }
  })

  it('tared scale (all zero) reports tared, not a product', () => {
    const result = productMass([row('Na', 1, 0), row('Cl', 1, 0)], true)
    expect(result.status).toBe('tared')
  })
})

describe('digital scale — approximate molar masses are flagged', () => {
  it('sodium has a standard atomic weight, not an approximate one', () => {
    expect(molarMassIsApproximate(bySymbol('Na'))).toBe(false)
  })

  it('at least one element in the dataset uses a mass number (approximate)', () => {
    const approx = elements.find((el) => molarMassIsApproximate(el))
    expect(approx).toBeDefined()
    expect(molarMassGPerMol(approx!)).toBeGreaterThan(0)
  })
})
