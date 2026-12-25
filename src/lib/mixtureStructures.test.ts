import { describe, expect, it } from 'vitest'
import { ACID_BASE_CHEMICALS } from '../data/acidBaseChemicals'
import { compositionOf } from './chemicalDetail'
import { MIXTURE_SCENES, mixtureSceneOf, REPRESENTATIVE_FRAGMENT_IDS, sceneSharedPairs, type SceneComponent } from './mixtureStructures'

const countsOf = (c: SceneComponent): Record<string, number> => {
  const counts: Record<string, number> = {}
  for (const a of c.atoms) if (a.symbol !== '…') counts[a.symbol] = (counts[a.symbol] ?? 0) + 1
  return counts
}
const degreesOf = (c: SceneComponent): number[] => {
  const degree = c.atoms.map(() => 0)
  for (const b of c.bonds) { degree[b.a]!++; degree[b.b]!++ }
  return degree
}
const orderSumsOf = (c: SceneComponent): number[] => {
  const sums = c.atoms.map(() => 0)
  for (const b of c.bonds) { sums[b.a]! += b.order; sums[b.b]! += b.order }
  return sums
}
const component = (sceneId: string, index = 0): SceneComponent => mixtureSceneOf(sceneId)!.components[index]!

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

  it('fatty chains: exact atoms and valence, biodiesel is a methyl ester (v7.57.0)', () => {
    // Methyl oleate C19H36O2 with a -COOCH3 head — no sodium, no COONa.
    const biodiesel = component('biodiesel')
    expect(countsOf(biodiesel)).toEqual({ C: 19, H: 36, O: 2 })
    const esterO = biodiesel.atoms.findIndex((a, i) =>
      a.symbol === 'O' && degreesOf(biodiesel)[i] === 2)
    expect(esterO).toBeGreaterThanOrEqual(0)
    expect(Math.max(...orderSumsOf(biodiesel))).toBeLessThanOrEqual(4)
    // Soap / detergent / softener / olive / omega-3 exact formulas.
    expect(countsOf(component('soap'))).toEqual({ C: 18, H: 35, Na: 1, O: 2 })
    expect(countsOf(component('detergent'))).toEqual({ C: 12, H: 25, Na: 1, O: 4, S: 1 })
    expect(countsOf(component('fabric-softener'))).toEqual({ C: 19, H: 42, Cl: 1, N: 1 })
    expect(countsOf(component('olive-oil'))).toEqual({ C: 18, H: 34, O: 2 })
    expect(countsOf(component('omega-3'))).toEqual({ C: 20, H: 30, O: 2 })
    expect(countsOf(component('nylon', 1))).toEqual({ C: 6, H: 10, O: 4 })
  })

  it('polymers: polymer-specific fragments with exact repeat counts (v7.57.0)', () => {
    expect(countsOf(component('polyethylene'))).toEqual({ C: 6, H: 12 })
    expect(countsOf(component('polypropylene'))).toEqual({ C: 9, H: 18 })
    expect(countsOf(component('pvc'))).toEqual({ C: 6, H: 9, Cl: 3 })
    expect(countsOf(component('polystyrene'))).toEqual({ C: 24, H: 24 })
    // PTFE is (C2F4)n: 3 units = C6F12 and NO hydrogen at all.
    const ptfe = component('ptfe')
    expect(countsOf(ptfe)).toEqual({ C: 6, F: 12 })
    // Polystyrene ipso carbons: degree 3, bond-order sum 4 (not 5).
    const ps = component('polystyrene')
    ps.atoms.forEach((a, i) => {
      if (a.symbol === 'C') expect(orderSumsOf(ps)[i], `PS carbon ${i}`).toBeLessThanOrEqual(4)
    })
  })

  it('sugars: exact counts, glucose 6-ring vs fructose 5-ring (v7.57.0)', () => {
    const glucose = component('honey', 0)
    const fructose = component('honey', 1)
    expect(countsOf(glucose)).toEqual({ C: 6, H: 12, O: 6 })
    expect(countsOf(fructose)).toEqual({ C: 6, H: 12, O: 6 })
    const carbonsWithoutH = (c: SceneComponent) => c.atoms.filter((a, i) =>
      a.symbol === 'C' && !c.bonds.some((b) =>
        (b.a === i && c.atoms[b.b]!.symbol === 'H') || (b.b === i && c.atoms[b.a]!.symbol === 'H'))).length
    // Glucose: every carbon carries H. Fructose: anomeric carbon has none.
    expect(carbonsWithoutH(glucose)).toBe(0)
    expect(carbonsWithoutH(fructose)).toBe(1)
    expect(countsOf(component('rna', 1))).toEqual({ C: 5, H: 10, O: 5 })
    expect(countsOf(component('dna', 1))).toEqual({ C: 5, H: 10, O: 4 })
    expect(countsOf(component('starch'))).toEqual({ C: 6, H: 10, O: 5 })
    expect(countsOf(component('cellulose'))).toEqual({ C: 6, H: 10, O: 5 })
    expect(countsOf(component('pectin'))).toEqual({ C: 6, H: 8, O: 6 })
    expect(countsOf(component('hyaluronic-acid', 0))).toEqual({ C: 6, H: 8, O: 6 })
    expect(countsOf(component('hyaluronic-acid', 1))).toEqual({ C: 8, H: 13, N: 1, O: 5 })
    // Alpha (starch) vs beta (cellulose) glycosidic link direction flips.
    const glycoZ = (c: SceneComponent) => {
      const bond = c.bonds.find((b) => b.order === 0 && c.atoms[b.a]!.symbol === 'O')!
      return c.atoms[bond.a]!.z
    }
    expect(Math.sign(glycoZ(component('starch')))).not.toBe(Math.sign(glycoZ(component('cellulose'))))
  })

  it('graphene is a true honeycomb: every carbon degree at most 3 (v7.57.0)', () => {
    for (const id of ['graphene', 'activated-carbon', 'coal']) {
      const sheet = component(id)
      expect(sheet.atoms.every((a) => a.symbol === 'C'), id).toBe(true)
      expect(Math.max(...degreesOf(sheet)), id).toBeLessThanOrEqual(3)
      expect(degreesOf(sheet).some((d) => d === 3), `${id} interior degree 3`).toBe(true)
    }
  })

  it('network fragments: graphite, diamond, sulfur, phosphorus, C60, silica (v7.57.0)', () => {
    expect([...REPRESENTATIVE_FRAGMENT_IDS].sort()).toEqual(
      ['diamond', 'fullerene', 'graphite', 'phosphorus', 'silica', 'sulfur'])
    const graphite = component('graphite')
    const solidDegree = graphite.atoms.map(() => 0)
    for (const b of graphite.bonds) if (b.order > 0) { solidDegree[b.a]!++; solidDegree[b.b]!++ }
    expect(Math.max(...solidDegree)).toBeLessThanOrEqual(3)
    const diamond = component('diamond')
    expect(degreesOf(diamond)[0]).toBe(4)
    expect(countsOf(component('sulfur'))).toEqual({ S: 8 })
    expect(degreesOf(component('sulfur'))).toEqual([2, 2, 2, 2, 2, 2, 2, 2])
    expect(countsOf(component('phosphorus', 0))).toEqual({ P: 4 })
    expect(degreesOf(component('phosphorus', 0))).toEqual([3, 3, 3, 3])
    const cage = component('fullerene')
    expect(countsOf(cage)).toEqual({ C: 60 })
    expect(cage.bonds).toHaveLength(90)
    expect(cage.bonds.filter((b) => b.order === 2)).toHaveLength(30)
    expect(cage.bonds.filter((b) => b.order === 1)).toHaveLength(60)
    expect(degreesOf(cage).every((d) => d === 3)).toBe(true)
    const silica = component('silica')
    expect(silica.bonds.some((b) => b.order === 2)).toBe(false)
    silica.atoms.forEach((a, i) => {
      if (a.symbol === 'O') expect(degreesOf(silica)[i], 'bridging O').toBe(2)
    })
  })

  it('silicone, haemoglobin and polycarbonate fragments are chemically right (v7.57.0)', () => {
    // PDMS: Si3 O3 backbone + 6 methyl carbons with their hydrogens.
    expect(countsOf(component('silicone'))).toEqual({ Si: 3, O: 3, C: 6, H: 18 })
    const heme = component('haemoglobin')
    const fe = heme.atoms.findIndex((a) => a.symbol === 'Fe')
    const feSolidN = heme.bonds.filter((b) => b.order > 0 &&
      ((b.a === fe && heme.atoms[b.b]!.symbol === 'N') || (b.b === fe && heme.atoms[b.a]!.symbol === 'N')))
    expect(feSolidN).toHaveLength(4)
    expect(countsOf(component('polycarbonate', 0))).toEqual({ C: 15, H: 16, O: 2 })
    expect(countsOf(component('epoxy-resin'))).toEqual({ C: 15, H: 16, O: 2 })
    const link = component('polycarbonate', 1)
    expect(countsOf(link)).toEqual({ C: 1, O: 3 })
    expect(link.bonds.filter((b) => b.order === 0)).toHaveLength(2)
  })

  it('valence audit: no atom in any scene exceeds its bond-order cap (v7.57.0)', () => {
    const cap: Record<string, number> = {
      H: 1, C: 4, N: 4, O: 2, F: 1, Cl: 1, Br: 1, I: 1, Si: 4, P: 5, S: 6, Fe: 6,
    }
    for (const [id, scene] of Object.entries(MIXTURE_SCENES)) {
      for (const c of scene.components) {
        const sums = orderSumsOf(c)
        c.atoms.forEach((a, i) => {
          if (cap[a.symbol] !== undefined) {
            expect(sums[i], `${id}/${c.label} ${a.symbol}#${i}`).toBeLessThanOrEqual(cap[a.symbol]!)
          }
        })
      }
    }
  })

  it('label audit: drawn atoms match every plain formula label (v7.57.0)', () => {
    for (const [id, scene] of Object.entries(MIXTURE_SCENES)) {
      for (const c of scene.components) {
        const plain = c.formula.replace(/ (part|type|unit)$/, '')
        if (!/^[A-Z][A-Za-z0-9·()]*$/.test(plain)) continue
        const comp = compositionOf(plain)
        if (!comp) continue
        const want: Record<string, number> = {}
        for (const row of comp.rows) want[row.symbol] = row.count
        expect(countsOf(c), `${id}/${c.label} ${c.formula}`).toEqual(want)
      }
    }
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
