import type { Phase2Model } from './phase2.ts'
import { viewMethodLine, type Phase2ViewMethod } from './phase2Views.ts'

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
 *
 * v6.1 — SIMPLER. Section captions are shorter; each panel starts
 * with a numbered 1-2-3 "What happens" list (sectionSteps); a
 * "What am I looking at?" line (viewHint) describes only the
 * sections that are on; button meanings are one short phrase each.
 * No numbers changed — only the words around them.
 *
 * v6.2 — VIEW METHODS. viewHint takes an optional view method and
 * starts with one line naming it (viewMethodLine, from
 * phase2Views); viewMethodNote gives each panel at most one short
 * line naming what changes in the current view. The sections, the
 * numbers and the 1-2-3 steps are the same in every view.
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
  // v6.1: the "simple" line is the plain meaning shown UNDER the
  // button name, so a beginner knows what the button does before
  // pressing it. One short phrase each — no questions, no jargon.
  { id: 'bonding', label: 'Bonding', simple: 'how atoms join' },
  { id: 'shells', label: 'Shells', simple: 'the rings around atoms' },
  { id: 'electrons', label: 'Electrons', simple: 'who gives and takes' },
  { id: 'ionization', label: 'Ionization Energy', simple: 'energy to pull an electron off' },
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
        count: Math.min(atom.valence, 8),
        label: atom.valence > 8
          ? `${atom.symbol} outer shell holds ${atom.valence} electrons; how many join the shared sea depends on the compound`
          : `${atom.symbol} gives ${atom.valence} outer electron${atom.valence === 1 ? '' : 's'} to the shared sea`,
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
  // v6.1: shorter. One or two short sentences each — the numbered
  // 1-2-3 steps (sectionSteps) now carry the story, so the caption
  // only has to say the one idea. Numbers are unchanged.
  if (id === 'bonding') return model.caption
  if (id === 'shells') {
    return 'Only the outer shell takes part. The inner shells stay put.'
  }
  if (id === 'electrons') {
    if (model.kind === 'ionic') {
      return `Nothing is lost. ${model.donorSymbol} loses ${Math.max(1, model.electronsLost)} and ${model.acceptorSymbol} gains ${Math.max(1, model.electronsGained)}.`
    }
    if (model.kind === 'covalent') {
      return 'Nobody fully gives an electron away. Sharing is the bond.'
    }
    if (model.kind === 'metallic') {
      return 'The outer electrons drift in a shared sea between the atoms.'
    }
    return model.isKnown ? 'No electron moves here.' : 'Not verified — no electron move is claimed for this mix.'
  }
  // ionization
  return 'Ionization energy is the energy to pull the outermost electron off. It always costs energy — it is never free.'
}

/* ------------------------------------------------------------------ */
/* v6.1 — "What happens", in 3 numbered steps. One short sentence    */
/* per step, in the order things happen — a storyboard, not a          */
/* paragraph. Every count and number comes from the model or from     */
/* the ionization rows (dataset only). A section that is off simply   */
/* has no steps, because its panel is hidden.                          */
/* ------------------------------------------------------------------ */

export function sectionSteps(
  model: Phase2Model,
  id: Phase2Section,
  ionizationRows?: readonly { symbol: string; ie1KJPerMol: number | null }[],
): string[] {
  if (id === 'bonding') {
    if (model.kind === 'ionic') {
      const n = Math.max(1, model.electronsLost)
      return [
        `${model.donorSymbol} gives away ${n} electron${n === 1 ? '' : 's'}.`,
        `${model.acceptorSymbol} takes ${n === 1 ? 'it' : 'them'}.`,
        `+ and − pull together. That pull is the bond.`,
      ]
    }
    if (model.kind === 'covalent') {
      return [
        'Each atom brings electrons.',
        'They share a pair in the middle.',
        'Sharing holds them together.',
      ]
    }
    if (model.kind === 'metallic') {
      return [
        'Outer electrons leave their atoms.',
        'They drift in a shared sea.',
        'The sea holds all the atoms together.',
      ]
    }
    if (model.kind === 'inert') {
      return [
        'The outer shell is already full.',
        'Nothing is given or shared.',
        'So no bond forms.',
      ]
    }
    if (!model.isKnown && model.atoms.length >= 2) {
      return [
        'This mix is not a verified reaction in this lab.',
        'No product or bond is invented for it.',
        'The main lab shows the real per-element numbers. Do not try it.',
      ]
    }
    return [
      'Pick 2 or more elements.',
      'Then a bond can form here.',
      'The main lab shows the real numbers.',
    ]
  }

  if (id === 'shells') {
    return [
      'Look at the green ring — the outer shell.',
      'Only its electrons move.',
      'The dim rings inside stay still.',
    ]
  }

  if (id === 'electrons') {
    if (model.kind === 'ionic') {
      const lost = Math.max(1, model.electronsLost)
      const gained = Math.max(1, model.electronsGained)
      return [
        `${model.donorSymbol} loses ${lost} electron${lost === 1 ? '' : 's'}. Losing is called oxidation.`,
        `${model.acceptorSymbol} gains ${gained} electron${gained === 1 ? '' : 's'}. Gaining is called reduction.`,
        'Nothing is lost — 1 out, 1 in.',
      ]
    }
    if (model.kind === 'covalent') {
      return [
        'Each atom brings electrons.',
        'They share a pair in the middle.',
        'Nobody fully gives one away.',
      ]
    }
    if (model.kind === 'metallic') {
      return [
        'Outer electrons leave their atoms.',
        'They drift in the shared sea.',
        'They belong to no single atom.',
      ]
    }
    return [
      'No electron moves here.',
      'A full outer shell does not give or share.',
      'So the atoms stay as they are.',
    ]
  }

  // ionization — the numbers come from the rows passed in (dataset
  // only). Without rows, the steps stay generic and honest.
  const known = (ionizationRows ?? []).filter((r) => r.ie1KJPerMol !== null)
  if (known.length === 0) {
    return [
      'Find the amber dot — the outermost electron.',
      'Pulling it off costs energy.',
      'No number is known for these elements.',
    ]
  }
  const costs = known.map((r) => `${r.symbol} needs ${r.ie1KJPerMol} kJ/mol`).join('. ')
  return [
    'Find the amber dot — the outermost electron.',
    'Pulling it off costs energy.',
    `${costs}.`,
  ]
}

