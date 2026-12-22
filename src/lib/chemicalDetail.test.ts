import { describe, expect, it } from 'vitest'
import { atomElectronRows, compositionOf, electronInfoOf, phPositionOf, strengthOf } from './chemicalDetail.ts'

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
})
