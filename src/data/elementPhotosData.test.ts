import { describe, expect, it } from 'vitest'
import { ELEMENT_PHOTOS, NO_PHOTO_NUMBERS, getElementPhoto, photoAltText } from './elementPhotosData.ts'
import type { ElementPhotoSpecimen } from './elementPhotosData.ts'

/** Safe lookup: the map must have exactly one entry per element (Z=1..118). */
function photo(z: number): ElementPhotoSpecimen {
  const p = ELEMENT_PHOTOS[z]
  if (!p) throw new Error(`Missing element photo entry for Z=${z}`)
  return p
}

describe('elementPhotosData (v7: one real photo per element, no duplicates, no generated images)', () => {
  it('has exactly one entry per element (Z=1..118)', () => {
    const keys = Object.keys(ELEMENT_PHOTOS).map(Number).sort((a, b) => a - b)
    expect(keys).toHaveLength(118)
    expect(keys[0]).toBe(1)
    expect(keys[117]).toBe(118)
    for (let z = 1; z <= 118; z++) {
      expect(photo(z).number).toBe(z)
    }
  })

  it('never gives two elements the same photo', () => {
    const urls = Object.values(ELEMENT_PHOTOS)
      .filter((p) => p.kind === 'photo' && p.photoUrl !== null)
      .map((p) => p.photoUrl as string)
    expect(new Set(urls).size).toBe(urls.length)
  })

  it('has no code-generated / local studio image path anywhere', () => {
    for (const p of Object.values(ELEMENT_PHOTOS)) {
      expect(p.photoUrl ?? '').not.toContain('/element-photos/')
      expect(p.thumbnailUrl ?? '').not.toContain('/element-photos/')
    }
    // The old shared files must be gone for good.
    const all = JSON.stringify(ELEMENT_PHOTOS)
    expect(all).not.toContain('superheavy-metal')
    expect(all).not.toContain('superheavy-actinide')
  })

  it('marks the 21 no-photo elements honestly (null URLs, plain-words caption)', () => {
    expect(NO_PHOTO_NUMBERS).toHaveLength(21)
    for (const z of NO_PHOTO_NUMBERS) {
      const p = photo(z)
      expect(p.kind).toBe('no-photo')
      expect(p.photoUrl).toBeNull()
      expect(p.thumbnailUrl).toBeNull()
      expect(p.sourceUrl).toBeNull()
      expect(p.caption).toMatch(/No real photo exists/)
      expect(photoAltText(p)).toMatch(/No real photo/)
    }
    // Spot checks: the two elements that used to share one picture.
    expect(photo(100).kind).toBe('no-photo')
    expect(photo(104).kind).toBe('no-photo')
  })

  it('gives the 6 gases real discharge-tube photos, not studio renders', () => {
    for (const z of [1, 2, 10, 18, 36, 54]) {
      const p = photo(z)
      expect(p.kind).toBe('photo')
      expect(p.photoUrl).toContain('discharge_tube.jpg')
      expect(p.photoUrl).toContain('thumb.wikimedia.org')
    }
    expect(photo(1).caption).toMatch(/discharge tube/)
  })

  it('gives every real photo a Wikimedia Commons file page (author + licence live there)', () => {
    for (const p of Object.values(ELEMENT_PHOTOS)) {
      if (p.kind !== 'photo') continue
      expect(p.photoUrl).toContain('wikimedia.org')
      expect(p.sourceUrl).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/)
      expect(p.credit).toContain('Wikimedia Commons')
      expect(p.credit.length).toBeGreaterThan('Wikimedia Commons'.length)
    }
  })

  it('falls back to an honest no-photo record, never a shared image', () => {
    const fallback = getElementPhoto(999, 'Xx', 'Unknown')
    expect(fallback.kind).toBe('no-photo')
    expect(fallback.photoUrl).toBeNull()
    expect(fallback.caption).toMatch(/No real photo/)
  })

  it('alt text names the element and never claims a missing photo is a photograph', () => {
    expect(photoAltText(photo(79))).toMatch(/Photo of Gold \(Au\)/)
    expect(photoAltText(photo(118))).not.toMatch(/Photo of/)
  })
})
