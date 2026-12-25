import { describe, expect, it } from 'vitest'
import { ACID_BASE_CHEMICALS } from '../data/acidBaseChemicals'
import { MIXTURE_SCENES, mixtureSceneOf } from './mixtureStructures'

describe('mixture representative 3D scenes (v7.55.0)', () => {
  it('every entry with no single formula now has a representative scene', () => {
    const noModel = ACID_BASE_CHEMICALS.filter((e) => !e.formula || e.isMixture)
    const missing = noModel.filter((e) => !mixtureSceneOf(e.id)).map((e) => e.id)
    expect(missing).toEqual([])
    expect(noModel.length).toBe(86)
  })

  it('fuels show their real hydrocarbon parts with typical shares', () => {
    expect(mixtureSceneOf('lpg')!.components.map((c) => c.formula)).toEqual(['C3H8', 'C4H10'])
    expect(mixtureSceneOf('natural-gas')!.components[0]!.share).toContain('70–90%')
    expect(mixtureSceneOf('petrol')!.components.map((c) => c.label)).toContain('Octane (example)')
    expect(mixtureSceneOf('diesel')!.components[0]!.formula).toBe('C16H34')
    // Octane component: 8 carbons in a chain, 18 hydrogens exactly.
    const octane = mixtureSceneOf('petrol')!.components[0]!
    expect(octane.atoms.filter((a) => a.symbol === 'C')).toHaveLength(8)
    expect(octane.atoms.filter((a) => a.symbol === 'H')).toHaveLength(18)
    const cetane = mixtureSceneOf('diesel')!.components[0]!
    expect(cetane.atoms.filter((a) => a.symbol === 'C')).toHaveLength(16)
    expect(cetane.atoms.filter((a) => a.symbol === 'H')).toHaveLength(34)
  })

  it('every scene is honest and structurally valid', () => {
    for (const [id, scene] of Object.entries(MIXTURE_SCENES)) {
      expect(scene.intro, id).toMatch(/Representative|mixture|fragment|class|network|lattice|chain/i)
      expect(scene.components.length, id).toBeGreaterThan(0)
      for (const component of scene.components) {
        expect(component.atoms.length, `${id}/${component.label}`).toBeGreaterThan(0)
        expect(component.share.length, `${id}/${component.label}`).toBeGreaterThan(3)
        for (const bond of component.bonds) {
          expect(bond.a, `${id}/${component.label}`).toBeLessThan(component.atoms.length)
          expect(bond.b, `${id}/${component.label}`).toBeLessThan(component.atoms.length)
          expect(bond.a).not.toBe(bond.b)
        }
      }
    }
  })
})
