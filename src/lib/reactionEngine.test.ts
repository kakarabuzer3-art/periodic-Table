import { describe, expect, it } from 'vitest'
import { elements } from '../data/index.ts'
import { analyzeReaction, KNOWN_REACTION_COUNT, KNOWN_REACTION_KEYS } from './reactionEngine.ts'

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
    expect(res.stages.length).toBe(3)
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
    expect(inert.isKnown).toBe(false)
    expect(inert.bondType).toContain('Not verified')
    expect(inert.electronBehaviorSummary).toContain('duet')

    const c = elements.find((e) => e.symbol === 'C')!
    const h = elements.find((e) => e.symbol === 'H')!
    const n = elements.find((e) => e.symbol === 'N')!
    const multi = analyzeReaction([
      { element: c, count: 1 },
      { element: h, count: 4 },
      { element: n, count: 1 },
      { element: o, count: 2 },
    ])
    expect(multi.isKnown).toBe(false)
    expect(multi.stages).toHaveLength(0)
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
    expect(res.simpleSummary).toContain('Not verified')
  })

  it('Reaction Lab v2: 4 distinct elements C, H, N, O still give a full analysis', () => {
    const res = analyzeReaction([
      { element: bySymbol('C'), count: 1 },
      { element: bySymbol('H'), count: 4 },
      { element: bySymbol('N'), count: 1 },
      { element: bySymbol('O'), count: 2 },
    ])
    expect(res.perElement).toHaveLength(4)
    expect(res.stages).toHaveLength(0)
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
    expect(res.formula).toBe('Product not known')
    expect(res.stages).toHaveLength(0)
  })
})

describe('Reaction Lab honesty fixes (v7.10.0)', () => {
  const mix = (entries: [string, number][]) =>
    analyzeReaction(entries.map(([sym, count]) => ({ element: bySymbol(sym), count })))

  it('HCl is reachable as a known reaction', () => {
    const res = mix([['H', 1], ['Cl', 1]])
    expect(res.isKnown).toBe(true)
    expect(res.formula).toBe('HCl')
    expect(res.productPhase).toBe('Gas')
    expect(res.productSafety.ph).toContain('Strong acid')
  })

  it('1H + 1O is not a known product', () => {
    const res = mix([['H', 1], ['O', 1]])
    expect(res.isKnown).toBe(false)
    expect(res.formula).toBe('Product not known')
  })

  it('Mg + Ca is metallic, not covalent, with no donor/acceptor', () => {
    const res = mix([['Mg', 1], ['Ca', 1]])
    expect(res.bondType).toContain('Metallic')
    expect(res.electronDonor).toBeNull()
    expect(res.electronAcceptor).toBeNull()
    expect(res.productPhase).toBe('Not known')
  })

  it('Au + Xe invents no compound heading, phase, bond or enthalpy', () => {
    const res = mix([['Au', 1], ['Xe', 1]])
    expect(res.isKnown).toBe(false)
    expect(res.formula).toBe('Product not known')
    expect(res.productName).not.toContain('Compound')
    expect(res.productName).not.toContain('AuXe')
    expect(res.productPhase).toBe('Not known')
    expect(res.bondType).toContain('Not verified')
    expect(res.enthalpyNature).toContain('Not known')
    expect(res.electronDonor).toBeNull()
    expect(res.stages).toHaveLength(0)
    expect(res.simpleSummary).toContain('Do not try')
  })

  it('HF and BF3 are polar covalent gases, not ionic solids', () => {
    const hf = mix([['H', 1], ['F', 1]])
    expect(hf.isKnown).toBe(true)
    expect(hf.bondType).toContain('Polar Covalent')
    expect(hf.productPhase).toBe('Gas')
    const bf3 = mix([['B', 1], ['F', 3]])
    expect(bf3.isKnown).toBe(true)
    expect(bf3.bondType).toContain('Polar Covalent')
    expect(bf3.productPhase).toBe('Gas')
    expect(hf.bondRule).toContain('rough school rule')
  })

  it('XeF2 is a real known noble-gas compound, not inert', () => {
    const res = mix([['Xe', 1], ['F', 2]])
    expect(res.isKnown).toBe(true)
    expect(res.formula).toBe('XeF₂')
    expect(res.productPhase).toBe('Solid')
    expect(res.bondType).not.toContain('Inert')
  })

  it('water energy basis is 285.8 kJ per mol H2O, never 572 kJ/mol', () => {
    const res = mix([['H', 2], ['O', 1]])
    const text = res.stages.map((st) => st.description).join(' ')
    expect(text).toContain('285.8 kJ per mol')
    expect(text).toContain('571.6 kJ')
    expect(text).not.toContain('572 kJ/mol')
  })

  it('Fe2O3 is consistently ionic with Fe3+ and O2- charges', () => {
    const res = mix([['Fe', 2], ['O', 3]])
    expect(res.bondType).toContain('Ionic')
    expect(res.electronDonor?.electronsLost).toBe(3)
    expect(res.electronAcceptor?.electronsGained).toBe(2)
    expect(res.electronBehaviorSummary).toContain('Fe³⁺')
    expect(res.electronBehaviorSummary).toContain('O²⁻')
    expect(res.bondRule).not.toContain('polar covalent bond. That')
  })

  it('3-element noble mix invents no compound including the noble gas', () => {
    const res = mix([['He', 1], ['Na', 1], ['Cl', 1]])
    expect(res.isKnown).toBe(false)
    expect(res.formula).toBe('Product not known')
    expect(res.productName).not.toContain('NaClHe')
  })
})

