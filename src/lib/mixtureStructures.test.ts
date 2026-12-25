import { describe, expect, it } from 'vitest'
import { ACID_BASE_CHEMICALS } from '../data/acidBaseChemicals'
import { MIXTURE_SCENES, mixtureSceneOf, sceneSharedPairs } from './mixtureStructures'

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

  it('every scene explains why its parts are shown, in short labelled bullets (v7.56.1)', () => {
    const whyText = (id: string) => mixtureSceneOf(id)!.why.map((w) => `${w.label} ${w.text}`).join(' ')
    for (const [id, scene] of Object.entries(MIXTURE_SCENES)) {
      expect(scene.why.length, id).toBeGreaterThanOrEqual(3)
      for (const point of scene.why) {
        expect(point.label.length, id).toBeGreaterThan(2)
        expect(point.text.length, id).toBeGreaterThan(10)
        // No paragraph wall: each bullet stays short.
        expect(point.text.length, `${id}: ${point.label}`).toBeLessThan(260)
      }
      expect(scene.why.some((w) => /remember/i.test(w.label)), id).toBe(true)
    }
    expect(whyText('petrol')).toMatch(/100\+ different hydrocarbons/)
    expect(whyText('petrol')).toMatch(/octane rating/i)
    expect(whyText('petrol')).toMatch(/not mean the petrol is pure octane/i)
    expect(mixtureSceneOf('petrol')!.why.map((w) => w.label)).toEqual([
      'What is petrol?', 'Why 3 pieces?', 'Octane + heptane', 'Toluene', 'Real example', 'Remember',
    ])
    expect(whyText('lpg')).toMatch(/propane and butane/i)
  })

  it('shared-pair count: one per single bond, two per double, none dashed (v7.56.0)', () => {
    // LPG: propane 10 single bonds + butane 13 single bonds = 23 pairs.
    expect(sceneSharedPairs(mixtureSceneOf('lpg')!)).toBe(23)
    // Petrol: octane 25 + heptane 22 + toluene (ring 3 double+3 single=9,
    // 5 C-H + C-CH3 + 3 methyl H = 9) = 25+22+18 = 65 pairs.
    expect(sceneSharedPairs(mixtureSceneOf('petrol')!)).toBe(65)
    // Steel lattice bonds are all dashed metallic contacts: no shared pairs.
    expect(sceneSharedPairs(mixtureSceneOf('steel')!)).toBe(0)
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
