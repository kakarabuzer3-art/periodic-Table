import { describe, expect, it } from 'vitest'
import { elements } from '../data/index.ts'
import { originOf } from '../domain/origin.ts'
import { BIN_COUNT, HEAT_STEPS, INK, WHITE, binOf, contrast, makeScale } from './colorScale.ts'
import { MODES, buildModeView, densityGPerCm3, formatEdge, formatTag, type ModeId } from './tableModes.ts'

const bySymbol = (s: string) => elements.find((e) => e.symbol === s)!
const QUANT: ModeId[] = ['electronegativity', 'ionization', 'affinity', 'melting', 'boiling', 'density']

describe('colour scale', () => {
  it('has a text colour that reaches WCAG AA (4.5:1) on every step', () => {
    expect(HEAT_STEPS).toHaveLength(BIN_COUNT)
    for (const step of HEAT_STEPS) {
      expect([WHITE, INK]).toContain(step.fg)
      expect(contrast(step.bg, step.fg), step.bg).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('puts the extremes in the first and last bin and every value in exactly one bin', () => {
    const values = [3, 7, 7.5, 12, 20, 55, 100]
    const scale = makeScale(values, 'linear')
    expect(binOf(scale, 3)).toBe(0)
    expect(binOf(scale, 100)).toBe(BIN_COUNT - 1)
    for (const v of values) expect(binOf(scale, v)).toBeGreaterThanOrEqual(0)
    expect(scale.edges).toHaveLength(BIN_COUNT + 1)
    expect(() => binOf(scale, 101)).toThrow()
    expect(() => binOf(scale, 2)).toThrow()
  })

  it('log scale spaces bins by constant ratio and rejects non-positive values', () => {
    const scale = makeScale([0.001, 1000], 'log')
    expect(binOf(scale, 0.001)).toBe(0)
    expect(binOf(scale, 1000)).toBe(BIN_COUNT - 1)
    const ratios = scale.edges.slice(1).map((e, i) => e / (scale.edges[i] as number))
    for (const r of ratios) expect(r).toBeCloseTo(ratios[0]!, 6)
    expect(() => makeScale([0, 1], 'log')).toThrow()
    expect(() => makeScale([], 'linear')).toThrow()
  })
})

describe('origin of the elements', () => {
  it('counts 83 primordial, 11 trace and 24 synthetic elements (94 occur in nature)', () => {
    const counts = { primordial: 0, trace: 0, synthetic: 0 }
    for (const e of elements) counts[originOf(e.number)]++
    expect(counts).toEqual({ primordial: 83, trace: 11, synthetic: 24 })
  })

  it('agrees with an independent signal: standard atomic weights exist for the primordial elements plus protactinium', () => {
    const withStandardWeight = elements.filter((e) => e.atomicMass.kind !== 'massNumber').map((e) => e.number)
    const expected = elements.filter((e) => originOf(e.number) === 'primordial' || e.symbol === 'Pa').map((e) => e.number)
    expect(withStandardWeight).toEqual(expected)
  })

  it('classes well-known cases correctly', () => {
    expect(originOf(bySymbol('U').number)).toBe('primordial')
    expect(originOf(bySymbol('Bi').number)).toBe('primordial')
    for (const s of ['Tc', 'Pm', 'Po', 'Rn', 'Ra', 'Pu']) expect(originOf(bySymbol(s).number), s).toBe('trace')
    for (const s of ['Am', 'Cf', 'Og']) expect(originOf(bySymbol(s).number), s).toBe('synthetic')
  })
})

describe('every colour mode', () => {
  for (const { id } of MODES) {
    it(`${id}: paints all 118 elements and its legend accounts for every one`, () => {
      const view = buildModeView(id, elements)
      expect(view.blurb.length).toBeGreaterThan(40)
      expect(view.legend.reduce((n, l) => n + l.count, 0)).toBe(118)
      for (const e of elements) {
        const tone = view.tone(e)
        if (view.kind === 'family') expect(tone).toBeNull()
        else {
          expect(tone, e.symbol).not.toBeNull()
          expect(tone!.tag.length, e.symbol).toBeGreaterThan(0)
          expect(tone!.tag.length, `${e.symbol} tag fits a tile`).toBeLessThanOrEqual(10)
          // Colour is never the only carrier: a class has a glyph, a value is printed.
          if (view.kind === 'qualitative') expect(tone!.glyph).not.toBeNull()
        }
      }
    })
  }
})

describe('measurement modes', () => {
  it('never turn a missing value into a number or a scale colour', () => {
    for (const id of QUANT) {
      const view = buildModeView(id, elements)
      const missing = elements.filter((e) => view.tone(e)!.noData)
      // Every element has a density in the CRC-based data, so only the other modes have gaps.
      if (id !== 'density') expect(missing.length, id).toBeGreaterThan(0)
      for (const e of missing) {
        const t = view.tone(e)!
        expect(t.heat, `${id} ${e.symbol}`).toBeNull()
        expect(t.tag).toBe('\u2014')
        expect(t.tag).not.toBe('0')
        expect(t.full).toMatch(/not established|not in dataset/)
      }
      if (missing.length > 0) expect(view.legend.at(-1)).toMatchObject({ noData: true, count: missing.length })
    }
  })

  it('marks every value from element 100 up as estimated', () => {
    for (const id of ['melting', 'boiling', 'density', 'affinity'] as const) {
      const view = buildModeView(id, elements)
      for (const e of elements.filter((x) => x.number >= 100)) {
        const t = view.tone(e)!
        if (!t.noData) {
          expect(t.estimated, `${id} ${e.symbol}`).toBe(true)
          expect(t.tag.endsWith('*')).toBe(true)
        }
      }
      expect(view.estimatedCount, id).toBeGreaterThan(0)
    }
  })

  it('puts the known extremes of the chemistry in the extreme bins', () => {
    const lowest = (id: ModeId) => elements.filter((e) => buildModeView(id, elements).tone(e)!.heat === HEAT_STEPS[0]).map((e) => e.symbol)
    const highest = (id: ModeId) => elements.filter((e) => buildModeView(id, elements).tone(e)!.heat === HEAT_STEPS[BIN_COUNT - 1]).map((e) => e.symbol)
    expect(highest('electronegativity')).toContain('F')
    expect(lowest('electronegativity')).toEqual(expect.arrayContaining(['Cs']))
    expect(highest('ionization')).toContain('He')
    expect(lowest('ionization')).toContain('Cs')
    expect(lowest('melting')).toContain('He')
    expect(lowest('boiling')).toContain('He')
    expect(lowest('density')).toContain('H')
  })

  it('puts gases and solids on one density axis (g/L converted to g/cm3)', () => {
    expect(densityGPerCm3(bySymbol('H'))).toBeCloseTo(0.000082, 8) // 0.082 g/L near 295 K
    expect(densityGPerCm3(bySymbol('Os'))).toBeCloseTo(22.59, 2)
    const view = buildModeView('density', elements)
    expect(view.tone(bySymbol('H'))!.full).toContain('g/L') // original unit is kept in the reading
    // Osmium is the densest MEASURED element; heavier values belong to estimated superheavy elements.
    const measured = elements.filter((e) => !view.tone(e)!.noData && !view.tone(e)!.estimated)
    const densest = measured.reduce((a, b) => ((densityGPerCm3(b) ?? 0) > (densityGPerCm3(a) ?? 0) ? b : a))
    expect(densest.symbol).toBe('Os')
  })

  it('keeps legend bins ascending and counts consistent with the tiles', () => {
    for (const id of QUANT) {
      const view = buildModeView(id, elements)
      const bins = view.legend.filter((l) => l.heat)
      expect(bins).toHaveLength(BIN_COUNT)
      for (const b of bins) {
        const painted = elements.filter((e) => view.tone(e)!.heat === b.heat).length
        expect(painted, `${id} ${b.label}`).toBe(b.count)
      }
    }
  })
})

describe('qualitative modes', () => {
  it('assigns metals, metalloids and nonmetals consistently with the categories', () => {
    const view = buildModeView('metal', elements)
    expect(view.tone(bySymbol('Fe'))!.full).toContain('Metal')
    expect(view.tone(bySymbol('Si'))!.full).toContain('Metalloid')
    expect(view.tone(bySymbol('Cl'))!.full).toContain('Nonmetal')
    expect(view.tone(bySymbol('He'))!.full).toContain('Nonmetal')
    expect(view.tone(bySymbol('Og'))!.estimated).toBe(true)
    expect(view.tone(bySymbol('Fe'))!.estimated).toBe(false)
  })

  it('shows blocks from the dataset and flags predicted states', () => {
    expect(buildModeView('block', elements).tone(bySymbol('He'))!.full).toContain('s-block')
    const state = buildModeView('state', elements)
    expect(state.tone(bySymbol('Hg'))!.full).toContain('Liquid')
    expect(state.tone(bySymbol('Hg'))!.estimated).toBe(false)
    expect(state.tone(bySymbol('Fm'))!.estimated).toBe(true)
  })
})

describe('number formatting for tiles', () => {
  it('keeps values short and exact enough to read', () => {
    expect(formatTag(1811)).toBe('1811')
    expect(formatTag(2.55)).toBe('2.55')
    expect(formatTag(13.598)).toBe('13.6')
    expect(formatTag(0.0000899)).toBe('9.0e\u22125')
    expect(formatTag(-48)).toBe('-48')
    expect(formatEdge(1234.5)).toBe('1235')
    expect(formatEdge(0.00008988)).toBe('9.0e\u22125')
  })
})
