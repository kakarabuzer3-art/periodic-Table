import { describe, expect, it } from 'vitest'
import { atomBalls, atomElectronRows, compositionOf, electronAccounting, electronInfoOf, electronegativityInfo, phPositionOf, schematicBonds, strengthOf } from './chemicalDetail.ts'

describe('chemical detail helpers', () => {
  it('counts glucose composition: 6 carbon, 12 hydrogen, 6 oxygen with mass %', () => {
    const c = compositionOf('C6H12O6')
    expect(c).not.toBeNull()
    expect(c!.totalAtoms).toBe(24)
    const bySymbol = Object.fromEntries(c!.rows.map((r) => [r.symbol, r]))
    expect(bySymbol.C!.count).toBe(6)
    expect(bySymbol.H!.count).toBe(12)
    expect(bySymbol.O!.count).toBe(6)
    expect(bySymbol.C!.atomPercent).toBeCloseTo(25, 5)
    // CIAAW weights: C 12.011*6 / 180.156 ≈ 40.0% by mass.
    expect(bySymbol.C!.massPercent).toBeCloseTo(40.0, 0)
    expect(bySymbol.O!.massPercent).toBeCloseTo(53.3, 0)
    expect(c!.molarMass).toBeCloseTo(180.16, 1)
  })

  it('handles parentheses and hydrates honestly', () => {
    const lime = compositionOf('Ca(OH)2')
    expect(Object.fromEntries(lime!.rows.map((r) => [r.symbol, r.count]))).toEqual({
      Ca: 1,
      O: 2,
      H: 2,
    })
    const blueVitriol = compositionOf('CuSO4·5H2O')
    expect(Object.fromEntries(blueVitriol!.rows.map((r) => [r.symbol, r.count]))).toEqual({
      Cu: 1,
      S: 1,
      O: 9,
      H: 10,
    })
    const rust = compositionOf('Fe2O3·xH2O')
    expect(rust!.variablePart).toBe(true)
    expect(rust!.molarMass).toBeNull()
    expect(compositionOf('Xx2')).toBeNull()
  })

  it('places HCl on the acid side and NaOH on the base side of the pH line', () => {
    const hcl = phPositionOf('Approx. pH below 1 when concentrated (depends on concentration).')
    expect(hcl).toEqual({ low: 0, high: 1, offScale: null })
    const naoh = phPositionOf('Approx. pH 13–14 in a strong solution (depends on concentration).')
    expect(naoh!.low).toBeGreaterThan(7)
    expect(phPositionOf('Approx. pH above 14 equivalent — reacts with water.')).toEqual({
      low: 14,
      high: 14,
      offScale: 'above',
    })
    expect(phPositionOf(undefined)).toBeNull()
  })

  it('normalises strength words from type labels', () => {
    expect(strengthOf('acids', 'Inorganic · Strong acid')).toBe('Strong')
    expect(strengthOf('acids', 'Organic · Weak acid')).toBe('Weak')
    expect(strengthOf('acids', 'Inorganic · Very weak acid')).toBe('Very weak')
    expect(strengthOf('acids', 'Organic · Weak-to-medium acid')).toBe('Normal (moderate)')
    expect(strengthOf('acids', 'Superacid & special · Superacid')).toBe('Superacid')
    expect(strengthOf('bases', 'Hydroxides · Strong alkali')).toBe('Strong')
    expect(strengthOf('bases', 'Superbases · Very strong base')).toBe('Very strong')
    expect(strengthOf('bases', 'Amphoteric & special · Amphoteric base')).toBe('Amphoteric')
    expect(strengthOf('chemicals', 'Fuels & energy · Fuel mixture')).toBe('Not acid/base')
    expect(strengthOf('acids', 'Superacid & special · Nucleic acid polymer — no single formula')).not.toBe('Superacid')
  })

  it('electrons: glucose covalent 24 shared pairs, NaCl ionic transfer, petrol mixture none', () => {
    const g = electronInfoOf(compositionOf('C6H12O6'), 'Food & kitchen · Sugar compound', false)
    expect(g.kind).toBe('covalent')
    expect(g.totalValence).toBe(72)
    expect(g.sharedPairs).toBe(24)
    const salt = electronInfoOf(compositionOf('NaCl'), 'Salts & minerals · Ionic salt', false)
    expect(salt.kind).toBe('ionic')
    expect(salt.sharedPairs).toBeNull()
    const petrol = electronInfoOf(null, 'Fuels & energy · Fuel mixture', true)
    expect(petrol.kind).toBe('mixture')
    expect(petrol.sharedPairs).toBeNull()
  })

  it('per-atom electrons: KOH K gives 1 (K+), O 6, H 1, OH group takes 1', () => {
    const rows = atomElectronRows(compositionOf('KOH'), 'Hydroxides · Strong base', false)
    const by = Object.fromEntries(rows.map((r) => [r.symbol, r]))
    expect(by.K!.valenceEach).toBe(1)
    expect(by.K!.role).toMatch(/deta hai/)
    expect(by.K!.charge).toBe('K+')
    expect(by.O!.valenceEach).toBe(6)
    expect(by.H!.valenceEach).toBe(1)
    expect(by.O!.charge).toMatch(/group par kul/)
    const nacl = atomElectronRows(compositionOf('NaCl'), 'Salts & minerals · Ionic salt', false)
    expect(Object.fromEntries(nacl.map((r) => [r.symbol, r.charge]))).toEqual({ Na: 'Na+', Cl: 'Cl−' })
  })

  it('HCl accounting: 8 dots = 2 shared + 6 Cl lone, H extra 0, Cl pulls δ−', () => {
    const comp = compositionOf('HCl')
    const { balls, scaled } = atomBalls(comp!)
    const bonds = schematicBonds(balls, 'covalent')
    const acc = electronAccounting(comp, 'Inorganic · Strong acid', false, balls, bonds, scaled)
    expect(acc.renderable).toBe(true)
    expect(acc.totalValence).toBe(8)
    expect(acc.totalDots).toBe(8)
    expect(acc.sharedPairDots).toBe(2)
    expect(acc.loneDots).toBe(6)
    const h = acc.perAtom.find((r) => r.symbol === 'H')!
    expect(h.contributed).toBe(1)
    expect(h.lone).toBe(0)
    const cl = acc.perAtom.find((r) => r.symbol === 'Cl')!
    expect(cl.contributed).toBe(1)
    expect(cl.lone).toBe(6)
    const en = electronegativityInfo(comp, 'Inorganic · Strong acid', false)
    expect(en.pairs[0]).toMatchObject({ delta: 0.96, pulls: 'Cl', kind: 'polar covalent', deltaMinus: 'Cl', deltaPlus: 'H' })
    const rows = atomElectronRows(comp, 'Inorganic · Strong acid', false)
    const by = Object.fromEntries(rows.map((r) => [r.symbol, r]))
    expect(by.H).toMatchObject({ contributedEach: 1, loneEach: 0, valenceEach: 1, electronegativity: 2.2 })
    expect(by.Cl).toMatchObject({ contributedEach: 1, loneEach: 6, valenceEach: 7, electronegativity: 3.16 })
  })

  it('teacher audit: total dots = total valence, no double counting', () => {
    const cases: [string, string][] = [
      ['C6H12O6', 'Food & kitchen · Sugar compound'],
      ['KOH', 'Hydroxides · Strong base'],
      ['NaCl', 'Salts & minerals · Ionic salt'],
      ['CO2', 'Gases · Compound gas'],
      ['NH3', 'Amines & organic · Weak base'],
      ['CH4', 'Fuels & energy · Hydrocarbon gas'],
      ['H2O', 'Industry & lab · Compound'],
    ]
    for (const [formula, label] of cases) {
      const comp = compositionOf(formula)!
      const info = electronInfoOf(comp, label, false)
      const { balls, scaled } = atomBalls(comp)
      const bonds = schematicBonds(balls, info.kind)
      const acc = electronAccounting(comp, label, false, balls, bonds, scaled)
      expect(acc.renderable, formula).toBe(true)
      expect(acc.totalDots, formula).toBe(acc.totalValence)
      for (const r of acc.perAtom) {
        expect(r.contributed + r.lone, `${formula} ${r.symbol}`).toBeGreaterThan(0)
      }
    }
    // Glucose exact split and CO2 double bonds.
    const g = compositionOf('C6H12O6')!
    const gb = atomBalls(g)
    const gAcc = electronAccounting(g, 'Food & kitchen · Sugar compound', false, gb.balls, schematicBonds(gb.balls, 'covalent'), gb.scaled)
    expect(gAcc).toMatchObject({ totalDots: 72, sharedPairDots: 48, loneDots: 24 })
    const co2 = compositionOf('CO2')!
    const cb = atomBalls(co2)
    const cAcc = electronAccounting(co2, 'Gases · Compound gas', false, cb.balls, schematicBonds(cb.balls, 'covalent'), cb.scaled)
    expect(cAcc.totalDots).toBe(16)
    expect(cAcc.bondOrders).toEqual([2, 2])
    const koh = compositionOf('KOH')!
    const kb = atomBalls(koh)
    const kAcc = electronAccounting(koh, 'Hydroxides · Strong base', false, kb.balls, schematicBonds(kb.balls, 'ionic'), kb.scaled)
    expect(kAcc).toMatchObject({ totalDots: 8, transferredDots: 1, sharedPairDots: 2, loneDots: 5 })
  })
})
