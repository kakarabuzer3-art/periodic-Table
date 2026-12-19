import { describe, expect, it } from 'vitest'
import { EVERYDAY_FORMULAS } from './everydayFormulasData.ts'
import { CHEM_CLASSES, FORMULA_CATEGORIES, type FormulaCategory, type FormulaPhase } from '../domain/formulas.ts'

describe('Real World Chemistry Dataset Integrity', () => {
  it('contains a rich collection of authentic everyday chemical compounds with unique IDs', () => {
    expect(EVERYDAY_FORMULAS.length).toBeGreaterThanOrEqual(20)
    const ids = new Set<string>()
    for (const item of EVERYDAY_FORMULAS) {
      expect(ids.has(item.id)).toBe(false)
      ids.add(item.id)
    }
  })

  it('provides complete chemical metadata, formulas, and valid element counts for all entries', () => {
    for (const item of EVERYDAY_FORMULAS) {
      expect(item.commonName.trim().length).toBeGreaterThan(0)
      expect(item.iupacName.trim().length).toBeGreaterThan(0)
      expect(item.formula.trim().length).toBeGreaterThan(0)
      expect(item.formulaFormatted.trim().length).toBeGreaterThan(0)
      if (item.isMixture) expect(item.molarMassGmol).toBeNull()
      else expect(item.molarMassGmol).toBeGreaterThan(0)
      expect(['solid', 'liquid', 'gas']).toContain(item.stateAt298K)
      if (!item.isMixture) expect(item.elements.length).toBeGreaterThan(0)
      for (const el of item.elements) {
        expect(el.symbol.trim().length).toBeGreaterThan(0)
        expect(el.count).toBeGreaterThan(0)
        expect(el.name.trim().length).toBeGreaterThan(0)
      }
    }
  })

  it('contains authentic balanced chemical reactions with plain-language explanations for every compound', () => {
    for (const item of EVERYDAY_FORMULAS) {
      expect(item.reactions.length).toBeGreaterThanOrEqual(1)
      for (const rx of item.reactions) {
        expect(rx.id.trim().length).toBeGreaterThan(0)
        expect(rx.name.trim().length).toBeGreaterThan(0)
        expect(rx.equation.trim().length).toBeGreaterThan(0)
        expect(rx.equation).toMatch(/(→|⇌|→)/)
        expect(rx.reactants.length).toBeGreaterThan(0)
        expect(rx.products.length).toBeGreaterThan(0)
        expect(rx.plainExplanation.trim().length).toBeGreaterThan(15)
        expect(rx.everydayRelevance.trim().length).toBeGreaterThan(10)
      }
    }
  })

  it('covers all defined categories and cognitive phases (Basic, Intermediate, Advanced)', () => {
    const categoriesFound = new Set<FormulaCategory>()
    const phasesFound = new Set<FormulaPhase>()

    for (const item of EVERYDAY_FORMULAS) {
      expect(FORMULA_CATEGORIES[item.category]).toBeDefined()
      categoriesFound.add(item.category)
      phasesFound.add(item.phase)
    }

    expect(categoriesFound.size).toBe(Object.keys(FORMULA_CATEGORIES).length)
    expect(phasesFound.has('basic')).toBe(true)
    expect(phasesFound.has('intermediate')).toBe(true)
    expect(phasesFound.has('advanced')).toBe(true)
  })

  it('includes classic everyday benchmarks: Water, Table Salt, Baking Soda, Bleach, and Rust', () => {
    const symbols = EVERYDAY_FORMULAS.map((f) => f.formula)
    expect(symbols).toContain('H2O')
    expect(symbols).toContain('NaCl')
    expect(symbols).toContain('NaHCO3')
    expect(symbols).toContain('NaClO')
    expect(symbols).toContain('Fe2O3')
  })

  it('divides entries into honest beginner sections, all non-empty', () => {
    for (const key of Object.keys(CHEM_CLASSES)) {
      expect(EVERYDAY_FORMULAS.some((f) => f.chemClass === key), key).toBe(true)
    }
    const acids = EVERYDAY_FORMULAS.filter((f) => f.chemClass === 'acids').map((f) => f.formula)
    expect(acids).toContain('HCl')
    expect(acids).toContain('H2SO4')
    expect(acids).toContain('HNO3')
    const bases = EVERYDAY_FORMULAS.filter((f) => f.chemClass === 'bases-alkalis').map((f) => f.formula)
    expect(bases).toContain('NaOH')
    expect(bases).toContain('KOH')
    expect(bases).toContain('Ca(OH)2')
  })

  it('fuels crude/LPG/CNG/petrol/diesel/kerosene/coal/natural gas are mixtures with no fake formula', () => {
    for (const id of ['crude-oil','natural-gas','lpg','cng','petrol','diesel','kerosene','coal']) {
      const f = EVERYDAY_FORMULAS.find((x) => x.id === id)!
      expect(f, id).toBeDefined()
      expect(f.chemClass).toBe('fuels-energy')
      expect(f.isMixture).toBe(true)
      expect(f.molarMassGmol).toBeNull()
      expect(f.formula).toMatch(/Mixture/)
      expect(f.compositionNote).toMatch(/Approx/)
    }
  })
})
