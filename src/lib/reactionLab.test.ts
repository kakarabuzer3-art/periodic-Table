import { describe, expect, it } from 'vitest'
import { elements } from '../data/index.ts'
import { heatingNote, heatingRows, heatEnergyKJPerMol, lowestIe1 } from './reactionLab.ts'

function bySymbol(sym: string) {
  return elements.find((e) => e.symbol === sym)!
}

describe('reactionLab heating', () => {
  it('hydrogen is a gas at room temperature and solid when very cold', () => {
    const h = [{ element: bySymbol('H'), count: 1 }]
    expect(heatingRows(h, 298)[0]?.phase).toBe('Gas')
    expect(heatingRows(h, 10)[0]?.phase).toBe('Solid')
  })

  it('iron melts and then boils as temperature rises', () => {
    const fe = [{ element: bySymbol('Fe'), count: 1 }]
    expect(heatingRows(fe, 298)[0]?.phase).toBe('Solid')
    expect(heatingRows(fe, 2000)[0]?.phase).toBe('Liquid')
    expect(heatingRows(fe, 4000)[0]?.phase).toBe('Gas')
  })

  it('heat energy at room temperature is far below a typical ionization energy', () => {
    expect(heatEnergyKJPerMol(298)).toBeCloseTo(2.5, 1)
    const reactants = [
      { element: bySymbol('Na'), count: 1 },
      { element: bySymbol('Cl'), count: 1 },
    ]
    expect(lowestIe1(reactants)).toBeCloseTo(495.8, 0)
    expect(heatingNote(298, lowestIe1(reactants))).toContain('much less')
  })
})