/* ------------------------------------------------------------------ */
/* v6.1 — "What am I looking at?" One short line under the 3D view,   */
/* built only from the sections that are ON, so the picture is never  */
/* unexplained and never describes something hidden.                   */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* v6.2 — one short line per panel naming what changes in the         */
/* current view method. Bohr ('') needs no note — it is the view the  */
/* panels were written for. Every line is one short sentence.          */
/* ------------------------------------------------------------------ */

export function viewMethodNote(method: Phase2ViewMethod, id: Phase2Section): string {
  if (method === 'bohr') return ''
  if (id === 'bonding') {
    if (method === 'orbital') return 'In Orbital view, the bond is where the outer shapes meet.'
    if (method === 'cloud') return 'In Cloud view, the bond is where the clouds overlap.'
    return 'In Dots view, the bond is the dot that is given, taken or shared.'
  }
  if (id === 'shells') {
    if (method === 'orbital') return 'The green ball is the s orbital. The blue dumbbells are the p orbitals.'
    if (method === 'cloud') return 'Each blur is one shell. Denser blur = more likely to find an electron there.'
    return 'The dots are the outer electrons only. Inner electrons are not drawn.'
  }
  if (id === 'electrons') {
    if (method === 'orbital') return 'The moving electron leaves its orbital and joins the other atom.'
    if (method === 'cloud') return 'The blur shifts from one atom to the other.'
    return 'Watch the dot: it leaves one atom and joins the other.'
  }
  // ionization
  if (method === 'orbital') return 'The amber dot sits on the outer orbital.'
  if (method === 'cloud') return 'The amber dot is the outermost electron inside the blur.'
  return 'The amber dot is the one that would be pulled off.'
}

export function viewHint(sel: SectionSelection, model: Phase2Model, method: Phase2ViewMethod = 'bohr'): string {
  // v6.2: the hint starts with one line naming the current view, so
  // the picture is never unexplained when the view changes.
  const viewLine = viewMethodLine(method)
  if (!sel.bonding && !sel.shells && !sel.electrons && !sel.ionization) {
    return `${viewLine} Pick a section above to see it here.`
  }
  const parts: string[] = []
  if (sel.bonding && model.kind === 'ionic') {
    parts.push(`Watch 1 electron fly from ${model.donorSymbol} to ${model.acceptorSymbol}.`)
  } else if (sel.bonding && model.kind === 'covalent') {
    parts.push('Watch the shared pair in the middle.')
  } else if (sel.bonding && model.kind === 'metallic') {
    parts.push('Watch the electrons drift in the shared sea.')
  } else if (sel.bonding) {
    parts.push('No bond forms here.')
  }
  if (sel.shells) {
    if (method === 'orbital') parts.push('Green ball = s orbital. Blue dumbbells = p orbitals.')
    else if (method === 'cloud') parts.push('Blur = where an electron is likely to be.')
    else if (method === 'dots') parts.push('Dots = the outer electrons.')
    else parts.push('Green ring = outer shell. Dim rings = inner shells.')
  }
  if (sel.electrons && model.kind === 'ionic') {
    parts.push(`${model.donorSymbol} loses, ${model.acceptorSymbol} gains.`)
  }
  if (sel.ionization) parts.push('Amber dot = the outermost electron.')
  return `${viewLine} ${parts.join(' ')}`
}
