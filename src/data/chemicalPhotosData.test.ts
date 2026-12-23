import { describe, expect, it } from 'vitest'
import { ACID_BASE_CHEMICALS } from './acidBaseChemicals.ts'
import { CHEMICAL_PHOTOS, CHEMICAL_PHOTO_COUNT } from './chemicalPhotosData.ts'

describe('chemical real-world photos', () => {
  it('covers 269 of 399 entries with honest gaps for the rest', () => {
    expect(ACID_BASE_CHEMICALS).toHaveLength(399)
    expect(CHEMICAL_PHOTO_COUNT).toBe(269)
    expect(Object.keys(CHEMICAL_PHOTOS)).toHaveLength(269)
  })

  it('every photo belongs to a real entry and carries credit + licence source', () => {
    const ids = new Set(ACID_BASE_CHEMICALS.map((e) => e.id))
    for (const [id, photo] of Object.entries(CHEMICAL_PHOTOS)) {
      expect(ids.has(id), id).toBe(true)
      expect(photo.thumbUrl, id).toMatch(/^https:\/\/(thumb|upload)\.wikimedia\.org\//)
      expect(photo.sourceUrl, id).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/)
      expect(photo.caption.length, id).toBeGreaterThan(10)
      expect(photo.credit, id).toContain('Wikimedia Commons')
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
    expect(CHEMICAL_PHOTOS['fluoroantimonic-acid']).toBeUndefined()
    expect(CHEMICAL_PHOTOS['glucose']!.caption).toMatch(/glucose tablets/i)
  })
})
