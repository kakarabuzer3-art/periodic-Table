import { describe, expect, it } from 'vitest'
import { elementHash, isNavEntry, parseElementHash } from './navigation.ts'

describe('navigation URL helpers', () => {
  it('round-trips element hashes', () => {
    expect(elementHash('Fe')).toBe('#element=Fe')
    expect(parseElementHash('#element=Fe')).toBe('Fe')
    expect(parseElementHash('#element=H')).toBe('H')
  })
  it('ignores anything that is not an element hash', () => {
    for (const h of ['', '#', '#learn', '#element=', '#element=Fee', '#element=F1', '#Element=Fe', 'element=Fe']) expect(parseElementHash(h), h).toBeNull()
  })
  it('recognises only entries this app pushed', () => {
    expect(isNavEntry({ ptNav: true, z: 26 })).toBe(true)
    for (const s of [null, undefined, {}, { ptNav: false }, 'x', 3]) expect(isNavEntry(s)).toBe(false)
  })
})
