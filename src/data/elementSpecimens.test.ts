import { describe, expect, it } from 'vitest'
import { ELEMENT_SPECIMENS, getElementSpecimen } from './elementSpecimensData.ts'
import { formatChemicalFormula } from '../domain/elementSpecimens.ts'
import { elements } from './index.ts'

describe('118-Element Specimen, Ores & Economics Dataset', () => {
  it('contains exactly 118 element specimens numbered 1 to 118 without gaps', () => {
    expect(ELEMENT_SPECIMENS).toHaveLength(118)
    ELEMENT_SPECIMENS.forEach((spec, i) => {
      const z = i + 1
      expect(spec.number).toBe(z)
      expect(spec.symbol).toBe(elements[i]!.symbol)
      expect(spec.name).toBe(elements[i]!.name)
      expect(spec.visualDescription).toBeTruthy()
      expect(spec.specimenLabel).toBeTruthy()
      expect(spec.colors.primary).toMatch(/^#[0-9a-fA-F]{6}$/)
      expect(spec.priceBenchmark.formattedPrice).toBeTruthy()
      expect(spec.priceBenchmark.standardTradeUnit).toBeTruthy()
    })
  })

  it('correctly retrieves Gold (Z=79) with authentic native nugget specimen and mineral ores', () => {
    const gold = getElementSpecimen(79)
    expect(gold).toBeDefined()
    expect(gold?.symbol).toBe('Au')
    expect(gold?.specimenType).toBe('native-nugget')
    expect(gold?.hallmarkText).toContain('NATIVE GOLD')
    expect(gold?.priceBenchmark.formattedPrice).toContain('85,000')
    const oreNames = gold?.ores.map((o) => o.name)
    expect(oreNames).toContain('Native Gold')
    expect(oreNames).toContain('Calaverite')
  })

  it('correctly retrieves Silver (Z=47) with Fine Silver Bullion and Acanthite ore', () => {
    const silver = getElementSpecimen(47)
    expect(silver).toBeDefined()
    expect(silver?.symbol).toBe('Ag')
    expect(silver?.specimenType).toBe('bullion-bar')
    expect(silver?.hallmarkText).toContain('.999 FINE SILVER')
    expect(silver?.priceBenchmark.formattedPrice).toContain('1,050')
    const oreNames = silver?.ores.map((o) => o.name)
    expect(oreNames).toContain('Acanthite (Argentite)')
  })

  it('correctly retrieves Copper (Z=29) with Chalcopyrite and Cathode Billet', () => {
    const copper = getElementSpecimen(29)
    expect(copper).toBeDefined()
    expect(copper?.symbol).toBe('Cu')
    expect(copper?.specimenType).toBe('metallic-ingot')
    expect(copper?.hallmarkText).toContain('COPPER')
    expect(copper?.priceBenchmark.formattedPrice).toContain('9.20')
    const oreNames = copper?.ores.map((o) => o.name)
    expect(oreNames).toContain('Chalcopyrite')
  })

  it('correctly retrieves Iron (Z=26) with Hematite and Magnetite', () => {
    const iron = getElementSpecimen(26)
    expect(iron).toBeDefined()
    expect(iron?.symbol).toBe('Fe')
    expect(iron?.ores.map((o) => o.name)).toEqual(expect.arrayContaining(['Hematite', 'Magnetite']))
    expect(iron?.priceBenchmark.formattedPrice).toContain('0.15')
  })

  it('correctly retrieves Oganesson (Z=118) as a Particle Accelerator non-commercial specimen', () => {
    const og = getElementSpecimen(118)
    expect(og).toBeDefined()
    expect(og?.symbol).toBe('Og')
    expect(og?.occurrenceCategory).toBe('particle-accelerator')
    expect(og?.commercialStatus).toBe('synthetic-accelerator')
    expect(og?.priceBenchmark.formattedPrice).toContain('Non-commercial')
  })

  it('formats mineral and element chemical formulas into proper scientific subscripts', () => {
    expect(formatChemicalFormula('(Fe,Ni)9S8')).toBe('(Fe, Ni)₉S₈')
    expect(formatChemicalFormula('(Ni,Mg)3Si2O5(OH)4')).toBe('(Ni, Mg)₃Si₂O₅(OH)₄')
    expect(formatChemicalFormula('NiS')).toBe('NiS')
    expect(formatChemicalFormula('Fe3O4')).toBe('Fe₃O₄')
    expect(formatChemicalFormula('Al2O3')).toBe('Al₂O₃')
    expect(formatChemicalFormula('Cu5FeS4')).toBe('Cu₅FeS₄')
    expect(formatChemicalFormula('')).toBe('')
  })
})
