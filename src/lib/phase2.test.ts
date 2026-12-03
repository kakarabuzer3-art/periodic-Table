import { describe, expect, it } from 'vitest'
import { elements } from '../data/index.ts'
import { analyzeReaction, type ReactantEntry } from './reactionEngine.ts'
import {
  atomModel,
  buildPhase2Model,
  cameraDistance,
  layoutAtoms,
  phase2ZoomIn,
  phase2ZoomOut,
} from './phase2.ts'

function bySymbol(sym: string) {
  return elements.find((e) => e.symbol === sym)!
}

function reactants(symbols: string[]): ReactantEntry[] {
  return symbols.map((sym) => ({ element: bySymbol(sym), count: 1 }))
}

function modelFor(symbols: string[]) {
  const r = reactants(symbols)
  return buildPhase2Model(r, analyzeReaction(r))
}

describe('atomModel — protons, neutrons and shells come from the dataset', () => {
  it('sodium has 11 protons, 12 neutrons, shells [2, 8, 1]', () => {
    const na = atomModel(bySymbol('Na'), 1)
    expect(na.protons).toBe(11)
    expect(na.neutrons).toBe(12)
    expect(na.electrons).toBe(11)
    expect(na.shells).toEqual([2, 8, 1])
    expect(na.valence).toBe(1)
    expect(na.neutronApproximate).toBe(false)
    expect(na.drawnNucleons).toBe(23)
  })

  it('chlorine has 17 protons, 18 neutrons, shells [2, 8, 7]', () => {
    const cl = atomModel(bySymbol('Cl'), 1)
    expect(cl.protons).toBe(17)
    expect(cl.neutrons).toBe(18)
    expect(cl.shells).toEqual([2, 8, 7])
    expect(cl.valence).toBe(7)
  })

  it('hydrogen has 1 proton, 0 neutrons, shell [1]', () => {
    const h = atomModel(bySymbol('H'), 2)
    expect(h.protons).toBe(1)
    expect(h.neutrons).toBe(0)
    expect(h.shells).toEqual([1])
    expect(h.count).toBe(2)
  })

  it('helium has 2 protons, 2 neutrons, shell [2]', () => {
    const he = atomModel(bySymbol('He'), 1)
    expect(he.protons).toBe(2)
    expect(he.neutrons).toBe(2)
    expect(he.shells).toEqual([2])
  })

  it('a mass-number element flags its neutron count as approximate', () => {
    const approx = elements.find((e) => e.atomicMass.kind === 'massNumber')
    expect(approx).toBeDefined()
    if (!approx) return
    const m = atomModel(approx, 1)
    expect(m.neutronApproximate).toBe(true)
    expect(m.neutrons).toBe(Math.round(approx.atomicMass.value) - approx.number)
  })

  it('a heavy nucleus is capped at 40 drawn nucleons, in the same red/grey ratio', () => {
    const og = atomModel(bySymbol('Og'), 1)
    expect(og.protons + og.neutrons).toBeGreaterThan(40)
    expect(og.drawnNucleons).toBe(40)
    expect(og.drawnProtons).toBeGreaterThan(0)
    expect(og.drawnProtons).toBeLessThanOrEqual(40)
    // Same share of red as the real nucleus, rounded.
    expect(og.drawnProtons).toBe(Math.round((40 * og.protons) / (og.protons + og.neutrons)))
  })
})

