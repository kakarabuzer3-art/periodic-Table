import type { AtomModel, Phase2Model } from './phase2.ts'

/**
 * Reaction Lab Phase 2 (v6.2) — view methods, pure logic.
 * No React, no DOM, no Three.js, no invented chemistry.
 *
 * One atom can be SEEN four honest ways. The chemistry is the same
 * in every view — only the drawing changes:
 *
 *   Bohr       — rings with electrons on them (the view since v5).
 *                Best for counting electrons and shells.
 *   Orbital    — the real quantum shapes: s is a ball, p is a
 *                dumbbell. Best for seeing WHERE an electron is
 *                likely to be, not on which track it runs.
 *   Cloud      — a soft blur with speckles. Best for the truth that
 *                an electron has no fixed track: denser blur means
 *                more likely to find it there.
 *   Lewis Dots — the outer electrons as dots around the atom. Best
 *                for seeing at a glance who gives, who takes, and
 *                whose outer shell is full.
 *
 * Research (see README.md): the Bohr model "overly simplifies the
 * path of electrons" (RMIT) — real electrons live in orbitals,
 * "regions of space where they are likely to be found", s = sphere,
 * p = dumbbell (LivePhysics, Khan Academy). A Lewis dot diagram
 * "uses dots around the symbol of the element. The number of dots
 * equals the number of valence electrons" (LibreTexts), and for ions
 * the dots are fewer (cation) or more (anion) than the neutral atom.
 *
 * Honest limits, said on screen: the orbital shapes are stylised
 * (a ball for s, three dumbbells for p) — real orbital surfaces come
 * from the Schrödinger equation and have nodes the lab does not
 * draw. d and f shapes are not drawn in this simple view. The cloud
 * is a picture of probability, not a fog made of matter.
 */

/** One way of seeing the atoms. */
export type Phase2ViewMethod = 'bohr' | 'orbital' | 'cloud' | 'dots'

export const PHASE2_VIEW_METHODS: readonly Phase2ViewMethod[] = ['bohr', 'orbital', 'cloud', 'dots']

export interface ViewMethodMeta {
  id: Phase2ViewMethod
  label: string
  /** One line, plain English, shown in the View selector. */
  simple: string
}

export const PHASE2_VIEW_METHOD_META: readonly ViewMethodMeta[] = [
  { id: 'bohr', label: 'Bohr', simple: 'rings and dots' },
  { id: 'orbital', label: 'Orbital', simple: 's ball, p dumbbell' },
  { id: 'cloud', label: 'Cloud', simple: 'blur — where it may be' },
  { id: 'dots', label: 'Lewis Dots', simple: 'dots around the atom' },
]

/** Bohr is the default, so nothing changes for anyone who used v6.1. */
export const DEFAULT_VIEW_METHOD: Phase2ViewMethod = 'bohr'

/** True for one of the four method ids, false for anything else. */
export function isViewMethod(value: string): value is Phase2ViewMethod {
  return (PHASE2_VIEW_METHODS as readonly string[]).includes(value)
}

/** The short label for a method, e.g. "Orbital". */
export function viewMethodLabel(id: Phase2ViewMethod): string {
  return PHASE2_VIEW_METHOD_META.find((m) => m.id === id)?.label ?? 'Bohr'
}

/**
 * One short line naming the current view, for the "What am I looking
 * at?" hint. It always says what the picture IS, so a beginner is
 * never left guessing which drawing they are looking at.
 */
export function viewMethodLine(id: Phase2ViewMethod): string {
  if (id === 'orbital') return 'View: Orbital — the green ball is s, the blue dumbbells are p.'
  if (id === 'cloud')
    return 'View: Cloud — blur shows where an electron is likely to be, not a fixed track.'
  if (id === 'dots') return 'View: Lewis Dots — each dot is one outer electron.'
  return 'View: Bohr — rings with electrons on them.'
}

