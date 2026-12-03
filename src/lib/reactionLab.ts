import { phaseAtTemperature, type SimulatedPhase } from './temperature.ts'
import type { ReactantEntry } from './reactionEngine.ts'

/** What the user wants to see first in Reaction Lab v2. Default is "all". */
export type LabView = 'all' | 'bonding' | 'electrons' | 'ionization' | 'heating' | 'product'

export const LAB_VIEWS: readonly { id: LabView; label: string; simple: string }[] = [
  { id: 'all', label: 'All — show everything', simple: 'See every part, one after another.' },
  { id: 'bonding', label: 'Bonding', simple: 'How do the atoms hold together?' },
  { id: 'electrons', label: 'Electrons', simple: 'Who gives electrons, and who takes them?' },
  { id: 'ionization', label: 'Ionization Energy', simple: 'How much energy does it take to pull an electron off?' },
  { id: 'heating', label: 'Heating & Temperature', simple: 'What happens when it gets hot or cold?' },
  { id: 'product', label: 'Product & Safety', simple: 'What is made, and is it safe?' },
]

export interface HeatingRow {
  symbol: string
  name: string
  phase: SimulatedPhase
  meltingPointK: number | null
  boilingPointK: number | null
  estimated: boolean
}

/** Phase of each selected element at one temperature, from the real melting/boiling points. */
export function heatingRows(reactants: readonly ReactantEntry[], tempK: number): HeatingRow[] {
  return reactants.map((r) => {
    const reading = phaseAtTemperature(r.element, tempK)
    return {
      symbol: r.element.symbol,
      name: r.element.name,
      phase: reading.phase,
      meltingPointK: r.element.meltingPointK,
      boilingPointK: r.element.boilingPointK,
      estimated: reading.estimated,
    }
  })
}

/**
 * Rough heat energy at a temperature, R × T, in kJ/mol.
 * At room temperature (298 K) this is about 2.5 kJ/mol — far below most
 * first ionization energies (hundreds to thousands of kJ/mol). That is why
 * heating alone does not usually pull electrons off atoms.
 */
export function heatEnergyKJPerMol(tempK: number): number {
  return Math.round(((8.314 * tempK) / 1000) * 10) / 10
}

/** Plain-English note comparing heat energy with the easiest electron to remove. */
export function heatingNote(tempK: number, lowestIe1KJPerMol: number | null): string {
  const heat = heatEnergyKJPerMol(tempK)
  if (lowestIe1KJPerMol === null) {
    return `At ${tempK} K, the heat energy is about ${heat} kJ/mol. The dataset has no ionization energy here, so this lab cannot say if heat alone would pull an electron off.`
  }
  if (heat >= lowestIe1KJPerMol) {
    return `At ${tempK} K, the heat energy is about ${heat} kJ/mol, which is at or above the easiest first ionization energy here (${lowestIe1KJPerMol} kJ/mol). In a real hot gas, some atoms could lose electrons — this is only a rough guide, not a real experiment.`
  }
  return `At ${tempK} K, the heat energy is about ${heat} kJ/mol. That is much less than the easiest first ionization energy here (${lowestIe1KJPerMol} kJ/mol), so heat alone does not pull an electron off. Heat mainly makes atoms move faster and can melt or boil them.`
}

export function lowestIe1(reactants: readonly ReactantEntry[]): number | null {
  let lowest: number | null = null
  for (const r of reactants) {
    const ie = r.element.ionizationEnergy1?.kJPerMol ?? null
    if (ie !== null && (lowest === null || ie < lowest)) lowest = ie
  }
  return lowest
}
