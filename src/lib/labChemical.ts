/**
 * Send-to-Lab bridge (v7.57.7) — pick/drop lives ONLY inside a chemical's
 * View Detail page (Abuzer correction: cards stay clean), with Quantum
 * Lab Measure-style settings: state, amount + correct unit, concentration.
 *
 * Honesty rule: only the chemicals the Lab engine really understands are
 * "Lab ready". Every other entry can still be sent, but it is labelled
 * "Lab reaction not built yet" here and the Lab says the same on arrival —
 * no invented reaction, pH or colour.
 */
import type { ChemicalEntry } from '../data/acidBaseChemicals.ts'

export const LAB_CHEMICAL_MIME = 'application/x-periodic-chemical+json'
export const LAB_URL = 'https://chemistry-beaker-lab.vercel.app/'

export interface LabChemicalSupport {
  /** Id the Lab panel understands. */
  labId: string
  state: 'liquid' | 'solid' | 'gas'
  unit: 'mL' | 'g' | 'mol'
  defaultAmount: number
  concentration?: number
  concentrationOptions?: number[]
  molarMass: number
  density: number | null
}

/** Periodic entry id -> Lab panel chemical. Keep in sync with the Lab
 *  panel's PERIODIC_ID_MAP (chemistry-lab repo). */
export const LAB_SUPPORTED: Record<string, LabChemicalSupport> = {
  'hydrochloric-acid': { labId: 'hcl', state: 'liquid', unit: 'mL', defaultAmount: 25, concentration: 0.1, concentrationOptions: [0.1, 1], molarMass: 36.46, density: null },
  'acetic-acid': { labId: 'acetic', state: 'liquid', unit: 'mL', defaultAmount: 25, concentration: 0.1, concentrationOptions: [0.1, 1], molarMass: 60.05, density: null },
  'sodium-hydroxide': { labId: 'naoh-pellets', state: 'solid', unit: 'g', defaultAmount: 0.4, molarMass: 40.0, density: 2.13 },
  'sodium-chloride': { labId: 'nacl', state: 'solid', unit: 'g', defaultAmount: 5, molarMass: 58.44, density: 2.16 },
  oxygen: { labId: 'oxygen', state: 'gas', unit: 'mol', defaultAmount: 0.01, molarMass: 32.0, density: null },
  water: { labId: 'water', state: 'liquid', unit: 'mL', defaultAmount: 100, molarMass: 18.015, density: 1.0 },
}

export function labSupportOf(entryId: string): LabChemicalSupport | null {
  return LAB_SUPPORTED[entryId] ?? null
}

export function isLabReady(entryId: string): boolean {
  return entryId in LAB_SUPPORTED
}

/** Deep link into a fresh Lab bench with this chemical pre-loaded in the tray. */
export interface LabSendOptions {
  amount?: number
  concentration?: number
}

export function labSendUrl(entryId: string, options: LabSendOptions = {}): string {
  const params = new URLSearchParams({ fresh: '1', chemical: entryId })
  if (options.amount !== undefined && Number.isFinite(options.amount) && options.amount > 0) {
    params.set('amount', String(options.amount))
  }
  if (
    options.concentration !== undefined &&
    Number.isFinite(options.concentration) &&
    options.concentration > 0
  ) {
    params.set('conc', String(options.concentration))
  }
  return `${LAB_URL}?${params.toString()}`
}

export interface LabChemicalPayload {
  schema: 1
  kind: 'periodic-chemical'
  id: string
  name: string
  formula: string | null
  section: string
  labReady: boolean
  labId: string | null
  state: string | null
  unit: string | null
  defaultAmount: number | null
  /** Amount the user chose in View Detail (falls back to default). */
  amount: number | null
  concentration: number | null
  url: string
}

export function labChemicalPayload(entry: ChemicalEntry, options: LabSendOptions = {}): LabChemicalPayload {
  const support = labSupportOf(entry.id)
  return {
    schema: 1,
    kind: 'periodic-chemical',
    id: entry.id,
    name: entry.name,
    formula: entry.formula,
    section: entry.section,
    labReady: support !== null,
    labId: support?.labId ?? null,
    state: support?.state ?? null,
    unit: support?.unit ?? null,
    defaultAmount: support?.defaultAmount ?? null,
    amount:
      options.amount !== undefined && Number.isFinite(options.amount) && options.amount > 0
        ? options.amount
        : (support?.defaultAmount ?? null),
    concentration:
      options.concentration !== undefined &&
      Number.isFinite(options.concentration) &&
      options.concentration > 0
        ? options.concentration
        : (support?.concentration ?? null),
    url: labSendUrl(entry.id, options),
  }
}

/** Put the chemical on a drag event: rich MIME for the Lab, plain URL as
 *  fallback so dropping on another tab/address bar still opens the Lab. */
export function setLabChemicalDragData(
  dataTransfer: DataTransfer,
  entry: ChemicalEntry,
  options: LabSendOptions = {},
): void {
  const payload = labChemicalPayload(entry, options)
  dataTransfer.setData(LAB_CHEMICAL_MIME, JSON.stringify(payload))
  dataTransfer.setData('text/plain', payload.url)
  dataTransfer.setData('text/uri-list', payload.url)
  dataTransfer.effectAllowed = 'copy'
}
