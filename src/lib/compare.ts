import { CATEGORIES } from '../domain/classification.ts'
import type { ElementRecord, PropertyKey } from '../domain/schema.ts'
import { safetyFor } from './safety.ts'

export const COMPARE_MIN = 2
export const COMPARE_MAX = 4

/** Toggle a symbol in the compare selection. Returns same array when full and adding a new one. */
export function toggleCompare(selected: readonly string[], symbol: string): string[] {
  if (selected.includes(symbol)) return selected.filter((s) => s !== symbol)
  if (selected.length >= COMPARE_MAX) return [...selected]
  return [...selected, symbol]
}

export interface CompareRow {
  label: string
  values: (string | null)[]
  /** Numeric values for max/min highlight, aligned with values; null = not numeric/not known. */
  numeric: (number | null)[]
  unit?: string
}

const fmt = (n: number | null | undefined) => (n === null || n === undefined ? null : String(n))

export function compareRows(list: readonly ElementRecord[]): CompareRow[] {
  // Predicted values must say so: a superheavy estimate next to a measured
  // value otherwise reads as equally certain.
  const mark = (e: ElementRecord, key: PropertyKey | undefined, v: string | null) =>
    v !== null && key && e.provenance[key].status === 'predicted' ? `${v} (predicted)` : v
  const num = (label: string, get: (e: ElementRecord) => number | null, unit?: string, key?: PropertyKey): CompareRow => ({
    label,
    values: list.map((e) => mark(e, key, fmt(get(e)))),
    numeric: list.map(get),
    unit,
  })
  const text = (label: string, get: (e: ElementRecord) => string | null, key?: PropertyKey): CompareRow => ({
    label,
    values: list.map((e) => mark(e, key, get(e))),
    numeric: list.map(() => null),
  })
  return [
    num('Atomic number (Z)', (e) => e.number),
    text('Category', (e) => CATEGORIES[e.category].label),
    num('Atomic weight', (e) => e.atomicMass.value, 'u', 'atomicMass'),
    text('Phase at 298 K', (e) => e.phase, 'phase'),
    num('Melting point', (e) => e.meltingPointK, 'K', 'meltingPoint'),
    num('Boiling point', (e) => e.boilingPointK, 'K', 'boilingPoint'),
    // Highlight must compare one unit: gas densities are g/L, solids g/cm3.
    {
      label: 'Density',
      values: list.map((e) => mark(e, 'density', e.density ? `${e.density.value} ${e.density.unit}` : null)),
      numeric: list.map((e) => (e.density ? (e.density.unit === 'g/L' ? e.density.value / 1000 : e.density.value) : null)),
      unit: 'highlight in g/cm³',
    },
    text('Density unit', (e) => e.density?.unit ?? null),
    num('Electronegativity (Pauling)', (e) => e.electronegativityPauling, undefined, 'electronegativity'),
    num('1st ionization energy', (e) => e.ionizationEnergy1?.kJPerMol ?? null, 'kJ/mol', 'ionizationEnergy1'),
    num('Electron affinity', (e) => e.electronAffinityKJPerMol, 'kJ/mol', 'electronAffinity'),
    num('Discovery year', (e) => e.discovery.year),
    text('Discoverers', (e) => e.discovery.discoverers ?? (e.discovery.ancient ? 'Known since antiquity' : null)),
    text('Named by', (e) => e.namedBy),
    num('Crust abundance', (e) => e.abundanceCrustMgPerKg, 'mg/kg', 'abundanceCrust'),
    num('Seawater abundance', (e) => e.abundanceSeaMgPerKg, 'mg/kg', 'abundanceSea'),
    text('Safety (general guidance)', (e) => safetyFor(e).labels.map((l) => l.label).join('; ')),
  ]
}

/** Indices of max and min among non-null numerics; empty when fewer than 2 known or all equal. */
export function highlightIndices(numeric: readonly (number | null)[]): { max: number[]; min: number[] } {
  const known = numeric.map((v, i) => ({ v, i })).filter((x): x is { v: number; i: number } => x.v !== null)
  if (known.length < 2) return { max: [], min: [] }
  const maxV = Math.max(...known.map((x) => x.v))
  const minV = Math.min(...known.map((x) => x.v))
  if (maxV === minV) return { max: [], min: [] }
  return {
    max: known.filter((x) => x.v === maxV).map((x) => x.i),
    min: known.filter((x) => x.v === minV).map((x) => x.i),
  }
}
