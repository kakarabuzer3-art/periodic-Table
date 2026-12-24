import { describe, expect, it } from 'vitest'
import { ACID_BASE_CHEMICALS, CHEMICAL_SECTIONS, countBySection } from './acidBaseChemicals.ts'

describe('Acids, Bases & Chemicals data', () => {
  it('has exactly three sections: Acids 122 major known, Bases 79 major known, Chemicals 198 major known (399 total)', () => {
    expect(CHEMICAL_SECTIONS.map((s) => s.label)).toEqual(['Acids', 'Bases', 'Chemicals'])
    expect(countBySection('acids')).toBe(122)
    expect(countBySection('acids')).toBeGreaterThanOrEqual(105)
    expect(countBySection('acids')).toBeGreaterThanOrEqual(90)
    expect(countBySection('bases')).toBe(79)
    expect(countBySection('bases')).toBeGreaterThanOrEqual(65)
    expect(countBySection('chemicals')).toBe(198)
    expect(countBySection('chemicals')).toBeGreaterThanOrEqual(140)
    expect(ACID_BASE_CHEMICALS).toHaveLength(399)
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
    const mixtureIds = ['lpg', 'petrol', 'diesel', 'crude-oil', 'natural-gas', 'soap', 'magic-acid', 'aqua-regia', 'humic-acid', 'tannic-acid', 'bleaching-powder', 'litmus']
    for (const id of mixtureIds) {
      const entry = ACID_BASE_CHEMICALS.find((e) => e.id === id)
      expect(entry, id).toBeDefined()
      expect(entry?.isMixture, id).toBe(true)
      expect(entry?.formula, id).toBeNull()
      expect(entry?.typeLabel, id).toMatch(/mixture|no single formula/i)
    }
    // No entry carries a molar mass at all, so none can be faked for a mixture.
    for (const e of ACID_BASE_CHEMICALS) {
      expect(e).not.toHaveProperty('molarMass')
      expect(e).not.toHaveProperty('molarMassGmol')
      if (!e.isMixture && !e.formKind) expect(e.formula, e.id).toBeTruthy()
    }
  })

  it('labels polymers/classes/materials honestly, not as mixtures', () => {
    const byId = (id: string) => ACID_BASE_CHEMICALS.find((e) => e.id === id)
    for (const id of ['dna', 'rna', 'graphene', 'pvc', 'cellulose']) {
      expect(byId(id)?.isMixture, id).toBeUndefined()
      expect(byId(id)?.formKind, id).toBeTruthy()
      expect(byId(id)?.formula, id).toBeNull()
    }
    expect(byId('dna')?.formKind).toBe('polymer')
    expect(byId('graphene')?.formKind).toBe('material')
  })

  it('only gives approximate pH, with its condition named', () => {
    for (const e of ACID_BASE_CHEMICALS) {
      if (e.ph === undefined) continue
      expect(e.ph, e.id).toMatch(/approx\./i)
      expect(e.ph, e.id).toMatch(/pH/)
    }
    // Every base explains its pH; superacid/mixture acids honestly omit pH.
    for (const e of ACID_BASE_CHEMICALS.filter((x) => x.section === 'bases')) {
      expect(e.ph, e.id).toBeDefined()
    }
  })
})

describe('major known acids expansion', () => {
  it('covers inorganic, organic, fatty, amino and superacid groups with spot checks', () => {
    const acids = ACID_BASE_CHEMICALS.filter((e) => e.section === 'acids')
    for (const g of ['Inorganic', 'Organic', 'Fatty acid', 'Amino acid', 'Superacid & special']) {
      expect(acids.some((e) => e.typeLabel.startsWith(g)), g).toBe(true)
    }
    const byId = (id: string) => acids.find((e) => e.id === id)
    expect(byId('hydrobromic-acid')?.formula).toBe('HBr')
    expect(byId('hydrofluoric-acid')?.formula).toBe('HF')
    expect(byId('hydrofluoric-acid')?.safety).toMatch(/fatal/i)
    expect(byId('oxalic-acid')?.formula).toBe('C2H2O4')
    expect(byId('oleic-acid')?.typeLabel).toMatch(/Fatty acid/)
    expect(byId('glycine')?.typeLabel).toMatch(/Amino acid/)
    expect(byId('glycine')?.what).toMatch(/zwitterion/i)
    expect(byId('fluoroantimonic-acid')?.typeLabel).toMatch(/Superacid/)
    expect(byId('fluoroantimonic-acid')?.ph).toBeUndefined()
    expect(byId('aqua-regia')?.isMixture).toBe(true)
    expect(byId('aqua-regia')?.formula).toBeNull()
  })
})