/* ------------------------------------------------------------------ */
/* Outer subshells — s and p counts for the Orbital view.              */
/* Parsed from the dataset's electronConfigurationShort, e.g. Na       */
/* "[Ne] 3s1", Cl "[Ne] 3s2 3p5", O "[He] 2s2 2p4". Nothing is typed   */
/* in by hand: the string comes from the element record.               */
/* ------------------------------------------------------------------ */

export interface OuterSubshell {
  /** Shell number, e.g. 3 for Na. */
  shell: number
  type: 's' | 'p' | 'd' | 'f'
  electrons: number
}

/**
 * The subshells of the OUTERMOST shell only. For Fe "[Ar] 3d6 4s2"
 * that is just 4s2 — the 3d electrons sit in a lower shell, so the
 * simple orbital view does not draw them (see orbitalShapes).
 */
export function outerSubshells(configShort: string): OuterSubshell[] {
  const all: OuterSubshell[] = []
  const re = /(\d)([spdf])(\d+)/g
  let m: RegExpExecArray | null
  while ((m = re.exec(configShort)) !== null) {
    all.push({ shell: Number(m[1]), type: m[2] as OuterSubshell['type'], electrons: Number(m[3]) })
  }
  if (all.length === 0) return []
  const maxShell = Math.max(...all.map((s) => s.shell))
  return all.filter((s) => s.shell === maxShell)
}

/** Short summary for the aside, e.g. "3s2 · 3p5". Empty when unknown. */
export function outerSubshellSummary(configShort: string): string {
  return outerSubshells(configShort)
    .map((s) => `${s.shell}${s.type}${s.electrons}`)
    .join(' · ')
}

export interface OrbitalShapes {
  /** Electrons in the outer s orbital (0, 1 or 2). */
  sElectrons: number
  /** Electrons in the outer p orbitals (0 to 6). */
  pElectrons: number
  /** True when the configuration has d or f electrons anywhere —
      those shapes are not drawn in this simple view. */
  hasDOrF: boolean
  /** Short summary, e.g. "3s2 · 3p5". */
  summary: string
}

/**
 * What the Orbital view draws for one atom: a green ball when the
 * outer shell has s electrons, blue dumbbells when it has p
 * electrons. d and f are reported but not drawn — the lab says so
 * on screen instead of faking a shape.
 */
export function orbitalShapes(configShort: string): OrbitalShapes {
  const subs = outerSubshells(configShort)
  const sElectrons = subs.find((s) => s.type === 's')?.electrons ?? 0
  const pElectrons = subs.find((s) => s.type === 'p')?.electrons ?? 0
  const hasDOrF = /[df]\d/.test(configShort)
  return { sElectrons, pElectrons, hasDOrF, summary: outerSubshellSummary(configShort) }
}

/* ------------------------------------------------------------------ */
/* Lewis dots — the outer electrons as dots around the atom.           */
/* The count is the AFTER-reaction count, because the lab shows the    */
/* finished reaction (Na+ / Cl- are already named on screen): in      */
/* NaCl, Na gave its 1 dot away (0 dots left) and Cl took it (8       */
/* dots, a full outer shell). That is exactly how Lewis diagrams      */
/* show ions — fewer dots for a cation, more for an anion.             */
/* ------------------------------------------------------------------ */

export interface LewisDot {
  /** Angle around the atom, radians (0 = right, up is positive). */
  angle: number
  /** Unit-circle position, multiplied by the dot radius by the scene. */
  x: number
  y: number
  /** True when this dot sits next to another one (a pair). */
  paired: boolean
}

/**
 * Where the dots sit: one per side first (right, top, left,
 * bottom), then each extra dot pairs up next to one of the first
 * four, 30° to the side. Never more than 8 — a Lewis diagram never
 * has more than eight dots.
 */
