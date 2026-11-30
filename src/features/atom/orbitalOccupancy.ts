import type { Subshell, SubshellLetter } from '../../domain/electronConfiguration.ts'
import type { AtomModel } from './atomModel.ts'

/** Principal shell letter names for n = 1..7. */
export const SHELL_LETTERS = ['K', 'L', 'M', 'N', 'O', 'P', 'Q'] as const

export type OrbitalShapeId =
  | 's'
  | 'px'
  | 'py'
  | 'pz'
  | 'dxy'
  | 'dyz'
  | 'dzx'
  | 'dx2-y2'
  | 'dz2'
  | 'fz3'
  | 'fxz2'
  | 'fyz2'
  | 'fz(x2-y2)'
  | 'fxyz'
  | 'fx(x2-3y2)'
  | 'fy(3x2-y2)'

export interface OrbitalDescriptor {
  id: OrbitalShapeId
  /** Readable chemical notation for plain-text contexts, e.g. "px", "dx²−y²", "fz³". */
  label: string
  /** Semantic subscript rendered inside HTML <sub> elements, e.g. "z", "x²−y²", "z³". */
  subscript: string
  /** Plain-text accessible name for screen readers. */
  ariaLabel: string
}

export const ORBITALS_BY_LETTER: Readonly<Record<SubshellLetter, readonly OrbitalDescriptor[]>> = {
  s: [{ id: 's', label: 's', subscript: '', ariaLabel: 's orbital' }],
  p: [
    { id: 'px', label: 'px', subscript: 'x', ariaLabel: 'p x orbital' },
    { id: 'py', label: 'py', subscript: 'y', ariaLabel: 'p y orbital' },
    { id: 'pz', label: 'pz', subscript: 'z', ariaLabel: 'p z orbital' },
  ],
  d: [
    { id: 'dxy', label: 'dxy', subscript: 'xy', ariaLabel: 'd x y orbital' },
    { id: 'dyz', label: 'dyz', subscript: 'yz', ariaLabel: 'd y z orbital' },
    { id: 'dzx', label: 'dzx', subscript: 'zx', ariaLabel: 'd z x orbital' },
    { id: 'dx2-y2', label: 'dx\u00B2\u2212y\u00B2', subscript: 'x\u00B2\u2212y\u00B2', ariaLabel: 'd x squared minus y squared orbital' },
    { id: 'dz2', label: 'dz\u00B2', subscript: 'z\u00B2', ariaLabel: 'd z squared orbital' },
  ],
  f: [
    { id: 'fz3', label: 'fz\u00B3', subscript: 'z\u00B3', ariaLabel: 'f z cubed orbital' },
    { id: 'fxz2', label: 'fxz\u00B2', subscript: 'xz\u00B2', ariaLabel: 'f x z squared orbital' },
    { id: 'fyz2', label: 'fyz\u00B2', subscript: 'yz\u00B2', ariaLabel: 'f y z squared orbital' },
    { id: 'fz(x2-y2)', label: 'fz(x\u00B2\u2212y\u00B2)', subscript: 'z(x\u00B2\u2212y\u00B2)', ariaLabel: 'f z times x squared minus y squared orbital' },
    { id: 'fxyz', label: 'fxyz', subscript: 'xyz', ariaLabel: 'f x y z orbital' },
    { id: 'fx(x2-3y2)', label: 'fx(x\u00B2\u22123y\u00B2)', subscript: 'x(x\u00B2\u22123y\u00B2)', ariaLabel: 'f x times x squared minus 3 y squared orbital' },
    { id: 'fy(3x2-y2)', label: 'fy(3x\u00B2\u2212y\u00B2)', subscript: 'y(3x\u00B2\u2212y\u00B2)', ariaLabel: 'f y times 3 x squared minus y squared orbital' },
  ],
}

export const ORBITAL_FAMILY_INFO: Readonly<
  Record<SubshellLetter, { typeLabel: string; summary: string }>
> = {
  s: {
    typeLabel: 's-orbital (l = 0, spherical)',
    summary:
      'One spherically symmetric orbital per subshell (max 2 electrons). Probability density depends only on distance from the nucleus, not direction.',
  },
  p: {
    typeLabel: 'p-orbitals (l = 1, directional dumbbell)',
    summary:
      'Three mutually perpendicular two-lobed orbitals (px, py, pz; max 6 electrons) separated by a nodal plane through the nucleus.',
  },
  d: {
    typeLabel: 'd-orbitals (l = 2, cloverleaf & ring-lobe)',
    summary:
      'Five orbitals per subshell (max 10 electrons): four four-lobed cloverleaf shapes and dz\u00B2 with two axial lobes plus an equatorial torus.',
  },
  f: {
    typeLabel: 'f-orbitals (l = 3, multi-lobed)',
    summary:
      'Seven real cubic-harmonic orbitals per subshell (max 14 electrons) with three nodal surfaces and complex multi-lobed angular symmetry.',
  },
}

