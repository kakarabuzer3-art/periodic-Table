import { describe, expect, it } from 'vitest'
import { DEFAULT_PAGE_TITLE, elementPageDescription, elementPageTitle, elementPageUrl } from './seo.ts'

const sodium = { name: 'Sodium', symbol: 'Na', number: 11 }
const chlorine = { name: 'Chlorine', symbol: 'Cl', number: 17 }

describe('seo helpers (v7)', () => {
  it('gives every element a unique page title', () => {
    expect(elementPageTitle(sodium)).toBe('Sodium (Na, Z=11) — Periodic Table')
    expect(elementPageTitle(chlorine)).toBe('Chlorine (Cl, Z=17) — Periodic Table')
    expect(elementPageTitle(sodium)).not.toBe(elementPageTitle(chlorine))
    expect(elementPageTitle(sodium)).not.toBe(DEFAULT_PAGE_TITLE)
  })

  it('gives every element a unique description naming the element', () => {
    expect(elementPageDescription(sodium)).toContain('Sodium (Na, atomic number 11)')
    expect(elementPageDescription(chlorine)).toContain('Chlorine (Cl, atomic number 17)')
  })

  it('builds canonical element URLs in the /elements/<slug>/ shape', () => {
    expect(elementPageUrl('https://periodic-table-eta-lac.vercel.app', sodium)).toBe(
      'https://periodic-table-eta-lac.vercel.app/elements/sodium/',
    )
    expect(elementPageUrl('https://periodic-table-eta-lac.vercel.app/', chlorine)).toBe(
      'https://periodic-table-eta-lac.vercel.app/elements/chlorine/',
    )
  })
})
