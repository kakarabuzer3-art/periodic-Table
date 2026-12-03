import type { ElementRecord } from '../domain/schema.ts'
import type { ReactionAnalysis, ReactantEntry } from './reactionEngine.ts'
import { buildAnimation, type AnimationModel, type BondAnimKind } from './reactionLab.ts'

/**
 * Reaction Lab Phase 2 (v5) — full-screen 3D lab, pure logic.
 * No React, no DOM, no Three.js, no invented chemistry.
 *
 * The one idea, in simple English, shown on the screen:
 *   red dot = proton (+), grey dot = neutron (no charge),
 *   blue dot = electron (−)
 * An atom is a nucleus (protons + neutrons in the middle) with
 * electron shells (rings) around it. The shells come straight from
 * the bundled dataset (`el.shells`, e.g. Na [2, 8, 1]) — never
 * typed in by hand. Protons = atomic number. Neutrons = mass
 * number − atomic number, where the mass number is the rounded
 * atomic weight from the dataset.
 */

/** How many nucleons (protons + neutrons) the 3D nucleus draws. */
export const MAX_DRAWN_NUCLEONS = 40

/** Camera distance for one atom; the grid grows it (see cameraDistance). */
export const BASE_CAMERA_DISTANCE = 10

/** Grid spacing between two atom centres, in 3D units. */
export const ATOM_SPACING = 3.6

/** Zoom limits for the 3D view (wheel and Zoom buttons). */
export const PHASE2_MIN_ZOOM = 0.5
export const PHASE2_MAX_ZOOM = 3

export interface AtomModel {
  symbol: string
  name: string
  /** Recipe count of this element in the mix (e.g. H is 2 in H2O). */
  count: number
  /** Protons = atomic number. Also the number of electrons. */
  protons: number
  neutrons: number
  /** True when the dataset has no standard atomic weight: the neutron
      count uses the mass number of the longest-lived isotope, so it is
      approximate and the UI says so. */
  neutronApproximate: boolean
  electrons: number
  /** Electrons per shell, from the dataset, e.g. [2, 8, 1]. */
  shells: number[]
  /** Valence (outer-shell) electrons. */
  valence: number
  /** Short electron configuration, e.g. "[Ne] 3s1", from the dataset. */
  configShort: string
  /** Charge shown after the bond finishes, e.g. "Na+", "Cl-", or "". */
  chargeAfter: string
  /** How many nucleons the 3D nucleus actually draws (capped). */
  drawnNucleons: number
  /** Of the drawn nucleons, how many are drawn red (protons). */
  drawnProtons: number
}

/**
 * One atom model, from one dataset element. Nothing is hard-coded
 * per element here: protons, neutrons, electrons and shells all come
 * from the element record passed in.
 */
export function atomModel(el: ElementRecord, count: number, chargeAfter = ''): AtomModel {
  const protons = el.number
  const neutrons = Math.max(0, Math.round(el.atomicMass.value) - el.number)
  const shells = [...el.shells]
  const totalNucleons = protons + neutrons
  const drawnNucleons = Math.min(MAX_DRAWN_NUCLEONS, totalNucleons)
  // Keep the red/grey ratio honest when the nucleus is capped:
  // drawn protons are the same share of the drawn cluster as the
  // real protons are of the real nucleus.
  const drawnProtons =
    totalNucleons === 0 ? 0 : Math.round((drawnNucleons * protons) / totalNucleons)
  return {
    symbol: el.symbol,
    name: el.name,
    count,
    protons,
    neutrons,
    neutronApproximate: el.atomicMass.kind === 'massNumber',
    electrons: protons,
    shells,
    valence: shells[shells.length - 1] ?? 1,
    configShort: el.electronConfigurationShort,
    chargeAfter,
    drawnNucleons,
    drawnProtons,
  }
}

export interface AtomLayout {
  /** Columns in the grid. */
  cols: number
  /** Rows in the grid. */
  rows: number
  /** Centre position of each atom, in grid units (spacing applied
      by the scene). Always centred on (0, 0). */
  positions: { x: number; y: number }[]
}