export type Spin = 'up' | 'down'

export interface OrbitalSlot {
  id: OrbitalShapeId
  label: string
  subscript: string
  ariaLabel: string
  /** Spins occupying this single orbital: [], ['up'], or ['up', 'down'] (Pauli exclusion + Hund's rule). */
  spins: readonly Spin[]
  electrons: 0 | 1 | 2
}

export interface SubshellOccupancy {
  /** Compact identifier such as "1s", "2p", "3d", "5f". */
  id: string
  n: number
  letter: SubshellLetter
  l: number
  electrons: number
  orbitalCount: number
  capacity: number
  unpairedElectrons: number
  orbitals: readonly OrbitalSlot[]
}

/**
 * Distributes a subshell's electrons across its (2l + 1) degenerate orbitals
 * according to Pauli's exclusion principle (at most 2 opposite-spin electrons per orbital)
 * and Hund's rule of maximum multiplicity (orbitals fill singly with parallel spin before pairing).
 *
 * Pure calculation: no React, no Three.js.
 */
export function buildSubshellOccupancy(subshell: Subshell): SubshellOccupancy {
  const descriptors = ORBITALS_BY_LETTER[subshell.letter]
  const expectedOrbitals = 2 * subshell.l + 1
  if (descriptors.length !== expectedOrbitals || subshell.orbitals !== expectedOrbitals) {
    throw new RangeError(`Subshell ${subshell.n}${subshell.letter} has inconsistent orbital count`)
  }
  const capacity = 2 * expectedOrbitals
  if (!Number.isInteger(subshell.electrons) || subshell.electrons < 0 || subshell.electrons > capacity) {
    throw new RangeError(
      `Subshell ${subshell.n}${subshell.letter} electron count ${subshell.electrons} is outside 0..${capacity}`,
    )
  }

  const spinsPerOrbital: Spin[][] = descriptors.map(() => [])
  // Pass 1 (Hund's rule): place one spin-up electron in each orbital before pairing.
  const firstPass = Math.min(subshell.electrons, expectedOrbitals)
  for (let i = 0; i < firstPass; i++) {
    spinsPerOrbital[i]!.push('up')
  }
  // Pass 2 (Pauli exclusion): pair remaining electrons with opposite spin.
  const secondPass = Math.max(0, subshell.electrons - expectedOrbitals)
  for (let i = 0; i < secondPass; i++) {
    spinsPerOrbital[i]!.push('down')
  }

  const orbitals: OrbitalSlot[] = descriptors.map((desc, idx) => {
    const spins = spinsPerOrbital[idx]!
    return {
      id: desc.id,
      label: desc.label,
      subscript: desc.subscript,
      ariaLabel: desc.ariaLabel,
      spins,
      electrons: spins.length as 0 | 1 | 2,
    }
  })

  const unpairedElectrons = orbitals.filter((o) => o.electrons === 1).length

  return {
    id: `${subshell.n}${subshell.letter}`,
    n: subshell.n,
    letter: subshell.letter,
    l: subshell.l,
    electrons: subshell.electrons,
    orbitalCount: expectedOrbitals,
    capacity,
    unpairedElectrons,
    orbitals,
  }
}

/**
 * Builds orbital occupancies for all occupied subshells in an AtomModel.
 * Returns null when `model.subshells` is null (e.g. ions, where validated subshell configurations are not available).
 */
export function buildAtomOrbitals(model: AtomModel): readonly SubshellOccupancy[] | null {
  if (!model.subshells) return null
  return model.subshells.map(buildSubshellOccupancy)
}

/**
 * Selects the default subshell to showcase when switching into Orbital mode:
 * prefers the last (highest-energy / valence) occupied subshell in the neutral configuration.
 */
export function defaultSubshellId(subshells: readonly SubshellOccupancy[]): string | null {
  return subshells[subshells.length - 1]?.id ?? null
}

/** Returns the shell letter ("K".."Q") for a 1-based principal quantum number n. */
export function shellLetter(n: number): string {
  return SHELL_LETTERS[n - 1] ?? `n=${n}`
}