export function lewisDotPositions(count: number): LewisDot[] {
  const n = Math.max(0, Math.min(8, count))
  const list: LewisDot[] = []
  for (let i = 0; i < n; i++) {
    const angle = (i % 4) * (Math.PI / 2) + (i >= 4 ? Math.PI / 6 : 0)
    list.push({ angle, x: Math.cos(angle), y: Math.sin(angle), paired: i >= 4 })
  }
  return list
}

/**
 * How many dots this atom shows in the Dots view. Ionic: the donor
 * loses its electrons (Na 1 − 1 = 0), the acceptor gains them
 * (Cl 7 + 1 = 8, capped at 8). Everything else: the valence count.
 */
export function lewisDotCount(atom: AtomModel, model: Phase2Model): number {
  if (model.kind === 'ionic' && atom.symbol === model.donorSymbol) {
    return Math.max(0, atom.valence - Math.max(1, model.electronsLost))
  }
  if (model.kind === 'ionic' && atom.symbol === model.acceptorSymbol) {
    return Math.min(8, atom.valence + Math.max(1, model.electronsGained))
  }
  return Math.min(8, atom.valence)
}

/** Plain-English line for the aside in Dots view, e.g. "Cl has 8 dots — it took 1, now its outer shell is full." */
export function lewisDotLabel(atom: AtomModel, model: Phase2Model): string {
  const n = lewisDotCount(atom, model)
  const dots = `${n} dot${n === 1 ? '' : 's'}`
  if (model.kind === 'ionic' && atom.symbol === model.donorSymbol) {
    const lost = Math.max(1, model.electronsLost)
    return `${atom.symbol} has ${dots} — it gave ${lost} away.`
  }
  if (model.kind === 'ionic' && atom.symbol === model.acceptorSymbol) {
    const gained = Math.max(1, model.electronsGained)
    return n >= 8
      ? `${atom.symbol} has ${dots} — it took ${gained}, now its outer shell is full.`
      : `${atom.symbol} has ${dots} — it took ${gained}.`
  }
  if (model.kind === 'covalent' && (atom.symbol === model.donorSymbol || atom.symbol === model.acceptorSymbol)) {
    return `${atom.symbol} has ${dots} — a pair is shared in the middle.`
  }
  if (model.kind === 'metallic') {
    return `${atom.symbol} has ${dots} — they drift in the shared sea.`
  }
  return `${atom.symbol} has ${dots}.`
}

/* ------------------------------------------------------------------ */
/* Electron cloud — one soft ball per shell, denser near the nucleus,  */
/* plus deterministic speckle dots inside the outer ball. The dots    */
/* are where an electron COULD be at any moment (textbook dot-density */
/* plots); denser = more likely. Positions use a golden-angle spiral, */
/* so they are the same on every render — no random numbers.           */
/* ------------------------------------------------------------------ */

export interface CloudLayer {
  shell: number
  /** Ball radius, in the same units as the Bohr rings. */
  radius: number
  /** Opacity: denser (more likely) near the nucleus. */
  opacity: number
}

export function cloudLayers(atom: AtomModel): CloudLayer[] {
  return atom.shells.map((_, shell) => ({
    shell,
    radius: 1.15 + shell * 0.75,
    opacity: Math.max(0.08, 0.24 - shell * 0.05),
  }))
}

export interface Speckle {
  x: number
  y: number
  z: number
}

/**
 * Deterministic points spread through a unit ball (golden-angle
 * spiral, radius grows with the cube root so the ball is filled
 * evenly, not just shelled). Two calls with the same count return
 * the same points.
 */
export function cloudSpeckles(count: number): Speckle[] {
  const golden = Math.PI * (3 - Math.sqrt(5))
  const list: Speckle[] = []
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / Math.max(1, count)
    const r = Math.cbrt(t)
    const phi = Math.acos(1 - 2 * t)
    const theta = golden * i
    list.push({
      x: r * Math.sin(phi) * Math.cos(theta),
      y: r * Math.sin(phi) * Math.sin(theta),
      z: r * Math.cos(phi),
    })
  }
  return list
}