describe('layoutAtoms — 1 to 10 atoms always fit on one screen', () => {
  it('one atom sits alone in the middle', () => {
    const l = layoutAtoms(1)
    expect(l.cols).toBe(1)
    expect(l.rows).toBe(1)
    expect(l.positions).toEqual([{ x: 0, y: 0 }])
  })

  it('two atoms sit side by side, centred', () => {
    const l = layoutAtoms(2)
    expect(l.cols).toBe(2)
    expect(l.rows).toBe(1)
    expect(l.positions).toHaveLength(2)
    expect(l.positions[0]!.x).toBeLessThan(0)
    expect(l.positions[1]!.x).toBeGreaterThan(0)
    expect(l.positions[0]!.y).toBe(0)
  })

  it('ten atoms make 4 columns x 3 rows, all inside the grid', () => {
    const l = layoutAtoms(10)
    expect(l.cols).toBe(4)
    expect(l.rows).toBe(3)
    expect(l.positions).toHaveLength(10)
    const xs = l.positions.map((p) => p.x)
    const ys = l.positions.map((p) => p.y)
    expect(Math.min(...xs)).toBeLessThan(0)
    expect(Math.max(...xs)).toBeGreaterThan(0)
    expect(Math.min(...ys)).toBeLessThan(0)
    expect(Math.max(...ys)).toBeGreaterThan(0)
    // Centred by bounding box: the picture spans the same distance
    // left/right and up/down from (0, 0), even when the last row
    // is only partly full (10 atoms = 4 + 4 + 2).
    expect(Math.min(...xs) + Math.max(...xs)).toBeCloseTo(0, 6)
    expect(Math.min(...ys) + Math.max(...ys)).toBeCloseTo(0, 6)
  })

  it('zero atoms is an empty layout, and the camera pulls back for big grids', () => {
    expect(layoutAtoms(0).positions).toEqual([])
    expect(cameraDistance(layoutAtoms(1))).toBe(10)
    expect(cameraDistance(layoutAtoms(10))).toBeGreaterThan(cameraDistance(layoutAtoms(2)))
  })

  it('zoom clamps at 0.5x and 3x', () => {
    expect(phase2ZoomIn(3)).toBe(3)
    expect(phase2ZoomOut(0.5)).toBe(0.5)
    expect(phase2ZoomIn(1)).toBe(1.25)
    expect(phase2ZoomOut(1)).toBe(0.75)
  })
})

describe('buildPhase2Model — bonding kind comes from the reaction engine', () => {
  it('Na + Cl is ionic: 1 electron moves, Na+ and Cl- appear', () => {
    const m = modelFor(['Na', 'Cl'])
    expect(m.kind).toBe('ionic')
    expect(m.electronsMoved).toBe(1)
    expect(m.donorSymbol).toBe('Na')
    expect(m.acceptorSymbol).toBe('Cl')
    expect(m.atoms.find((a) => a.symbol === 'Na')?.chargeAfter).toBe('Na⁺')
    expect(m.atoms.find((a) => a.symbol === 'Cl')?.chargeAfter).toBe('Cl⁻')
    expect(m.caption).toContain('Na')
    expect(m.atoms).toHaveLength(2)
  })

  it('H + O is covalent: a shared pair, no transfer', () => {
    const m = modelFor(['H', 'O'])
    expect(m.kind).toBe('covalent')
    expect(m.sharedPairs).toBe(1)
    expect(m.electronsMoved).toBe(0)
  })

  it('Fe + Cu is metallic: free electrons drift', () => {
    const m = modelFor(['Fe', 'Cu'])
    expect(m.kind).toBe('metallic')
  })

  it('He + O is inert: nothing moves', () => {
    const m = modelFor(['He', 'O'])
    expect(m.kind).toBe('inert')
    expect(m.electronsMoved).toBe(0)
    expect(m.sharedPairs).toBe(0)
  })

  it('one element alone is a single atom, no bond', () => {
    const m = modelFor(['H'])
    expect(m.kind).toBe('single')
    expect(m.atoms).toHaveLength(1)
    expect(m.atoms[0]!.symbol).toBe('H')
    expect(m.layout.cols).toBe(1)
  })

  it('ten elements all fit: ten atom models, 4 x 3 layout, no invented bond', () => {
    const m = modelFor(['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne'])
    expect(m.atoms).toHaveLength(10)
    expect(m.layout.positions).toHaveLength(10)
    expect(m.layout.cols).toBe(4)
    expect(m.layout.rows).toBe(3)
    // Every atom model carries real dataset numbers.
    for (const a of m.atoms) {
      expect(a.protons).toBeGreaterThan(0)
      expect(a.shells.reduce((s, n) => s + n, 0)).toBe(a.electrons)
    }
  })
})
