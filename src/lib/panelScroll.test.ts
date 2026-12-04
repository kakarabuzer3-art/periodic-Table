import { describe, expect, it } from 'vitest'
import { resolvePanelScrollTop, sectionScrollTop } from './panelScroll.ts'

describe('panelScroll helpers (v7: keep the panel scroll where it stopped)', () => {
  it('keeps the previous scroll position when the new content can hold it', () => {
    // Was scrolled 400 px down; new element content is 1000 px scrollable.
    expect(resolvePanelScrollTop(400, 1000)).toBe(400)
  })

  it('clamps the position when the new (shorter) content cannot hold it', () => {
    // Was scrolled 900 px down; new content only scrolls 300 px.
    expect(resolvePanelScrollTop(900, 300)).toBe(300)
  })

  it('returns 0 at the top or when there is nothing to scroll', () => {
    expect(resolvePanelScrollTop(0, 1000)).toBe(0)
    expect(resolvePanelScrollTop(400, 0)).toBe(0)
    expect(resolvePanelScrollTop(400, -5)).toBe(0)
    expect(resolvePanelScrollTop(Number.NaN, 1000)).toBe(0)
  })

  it('never resets to top just because the element changed', () => {
    // The whole point of v7: a new element keeps the scroll where it stopped.
    expect(resolvePanelScrollTop(250, 800)).not.toBe(0)
    expect(resolvePanelScrollTop(250, 800)).toBe(250)
  })

  it('section jump math puts the section just below the top of the panel', () => {
    // Panel top at 100, section top at 500, currently scrolled 200.
    expect(sectionScrollTop(100, 500, 200)).toBe(592)
    // Section already above the panel top: never scrolls negative.
    expect(sectionScrollTop(100, 50, 200)).toBe(142)
    expect(sectionScrollTop(100, 0, 0)).toBe(0)
  })
})
