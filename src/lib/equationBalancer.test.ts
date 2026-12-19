import { describe, expect, it } from 'vitest'
import { elements } from '../data/index.ts'
import { balanceEquation, molarMassOf, parseFormula, stoichiometry } from './equationBalancer.ts'

const valid = new Set(elements.map((e) => e.symbol))
const mass = new Map(elements.map((e) => [e.symbol, e.atomicMass.value]))

describe('formula parser', () => {
  it('parses counts and parentheses', () => {
    expect(parseFormula('Ca(OH)2', valid).counts).toEqual({ Ca: 1, O: 2, H: 2 })
    expect(parseFormula('Al2(SO4)3', valid).counts).toEqual({ Al: 2, S: 3, O: 12 })
    expect(parseFormula('H2O', valid).counts).toEqual({ H: 2, O: 1 })
  })
  it('rejects unknown symbols and bad syntax with clear errors', () => {
    expect(() => parseFormula('Xx2', valid)).toThrow(/not an element symbol/)
    expect(() => parseFormula('h2o', valid)).toThrow(/capital/)
    expect(() => parseFormula('Ca(OH2', valid)).toThrow(/Missing/)
    expect(() => parseFormula('2H2O', valid)).toThrow(/must come after/)
  })
  it('molar mass from dataset weights', () => {
    expect(molarMassOf(parseFormula('H2O', valid).counts, mass)).toBeCloseTo(18.015, 2)
    expect(molarMassOf(parseFormula('Ca(OH)2', valid).counts, mass)).toBeCloseTo(74.09, 1)
  })
})

describe('balancer', () => {
  const coeffs = (eq: string) => {
    const r = balanceEquation(eq, elements)
    if (!r.ok) throw new Error(r.error)
    return r
  }
  it('balances classic equations to smallest whole numbers', () => {
    expect(coeffs('H2 + O2 -> H2O').species.map((s) => s.coefficient)).toEqual([2, 1, 2])
    expect(coeffs('CH4 + O2 -> CO2 + H2O').species.map((s) => s.coefficient)).toEqual([1, 2, 1, 2])
    expect(coeffs('Ca(OH)2 + HCl -> CaCl2 + H2O').species.map((s) => s.coefficient)).toEqual([1, 2, 1, 2])
    expect(coeffs('Fe + O2 -> Fe2O3').species.map((s) => s.coefficient)).toEqual([4, 3, 2])
    expect(coeffs('C6H12O6 + O2 -> CO2 + H2O').species.map((s) => s.coefficient)).toEqual([1, 6, 6, 6])
  })
  it('atom check equal both sides and ignores typed coefficients', () => {
    const r = coeffs('2H2 + O2 -> 2H2O')
    expect(r.balancedText).toBe('2H₂ + O₂ → 2H₂O')
    for (const c of r.atomChecks) expect(c.left).toBe(c.right)
  })
  it('honest no-solution and ambiguous', () => {
    expect(balanceEquation('H2 -> H2O', elements).ok).toBe(false)
    expect(balanceEquation('H2 + O2 -> H2O + H2O2', elements).ok).toBe(false)
    expect(balanceEquation('H2 + O2', elements).ok).toBe(false)
    expect(balanceEquation('Xx + O2 -> XxO', elements).ok).toBe(false)
  })
})

describe('stoichiometry', () => {
  it('mass of one species gives all others', () => {
    const r = balanceEquation('H2 + O2 -> H2O', elements)
    if (!r.ok) throw new Error(r.error)
    const s = stoichiometry(r.species, [{ index: 0, amount: 4.032, unit: 'g' }]) // ~2 mol H2
    if ('error' in s) throw new Error(s.error)
    expect(s.rows[2]!.moles).toBeCloseTo(2, 2)
    expect(s.rows[2]!.massG).toBeCloseTo(36.03, 1)
    expect(s.note).toMatch(/Theoretical/)
  })
  it('limiting reagent with two reactant masses', () => {
    const r = balanceEquation('H2 + O2 -> H2O', elements)
    if (!r.ok) throw new Error(r.error)
    // 10 g H2 (excess) + 16 g O2 (0.5 mol, limiting) -> 1 mol H2O
    const s = stoichiometry(r.species, [
      { index: 0, amount: 10, unit: 'g' },
      { index: 1, amount: 16, unit: 'g' },
    ])
    if ('error' in s) throw new Error(s.error)
    expect(s.limitingFormula).toBe('O2')
    expect(s.rows[2]!.moles).toBeCloseTo(1, 2)
    expect(s.excess[0]!.formula).toBe('H2')
    expect(s.excess[0]!.leftoverMassG).toBeGreaterThan(7)
  })
  it('rejects bad amounts', () => {
    const r = balanceEquation('H2 + O2 -> H2O', elements)
    if (!r.ok) throw new Error(r.error)
    expect('error' in stoichiometry(r.species, [{ index: 0, amount: 0, unit: 'g' }])).toBe(true)
  })
})
