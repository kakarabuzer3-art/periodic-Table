import { describe, expect, it } from 'vitest'
import {
  INDICATORS, clampPh, classifyPh, factorVsNeutral, formatSci,
  hydrogenConcentration, hydroxideConcentration, indicatorResult, litmusDip, pOH,
} from './phSimulator.ts'

describe('advanced pH simulator (v7.57.4)', () => {
  it('concentrations follow [H+]=10^-pH and [OH-]=Kw/[H+]', () => {
    expect(hydrogenConcentration(1)).toBeCloseTo(0.1)
    expect(hydrogenConcentration(7)).toBeCloseTo(1e-7)
    expect(hydroxideConcentration(13)).toBeCloseTo(0.1)
    expect(hydrogenConcentration(3) * hydroxideConcentration(3)).toBeCloseTo(1e-14)
    expect(pOH(1)).toBe(13)
  })
  it('honest range -1..15, clamped', () => {
    expect(clampPh(-5)).toBe(-1)
    expect(clampPh(99)).toBe(15)
    expect(clampPh(Number.NaN)).toBe(7)
  })
  it('classification and log factor', () => {
    expect(classifyPh(1)).toBe('Strongly acidic')
    expect(classifyPh(7)).toBe('About neutral')
    expect(classifyPh(13)).toBe('Very strongly alkaline')
    expect(factorVsNeutral(4)).toEqual({ factor: 1000, direction: 'more' })
    expect(factorVsNeutral(9).direction).toBe('less')
    expect(formatSci(1e-3)).toContain('10⁻³')
  })
  it('indicators and litmus dip', () => {
    const litmus = INDICATORS[0]!
    expect(indicatorResult(litmus, 2)).toBe('red')
    expect(indicatorResult(litmus, 12)).toBe('blue')
    expect(indicatorResult(litmus, 6)).toContain('changing')
    expect(litmusDip(2).bluePaper).toBe('turns red')
    expect(litmusDip(12).redPaper).toBe('turns blue')
    expect(litmusDip(7).verdict).toContain('cannot decide')
    const phen = INDICATORS.find((i) => i.name === 'Phenolphthalein')!
    expect(indicatorResult(phen, 7)).toBe('colourless')
    expect(indicatorResult(phen, 12)).toBe('pink')
  })
})
