import { describe, expect, it } from 'vitest'
import { elements } from '../data/index.ts'
import { analyzeReaction } from './reactionEngine.ts'
import { buildAnimation, heatEnergyKJPerMol, heatingNote, heatingRows, lowestIe1 } from './reactionLab.ts'

function bySymbol(sym: string) {
  return elements.find((e) => e.symbol === sym)!
}

function analyze(symbols: string[]) {
  return analyzeReaction(symbols.map((sym) => ({ element: bySymbol(sym), count: 1 })))
}

describe('reactionLab heating (v3, unchanged behaviour)', () => {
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

describe('buildAnimation — v3 live bonding model', () => {
  it('Na + Cl is ionic: one electron moves donor -> acceptor', () => {
    const model = buildAnimation(analyze(['Na', 'Cl']))
    expect(model.kind).toBe('ionic')
    expect(model.donor?.symbol).toBe('Na')
    expect(model.acceptor?.symbol).toBe('Cl')
    expect(model.electronsMoved).toBe(1)
    expect(model.donor?.chargeAfter).toBe('Na⁺')
    expect(model.acceptor?.chargeAfter).toBe('Cl⁻')
    expect(model.caption).toContain('Na')
  })

  it('1H + 1O is not verified: no invented bond animation', () => {
    const model = buildAnimation(analyze(['H', 'O']))
    expect(model.kind).toBe('none')
    expect(model.caption).toContain('Not verified')
  })

  it('2H + O (water) is covalent: a shared pair, no full transfer', () => {
    const model = buildAnimation(
      analyzeReaction([
        { element: bySymbol('H'), count: 2 },
        { element: bySymbol('O'), count: 1 },
      ]),
    )
    expect(model.kind).toBe('covalent')
    expect(model.electronsMoved).toBe(0)
    expect(model.sharedPairs).toBe(1)
    expect(model.caption).toContain('shared')
  })

  it('two metals are metallic: a shared sea, no single transfer', () => {
    const model = buildAnimation(analyze(['Fe', 'Cu']))
    expect(model.kind).toBe('metallic')
    expect(model.electronsMoved).toBe(0)
    expect(model.caption).toContain('sea')
  })

  it('a noble-gas unknown mix invents no bond animation', () => {
    const model = buildAnimation(analyze(['He', 'O']))
    expect(model.kind).toBe('none')
    expect(model.electronsMoved).toBe(0)
    expect(model.caption).toContain('Not verified')
  })

  it('one element alone has no bond animation', () => {
    const model = buildAnimation(analyze(['Na']))
    expect(model.kind).toBe('single')
    expect(model.donor).toBeNull()
  })

  it('a 6-element mix still builds a model without inventing a bond', () => {
    const model = buildAnimation(analyze(['C', 'H', 'N', 'O', 'Na', 'Cl']))
    expect(model.kind).toBe('none')
    expect(model.caption.length).toBeGreaterThan(10)
  })
})
