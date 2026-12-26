/**
 * Send-to-Lab bridge (v7.57.5) — Acids/Bases/Chemicals pick/drop to the
 * Chemistry Lab, the same idea as the Quantum Table element specimen.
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
}

/** Periodic entry id -> Lab panel chemical. Keep in sync with the Lab
 *  panel's PERIODIC_ID_MAP (chemistry-lab repo). */
export const LAB_SUPPORTED: Record<string, LabChemicalSupport> = {
  'hydrochloric-acid': { labId: 'hcl', state: 'liquid', unit: 'mL', defaultAmount: 25, concentration: 0.1 },
  'acetic-acid': { labId: 'acetic', state: 'liquid', unit: 'mL', defaultAmount: 25, concentration: 0.1 },
  'sodium-hydroxide': { labId: 'naoh-pellets', state: 'solid', unit: 'g', defaultAmount: 0.4 },
  'sodium-chloride': { labId: 'nacl', state: 'solid', unit: 'g', defaultAmount: 5 },
  oxygen: { labId: 'oxygen', state: 'gas', unit: 'mol', defaultAmount: 0.01 },
  water: { labId: 'water', state: 'liquid', unit: 'mL', defaultAmount: 100 },
}

export function labSupportOf(entryId: string): LabChemicalSupport | null {
  return LAB_SUPPORTED[entryId] ?? null
}

export function isLabReady(entryId: string): boolean {
  return entryId in LAB_SUPPORTED
}

/** Deep link into a fresh Lab bench with this chemical pre-loaded in the tray. */
export function labSendUrl(entryId: string): string {
  return `${LAB_URL}?fresh=1&chemical=${encodeURIComponent(entryId)}`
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
  concentration: number | null
  url: string
}

export function labChemicalPayload(entry: ChemicalEntry): LabChemicalPayload {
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
    concentration: support?.concentration ?? null,
    url: labSendUrl(entry.id),
  }
}

/** Put the chemical on a drag event: rich MIME for the Lab, plain URL as
 *  fallback so dropping on another tab/address bar still opens the Lab. */
export function setLabChemicalDragData(
  dataTransfer: DataTransfer,
  entry: ChemicalEntry,
): void {
  const payload = labChemicalPayload(entry)
  dataTransfer.setData(LAB_CHEMICAL_MIME, JSON.stringify(payload))
  dataTransfer.setData('text/plain', payload.url)
  dataTransfer.setData('text/uri-list', payload.url)
  dataTransfer.effectAllowed = 'copy'
}
