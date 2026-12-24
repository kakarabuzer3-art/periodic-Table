import { phaseAtTemperature, type SimulatedPhase } from './temperature.ts'
import { chargeLabel, type ReactionAnalysis, type ReactantEntry } from './reactionEngine.ts'

/**
 * Reaction Lab v4 — pure logic, no React, no DOM, no Three.js.
 * Everything here is a pure function of the bundled element dataset,
 * so it is fast, testable, and cannot invent chemistry.
 *
 * v3 content is unchanged below (heating helpers + buildAnimation()).
 * buildAnimation() is KEPT for Phase 2 — the v4 modal simply does not
 * render it in the main view. The Digital Scale logic lives in
 * scale.ts and is re-exported here so the modal imports from one place.
 */

/** What the user wants to see first. Default is "all". */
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
 * Rough heat energy at a temperature, R x T, in kJ/mol.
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

/* ------------------------------------------------------------------ */
/* v4 — Digital Scale helpers (implemented in scale.ts).               */
/* Re-exported here so the modal imports all lab logic from one file. */
/* ------------------------------------------------------------------ */

export {
  MASS_UNITS,
  amountFromGrams,
  convertAmount,
  formatAmount,
  gramsForAmount,
  molarMassGPerMol,
  molarMassIsApproximate,
  molarMassNote,
  productMass,
  productMolarMassGPerMol,
  scaleTotals,
  type MassUnit,
  type ProductMassResult,
  type ScaleRowInput,
  type ScaleTotals,
} from './scale.ts'

export function lowestIe1(reactants: readonly ReactantEntry[]): number | null {
  let lowest: number | null = null
  for (const r of reactants) {
    const ie = r.element.ionizationEnergy1?.kJPerMol ?? null
    if (ie !== null && (lowest === null || ie < lowest)) lowest = ie
  }
  return lowest
}

/* ------------------------------------------------------------------ */
/* Live animation model — the core v3 upgrade.                         */
/*                                                                     */
/* The canvas draws exactly this model, nothing else. The model is     */
/* built from analyzeReaction(), so the animation, the tables, and     */
/* the simple-words text can never disagree with each other.          */
/* ------------------------------------------------------------------ */

export type BondAnimKind = 'ionic' | 'covalent' | 'metallic' | 'inert' | 'single' | 'multi' | 'none'

export interface AnimAtom {
  symbol: string
  name: string
  /** Valence (outer-shell) electrons, 1-8. The canvas draws this many dots. */
  valence: number
  /** Charge shown after the animation finishes, e.g. "Na+", "Cl-", or "". */
  chargeAfter: string
  color: string
}

export interface AnimationModel {
  kind: BondAnimKind
  donor: AnimAtom | null
  acceptor: AnimAtom | null
  /** Electrons that move from donor to acceptor (ionic only). */
  electronsMoved: number
  /** Shared electron pairs shown in the middle (covalent only). */
  sharedPairs: number
  /** One short caption, in simple English, shown under the canvas. */
  caption: string
}

const DONOR_COLOR = '#f87171'
const ACCEPTOR_COLOR = '#34d399'

function animAtom(symbol: string, name: string, valence: number | null, chargeAfter: string, color: string): AnimAtom {
  return { symbol, name, valence: Math.max(1, Math.min(8, valence ?? 2)), chargeAfter, color }
}

/**
 * Build the animation from a finished ReactionAnalysis.
 * Rules (same cut-offs as the engine, Δχ 0.4 / 1.7):
 * - Ionic: one electron flies donor -> acceptor, charges appear.
 * - Covalent: one shared pair pulses between the two atoms.
 * - Metallic: dots drift in a shared sea between metal atoms.
 * - Inert: nothing moves — a full shell does not react.
 * - Multi (4+ unknown mix): no single pair to animate, show a still
 *   "many atoms, no single bond" frame instead of inventing one.
 */
export function buildAnimation(analysis: ReactionAnalysis): AnimationModel {
  const donor = analysis.electronDonor
  const acceptor = analysis.electronAcceptor
  const rows = analysis.perElement

  if (rows.length <= 1) {
    return {
      kind: 'single', donor: null, acceptor: null, electronsMoved: 0, sharedPairs: 0,
      caption: 'Pick one more element. One atom alone does not make a bond.',
    }
  }
  // Unknown mix: no invented bond animation.
  if (!analysis.isKnown && !analysis.bondType.includes('Metallic')) {
    return {
      kind: 'none', donor: null, acceptor: null, electronsMoved: 0, sharedPairs: 0,
      caption: 'Not verified — this lab does not know a product for this mix, so no bond animation is invented for it. The element numbers are real; the product is not known. Do not try it.',
    }
  }
  if (analysis.bondType.includes('Metallic')) {
    const [first, second] = rows
    return {
      kind: 'metallic',
      donor: first ? animAtom(first.symbol, first.name, first.valenceElectrons, '', DONOR_COLOR) : null,
      acceptor: second ? animAtom(second.symbol, second.name, second.valenceElectrons, '', ACCEPTOR_COLOR) : null,
      electronsMoved: 0, sharedPairs: 0,
      caption: 'The outer electrons do not belong to one atom. They drift in a shared sea between all the metal atoms. No single atom donates or accepts.',
    }
  }
  if (analysis.bondType.includes('Ionic') && donor && acceptor) {
    const donorRow = rows.find((r) => r.symbol === donor.symbol)
    const acceptorRow = rows.find((r) => r.symbol === acceptor.symbol)
    const dCharge = chargeLabel(donor.symbol, donor.electronsLost, '+')
    const aCharge = chargeLabel(acceptor.symbol, acceptor.electronsGained, '-')
    return {
      kind: 'ionic',
      donor: animAtom(donor.symbol, donor.name, donorRow?.valenceElectrons ?? donor.electronsLost, dCharge, DONOR_COLOR),
      acceptor: animAtom(acceptor.symbol, acceptor.name, acceptorRow?.valenceElectrons ?? 7, aCharge, ACCEPTOR_COLOR),
      electronsMoved: Math.max(1, donor.electronsLost), sharedPairs: 0,
      caption: `In this known compound, ${donor.symbol} forms ${dCharge} ions and ${acceptor.symbol} forms ${aCharge} ions, and the opposite charges hold the lattice together.`,
    }
  }
  if (analysis.bondType.includes('Covalent')) {
    // Known covalent compound: show two real atoms sharing, no donor/acceptor claim.
    const withEn = rows.filter((r) => r.electronegativity !== null)
    const sorted = [...withEn].sort((a, b) => (a.electronegativity ?? 0) - (b.electronegativity ?? 0))
    const a = sorted[0] ?? rows[0]!
    const b = sorted[sorted.length - 1] ?? rows[1]!
    return {
      kind: 'covalent',
      donor: animAtom(a.symbol, a.name, a.valenceElectrons, '', DONOR_COLOR),
      acceptor: animAtom(b.symbol, b.name, b.valenceElectrons, '', ACCEPTOR_COLOR),
      electronsMoved: 0, sharedPairs: 1,
      caption: `Watch: the shared pair of electrons spends time between ${a.symbol} and ${b.symbol}. Nobody fully gives it away — that sharing is the bond.`,
    }
  }
  return {
    kind: 'none', donor: null, acceptor: null, electronsMoved: 0, sharedPairs: 0,
    caption: 'No single bond animation for this known compound — see the bonding text and tables.',
  }
}
