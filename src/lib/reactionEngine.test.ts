import { describe, expect, it } from 'vitest'
import { elements } from '../data/index.ts'
import { analyzeReaction } from './reactionEngine.ts'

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
})
