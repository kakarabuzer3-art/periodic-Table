import { describe, expect, it } from 'vitest'
import { ACID_BASE_CHEMICALS, CHEMICAL_SECTIONS, countBySection } from './acidBaseChemicals.ts'

describe('Acids, Bases & Chemicals data', () => {
  it('has exactly three sections: Acids 10, Bases 8, Chemicals 18 (36 total)', () => {
    expect(CHEMICAL_SECTIONS.map((s) => s.label)).toEqual(['Acids', 'Bases', 'Chemicals'])
    expect(countBySection('acids')).toBe(10)
    expect(countBySection('bases')).toBe(8)
    expect(countBySection('chemicals')).toBe(18)
    expect(ACID_BASE_CHEMICALS).toHaveLength(36)
  })

  it('has unique ids and complete beginner fields on every entry', () => {
    const ids = ACID_BASE_CHEMICALS.map((e) => e.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const e of ACID_BASE_CHEMICALS) {
      expect(e.name.length, e.id).toBeGreaterThan(0)
      expect(e.typeLabel.length, e.id).toBeGreaterThan(0)
      expect(e.where.length, e.id).toBeGreaterThan(0)
      expect(e.what.length, e.id).toBeGreaterThan(0)
      expect(e.uses.length, e.id).toBeGreaterThan(0)
      expect(e.safety.length, e.id).toBeGreaterThan(0)
    }
  })

  it('keeps the named acids and bases in their sections', () => {
    const acids = ACID_BASE_CHEMICALS.filter((e) => e.section === 'acids').map((e) => e.formula)
    expect(acids).toEqual(
      expect.arrayContaining(['HCl', 'H2SO4', 'HNO3', 'CH3COOH', 'C6H8O7', 'H2CO3', 'C3H6O3', 'C6H8O6', 'H3PO4', 'CH2O2']),
    )
    const bases = ACID_BASE_CHEMICALS.filter((e) => e.section === 'bases')
    expect(bases.map((e) => e.formula)).toEqual(
      expect.arrayContaining(['NaOH', 'KOH', 'Ca(OH)2', 'Mg(OH)2', 'NH3', 'Na2CO3', 'NaHCO3', 'CaO']),
    )
    // Basic salts and the basic oxide are labelled honestly, not as hydroxide bases.
    expect(bases.find((e) => e.id === 'sodium-carbonate')?.typeLabel).toMatch(/basic salt/i)
    expect(bases.find((e) => e.id === 'sodium-bicarbonate')?.typeLabel).toMatch(/basic salt/i)
    expect(bases.find((e) => e.id === 'calcium-oxide')?.typeLabel).toMatch(/basic oxide/i)
  })

  it('labels mixtures as mixtures with no single formula', () => {
    const mixtureIds = ['lpg', 'petrol', 'diesel', 'crude-oil', 'natural-gas', 'soap']
    for (const id of mixtureIds) {
      const entry = ACID_BASE_CHEMICALS.find((e) => e.id === id)
      expect(entry, id).toBeDefined()
      expect(entry?.isMixture, id).toBe(true)
      expect(entry?.formula, id).toBeNull()
      expect(entry?.typeLabel, id).toMatch(/mixture/i)
    }
    // No entry carries a molar mass at all, so none can be faked for a mixture.
    for (const e of ACID_BASE_CHEMICALS) {
      expect(e).not.toHaveProperty('molarMass')
      expect(e).not.toHaveProperty('molarMassGmol')
      if (!e.isMixture) expect(e.formula, e.id).toBeTruthy()
    }
  })

  it('only gives approximate pH, with its condition named', () => {
    for (const e of ACID_BASE_CHEMICALS) {
      if (e.ph === undefined) continue
      expect(e.ph, e.id).toMatch(/approx\./i)
      expect(e.ph, e.id).toMatch(/pH/)
    }
    // Every acid and base explains its pH honestly.
    for (const e of ACID_BASE_CHEMICALS.filter((x) => x.section !== 'chemicals')) {
      expect(e.ph, e.id).toBeDefined()
    }
  })
})
