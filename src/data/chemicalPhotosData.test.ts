import { describe, expect, it } from 'vitest'
import { ACID_BASE_CHEMICALS } from './acidBaseChemicals.ts'
import { CHEMICAL_PHOTOS, CHEMICAL_PHOTO_COUNT } from './chemicalPhotosData.ts'

describe('chemical real-world photos', () => {
  it('covers 308 of 400 entries with honest gaps for the rest', () => {
    expect(ACID_BASE_CHEMICALS).toHaveLength(400)
    expect(CHEMICAL_PHOTO_COUNT).toBe(308)
    expect(Object.keys(CHEMICAL_PHOTOS)).toHaveLength(308)
    const bases = ACID_BASE_CHEMICALS.filter((e) => e.section === 'bases')
    expect(bases).toHaveLength(80)
    expect(bases.filter((e) => CHEMICAL_PHOTOS[e.id])).toHaveLength(45)
  })

  it('every photo belongs to a real entry and carries credit + licence source', () => {
    const ids = new Set(ACID_BASE_CHEMICALS.map((e) => e.id))
    for (const [id, photo] of Object.entries(CHEMICAL_PHOTOS)) {
      expect(ids.has(id), id).toBe(true)
      expect(photo.thumbUrl, id).toMatch(/^https:\/\/((thumb|upload)\.wikimedia\.org|cdn\.ncbi\.nlm\.nih\.gov)\//)
      expect(photo.sourceUrl, id).toMatch(/^https:\/\/(commons\.wikimedia\.org\/wiki\/File:|pmc\.ncbi\.nlm\.nih\.gov\/articles\/)/)
      expect(photo.caption.length, id).toBeGreaterThan(10)
      expect(photo.credit, id).toMatch(/Wikimedia Commons|PubMed Central/)
      // No diagram/render files presented as real photos.
      expect(photo.sourceUrl.toLowerCase(), id).not.toMatch(/structure|diagram|skeletal|3d-balls|spacefill/)
    }
  })

  it('no two entries share the same photo file', () => {
    const sources = Object.values(CHEMICAL_PHOTOS).map((p) => p.sourceUrl)
    expect(new Set(sources).size).toBe(sources.length)
  })

  it('famous entries have photos; obscure ones stay honestly blank', () => {
    for (const id of ['hydrochloric-acid', 'glucose', 'petrol', 'sodium-hydroxide', 'copper-sulfate']) {
      expect(CHEMICAL_PHOTOS[id], id).toBeDefined()
    }
    expect(CHEMICAL_PHOTOS['fluoroantimonic-acid']).toBeDefined()
    expect(CHEMICAL_PHOTOS['magic-acid']).toBeUndefined()
    expect(CHEMICAL_PHOTOS['glucose']!.caption).toMatch(/glucose tablets/i)
    // v7.36.0 deepened coverage: acids + chemicals found via Commons
    // categories, other-language Wikipedias and synonym search.
    for (const id of [
      'carbonic-acid',
      'nitrous-acid',
      'folic-acid',
      'picric-acid',
      'glycine',
      'carbon-dioxide',
      'sulfur-dioxide',
      'insulin',
      'lactose',
      'toluene',
      'formaldehyde',
      'bleaching-powder',
      'adrenaline',
      'fluoroantimonic-acid',
      'selenous-acid',
      'hydrotelluric-acid',
      'rna',
    ]) {
      expect(CHEMICAL_PHOTOS[id], id).toBeDefined()
    }
    // Still no verified real photo: diagrams/products rejected, honest blank.
    for (const id of ['butyric-acid', 'biotin', 'oleic-acid', 'xylene', 'ethylene', 'serotonin']) {
      expect(CHEMICAL_PHOTOS[id], id).toBeUndefined()
    }
  })

  it('v7.37.0 photo audit: wrong photos removed, exact replacements in', () => {
    // Removed in the honest audit (diagram, wrong substance/form, or
    // unverifiable provenance) — honest no-photo box instead.
    for (const id of [
      'hypochlorous-acid', 'chromic-acid', 'sorbic-acid', 'pectic-acid', 'arsenic-acid',
      'keratin', 'vitamin-e', 'haemoglobin', 'plaster-of-paris', 'detergent',
      'ammonium-hydroxide', 'calcium-hydride', 'codeine', 'morphine',
      'potassium-tert-butoxide', 'quinine', 'silver-hydroxide',
      'tetraethylammonium-hydroxide', 'tin-hydroxide', 'potassium-bicarbonate',
      'potassium-oxide',
    ]) {
      expect(CHEMICAL_PHOTOS[id], id).toBeUndefined()
    }
    // Exact verified replacements.
    expect(CHEMICAL_PHOTOS['nitrous-oxide']!.caption).toMatch(/cylinders/i)
    expect(CHEMICAL_PHOTOS['diamond']!.caption).toMatch(/diamond crystal/i)
    expect(CHEMICAL_PHOTOS['penicillin']!.caption).toMatch(/vial of benzylpenicillin/i)
    expect(CHEMICAL_PHOTOS['cement']!.caption).toMatch(/bags of Portland cement/i)
    expect(CHEMICAL_PHOTOS['potassium-carbonate']!.caption).toMatch(/anhydrous potassium carbonate/i)
    expect(CHEMICAL_PHOTOS['sodium-methoxide']!.caption).toMatch(/sodium methoxide powder/i)
  })
})
