import type { OrbitalShapeId } from './orbitalOccupancy.ts'

/**
 * Pure mathematical functions for real cubic spherical harmonics Y_{l,m}(theta, phi)
 * for s, p, d, and f orbitals. Shell/nucleus layout helpers live in shellLayout.ts and are
 * re-exported below for backwards compatibility.
 *
 * Zero React or Three.js dependencies so every mathematical invariant is unit-testable in Node/Vitest.
 */

/**
 * Peak amplitude normalization constants for the unnormalized real cubic harmonics below,
 * ensuring max |Y(theta, phi)| = 1.0 for every orbital so lobe sizes remain consistent and readable.
 */
const SHAPE_PEAK: Readonly<Record<OrbitalShapeId, number>> = {
  s: 1,
  px: 1,
  py: 1,
  pz: 1,
  // |sin^2(t) * sin(2p)| max = 1
  dxy: 1,
  // |sin(t)*cos(t)*sin(p)| max = 0.5
  dyz: 0.5,
  dzx: 0.5,
  // |sin^2(t)*cos(2p)| max = 1
  'dx2-y2': 1,
  // |3*cos^2(t) - 1| max = 2 at poles
  dz2: 2,
  // |5*cos^3(t) - 3*cos(t)| max = 2 at poles
  fz3: 2,
  // |sin(t)*(5*cos^2(t) - 1)*cos(p)| max at cos^2(t)=11/15 -> 16/(3*sqrt(15)) ≈ 1.37706
  fxz2: 16 / (3 * Math.sqrt(15)),
  fyz2: 16 / (3 * Math.sqrt(15)),
  // |sin^2(t)*cos(t)*cos(2p)| max at cos(t)=1/sqrt(3) -> 2/(3*sqrt(3)) ≈ 0.3849
  'fz(x2-y2)': 2 / (3 * Math.sqrt(3)),
  // |x*y*z| on unit sphere max at (1/sqrt(3))^3 = 1/(3*sqrt(3)) ≈ 0.19245
  fxyz: 1 / (3 * Math.sqrt(3)),
  // |sin^3(t)*cos(3p)| max = 1
  'fx(x2-3y2)': 1,
  'fy(3x2-y2)': 1,
}

/**
 * Evaluates the normalized real angular spherical harmonic Y(theta, phi) in [-1, 1],
 * where theta in [0, pi] is polar angle from +Z (chemists' quantization axis, mapped to +Y in Three.js)
 * and phi in [0, 2*pi] is azimuthal angle in the XY plane.
 *
 * The SIGN of the returned value represents wavefunction phase (+ or -), NEVER electrical charge.
 * The MAGNITUDE |Y| gives the angular lobe envelope; |Y|^2 is proportional to angular probability density.
 */
export function evaluateRealSphericalHarmonic(shape: OrbitalShapeId, theta: number, phi: number): number {
  const sinT = Math.sin(theta)
  const cosT = Math.cos(theta)
  const sinP = Math.sin(phi)
  const cosP = Math.cos(phi)

  // Unit Cartesian direction (chemistry convention: z is polar axis)
  const x = sinT * cosP
  const y = sinT * sinP
  const z = cosT

  let raw: number
  switch (shape) {
    case 's':
      raw = 1
      break
    case 'px':
      raw = x
      break
    case 'py':
      raw = y
      break
    case 'pz':
      raw = z
      break
    case 'dxy':
      raw = sinT * sinT * Math.sin(2 * phi)
      break
    case 'dyz':
      raw = y * z
      break
    case 'dzx':
      raw = z * x
      break
    case 'dx2-y2':
      raw = sinT * sinT * Math.cos(2 * phi)
      break
    case 'dz2':
      raw = 3 * cosT * cosT - 1
      break
    case 'fz3':
      raw = z * (5 * z * z - 3)
      break
    case 'fxz2':
      raw = x * (5 * z * z - 1)
      break
    case 'fyz2':
      raw = y * (5 * z * z - 1)
      break
    case 'fz(x2-y2)':
      raw = z * (x * x - y * y)
      break
    case 'fxyz':
      raw = x * y * z
      break
    case 'fx(x2-3y2)':
      raw = sinT * sinT * sinT * Math.cos(3 * phi)
      break
    case 'fy(3x2-y2)':
      raw = sinT * sinT * sinT * Math.sin(3 * phi)
      break
  }

  return raw / SHAPE_PEAK[shape]
}

const SHAPE_L: Readonly<Record<OrbitalShapeId, number>> = {
  s: 0,
  px: 1,
  py: 1,
  pz: 1,
  dxy: 2,
  dyz: 2,
  dzx: 2,
  'dx2-y2': 2,
  dz2: 2,
  fz3: 3,
  fxz2: 3,
  fyz2: 3,
  'fz(x2-y2)': 3,
  fxyz: 3,
  'fx(x2-3y2)': 3,
  'fy(3x2-y2)': 3,
}

export function angularQuantumNumber(shape: OrbitalShapeId): number {
  return SHAPE_L[shape]
}

/**
 * Evaluates the generalized Laguerre polynomial L_k^alpha(x) using the exact three-term recurrence.
 */
function associatedLaguerre(k: number, alpha: number, x: number): number {
  if (k <= 0) return 1
  if (k === 1) return 1 + alpha - x
  let lPrev = 1
  let lCurr = 1 + alpha - x
  for (let j = 1; j < k; j++) {
    const lNext = ((2 * j + 1 + alpha - x) * lCurr - (j + alpha) * lPrev) / (j + 1)
    lPrev = lCurr
    lCurr = lNext
  }
  return lCurr
}

/**
 * Evaluates the unnormalized signed hydrogenic radial wavefunction R_{n,l}(r) (with r in Bohr radii a_0).
 * Captures the exact n - l - 1 spherical radial nodes (e.g. 2s node at r = 2, 3s nodes at 3 +/- sqrt(3)).
 */
export function evaluateHydrogenicRadial(n: number, l: number, rBohr: number): number {
  const safeN = Math.max(l + 1, Math.min(7, n))
  const rho = (2 * rBohr) / safeN
  const k = safeN - l - 1
  return Math.pow(rho, l) * Math.exp(-rho * 0.5) * associatedLaguerre(k, 2 * l + 1, rho)
}

/**
 * Outer radial integration / visualization bound in Bohr radii a_0 covering >99% of hydrogenic |psi|^2.
 */
export function hydrogenicRadialExtent(n: number): number {
  const safeN = Math.max(1, Math.min(7, n))
  return safeN * safeN * 2.35 + 4
}

export {
  computeNucleusLayout,
  computeShellLayout,
  evaluateShellElectronPosition,
  evaluateShellElectronPositionInto,
  orbitalVisualScale,
  type AtomShellLayout,
  type MutableVec3,
  type NucleonPlacement,
  type NucleusLayout,
  type ShellRingLayout,
  type Vec3,
} from './shellLayout.ts'
