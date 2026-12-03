import { describe, expect, it } from 'vitest'
import { elements } from '../data/index.ts'
import { analyzeReaction } from './reactionEngine.ts'

function bySymbol(sym: string) {
  return elements.find((e) => e.symbol === sym)!
}

describe('reactionEngine (Multi-Element Bonding & Mechanism Simulator)', () => {
  it('identifies Ionic Bond and electron transfer for Na + Cl -> NaCl (Solid)', () => {
    const na = elements.find((e) => e.symbol === 'Na')!
    const cl = elements.find((e) => e.symbol === 'Cl')!
    const res = analyzeReaction([
      { element: na, count: 1 },
      { element: cl, count: 1 },
    ])
    expect(res.formula).toBe('NaCl')
    expect(res.productPhase).toBe('Solid')
    expect(res.bondType).toContain('Ionic Bond')
    expect(res.electronDonor?.symbol).toBe('Na')
    expect(res.electronAcceptor?.symbol).toBe('Cl')
    expect(res.stages.length).toBe(4)
  })

  it('identifies Polar Covalent Bond for 2 H (Gas) + O (Gas) -> H₂O (Liquid)', () => {
    const h = elements.find((e) => e.symbol === 'H')!
    const o = elements.find((e) => e.symbol === 'O')!
    const res = analyzeReaction([
      { element: h, count: 2 },
      { element: o, count: 1 },
    ])
    expect(res.formula).toBe('H₂O')
    expect(res.productPhase).toBe('Liquid')
    expect(res.bondType).toContain('Polar Covalent')
    expect(res.enthalpyNature).toContain('Exothermic')
  })

  it('handles Noble Gas inertness and multi-element (4+ elements) mixtures', () => {
    const he = elements.find((e) => e.symbol === 'He')!
    const o = elements.find((e) => e.symbol === 'O')!
    const inert = analyzeReaction([
      { element: he, count: 1 },
      { element: o, count: 1 },
    ])
    expect(inert.bondType).toContain('Noble Gas')

    const c = elements.find((e) => e.symbol === 'C')!
    const h = elements.find((e) => e.symbol === 'H')!
    const n = elements.find((e) => e.symbol === 'N')!
    const multi = analyzeReaction([
      { element: c, count: 1 },
      { element: h, count: 4 },
      { element: n, count: 1 },
      { element: o, count: 2 },
    ])
    expect(multi.stages.length).toBe(4)
  })

  it('Reaction Lab v2: 2-element NaCl is known, with per-element energies and a bond rule', () => {
    const res = analyzeReaction([
      { element: bySymbol('Na'), count: 1 },
      { element: bySymbol('Cl'), count: 1 },
    ])
    expect(res.isKnown).toBe(true)
    expect(res.perElement).toHaveLength(2)
    expect(res.perElement[0]?.ie1KJPerMol).toBeCloseTo(495.8, 0)
    expect(res.productSafety.isKnown).toBe(true)
    expect(res.bondRule).toContain('1.7')
    expect(res.simpleSummary.length).toBeGreaterThan(10)
  })

  it('Reaction Lab v2: 3 distinct elements H, C, O is not a known reaction', () => {
    const res = analyzeReaction([
      { element: bySymbol('H'), count: 1 },
      { element: bySymbol('C'), count: 1 },
      { element: bySymbol('O'), count: 1 },
    ])
    expect(res.perElement).toHaveLength(3)
    expect(res.isKnown).toBe(false)
    expect(res.productSafety.isKnown).toBe(false)
    expect(res.productSafety.ph).toBe('Unknown.')
    expect(res.simpleSummary).toContain('not a well-known reaction')
  })

  it('Reaction Lab v2: 4 distinct elements C, H, N, O still give a full analysis', () => {
    const res = analyzeReaction([
      { element: bySymbol('C'), count: 1 },
      { element: bySymbol('H'), count: 4 },
      { element: bySymbol('N'), count: 1 },
      { element: bySymbol('O'), count: 2 },
    ])
    expect(res.perElement).toHaveLength(4)
    expect(res.stages.length).toBe(4)
    expect(res.totalIonizationEnergyKjMol).toBeGreaterThan(0)
  })

  it('Reaction Lab v2: 6 distinct elements work, with one row per element', () => {
    const res = analyzeReaction(
      ['H', 'C', 'N', 'O', 'Na', 'Cl'].map((sym) => ({ element: bySymbol(sym), count: 1 })),
    )
    expect(res.perElement).toHaveLength(6)
    expect(res.perElement.map((r) => r.symbol).sort()).toEqual(['C', 'Cl', 'H', 'N', 'Na', 'O'])
    expect(res.bondRule.length).toBeGreaterThan(10)
  })

  it('Reaction Lab v2: 10 distinct elements work without crashing', () => {
    const res = analyzeReaction(
      ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne'].map((sym) => ({ element: bySymbol(sym), count: 1 })),
    )
    expect(res.perElement).toHaveLength(10)
    expect(res.formula.length).toBeGreaterThan(0)
    expect(res.stages.length).toBeGreaterThan(0)
  })
})
