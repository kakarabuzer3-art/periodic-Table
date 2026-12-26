import { describe, expect, it } from 'vitest'
import { elements, getElementBySymbol } from '../data/index.ts'
import { compareRows, highlightIndices, toggleCompare } from './compare.ts'
import { EXPORT_HEADERS, buildCsv, buildJson, csvEscape, exportRows } from './dataExport.ts'
import { safetyFor } from './safety.ts'

const el = (s: string) => {
  const e = getElementBySymbol(s)
  if (!e) throw new Error(s)
  return e
}

describe('data export', () => {
  it('exports all 118 elements with provenance columns', () => {
    const rows = exportRows()
    expect(rows).toHaveLength(118)
    expect(rows[0]).toMatchObject({ atomicNumber: 1, symbol: 'H', name: 'Hydrogen' })
    expect(rows[117]).toMatchObject({ atomicNumber: 118, symbol: 'Og' })
    expect(EXPORT_HEADERS).toContain('atomicWeightProvenance')
    expect(EXPORT_HEADERS).toContain('namedBy')
    expect(EXPORT_HEADERS).toContain('abundanceCrustMgPerKg')
    expect(String(rows[0]!.atomicWeightProvenance)).toContain('ciaaw')
  })
  it('CSV has note header, column header and 118 data lines', () => {
    const csv = buildCsv(elements, new Date('2026-12-19T00:00:00Z'))
    const lines = csv.trimEnd().split('\n')
    expect(lines[0]).toContain('v7.57.2')
    expect(lines.some((l) => l.startsWith('atomicNumber,symbol,name'))).toBe(true)
    expect(lines.filter((l) => !l.startsWith('#'))).toHaveLength(119)
  })
  it('escapes commas, quotes and newlines', () => {
    expect(csvEscape('a,b')).toBe('"a,b"')
    expect(csvEscape('say "hi"')).toBe('"say ""hi"""')
    expect(csvEscape('a\nb')).toBe('"a\nb"')
    expect(csvEscape(null)).toBe('')
    expect(csvEscape(42)).toBe('42')
  })
  it('JSON carries meta note, sources and 118 elements', () => {
    const parsed = JSON.parse(buildJson(elements, new Date('2026-12-19T00:00:00Z'))) as {
      meta: { count: number; note: string; sources: unknown[] }
      elements: unknown[]
    }
    expect(parsed.meta.count).toBe(118)
    expect(parsed.meta.note).toContain('not an SDS')
    expect(parsed.meta.sources.length).toBeGreaterThan(0)
    expect(parsed.elements).toHaveLength(118)
  })
})

describe('compare mode', () => {
  it('toggles selection with max 4', () => {
    expect(toggleCompare(['Fe'], 'Cu')).toEqual(['Fe', 'Cu'])
    expect(toggleCompare(['Fe', 'Cu'], 'Fe')).toEqual(['Cu'])
    expect(toggleCompare(['Fe', 'Cu', 'Au', 'Ag'], 'Pb')).toEqual(['Fe', 'Cu', 'Au', 'Ag'])
  })
  it('builds side-by-side rows and highlights max/min', () => {
    const rows = compareRows([el('Fe'), el('Cu')])
    const z = rows.find((r) => r.label.startsWith('Atomic number'))!
    expect(z.values).toEqual(['26', '29'])
    expect(highlightIndices(z.numeric)).toEqual({ max: [1], min: [0] })
    expect(highlightIndices([null, 5])).toEqual({ max: [], min: [] })
    expect(highlightIndices([5, 5])).toEqual({ max: [], min: [] })
    // Density highlight compares one unit: Rn 9.73 g/L is far less dense than Li 0.534 g/cm3.
    const density = compareRows([el('Rn'), el('Li')]).find((r) => r.label === 'Density')!
    expect(highlightIndices(density.numeric).max).toEqual([1])
  })
})

describe('safety labels', () => {
  it('spot checks: Hg toxic, He inert, U radioactive, Na reactive', () => {
    expect(safetyFor(el('Hg')).labels.map((l) => l.kind)).toContain('toxic')
    expect(safetyFor(el('He')).labels.map((l) => l.kind)).toContain('inert')
    expect(safetyFor(el('U')).labels.map((l) => l.kind)).toContain('radioactive')
    expect(safetyFor(el('Na')).labels.map((l) => l.kind)).toContain('reactive')
    expect(safetyFor(el('H')).labels.map((l) => l.kind)).toContain('flammable')
    expect(safetyFor(el('O')).labels.map((l) => l.kind)).toContain('oxidizer')
    expect(safetyFor(el('Pb')).labels.map((l) => l.kind)).toContain('toxic')
  })
  it('superheavy is honest not-known, disclaimer always present', () => {
    const og = safetyFor(el('Og'))
    expect(og.summary).toContain('not known')
    expect(og.disclaimer).toContain('not an SDS')
    for (const e of elements) expect(safetyFor(e).labels.length).toBeGreaterThan(0)
  })
})
