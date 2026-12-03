import type { ElementRecord } from '../domain/schema.ts'

/**
 * Reaction Lab v4 — Digital Scale (tarazo) logic. Pure functions only:
 * no React, no DOM, no invented chemistry.
 *
 * The one idea, in simple English:
 *   mass = amount in mol x molar mass (g/mol)
 * One mole is a counting unit. 1 mol of an element weighs as many grams
 * as its atomic weight. So 1 mol of sodium weighs about 22.99 g, because
 * sodium's atomic weight is 22.99. Change the amount, the mass changes.
 * Change the unit, the number changes but the amount stays the same.
 *
 * Molar mass comes ONLY from the bundled dataset:
 * `el.atomicMass.value` (CIAAW 2024). Nothing is hard-coded here.
 * The only "constants" are unit definitions (1 kg = 1000 g,
 * 1 lb = 453.59237 g, 1 oz = 28.349523125 g, 1 mmol = 0.001 mol).
 */

export type MassUnit = 'mol' | 'mmol' | 'g' | 'kg' | 'mg' | 'lb' | 'oz'

export const MASS_UNITS: readonly { id: MassUnit; label: string; simple: string }[] = [
  { id: 'mol', label: 'mol', simple: 'moles — how many particles, counted in moles' },
  { id: 'mmol', label: 'mmol', simple: 'millimoles — a thousandth of a mole, for tiny amounts' },
  { id: 'g', label: 'g', simple: 'grams — the everyday weighing unit' },
  { id: 'kg', label: 'kg', simple: 'kilograms — 1 kg is 1000 g' },
  { id: 'mg', label: 'mg', simple: 'milligrams — a thousandth of a gram' },
  { id: 'lb', label: 'lb', simple: 'pounds — 1 lb is about 453.6 g' },
  { id: 'oz', label: 'oz', simple: 'ounces — 16 oz make 1 lb' },
]

/** Grams in one of each unit (mass units only — mol needs a molar mass). */
const GRAMS_PER_MASS_UNIT: Record<Exclude<MassUnit, 'mol' | 'mmol'>, number> = {
  g: 1,
  kg: 1000,
  mg: 0.001,
  lb: 453.59237,
  oz: 28.349523125,
}

/** Molar mass in g/mol, straight from the bundled dataset (CIAAW 2024). */
export function molarMassGPerMol(el: ElementRecord): number {
  return el.atomicMass.value
}

/**
 * True when the dataset has no standard atomic weight for this element:
 * the value is the mass number of the longest-lived isotope, shown in
 * brackets in the real table. The mass is approximate, and the UI says so.
 */
export function molarMassIsApproximate(el: ElementRecord): boolean {
  return el.atomicMass.kind === 'massNumber'
}

/** Plain-English note about the molar mass, or null when it is a standard value. */
export function molarMassNote(el: ElementRecord): string | null {
  if (el.atomicMass.kind === 'massNumber') {
    return 'No standard atomic weight — this is the mass number of the longest-lived isotope, so the mass is approximate.'
  }
  if (el.atomicMass.kind === 'interval') {
    return 'CIAAW gives a range for this element — this uses the conventional value.'
  }
  return null
}

/** Convert an amount in any unit into grams. Needs a molar mass for mol/mmol. */
export function gramsForAmount(amount: number, unit: MassUnit, molarMassGPerMolValue: number): number {
  if (!Number.isFinite(amount)) return 0
  if (unit === 'mol') return amount * molarMassGPerMolValue
  if (unit === 'mmol') return (amount / 1000) * molarMassGPerMolValue
  return amount * GRAMS_PER_MASS_UNIT[unit]
}

/** Convert grams back into any unit. Needs a molar mass for mol/mmol. */
export function amountFromGrams(grams: number, unit: MassUnit, molarMassGPerMolValue: number): number {
  if (!Number.isFinite(grams)) return 0
  if (unit === 'mol') return molarMassGPerMolValue === 0 ? 0 : grams / molarMassGPerMolValue
  if (unit === 'mmol') return molarMassGPerMolValue === 0 ? 0 : (grams / molarMassGPerMolValue) * 1000
  return grams / GRAMS_PER_MASS_UNIT[unit]
}

