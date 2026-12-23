import { describe, expect, it } from 'vitest'
import { ACID_BASE_CHEMICALS } from './acidBaseChemicals.ts'
import { CHEMICAL_PHOTOS, CHEMICAL_PHOTO_COUNT } from './chemicalPhotosData.ts'

describe('chemical real-world photos', () => {
  it('covers 329 of 399 entries with honest gaps for the rest', () => {
    expect(ACID_BASE_CHEMICALS).toHaveLength(399)
    expect(CHEMICAL_PHOTO_COUNT).toBe(329)
    expect(Object.keys(CHEMICAL_PHOTOS)).toHaveLength(329)
    const bases = ACID_BASE_CHEMICALS.filter((e) => e.section === 'bases')
    expect(bases).toHaveLength(80)
    expect(bases.filter((e) => CHEMICAL_PHOTOS[e.id])).toHaveLength(56)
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
})
