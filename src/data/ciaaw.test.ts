import { describe, expect, it } from 'vitest'
import ciaawText from '../../data/raw/ciaaw-2024.json?raw'
import { elements, datasetMeta } from './index.ts'
import { CANONICAL_ELEMENTS } from '../domain/canonical.ts'
import { parseCiaawWeight } from '../domain/atomicWeight.ts'

const ciaaw = JSON.parse(ciaawText) as {
  rows: { z: number; symbol: string; text: string }[]
  conventionalForIntervals: Record<string, string>
  radioactiveMassNumbers: Record<string, number[]>
}
const E = (s: string) => elements.find((e) => e.symbol === s)!

describe('CIAAW 2024 atomic weights', () => {
  it('has one row per element, in order, with the canonical symbol', () => {
    expect(ciaaw.rows).toHaveLength(118)
    ciaaw.rows.forEach((r, i) => {
      expect(r.z).toBe(i + 1)
      expect(r.symbol).toBe(CANONICAL_ELEMENTS[i]![0])
    })
  })

  it('parses every row: 70 values with uncertainty, 14 intervals, 34 elements without a standard weight', () => {
    const kinds = ciaaw.rows.map((r) => parseCiaawWeight(r.text).kind)
    expect(kinds.filter((k) => k === 'value')).toHaveLength(70)
    expect(kinds.filter((k) => k === 'interval')).toHaveLength(14)
    expect(kinds.filter((k) => k === 'none')).toHaveLength(34)
  })

  it('is stored in the dataset exactly as published: values, uncertainties and interval bounds', () => {
    ciaaw.rows.forEach((r, i) => {
      const p = parseCiaawWeight(r.text)
      const m = elements[i]!.atomicMass
      if (p.kind === 'value') expect(m, r.symbol).toMatchObject({ kind: 'standard', value: p.value, uncertainty: Number(p.uncertainty.toPrecision(6)) })
      if (p.kind === 'interval') expect(m, r.symbol).toMatchObject({ kind: 'interval', lower: p.lower, upper: p.upper })
      if (p.kind === 'none') expect(m.kind, r.symbol).toBe('massNumber')
    })
  })

  it('never turns an interval into an invented single number: the conventional value comes from the abridged table', () => {
    expect(Object.keys(ciaaw.conventionalForIntervals)).toEqual(['H', 'Li', 'B', 'C', 'N', 'O', 'Mg', 'Si', 'S', 'Cl', 'Ar', 'Br', 'Tl', 'Pb'])
    for (const [sym, conv] of Object.entries(ciaaw.conventionalForIntervals)) {
      const m = E(sym).atomicMass
      expect(m.kind).toBe('interval')
      expect(m.value).toBe(Number(conv))
      if (m.kind === 'interval') {
        const half = 0.5 * 10 ** -(conv.split('.')[1]?.length ?? 0)
        expect(m.value).toBeGreaterThanOrEqual(m.lower - half)
        expect(m.value).toBeLessThanOrEqual(m.upper + half)
      }
    }
  })

  it('contains the 2024 revisions of zirconium, gadolinium and lutetium', () => {
    expect(E('Zr').atomicMass).toEqual({ kind: 'standard', value: 91.222, uncertainty: 0.003 })
    expect(E('Gd').atomicMass).toEqual({ kind: 'standard', value: 157.249, uncertainty: 0.002 })
    expect(E('Lu').atomicMass).toEqual({ kind: 'standard', value: 174.96669, uncertainty: 0.00005 })
  })

  it('differs from the previous (2016) values only where CIAAW itself changed them: a guard against typos', () => {
    // Twenty changes between the 2016 table in the mendeleev bundle and the 2024 table. Any other difference would be a transcription slip.
    const expected = ['F', 'Al', 'Ar', 'Sc', 'Mn', 'Co', 'Y', 'Zr', 'Nb', 'Rh', 'Pr', 'Gd', 'Tb', 'Ho', 'Tm', 'Lu', 'Hf', 'Ir', 'Au', 'Pa']
    expect(datasetMeta.crossChecks.atomicWeightPreviousVsCiaaw2024.map((x) => x.split(':')[0])).toEqual(expected)
  })

  it('keeps the CIAAW mass numbers for the 34 elements without a standard weight', () => {
    expect(Object.keys(ciaaw.radioactiveMassNumbers)).toHaveLength(34)
    for (const e of elements) {
      if (e.atomicMass.kind !== 'massNumber') continue
      expect(ciaaw.radioactiveMassNumbers[e.symbol], e.symbol).toContain(e.atomicMass.value)
    }
  })

  it('records the checksum of the raw file in the dataset', async () => {
    const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(ciaawText))
    const hex = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
    expect(datasetMeta.ciaawSha256).toBe(hex)
  })
})
