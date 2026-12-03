import type { Phase2Model } from './phase2.ts'

/**
 * Reaction Lab Phase 2 (v6) — section-wise views, pure logic.
 * No React, no DOM, no Three.js, no invented chemistry.
 *
 * The idea, in simple English (shown on screen):
 *   Bonding     — how the atoms hold together.
 *   Shells      — the rings the electrons sit on. Only the outer
 *                 ring takes part in a reaction.
 *   Electrons   — the electrons that move: who loses, who gains,
 *                 who shares.
 *   Ionization  — how much energy it takes to pull the outermost
 *                 electron off.
 *
 * Research (see README.md): bonding is only about valence
 * electrons; inner shells stay mostly unchanged; losing electrons
 * is oxidation, gaining is reduction, electrons are never created
 * or destroyed; first ionization energy is the energy to remove
 * the most loosely held electron from a neutral gaseous atom,
 * X(g) -> X+(g) + e-, always endothermic, in kJ/mol.
 */

/** One section of the Phase 2 lab. */
export type Phase2Section = 'bonding' | 'shells' | 'electrons' | 'ionization'

export const PHASE2_SECTIONS: readonly Phase2Section[] = ['bonding', 'shells', 'electrons', 'ionization']

export interface SectionMeta {
  id: Phase2Section
  label: string
  /** One line, plain English, shown under the section bar. */
  simple: string
}

export const PHASE2_SECTION_META: readonly SectionMeta[] = [
  { id: 'bonding', label: 'Bonding', simple: 'How do the atoms hold together?' },
  { id: 'shells', label: 'Shells', simple: 'The rings the electrons sit on — only the outer ring reacts.' },
  { id: 'electrons', label: 'Electrons', simple: 'Who loses electrons, who gains them, who shares?' },
  { id: 'ionization', label: 'Ionization Energy', simple: 'How much energy does it take to pull an electron off?' },
]

/** Which sections are showing. Default is all four on (v5 behaviour). */
export interface SectionSelection {
  bonding: boolean
  shells: boolean
  electrons: boolean
  ionization: boolean
}

/** All four sections on — the default when Phase 2 opens. */
export function allSectionsOn(): SectionSelection {
  return { bonding: true, shells: true, electrons: true, ionization: true }
}

/** All four sections off. */
export function noSectionsOn(): SectionSelection {
  return { bonding: false, shells: false, electrons: false, ionization: false }
}

/** Flip one section. Nothing else changes. */
export function toggleSection(sel: SectionSelection, id: Phase2Section): SectionSelection {
  return { ...sel, [id]: !sel[id] }
}

/** Turn all four sections on. */
export function selectAllSections(): SectionSelection {
  return allSectionsOn()
}

/**
 * True only when all four sections are on. Turning any single
 * section off after All automatically turns All off — All is not
 * a separate switch, it is just the name for "all four on".
 */
export function isAllOn(sel: SectionSelection): boolean {
  return sel.bonding && sel.shells && sel.electrons && sel.ionization
}

/** The sections that are on, in bar order. */
export function activeSections(sel: SectionSelection): Phase2Section[] {
  return PHASE2_SECTIONS.filter((id) => sel[id])
}

/* ------------------------------------------------------------------ */
/* Electrons — who loses, who gains, who shares.                       */
/* Counts come from the reaction engine via Phase2Model only:          */
/* donor.electronsLost, acceptor.electronsGained, electronsMoved,      */
/* sharedPairs. Nothing is invented here.                              */
/* ------------------------------------------------------------------ */

export type ElectronMoveAction = 'loses' | 'gains' | 'shares' | 'sea' | 'none'

export interface ElectronMove {
  symbol: string
  name: string
  action: ElectronMoveAction
  /** How many electrons, or 0 when the action has no count. */
  count: number
  /** Plain-English label shown next to the atom, e.g. "Na loses 1 e−". */
  label: string
}

/**
 * One label per selected element. Ionic: donor loses, acceptor
 * gains. Covalent: donor and acceptor share one pair. Metallic:
 * every atom gives its outer electrons to the shared sea.
 * Inert / single / multi / none: no electron moves.
 */
export function electronMoves(model: Phase2Model): ElectronMove[] {
  const donor = model.atoms.find((a) => a.symbol === model.donorSymbol)
  const acceptor = model.atoms.find((a) => a.symbol === model.acceptorSymbol)
  return model.atoms.map((atom) => {
    if (model.kind === 'ionic' && donor && atom.symbol === donor.symbol) {
      const n = Math.max(1, model.electronsLost)
      return {
        symbol: atom.symbol,
        name: atom.name,
        action: 'loses',
        count: n,
        label: `${atom.symbol} loses ${n} e−`,
      }
    }
    if (model.kind === 'ionic' && acceptor && atom.symbol === acceptor.symbol) {
      const n = Math.max(1, model.electronsGained)
      return {
        symbol: atom.symbol,
        name: atom.name,
        action: 'gains',
        count: n,
        label: `${atom.symbol} gains ${n} e−`,
      }
    }
    if (model.kind === 'covalent' && donor && atom.symbol === donor.symbol) {
      return {
        symbol: atom.symbol,
        name: atom.name,
        action: 'shares',
        count: model.sharedPairs,
        label: `${atom.symbol} shares ${model.sharedPairs} pair${model.sharedPairs === 1 ? '' : 's'} of electrons`,
      }
    }
    if (model.kind === 'covalent' && acceptor && atom.symbol === acceptor.symbol) {
      return {
        symbol: atom.symbol,
        name: atom.name,
        action: 'shares',
        count: model.sharedPairs,
        label: `${atom.symbol} shares ${model.sharedPairs} pair${model.sharedPairs === 1 ? '' : 's'} of electrons`,
      }
    }
    if (model.kind === 'metallic') {
      return {
        symbol: atom.symbol,
        name: atom.name,
        action: 'sea',
        count: atom.valence,
        label: `${atom.symbol} gives ${atom.valence} outer electron${atom.valence === 1 ? '' : 's'} to the shared sea`,
      }
    }
    return {
      symbol: atom.symbol,
      name: atom.name,
      action: 'none',
      count: 0,
      label: `${atom.symbol} — no electron moves here`,
    }
  })
}

