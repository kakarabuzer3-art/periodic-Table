import { describe, expect, it } from 'vitest'
import { elements, getElementBySymbol } from '../../data/index.ts'
import raw from '../../data/isotopes.json'
import { isotopesOf } from '../../data/isotopeLoader.ts'
import { IsotopeFileSchema, defaultIsotope } from '../../domain/isotopes.ts'
import { electronsPerShell, parseElectronConfiguration } from '../../domain/electronConfiguration.ts'
import { buildAtomModel } from './atomModel.ts'

const iso = IsotopeFileSchema.parse(raw)
const E = (s: string) => getElementBySymbol(s)!

describe('electron configuration parser', () => {
  it('reads subshells with their quantum numbers and capacities', () => {
    const fe = parseElectronConfiguration(E('Fe').electronConfiguration)
    expect(fe.map((s) => `${s.n}${s.letter}${s.electrons}`)).toEqual(['1s2', '2s2', '2p6', '3s2', '3p6', '4s2', '3d6'])
    expect(fe.find((s) => s.letter === 'd')).toMatchObject({ n: 3, l: 2, orbitals: 5, capacity: 10 })
  })

  it('rejects impossible or unsupported input instead of guessing', () => {
    for (const bad of ['1s3', '1p2', '2d1', '[He] 2s1', '8s1', '3d11', 'xyz']) expect(() => parseElectronConfiguration(bad), bad).toThrow()
  })

  it('is consistent for ALL 118 elements: electrons sum to Z, no subshell overfilled, shells match the dataset', () => {
    for (const e of elements) {
      const sub = parseElectronConfiguration(e.electronConfiguration)
      expect(sub.reduce((a, s) => a + s.electrons, 0), `${e.symbol} total`).toBe(e.number)
      for (const s of sub) expect(s.electrons, `${e.symbol} ${s.n}${s.letter}`).toBeLessThanOrEqual(s.capacity)
      expect(electronsPerShell(sub), `${e.symbol} shells`).toEqual([...e.shells])
    }
  })
})

describe('atom model', () => {
  it('computes protons, neutrons and electrons from the CHOSEN isotope', () => {
    const c12 = buildAtomModel(E('C'), 12)
    expect(c12.nucleus).toEqual({ protons: 6, neutrons: 6, massNumber: 12 })
    expect(c12.electrons).toBe(6)
    const c14 = buildAtomModel(E('C'), 14)
    expect(c14.nucleus.neutrons).toBe(8)
    expect(c14.electrons).toBe(6) // the isotope does not change the electrons
    expect(buildAtomModel(E('H'), 1).nucleus.neutrons).toBe(0)
    expect(buildAtomModel(E('Fe'), 56).nucleus.neutrons).toBe(30)
    expect(buildAtomModel(E('U'), 238).nucleus).toEqual({ protons: 92, neutrons: 146, massNumber: 238 })
  })

  it('does not confuse the atomic weight with a mass number', () => {
    // Chlorine's atomic weight is 35.45; no atom has that mass number. A caller must pick 35 or 37.
    expect(() => buildAtomModel(E('Cl'), 35.45)).toThrow(RangeError)
    expect(buildAtomModel(E('Cl'), 35).nucleus.neutrons).toBe(18)
    expect(buildAtomModel(E('Cl'), 37).nucleus.neutrons).toBe(20)
  })

  it('rejects a mass number below the atomic number', () => {
    expect(() => buildAtomModel(E('O'), 7)).toThrow(/cannot be below the atomic number/)
  })

  it('computes electrons for ions: Z - charge', () => {
    expect(buildAtomModel(E('Na'), 23, 1).electrons).toBe(10)
    expect(buildAtomModel(E('Cl'), 35, -1).electrons).toBe(18)
    expect(buildAtomModel(E('Fe'), 56, 3).electrons).toBe(23)
    expect(buildAtomModel(E('O'), 16, -2).electrons).toBe(10)
    expect(() => buildAtomModel(E('He'), 4, 3)).toThrow(/electrons/)
    expect(() => buildAtomModel(E('He'), 4, 0.5)).toThrow(RangeError)
  })

  it('builds shell pictures for ions that always add up to the electron count', () => {
    expect(buildAtomModel(E('Na'), 23, 1).shells).toEqual([2, 8])
    expect(buildAtomModel(E('Cl'), 35, -1).shells).toEqual([2, 8, 8])
    expect(buildAtomModel(E('O'), 16, -2).shells).toEqual([2, 8])
    for (const e of elements) {
      for (const q of [-2, -1, 1, 2, 3]) {
        if (e.number - q < 0) continue
        const m = buildAtomModel(e, e.number * 2, q)
        expect(m.shells.reduce((a, b) => a + b, 0), `${e.symbol} ${q}`).toBe(e.number - q)
      }
    }
  })

  it('gives subshells only for neutral atoms, because ion configurations are not derived', () => {
    expect(buildAtomModel(E('Fe'), 56).subshells).not.toBeNull()
    expect(buildAtomModel(E('Fe'), 56, 2).subshells).toBeNull()
  })

  it('works for every element using its default isotope, and always labels the shell model an approximation', () => {
    for (const e of elements) {
      const iso1 = defaultIsotope(isotopesOf(iso, e.number))
      expect(iso1, `${e.symbol} default isotope`).toBeDefined()
      const m = buildAtomModel(e, iso1!.a)
      expect(m.nucleus.protons).toBe(e.number)
      expect(m.nucleus.neutrons).toBeGreaterThanOrEqual(0)
      expect(m.nucleus.protons + m.nucleus.neutrons).toBe(iso1!.a)
      expect(m.electrons).toBe(e.number)
      expect(m.subshells!.reduce((a, s) => a + s.electrons, 0)).toBe(e.number)
      expect(m.shellModelIsApproximation).toBe(true)
    }
  })

  it('carries the "unconfirmed configuration" flag for exactly the heaviest elements', () => {
    const flagged = elements.filter((e) => !buildAtomModel(e, e.number * 2.5 | 0).configurationConfirmed).map((e) => e.symbol)
    expect(flagged).toEqual(['Db', 'Sg', 'Bh', 'Hs', 'Mt', 'Ds', 'Rg', 'Cn', 'Nh', 'Fl', 'Mc', 'Lv', 'Ts', 'Og'])
  })
})