describe('major known bases expansion + acid gap-fill', () => {
  it('covers base subgroups with spot checks', () => {
    const bases = ACID_BASE_CHEMICALS.filter((e) => e.section === 'bases')
    for (const g of ['Hydroxides', 'Oxides & carbonates', 'Amines & organic', 'Superbases', 'Amphoteric & special']) {
      expect(bases.some((e) => e.typeLabel.startsWith(g)), g).toBe(true)
    }
    const byId = (id: string) => bases.find((e) => e.id === id)
    expect(byId('barium-hydroxide')?.formula).toBe('Ba(OH)2')
    expect(byId('barium-hydroxide')?.safety).toMatch(/toxic/i)
    expect(byId('pyridine')?.formula).toBe('C5H5N')
    expect(byId('dbu')?.typeLabel).toMatch(/Superbases/)
    expect(byId('aluminium-hydroxide')?.what).toMatch(/amphoteric/i)
    expect(byId('ammonia')?.what).toMatch(/not two different chemicals/i)
    expect(byId('ammonium-hydroxide')).toBeUndefined()
    expect(byId('silver-hydroxide')?.what).toMatch(/unstable/i)
    expect(byId('grignard-reagents')?.formKind).toBe('class')
    expect(byId('grignard-reagents')?.formula).toBeNull()
  })

  it('fills acid gaps with spot checks', () => {
    const acids = ACID_BASE_CHEMICALS.filter((e) => e.section === 'acids')
    const byId = (id: string) => acids.find((e) => e.id === id)
    expect(byId('trifluoroacetic-acid')?.formula).toBe('C2HF3O2')
    expect(byId('methanesulfonic-acid')?.formula).toBe('CH4O3S')
    expect(byId('sulfamic-acid')?.formula).toBe('H3NO3S')
    expect(byId('humic-acid')?.isMixture).toBe(true)
    expect(byId('humic-acid')?.formula).toBeNull()
  })
})

describe('major known chemicals expansion', () => {
  it('covers every subject subgroup with spot checks and no duplicates', () => {
    const chemicals = ACID_BASE_CHEMICALS.filter((e) => e.section === 'chemicals')
    for (const g of ['Salts & minerals', 'Gases', 'Fuels & energy', 'Metals & alloys/compounds', 'Fertilizers & agriculture', 'Medicine & health', 'Plastics & polymers', 'Food & kitchen', 'Cleaning & home', 'Industry & lab', 'Natural & body']) {
      expect(chemicals.some((e) => e.typeLabel.startsWith(g)), g).toBe(true)
    }
    const byId = (id: string) => chemicals.find((e) => e.id === id)
    expect(byId('pvc')?.formKind).toBe('polymer')
    expect(byId('pvc')?.formula).toBeNull()
    expect(byId('pvc')?.typeLabel).toMatch(/Plastics & polymers/)
    expect(byId('paracetamol')?.formula).toBe('C8H9NO2')
    expect(byId('paracetamol')?.safety).toMatch(/liver/i)
    expect(byId('steel')?.isMixture).toBe(true)
    expect(byId('steel')?.what).toMatch(/iron alloyed/i)
    expect(byId('asbestos')?.formKind).toBe('material')
    expect(byId('asbestos')?.safety).toMatch(/banned/i)
    expect(byId('asbestos')?.safety).toMatch(/mesothelioma/i)
    expect(byId('ddt')?.typeLabel).toMatch(/Industry & lab/)
    // No duplicate names anywhere across acids/bases/chemicals.
    const names = ACID_BASE_CHEMICALS.map((e) => e.name.toLowerCase())
    expect(new Set(names).size).toBe(names.length)
  })
})

describe('honest audit gap-fill v7.21.0', () => {
  it('adds Lewis acids, missing bases and major chemicals with spot checks', () => {
    const byId = (id: string) => ACID_BASE_CHEMICALS.find((e) => e.id === id)
    expect(byId('boron-trifluoride')?.formula).toBe('BF3')
    expect(byId('boron-trifluoride')?.what).toMatch(/Lewis acid/i)
    expect(byId('aluminium-chloride')?.section).toBe('acids')
    expect(byId('dmap')?.section).toBe('bases')
    expect(byId('thallium-hydroxide')?.safety).toMatch(/very toxic/i)
    expect(byId('plaster-of-paris')?.formula).toMatch(/CaSO4/)
    expect(byId('epsom-salt')?.formula).toBe('MgSO4·7H2O')
    expect(byId('bleaching-powder')?.isMixture).toBe(true)
    expect(byId('bleaching-powder')?.formula).toBeNull()
    expect(byId('phosgene')?.safety).toMatch(/deadly/i)
    expect(byId('tnt')?.safety).toMatch(/never make/i)
    expect(byId('phenolphthalein')?.typeLabel).toMatch(/indicator/i)
    expect(byId('testosterone')?.section).toBe('chemicals')
    // Already-present entries were not duplicated in the audit.
    const names = ACID_BASE_CHEMICALS.map((e) => e.name.toLowerCase())
    expect(names.filter((n) => n.startsWith('sodium benzoate'))).toHaveLength(1)
    expect(names.filter((n) => n.startsWith('potassium dichromate'))).toHaveLength(1)
    expect(names.filter((n) => n.startsWith('silver nitrate'))).toHaveLength(1)
  })
})