/** Convert one amount from one unit to another, for the same element. */
export function convertAmount(amount: number, from: MassUnit, to: MassUnit, molarMassGPerMolValue: number): number {
  if (from === to) return amount
  return amountFromGrams(gramsForAmount(amount, from, molarMassGPerMolValue), to, molarMassGPerMolValue)
}

/** Round for display: up to 3 decimals, no trailing zeros. */
export function formatAmount(n: number): string {
  if (!Number.isFinite(n)) return '—'
  const rounded = Math.round(n * 1000) / 1000
  return `${rounded}`
}

export interface ScaleRowInput {
  element: ElementRecord
  /** Recipe count of this element in the mix (e.g. H is 2 in H2O). */
  count: number
  /** Amount on the scale, in mol. This is the one true value per row. */
  mol: number
}

export interface ScaleTotals {
  totalMoles: number
  totalGrams: number
}

/** Total moles and total mass (grams) of everything on the scale. */
export function scaleTotals(rows: readonly ScaleRowInput[]): ScaleTotals {
  let totalMoles = 0
  let totalGrams = 0
  for (const row of rows) {
    totalMoles += row.mol
    totalGrams += row.mol * molarMassGPerMol(row.element)
  }
  return { totalMoles, totalGrams }
}

/** Molar mass of the product, if it were made from this exact mix: sum of count x molar mass. */
export function productMolarMassGPerMol(rows: readonly ScaleRowInput[]): number {
  return rows.reduce((sum, row) => sum + row.count * molarMassGPerMol(row.element), 0)
}

export type ProductMassResult =
  | { status: 'known'; productMoles: number; productGrams: number }
  | { status: 'tared'; productMoles: 0; productGrams: 0 }
  | { status: 'not-in-ratio'; reason: string }
  | { status: 'not-known'; reason: string }

/**
 * Product mass — the hard honesty rule.
 *
 * Shown ONLY when BOTH are true:
 *  (a) the mix is one of the 12 known reactions (`isKnown` from
 *      analyzeReaction — the caller passes it in, this file never
 *      re-decides what is known), and
 *  (b) the scale amounts are in the recipe ratio: mol / count is the
 *      same for every element (within 1%). Then the product amount is
 *      that shared ratio, and the product mass is ratio x product
 *      molar mass — mass is conserved, nothing is invented.
 *
 * Anything else returns a reason instead of a number. No yield and no
 * product mass are ever invented for an unknown mix or a wrong ratio.
 */
export function productMass(rows: readonly ScaleRowInput[], isKnown: boolean): ProductMassResult {
  if (!isKnown) {
    return { status: 'not-known', reason: 'Not known — this exact mix is not a well-known reaction in this lab. Do not try this.' }
  }
  if (rows.length === 0) {
    return { status: 'not-known', reason: 'Pick 2 or more elements first.' }
  }
  const totalMoles = rows.reduce((sum, row) => sum + row.mol, 0)
  if (totalMoles === 0) {
    return { status: 'tared', productMoles: 0, productGrams: 0 }
  }
  const ratios = rows.map((row) => row.mol / Math.max(1, row.count))
  const min = Math.min(...ratios)
  const max = Math.max(...ratios)
  if (min <= 0 || max / min > 1.01) {
    const recipe = rows.map((row) => `${row.element.symbol} ${row.count} mol`).join(', ')
    return {
      status: 'not-in-ratio',
      reason: `Not in the recipe ratio. Set the amounts to match the recipe (${recipe}) to see the product mass.`,
    }
  }
  const ratio = ratios.reduce((sum, r) => sum + r, 0) / ratios.length
  return {
    status: 'known',
    productMoles: ratio,
    productGrams: ratio * productMolarMassGPerMol(rows),
  }
}
