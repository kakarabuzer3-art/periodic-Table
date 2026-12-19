import { describe, expect, it } from 'vitest'
import { REAL_WORLD, equilibriumShift, productPhaseAt, tutorFeedback } from './reactionConditions.ts'
import { KNOWN_REACTION_KEYS } from './reactionEngine.ts'

describe('real-world conditions data', () => {
  it('covers all 50 known reactions with equation/context/levels', () => {
    expect(Object.keys(REAL_WORLD)).toHaveLength(50)
    expect(Object.keys(REAL_WORLD).sort()).toEqual([...KNOWN_REACTION_KEYS].sort())
    for (const cond of Object.values(REAL_WORLD)) {
      expect(cond.equation.length).toBeGreaterThan(5)
      expect(cond.context.length).toBeGreaterThan(20)
      expect(cond.levels.molecular.length).toBeGreaterThan(10)
      expect(cond.levels.micro.length).toBeGreaterThan(10)
      expect(cond.levels.macro.length).toBeGreaterThan(10)
    }
  })

  it('NH3 Haber-Bosch: Fe catalyst, approx 450C, 150-300 atm, equilibrium', () => {
    const nh3 = REAL_WORLD['H:3,N:1']!
    expect(nh3.catalyst).toMatch(/iron/i)
    expect(nh3.typicalTemp).toMatch(/450/)
    expect(nh3.typicalPressure).toMatch(/150–300 atm/)
    expect(nh3.equilibrium).toMatch(/recycled/)
  })

  it('H2SO4 contact process V2O5; deltaH only H2O/CO2', () => {
    expect(REAL_WORLD['H:2,O:4,S:1']!.catalyst).toMatch(/V₂O₅/)
    const withDh = Object.entries(REAL_WORLD).filter(([, c]) => c.deltaHKjPerMol !== null)
    expect(withDh.map(([k]) => k).sort()).toEqual(['C:1,O:2', 'H:2,O:1'])
    expect(REAL_WORLD['H:2,O:1']!.deltaHKjPerMol).toBe(-285.8)
    expect(REAL_WORLD['C:1,O:2']!.deltaHKjPerMol).toBe(-393.5)
  })
})

describe('digital-twin readouts', () => {
  it('NH3 equilibrium: high pressure toward products, high T lowers yield', () => {
    const nh3 = REAL_WORLD['H:3,N:1']!
    expect(equilibriumShift(nh3, 723, 200, true)).toMatch(/toward products/)
    expect(equilibriumShift(nh3, 1000, 200, true)).toMatch(/lowers the equilibrium yield/)
    expect(equilibriumShift(nh3, 298, 1, true)).toMatch(/very slow/)
  })

  it('product phase from melt/boil, honest decomposition', () => {
    expect(productPhaseAt(REAL_WORLD['H:2,O:1']!, 298).phase).toBe('Liquid')
    expect(productPhaseAt(REAL_WORLD['H:2,O:1']!, 400).phase).toBe('Gas')
    expect(productPhaseAt(REAL_WORLD['Cl:1,Na:1']!, 298).phase).toBe('Solid')
    expect(productPhaseAt(REAL_WORLD['C:1,O:2']!, 298).phase).toBe('Not known')
    expect(productPhaseAt(REAL_WORLD['C:1,H:1,Na:1,O:3']!, 298).phase).toBe('Not known')
  })

  it('unknown mix: tutor predicts nothing', () => {
    const t = tutorFeedback(null, 2000, 300, true)
    expect(t).toMatch(/rule-based/)
    expect(t).toMatch(/not verified/)
    expect(t).toMatch(/will not predict/)
  })

  it('tutor warns at extreme T/P and labels itself rule-based', () => {
    const t = tutorFeedback(REAL_WORLD['H:3,N:1']!, 1800, 250, true)
    expect(t).toMatch(/rule-based/)
    expect(t).toMatch(/extreme heat/)
    expect(t).toMatch(/industrial high pressure/)
  })
})