describe('50 known reactions (v7.12.0)', () => {
  const mix = (entries: [string, number][]) =>
    analyzeReaction(entries.map(([sym, count]) => ({ element: bySymbol(sym), count })))

  it('count is exactly 50 with no key collisions', () => {
    expect(KNOWN_REACTION_COUNT).toBe(50)
    expect(new Set(KNOWN_REACTION_KEYS).size).toBe(50)
  })

  it('every known key is reachable by its element counts', () => {
    for (const key of KNOWN_REACTION_KEYS) {
      const entries = key.split(',').map((part) => {
        const [sym, n] = part.split(':')
        return [sym, Number(n)] as [string, number]
      })
      const res = mix(entries)
      expect(res.isKnown, key).toBe(true)
      expect(res.knownKey, key).toBe(key)
      expect(res.productSafety.isKnown, key).toBe(true)
    }
  })

  it('spot checks: H2O2 liquid, Na2O ionic, SiO2 solid network, CaCO3, SO2 gas', () => {
    const h2o2 = mix([['H', 2], ['O', 2]])
    expect(h2o2.formula).toBe('H₂O₂')
    expect(h2o2.productPhase).toBe('Liquid')
    const na2o = mix([['Na', 2], ['O', 1]])
    expect(na2o.bondType).toContain('Ionic')
    expect(na2o.electronDonor?.symbol).toBe('Na')
    expect(na2o.electronAcceptor?.electronsGained).toBe(2)
    const sio2 = mix([['Si', 1], ['O', 2]])
    expect(sio2.productPhase).toBe('Solid')
    expect(sio2.bondType).toContain('Polar Covalent')
    const caco3 = mix([['Ca', 1], ['C', 1], ['O', 3]])
    expect(caco3.formula).toBe('CaCO₃')
    expect(caco3.bondType).toContain('Polyatomic')
    const so2 = mix([['S', 1], ['O', 2]])
    expect(so2.productPhase).toBe('Gas')
    expect(so2.bondType).toContain('Polar Covalent')
  })

  it('endothermic formation is honest for NO, NO2, N2O, HI', () => {
    for (const entries of [[['N',1],['O',1]],[['N',1],['O',2]],[['N',2],['O',1]],[['H',1],['I',1]]] as [string,number][][]) {
      expect(mix(entries).enthalpyNature).toContain('Endothermic')
    }
  })

  it('ethanol isomer ambiguity is stated, not hidden', () => {
    const res = mix([['C', 2], ['H', 6], ['O', 1]])
    expect(res.productName).toBe('Ethanol')
    expect(res.stages.map((st) => st.description).join(' ')).toMatch(/dimethyl ether/)
  })
})
