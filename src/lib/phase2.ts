import type { ElementRecord } from '../domain/schema.ts'
import type { ReactionAnalysis, ReactantEntry } from './reactionEngine.ts'
import { buildAnimation, type AnimationModel, type BondAnimKind } from './reactionLab.ts'

/**
 * Reaction Lab Phase 2 (v5) — full-screen 3D lab, pure logic.
 * No React, no DOM, no Three.js, no invented chemistry.
 *
 * v6.1 — SLOW ZOOM. The zoom step is now 0.05 (Slow, default) or
 * 0.1 (Normal) per click/notch instead of the old 0.25, the wheel
 * applies one step per notch (see consumeWheelNotches), the range
 * is clamped to 0.75x–2x, and the scene glides to the target zoom
 * (smoothZoomTowards) instead of jumping. Drag rotate is unchanged.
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

/**
 * Zoom limits for the 3D view (wheel and Zoom buttons).
 *
 * v6.1 — SLOW ZOOM. v6 was 0.5x–3x with a 0.25 step, and the wheel
 * applied that step on EVERY wheel event, so one notch could jump
 * the zoom by ~0.75–1.25 and one trackpad swipe could hit max zoom.
 * The range is now tighter (0.75x–2x) so the camera can never fly
 * inside the atoms or drift so far away that they vanish, and the
 * step is much smaller (see below).
 */
export const PHASE2_MIN_ZOOM = 0.75
export const PHASE2_MAX_ZOOM = 2

/** How fast the zoom moves. Slow is the default in the toolbar. */
export type Phase2ZoomSpeed = 'slow' | 'normal'

/** Zoom change per button click / per wheel notch, Normal speed. */
export const PHASE2_ZOOM_STEP_NORMAL = 0.1

/** Zoom change per button click / per wheel notch, Slow speed.
    A quarter of the old v6 step (0.25), half of Normal. */
export const PHASE2_ZOOM_STEP_SLOW = 0.05

/** The old v6 step, kept here so tests can prove v6.1 is slower. */
export const PHASE2_ZOOM_STEP_V6 = 0.25

/** Wheel deltaY units that make one notch (browsers report ~100
    per mouse-wheel notch; trackpads report many small deltas). */
export const PHASE2_WHEEL_NOTCH_DELTA = 100

/**
 * How much of the gap to the target zoom the camera closes each
 * frame (damping). 0.12 means the camera glides to the new zoom
 * instead of jumping straight to it — the same idea as
 * OrbitControls' dampingFactor. Smaller = slower, smoother glide.
 */
export const PHASE2_ZOOM_SMOOTHING = 0.12

/** The zoom step for a speed setting. Slow is smaller than Normal. */
export function zoomStepForSpeed(speed: Phase2ZoomSpeed): number {
  return speed === 'slow' ? PHASE2_ZOOM_STEP_SLOW : PHASE2_ZOOM_STEP_NORMAL
}

/**
 * How many whole wheel notches are inside an accumulated deltaY,
 * and what is left over. The shell collects wheel deltaY into an
 * accumulator and calls this, so one mouse-wheel notch moves the
 * zoom by exactly one step — not one step per wheel event (v6
 * applied the step on every event, and one notch fires 3–5 events).
 */
export function consumeWheelNotches(accumulatedDeltaY: number): {
  steps: number
  rest: number
} {
  const steps = Math.trunc(accumulatedDeltaY / PHASE2_WHEEL_NOTCH_DELTA)
  return { steps, rest: accumulatedDeltaY - steps * PHASE2_WHEEL_NOTCH_DELTA }
}

/** Move the target zoom toward a new value, smoothly (damping).
    Pure: given the zoom the camera is at now and the target zoom,
    return where the camera should be next frame. */
export function smoothZoomTowards(currentZoom: number, targetZoom: number): number {
  const next = currentZoom + (targetZoom - currentZoom) * PHASE2_ZOOM_SMOOTHING
  // Snap when close, so the camera settles instead of creeping forever.
  if (Math.abs(targetZoom - next) < 0.001) return targetZoom
  return Math.round(next * 10000) / 10000
}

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
/** Mass number of the most abundant natural isotope per Z (from the bundled
 * isotope dataset; longest-lived where none is stable). Neutrons must come
 * from one chosen isotope, never a rounded average weight — that drew
 * radioactive Br-80/Cu-64 instead of natural Br-79/Cu-63. */
export const MOST_ABUNDANT_MASS_NUMBER: readonly number[] = [1,4,7,9,11,12,14,16,19,20,23,24,27,28,31,32,35,40,39,40,45,48,51,52,55,56,59,58,63,64,69,74,75,80,79,84,85,88,89,90,93,98,97,102,103,106,107,114,115,120,121,130,127,132,133,138,139,140,141,142,145,152,153,158,159,164,165,166,169,174,175,180,181,184,187,192,193,195,197,202,205,208,209,209,210,222,223,228,227,232,231,238,235,238,241,243,249,251,252,257,258,259,266,267,268,269,270,269,277,282,282,285,286,290,290,293,294,295]

export function atomModel(el: ElementRecord, count: number, chargeAfter = ''): AtomModel {
  const protons = el.number
  const massNumber = MOST_ABUNDANT_MASS_NUMBER[el.number - 1] ?? Math.round(el.atomicMass.value)
  const neutrons = Math.max(0, massNumber - el.number)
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
    // Highest occupied shell count; for Pd that is 18 (4s2 4p6 4d10) —
    // the UI must not call that valence, see Phase2FullScreen wording.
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

/**
 * Zoom in, clamped to the Phase 2 zoom limits.
 * v6.1: the step defaults to Normal (0.1) — less than half the old
 * v6 step (0.25). Pass PHASE2_ZOOM_STEP_SLOW (0.05) for Slow.
 * The step is the TARGET zoom; the scene glides to it (damping).
 */
export function phase2ZoomIn(zoom: number, step: number = PHASE2_ZOOM_STEP_NORMAL): number {
  return Math.min(PHASE2_MAX_ZOOM, Math.round((zoom + step) * 100) / 100)
}

/**
 * Zoom out, clamped to the Phase 2 zoom limits.
 * v6.1: same smaller step as zoom in (see above).
 */
export function phase2ZoomOut(zoom: number, step: number = PHASE2_ZOOM_STEP_NORMAL): number {
  return Math.max(PHASE2_MIN_ZOOM, Math.round((zoom - step) * 100) / 100)
}