/**
 * Where 1 to 10 atoms sit on one screen. Pure grid, always centred:
 * 1 atom alone in the middle, 2 side by side, 10 as 4 columns x 3 rows.
 * The camera pulls back as the grid grows (see cameraDistance), so
 * every atom fits — nothing is ever off-screen.
 */
export function layoutAtoms(n: number): AtomLayout {
  if (n <= 0) return { cols: 0, rows: 0, positions: [] }
  if (n === 1) return { cols: 1, rows: 1, positions: [{ x: 0, y: 0 }] }
  const cols = Math.ceil(Math.sqrt(n * 1.6))
  const rows = Math.ceil(n / cols)
  const positions: { x: number; y: number }[] = []
  for (let i = 0; i < n; i++) {
    const col = i % cols
    const row = Math.floor(i / cols)
    positions.push({
      x: (col - (cols - 1) / 2) * ATOM_SPACING,
      y: ((rows - 1) / 2 - row) * ATOM_SPACING,
    })
  }
  return { cols, rows, positions }
}

/** Camera distance that fits a grid of this size on screen. */
export function cameraDistance(layout: AtomLayout): number {
  const span = Math.max(layout.cols, layout.rows)
  return BASE_CAMERA_DISTANCE + Math.max(0, span - 1) * 2.4
}

export interface Phase2Model {
  kind: BondAnimKind
  /** The v3 animation model — kind, donor, acceptor, caption. */
  animation: AnimationModel
  /** One atom model per selected element, in picker order. */
  atoms: AtomModel[]
  /** Grid layout for those atoms. */
  layout: AtomLayout
  /** Plain-English caption under the scene (from buildAnimation). */
  caption: string
  /** Reaction formula, e.g. "Na + Cl → NaCl". */
  formula: string
  productName: string
  isKnown: boolean
  /** Symbol of the electron donor, or null. */
  donorSymbol: string | null
  /** Symbol of the electron acceptor, or null. */
  acceptorSymbol: string | null
  /** Electrons that move donor -> acceptor (ionic only). */
  electronsMoved: number
  /** Shared electron pairs (covalent only). */
  sharedPairs: number
  /** v6: electrons the donor loses, from the reaction engine. */
  electronsLost: number
  /** v6: electrons the acceptor gains, from the reaction engine. */
  electronsGained: number
}

/**
 * Build the whole Phase 2 model from the finished ReactionAnalysis.
 * The bond kind, donor, acceptor and caption come from
 * buildAnimation() — the same source the v3 2D animation used — so
 * the 3D scene, the tables and the simple-words text can never
 * disagree with each other.
 */
export function buildPhase2Model(
  reactants: readonly ReactantEntry[],
  analysis: ReactionAnalysis,
): Phase2Model {
  const animation = buildAnimation(analysis)
  const atoms = reactants.map((r) => {
    const chargeAfter =
      animation.donor?.symbol === r.element.symbol
        ? animation.donor.chargeAfter
        : animation.acceptor?.symbol === r.element.symbol
          ? animation.acceptor.chargeAfter
          : ''
    return atomModel(r.element, r.count, chargeAfter)
  })
  return {
    kind: animation.kind,
    animation,
    atoms,
    layout: layoutAtoms(atoms.length),
    caption: animation.caption,
    formula: analysis.formula,
    productName: analysis.productName,
    isKnown: analysis.isKnown,
    donorSymbol: animation.donor?.symbol ?? null,
    acceptorSymbol: animation.acceptor?.symbol ?? null,
    electronsMoved: animation.electronsMoved,
    sharedPairs: animation.sharedPairs,
    electronsLost: analysis.electronDonor?.electronsLost ?? animation.electronsMoved,
    electronsGained: analysis.electronAcceptor?.electronsGained ?? animation.electronsMoved,
  }
}

/** Zoom in, clamped to the Phase 2 zoom limits. */
export function phase2ZoomIn(zoom: number): number {
  return Math.min(PHASE2_MAX_ZOOM, Math.round((zoom + 0.25) * 100) / 100)
}

/** Zoom out, clamped to the Phase 2 zoom limits. */
export function phase2ZoomOut(zoom: number): number {
  return Math.max(PHASE2_MIN_ZOOM, Math.round((zoom - 0.25) * 100) / 100)
}
