import { describe, expect, it } from 'vitest'
import { elements } from '../data/index.ts'
import { ACID_BASE_CHEMICALS } from '../data/acidBaseChemicals.ts'
import { sanitizeRates } from './currencyPricing.ts'
import { csvEscape } from './dataExport.ts'

const el = (s: string) => elements.find((e) => e.symbol === s)!
const entry = (id: string) => ACID_BASE_CHEMICALS.find((e) => e.id === id)

describe('v7.43.0 round-3 fixes', () => {
  it('discovery corrections locked: Bh 1981 GSI, Rn 1900, Se 1817, Am 1944, Fm 1952, Langlet spelling', () => {
    expect(el('Bh').discovery.year).toBe(1981)
    expect(el('Bh').discovery.discoverers).toMatch(/GSI Darmstadt/)
    expect(el('Rn').discovery.year).toBe(1900)
    expect(el('Se').discovery.year).toBe(1817)
    expect(el('Am').discovery.year).toBe(1944)
    expect(el('Fm').discovery.year).toBe(1952)
    expect(el('He').discovery.discoverers).toMatch(/Nils Langlet/)
    expect(el('He').discovery.discoverers).not.toMatch(/Langet(?!t)/)
  })

  it('longest-lived mass numbers and V common oxidation states', () => {
    expect(el('Bh').atomicMass).toMatchObject({ kind: 'massNumber', value: 270 })
    expect(el('Lr').atomicMass).toMatchObject({ value: 266 })
    expect(el('Mc').atomicMass).toMatchObject({ value: 290 })
    expect(el('Sg').atomicMass).toMatchObject({ value: 269 })
    expect(el('V').oxidationStates.common).toEqual([2, 3, 4, 5])
    expect(el('Lu').group).toBe(3)
    expect(el('Lu').classificationNote).toMatch(/IUPAC/)
    expect(el('Lr').classificationNote).toMatch(/IUPAC/)
  })

  it('ammonia counted once, 399 entries, polymers are not mixtures', () => {
    expect(ACID_BASE_CHEMICALS).toHaveLength(399)
    expect(entry('ammonium-hydroxide')).toBeUndefined()
    expect(entry('ammonia')?.name).toMatch(/ammonium hydroxide solution/i)
    expect(entry('dna')?.formKind).toBe('polymer')
    expect(entry('dna')?.isMixture).toBeUndefined()
    expect(entry('graphene')?.formKind).toBe('material')
    expect(entry('dry-ice')?.typeLabel).toMatch(/^Gases/)
    expect(entry('sodium-carbonate')?.typeLabel).toMatch(/basic salts/)
    expect(entry('lysine')?.typeLabel).toMatch(/Basic amino acid/)
  })

  it('currency rates sanitized', () => {
    expect(sanitizeRates({ PKR: 280, USD: -1, EUR: 'x', GBP: Number.NaN, XXX: 5 })).toEqual({ PKR: 280 })
    expect(sanitizeRates(null)).toEqual({})
  })

  it('CSV formula injection neutralized', () => {
    expect(csvEscape('=1+1')).toBe("'=1+1")
    expect(csvEscape('@SUM(A1)')).toBe("'@SUM(A1)")
    expect(csvEscape('Iron')).toBe('Iron')
  })
})

describe('v7.43 audit round fixes', () => {
  it('balancer NH4+ is charge +1 and pretty prints charges/hydrates honestly', async () => {
    const { balanceEquation, prettyFormula } = await import('./equationBalancer.ts')
    const r = balanceEquation('NH4+ + OH- -> NH3 + H2O', elements)
    expect(r.ok).toBe(true)
    expect(prettyFormula('Ba^2+')).toBe('Ba²⁺')
    expect(prettyFormula('CuSO4·5H2O')).toBe('CuSO₄·5H₂O')
  })
  it('electron rows: He shares 0, H3PO3 has P-H, boric shared pairs unstated', async () => {
    const { atomElectronRows, compositionOf, electronInfoOf } = await import('./chemicalDetail.ts')
    const he = atomElectronRows(compositionOf('He'), 'Gases · Noble gas', false)
    expect(he[0]?.contributedEach).toBe(0)
    const p = atomElectronRows(compositionOf('H3PO3'), 'Acids · Oxyacid', false)
    expect(p.find((r) => r.symbol === 'H')?.role).toContain('bond directly to P')
    expect(electronInfoOf(compositionOf('H3BO3'), 'Acids · Weak acid', false).sharedPairs).toBeNull()
    const nh4cl = atomElectronRows(compositionOf('NH4Cl'), 'Salts · Ammonium salt', false)
    expect(nh4cl.find((r) => r.symbol === 'N')?.contributedEach).toBe(4)
    expect(nh4cl.find((r) => r.symbol === 'Cl')?.contributedEach).toBe(0)
  })
  it('He abundance and synthesis targets corrected', () => {
    const by = (s: string) => elements.find((e) => e.symbol === s)!
    expect(by('He').occurrence).toContain('5.24 parts per million')
    expect(by('Bh').occurrence).toContain('bismuth-209')
    expect(by('Rg').occurrence).toContain('nickel-64')
    expect(by('Ds').occurrence).toContain('lead-208')
  })
})
