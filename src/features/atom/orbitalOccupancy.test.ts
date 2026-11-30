import { describe, expect, it } from 'vitest'
import { elements, getElementBySymbol } from '../../data/index.ts'
import rawIsotopes from '../../data/isotopes.json'
import { isotopesOf } from '../../data/isotopeLoader.ts'
import { IsotopeFileSchema, defaultIsotope } from '../../domain/isotopes.ts'
import { buildAtomModel } from './atomModel.ts'
import {
  ORBITAL_FAMILY_INFO,
  ORBITALS_BY_LETTER,
  buildAtomOrbitals,
  buildSubshellOccupancy,
  defaultSubshellId,
  shellLetter,
} from './orbitalOccupancy.ts'

const isotopeFile = IsotopeFileSchema.parse(rawIsotopes)
const E = (symbol: string) => getElementBySymbol(symbol)!

describe('orbitalOccupancy — Pauli exclusion & Hund’s rule', () => {
  it('enforces Hund’s rule (singly occupied parallel spins before pairing) and Pauli exclusion across s, p, d, f', () => {
    // Carbon 2p2: 2 unpaired spin-up electrons in px and py, 0 in pz
    const cModel = buildAtomModel(E('C'), 12)
    const cOrbitals = buildAtomOrbitals(cModel)!
    const c2p = cOrbitals.find((s) => s.id === '2p')!
    expect(c2p.orbitalCount).toBe(3)
    expect(c2p.capacity).toBe(6)
    expect(c2p.unpairedElectrons).toBe(2)
    expect(c2p.orbitals.map((o) => o.spins)).toEqual([['up'], ['up'], []])

    // Nitrogen 2p3: half-filled, all 3 singly occupied with parallel spin
    const n2p = buildAtomOrbitals(buildAtomModel(E('N'), 14))!.find((s) => s.id === '2p')!
    expect(n2p.unpairedElectrons).toBe(3)
    expect(n2p.orbitals.map((o) => o.spins)).toEqual([['up'], ['up'], ['up']])

    // Oxygen 2p4: first orbital pairs with opposite spin, two remain singly occupied
    const o2p = buildAtomOrbitals(buildAtomModel(E('O'), 16))!.find((s) => s.id === '2p')!
    expect(o2p.unpairedElectrons).toBe(2)
    expect(o2p.orbitals.map((o) => o.spins)).toEqual([['up', 'down'], ['up'], ['up']])

    // Iron 3d6: 5 orbitals -> first gets paired ['up', 'down'], remaining 4 singly occupied ['up'] -> 4 unpaired
    const fe3d = buildAtomOrbitals(buildAtomModel(E('Fe'), 56))!.find((s) => s.id === '3d')!
    expect(fe3d.orbitalCount).toBe(5)
    expect(fe3d.capacity).toBe(10)
    expect(fe3d.unpairedElectrons).toBe(4)
    expect(fe3d.orbitals.map((o) => o.spins)).toEqual([['up', 'down'], ['up'], ['up'], ['up'], ['up']])

    // Copper 3d10 & 4s1 (anomalous ground-state configuration from dataset)
    const cuOrbitals = buildAtomOrbitals(buildAtomModel(E('Cu'), 63))!
    const cu3d = cuOrbitals.find((s) => s.id === '3d')!
    const cu4s = cuOrbitals.find((s) => s.id === '4s')!
    expect(cu3d.electrons).toBe(10)
    expect(cu3d.unpairedElectrons).toBe(0)
    expect(cu3d.orbitals.every((o) => o.spins.length === 2 && o.spins[0] === 'up' && o.spins[1] === 'down')).toBe(true)
    expect(cu4s.electrons).toBe(1)
    expect(cu4s.orbitals[0]!.spins).toEqual(['up'])

    // Gadolinium 4f7 (f-block half-filled: 7 unpaired) & Uranium 5f3 (3 unpaired)
    const gd4f = buildAtomOrbitals(buildAtomModel(E('Gd'), 158))!.find((s) => s.id === '4f')!
    expect(gd4f.orbitalCount).toBe(7)
    expect(gd4f.capacity).toBe(14)
    expect(gd4f.unpairedElectrons).toBe(7)
    expect(gd4f.orbitals.every((o) => o.spins.length === 1 && o.spins[0] === 'up')).toBe(true)

    const u5f = buildAtomOrbitals(buildAtomModel(E('U'), 238))!.find((s) => s.id === '5f')!
    expect(u5f.orbitalCount).toBe(7)
    expect(u5f.electrons).toBe(3)
    expect(u5f.unpairedElectrons).toBe(3)
  })

  it('validates orbital occupancy invariants for ALL 118 elements', () => {
    for (const el of elements) {
      const defIso = defaultIsotope(isotopesOf(isotopeFile, el.number))!
      const model = buildAtomModel(el, defIso.a)
      const subshells = buildAtomOrbitals(model)
      expect(subshells, `${el.symbol} neutral subshells`).not.toBeNull()

      let totalElectrons = 0
      for (const sub of subshells!) {
        expect(sub.orbitalCount).toBe(2 * sub.l + 1)
        expect(sub.capacity).toBe(2 * sub.orbitalCount)
        expect(sub.orbitals).toHaveLength(sub.orbitalCount)
        expect(ORBITALS_BY_LETTER[sub.letter]).toHaveLength(sub.orbitalCount)
        expect(ORBITAL_FAMILY_INFO[sub.letter].summary.length).toBeGreaterThan(20)

        const subSum = sub.orbitals.reduce((acc, o) => acc + o.electrons, 0)
        expect(subSum, `${el.symbol} ${sub.id} sum`).toBe(sub.electrons)
        totalElectrons += subSum

        // Pauli exclusion: at most 2 electrons per orbital, opposite spins when paired
        for (const o of sub.orbitals) {
          expect(o.electrons).toBeLessThanOrEqual(2)
          expect(o.spins).toHaveLength(o.electrons)
          if (o.electrons === 2) {
            expect(o.spins).toEqual(['up', 'down'])
          } else if (o.electrons === 1) {
            expect(o.spins).toEqual(['up'])
          }
        }

        // Hund's rule: no orbital has 2 electrons while another degenerate orbital in the same subshell has 0
        const hasPaired = sub.orbitals.some((o) => o.electrons === 2)
        const hasEmpty = sub.orbitals.some((o) => o.electrons === 0)
        expect(hasPaired && hasEmpty, `${el.symbol} ${sub.id} violates Hund's rule`).toBe(false)
      }

      expect(totalElectrons, `${el.symbol} total orbital electrons`).toBe(el.number)
      expect(defaultSubshellId(subshells!)).toBe(subshells![subshells!.length - 1]!.id)
    }
  })

  it('withholds orbital occupancy for ions instead of fabricating ionic subshell configurations', () => {
    for (const [sym, a, q] of [
      ['Na', 23, 1],
      ['Cl', 35, -1],
      ['Fe', 56, 2],
      ['Fe', 56, 3],
      ['Cu', 63, 2],
      ['O', 16, -2],
    ] as const) {
      const ion = buildAtomModel(E(sym), a, q)
      expect(ion.electrons).toBe(E(sym).number - q)
      expect(ion.subshells).toBeNull()
      expect(buildAtomOrbitals(ion)).toBeNull()
    }
  })

  it('preserves unconfirmed configuration status for all 14 superheavy elements (Db through Og)', () => {
    const unconfirmedSymbols: string[] = []
    for (const el of elements) {
      const defIso = defaultIsotope(isotopesOf(isotopeFile, el.number))!
      const model = buildAtomModel(el, defIso.a)
      if (!model.configurationConfirmed) {
        unconfirmedSymbols.push(el.symbol)
        // Neutral subshells still parse for educational visualization with clear warning
        const occ = buildAtomOrbitals(model)!
        expect(occ.reduce((sum, s) => sum + s.electrons, 0)).toBe(el.number)
      }
    }
    expect(unconfirmedSymbols).toEqual(['Db', 'Sg', 'Bh', 'Hs', 'Mt', 'Ds', 'Rg', 'Cn', 'Nh', 'Fl', 'Mc', 'Lv', 'Ts', 'Og'])
  })

  it('rejects impossible subshell counts and maps principal shell letters K..Q', () => {
    expect(() =>
      buildSubshellOccupancy({ n: 2, letter: 'p', l: 1, electrons: 7, orbitals: 3, capacity: 6 }),
    ).toThrow(RangeError)
    expect([1, 2, 3, 4, 5, 6, 7].map(shellLetter)).toEqual(['K', 'L', 'M', 'N', 'O', 'P', 'Q'])

    // Regression guard: ensure orbital labels use standard ASCII/Unicode characters (no U+1D6B 'ᵫ' or U+1D67 'ᵧ')
    for (const group of Object.values(ORBITALS_BY_LETTER)) {
      for (const orb of group) {
        expect(orb.label).not.toMatch(/[\u1D67\u1D6B]/)
        expect(orb.subscript).not.toMatch(/[\u1D67\u1D6B]/)
      }
    }
  })
})
