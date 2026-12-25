import { describe, expect, it } from 'vitest'
import { elements, getElementBySymbol } from '../data/index.ts'
import { ACID_BASE_CHEMICALS } from '../data/acidBaseChemicals.ts'
import { CHEMICAL_PHOTOS } from '../data/chemicalPhotosData.ts'
import { atomBalls, atomElectronRows, compositionOf, electronAccounting, electronInfoOf, isComplexStructure, schematicBonds } from './chemicalDetail.ts'
import { balanceEquation } from './equationBalancer.ts'
import { phaseAtTemperature } from './temperature.ts'
import { shellStatus } from './shellCapacity.ts'
import { safetyFor } from './safety.ts'
import { atomModel } from './phase2.ts'
import { searchElements } from './search.ts'
import { analyzeReaction } from './reactionEngine.ts'

const E = (s: string) => getElementBySymbol(s)!
const entry = (id: string) => ACID_BASE_CHEMICALS.find((e) => e.id === id)!

describe('v7.42.0 honest fixes', () => {
  it('complex ring structures now draw curated exact bonds (v7.55.0); only fractional plaster stays atom-count', () => {
    for (const f of ['C7H5N3O6', 'C3H5N3O9', 'C8H10N4O2', 'C5H5N', 'H2SO5', 'HBF4']) {
      expect(isComplexStructure(f), f).toBe(false)
      const comp = compositionOf(f)!
      const { balls } = atomBalls(comp, f, 'covalent')
      expect(schematicBonds(balls, 'covalent', f).length, f).toBeGreaterThan(3)
    }
    expect(isComplexStructure('CaSO4·1/2H2O')).toBe(true)
    const comp = compositionOf('CaSO4·1/2H2O')!
    const { balls } = atomBalls(comp, 'CaSO4·1/2H2O', 'covalent')
    expect(schematicBonds(balls, 'covalent', 'CaSO4·1/2H2O')).toEqual([])
  })
  it('Pb/Sn/Tl hydroxides keep the inert pair: Pb2+/Sn2+/Tl+, never Pb4+', () => {
    for (const [f, sym, charge] of [['Pb(OH)2', 'Pb', '2+'], ['Sn(OH)2', 'Sn', '2+'], ['TlOH', 'Tl', '1+']] as const) {
      const rows = atomElectronRows(compositionOf(f)!, 'Hydroxides · Base', false)
      const row = rows.find((r) => r.symbol === sym)!
      expect(row.charge, f).toBe(`${sym}${charge === '1+' ? '+' : charge}`)
      expect(row.role, f).toContain('inert pair')
    }
  })
  it('no entry has negative lone electrons (Caro acid regression)', () => {
    for (const e of ACID_BASE_CHEMICALS) {
      if (!e.formula || e.isMixture) continue
      const comp = compositionOf(e.formula); if (!comp) continue
      const info = electronInfoOf(comp, e.typeLabel, false)
      const { balls, scaled } = atomBalls(comp, e.formula, info.kind)
      const acc = electronAccounting(comp, e.typeLabel, false, balls, schematicBonds(balls, info.kind, e.formula), scaled)
      for (const a of acc.perAtom) expect(a.lone, `${e.formula} ${a.symbol}`).toBeGreaterThanOrEqual(0)
    }
  })
  it('helium is liquid, never solid, at 1 atm down to 0 K', () => {
    expect(phaseAtTemperature(E('He'), 0).phase).toBe('Liquid')
    expect(phaseAtTemperature(E('He'), 0.5).phase).toBe('Liquid')
    expect(phaseAtTemperature(E('He'), 5).phase).toBe('Gas')
  })
  it('shell wording: most-seen is not called Full when 2n2 allows more', () => {
    expect(shellStatus(32, 32, 50)).toBe('Most seen in known elements')
    expect(shellStatus(8, 8, 8)).toBe('Full')
    expect(shellStatus(2, 2, 2)).toBe('Full')
  })
  it('balancer handles ions, charge, electrons, hydrates, states, unicode paste-back', () => {
    const ionic = balanceEquation('Ag+ + Cl- -> AgCl(s)', elements)
    expect(ionic.ok).toBe(true)
    if (ionic.ok) expect(ionic.chargeCheck).toEqual({ left: 0, right: 0 })
    expect(balanceEquation('Na+ + Cl2 -> NaCl', elements).ok).toBe(false)
    expect(balanceEquation('Cu2+ + 2e- -> Cu', elements).ok).toBe(true)
    expect(balanceEquation('CuSO4·5H2O -> CuSO4 + H2O', elements).ok).toBe(true)
    expect(balanceEquation('CaSO4·1/2H2O -> CaSO4 + H2O', elements).ok).toBe(true)
    expect(balanceEquation('H₂ + O₂ ⇌ H₂O', elements).ok).toBe(true)
    expect(balanceEquation('[Fe(CN)6]4- + H+ -> H4[Fe(CN)6]', elements).ok).toBe(true)
  })
  it('neutrons come from a real isotope: Br-79, Cu-63', () => {
    expect(atomModel(E('Br'), 1).neutrons).toBe(44)
    expect(atomModel(E('Cu'), 1).neutrons).toBe(34)
    expect(atomModel(E('Na'), 1).neutrons).toBe(12)
  })
  it('compare search ranks exact symbol first', () => {
    expect(searchElements('u', elements)[0]!.symbol).toBe('U')
    expect(searchElements('th', elements)[0]!.symbol).toBe('Th')
  })
  it('Pd valence is not 18; Na2CO3 is not a strong base', () => {
    const pd = analyzeReaction([{ element: E('Pd'), count: 1 }, { element: E('O'), count: 2 }])
    expect(pd.perElement.find((r) => r.symbol === 'Pd')!.valenceElectrons).toBeNull()
    const soda = analyzeReaction([{ element: E('Na'), count: 2 }, { element: E('C'), count: 1 }, { element: E('O'), count: 3 }])
    expect(JSON.stringify(soda)).toContain('weak base')
    expect(JSON.stringify(soda)).not.toContain('strong base (')
  })
  it('safety wording is not overstated', () => {
    const li = safetyFor(E('Li')); expect(JSON.stringify(li)).not.toContain('violently')
    const xe = safetyFor(E('Xe')); expect(xe.labels.map((l) => l.label).join()).toContain('Very unreactive')
    const i = safetyFor(E('I')); expect(i.labels.map((l) => l.label).join()).toContain('Weak oxidizer')
  })
  it('discovery and oxidation data corrected and locked', () => {
    expect(E('Nd').discovery.year).toBe(1885)
    expect(E('Nh').discovery.year).toBe(2003)
    expect(E('No').discovery.year).toBe(1966) // IUPAC credited Dubna 1966 (v7.49.0)
    expect(E('Lv').discovery.discoverers).toContain('Dubna')
    expect(E('Cu').oxidationStates.common).toEqual([1, 2])
    expect(E('Au').oxidationStates.common).toEqual([1, 3])
    expect(E('U').oxidationStates.common).toEqual([4, 6])
    expect(E('Re').oxidationStates.common).toEqual([4, 7])
  })
  it('Kakar round-2 chemical entries', () => {
    expect(entry('glutamic-acid').name).toBe('Glutamic acid')
    expect(entry('water').formula).toBe('H2O')
    expect(ACID_BASE_CHEMICALS).toHaveLength(399)
    expect(entry('bleach').ph).toContain('11–13')
    expect(entry('fullerene').what).toContain('allotrope')
    expect(entry('calcium-phosphate').what).toContain('hydroxyapatite')
    expect(entry('ammonia').what).toContain('ammonium hydroxide')
    for (const e of ACID_BASE_CHEMICALS) expect(e.ph ?? '', e.id).not.toContain('weak-acid solutions fall roughly')
    for (const e of ACID_BASE_CHEMICALS) expect(e.typeLabel, e.id).not.toContain('Superacid & special · Nucleic')
    for (const p of Object.values(CHEMICAL_PHOTOS)) expect(p.caption).not.toMatch(/^Real-world photo:/)
  })
})