/* ------------------------------------------------------------------ */
/* Ionization energy — what it costs to pull the outermost             */
/* electron off, per element, from the dataset only.                   */
/*                                                                     */
/* The rows are built from the reaction analysis per-element table     */
/* (ie1KJPerMol), passed in by the shell — this module never reads     */
/* the dataset itself, so it stays testable with plain objects.        */
/* Heat at 298 K is R x T, the same formula the heating panel uses:    */
/* about 2.5 kJ/mol, far below most first ionization energies.         */
/* ------------------------------------------------------------------ */

export interface IonizationRow {
  symbol: string
  name: string
  /** First ionization energy in kJ/mol, or null when the dataset has none. */
  ie1KJPerMol: number | null
  /** True for the element whose electron comes off most easily. */
  isEasiest: boolean
}

export interface IonizationPanel {
  rows: IonizationRow[]
  /** Sum of the known IE1 values, or null when none are known. */
  totalKJPerMol: number | null
  /** Rough heat energy at 298 K in kJ/mol (R x T). */
  heatAt298KJPerMol: number
  /** Plain-English comparison, shown under the bars. */
  comparison: string
}

export function heatEnergyKJPerMol(tempK: number): number {
  return Math.round(((8.314 * tempK) / 1000) * 10) / 10
}

export function ionizationPanel(
  rowsIn: readonly { symbol: string; name: string; ie1KJPerMol: number | null }[],
): IonizationPanel {
  const known = rowsIn.filter((r) => r.ie1KJPerMol !== null)
  const lowest = known.length > 0 ? Math.min(...known.map((r) => r.ie1KJPerMol as number)) : null
  const rows: IonizationRow[] = rowsIn.map((r) => ({
    symbol: r.symbol,
    name: r.name,
    ie1KJPerMol: r.ie1KJPerMol,
    isEasiest: r.ie1KJPerMol !== null && lowest !== null && r.ie1KJPerMol === lowest,
  }))
  const totalKJPerMol =
    known.length > 0 ? Math.round(known.reduce((s, r) => s + (r.ie1KJPerMol as number), 0) * 100) / 100 : null
  const heatAt298KJPerMol = heatEnergyKJPerMol(298)
  const easiest = rows.find((r) => r.isEasiest)
  const comparison =
    easiest && easiest.ie1KJPerMol !== null
      ? `It takes ${easiest.ie1KJPerMol} kJ/mol to remove the outermost electron from ${easiest.symbol}. Heat at 298 K is only about ${heatAt298KJPerMol} kJ/mol, so heat alone does not remove it.`
      : `The dataset has no ionization energy for these elements, so this lab cannot say what it costs to remove an electron.`
  return { rows, totalKJPerMol, heatAt298KJPerMol, comparison }
}

/* ------------------------------------------------------------------ */
/* One plain-English caption per section, from the same model the      */
/* 3D scene draws. A section that is off simply has no caption.        */
/* ------------------------------------------------------------------ */

export function sectionCaption(model: Phase2Model, id: Phase2Section): string {
  if (id === 'bonding') return model.caption
  if (id === 'shells') {
    return 'Only the outer shell takes part. The inner shells stay put — they are held tightly and do not give away or share electrons in an ordinary reaction.'
  }
  if (id === 'electrons') {
    if (model.kind === 'ionic') {
      return `Electrons are not created or destroyed here: ${model.donorSymbol} loses ${Math.max(1, model.electronsLost)} and ${model.acceptorSymbol} gains ${Math.max(1, model.electronsGained)}. Losing is called oxidation, gaining is called reduction.`
    }
    if (model.kind === 'covalent') {
      return 'Nobody fully gives an electron away. The shared pair spends time between the two atoms — that sharing is the bond.'
    }
    if (model.kind === 'metallic') {
      return 'The outer electrons do not belong to one atom. They drift in a shared sea between all the metal atoms.'
    }
    return 'No electron moves here. A full outer shell does not give away or share electrons.'
  }
  // ionization
  return 'First ionization energy is the energy to remove the outermost electron from a neutral gaseous atom: X(g) → X⁺(g) + e−. It always costs energy — it is never free.'
}
