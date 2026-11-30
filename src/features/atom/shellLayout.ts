/**
 * Pure mathematical functions for deterministic 3D educational shell layouts and nucleon packing.
 * Isolated from spherical-harmonic orbital geometry so Shell Model never pulls in Orbital math chunks.
 * Zero React or Three.js dependencies.
 */

export interface Vec3 {
  readonly x: number
  readonly y: number
  readonly z: number
}

export interface MutableVec3 {
  x: number
  y: number
  z: number
}

export interface NucleonPlacement {
  readonly kind: 'proton' | 'neutron'
  readonly position: Vec3
}

export interface NucleusLayout {
  readonly nucleons: readonly NucleonPlacement[]
  readonly nucleonRadius: number
  readonly boundingRadius: number
}

export interface ShellRingLayout {
  /** 1-based principal quantum number n. */
  readonly n: number
  readonly radius: number
  /** Euler tilt angles (radians) for clean 3D spatial separation of educational rings. */
  readonly tiltX: number
  readonly tiltY: number
  /** Precomputed sin/cos of tilt angles to avoid redundant trig in animation frames. */
  readonly cosX: number
  readonly sinX: number
  readonly cosY: number
  readonly sinY: number
  /** Number of electrons assigned to this shell (strictly from AtomModel.shells). */
  readonly electronCount: number
  /** Deterministic initial angular offset (radians) at t = 0. */
  readonly phaseOffset: number
  /** Smooth illustrative angular velocity (radians/sec) for optional Bohr-style animation. */
  readonly angularVelocity: number
  readonly electrons: readonly Vec3[]
}

export interface AtomShellLayout {
  readonly nucleus: NucleusLayout
  readonly shells: readonly ShellRingLayout[]
  /** Suggested camera distance to comfortably frame the outermost shell. */
  readonly boundingRadius: number
}

/**
 * Simplified educational radial scale factor by principal quantum number n (1..7).
 * Keeps higher-n orbitals noticeably larger while fitting comfortably in the viewport.
 */
export function orbitalVisualScale(n: number): number {
  const clamped = Math.max(1, Math.min(7, n))
  return 1.35 + (clamped - 1) * 0.22
}

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

/**
 * Deterministic compact 3D nucleon cluster arrangement.
 * Uses concentric Fibonacci-packed shells so nuclei from H-1 (1 nucleon) to Og-294 (294 nucleons)
 * form a tight, smooth, jitter-free spherical cluster with evenly intermingled protons and neutrons.
 *
 * This is a visual arrangement only — it does NOT claim fixed known nucleon coordinates.
 */
export function computeNucleusLayout(protons: number, neutrons: number): NucleusLayout {
  const total = protons + neutrons
  const nucleonRadius = total <= 4 ? 0.24 : total <= 40 ? 0.19 : total <= 120 ? 0.155 : 0.135

  if (total === 0) {
    return { nucleons: [], nucleonRadius, boundingRadius: nucleonRadius }
  }

  // Deterministic interleaving of protons and neutrons using an exact integer Bresenham accumulator.
  const kinds: ('proton' | 'neutron')[] = []
  let pAcc = 0
  let pPlaced = 0
  let nPlaced = 0
  for (let i = 0; i < total; i++) {
    pAcc += protons
    if (pAcc >= total && pPlaced < protons) {
      pAcc -= total
      kinds.push('proton')
      pPlaced++
    } else if (nPlaced < neutrons) {
      kinds.push('neutron')
      nPlaced++
    } else {
      kinds.push('proton')
      pPlaced++
    }
  }

  const positions: Vec3[] = []
  if (total === 1) {
    positions.push({ x: 0, y: 0, z: 0 })
  } else if (total === 2) {
    const d = nucleonRadius * 0.92
    positions.push({ x: -d, y: 0, z: 0 }, { x: d, y: 0, z: 0 })
  } else if (total === 3) {
    const d = nucleonRadius * 1.05
    for (let i = 0; i < 3; i++) {
      const a = (i * 2 * Math.PI) / 3
      positions.push({ x: d * Math.cos(a), y: d * Math.sin(a), z: 0 })
    }
  } else if (total === 4) {
    const d = nucleonRadius * 1.15
    const s = d / Math.sqrt(3)
    positions.push(
      { x: s, y: s, z: s },
      { x: s, y: -s, z: -s },
      { x: -s, y: s, z: -s },
      { x: -s, y: -s, z: s },
    )
  } else {
    const packingRadius = nucleonRadius * 1.24 * Math.cbrt(total)
    for (let i = 0; i < total; i++) {
      const frac = (i + 0.5) / total
      const r = packingRadius * Math.cbrt(frac)
      const y = 1 - 2 * frac
      const ringR = Math.sqrt(Math.max(0, 1 - y * y))
      const theta = GOLDEN_ANGLE * i
      positions.push({
        x: r * Math.cos(theta) * ringR,
        y: r * y,
        z: r * Math.sin(theta) * ringR,
      })
    }
  }

  const nucleons: NucleonPlacement[] = positions.map((position, i) => ({
    kind: kinds[i]!,
    position,
  }))

  let maxDist = 0
  for (const p of positions) {
    const d = Math.hypot(p.x, p.y, p.z)
    if (d > maxDist) maxDist = d
  }

  return {
    nucleons,
    nucleonRadius,
    boundingRadius: maxDist + nucleonRadius,
  }
}

type ShellKinematicsInput = Pick<
  ShellRingLayout,
  'radius' | 'tiltX' | 'tiltY' | 'electronCount' | 'phaseOffset' | 'angularVelocity'
> &
  Partial<Pick<ShellRingLayout, 'cosX' | 'sinX' | 'cosY' | 'sinY'>>

/**
 * Allocation-free evaluator writing a single electron's 3D position directly into `out`.
 * Used inside the per-frame ShellModel3D animation loop to prevent GC churn on heavy elements.
 */
export function evaluateShellElectronPositionInto(
  shell: ShellKinematicsInput,
  electronIndex: number,
  elapsedSeconds: number,
  out: MutableVec3,
): MutableVec3 {
  const count = Math.max(1, shell.electronCount)
  const angle =
    shell.phaseOffset +
    (electronIndex * 2 * Math.PI) / count +
    shell.angularVelocity * elapsedSeconds
  const lx = shell.radius * Math.cos(angle)
  const ly = shell.radius * Math.sin(angle)
  const cosX = shell.cosX ?? Math.cos(shell.tiltX)
  const sinX = shell.sinX ?? Math.sin(shell.tiltX)
  const cosY = shell.cosY ?? Math.cos(shell.tiltY)
  const sinY = shell.sinY ?? Math.sin(shell.tiltY)
  const y1 = ly * cosX
  const z1 = ly * sinX
  out.x = lx * cosY + z1 * sinY
  out.y = y1
  out.z = -lx * sinY + z1 * cosY
  return out
}

/**
 * Evaluates a single electron's 3D position on its assigned shell ring at elapsed time `elapsedSeconds`.
 * At `elapsedSeconds = 0`, returns the exact static placement.
 */
export function evaluateShellElectronPosition(
  shell: ShellKinematicsInput,
  electronIndex: number,
  elapsedSeconds: number,
): Vec3 {
  return evaluateShellElectronPositionInto(shell, electronIndex, elapsedSeconds, { x: 0, y: 0, z: 0 })
}

/**
 * Deterministic 3D educational shell layout derived directly from `AtomModel.shells`.
 * Each principal shell n gets a clear radius outside the nucleus and a distinct 3D tilt plane
 * so multi-shell atoms (up to n = 7) remain readable from every camera angle.
 */
export function computeShellLayout(
  protons: number,
  neutrons: number,
  shells: readonly number[],
): AtomShellLayout {
  const nucleus = computeNucleusLayout(protons, neutrons)
  const count = shells.length
  const innerStart = Math.max(nucleus.boundingRadius + 0.72, 1.35)
  const step = count <= 3 ? 0.72 : count <= 5 ? 0.6 : 0.52

  const ringLayouts: ShellRingLayout[] = shells.map((electronCount, idx) => {
    const n = idx + 1
    const radius = innerStart + idx * step
    const tiltX = idx === 0 ? 0.16 : ((idx % 2 === 0 ? 1 : -1) * (0.24 + (idx % 3) * 0.14))
    const tiltY = idx * 0.48
    const cosX = Math.cos(tiltX)
    const sinX = Math.sin(tiltX)
    const cosY = Math.cos(tiltY)
    const sinY = Math.sin(tiltY)
    const phaseOffset = idx * 0.55
    const direction = idx % 2 === 0 ? 1 : -1
    const angularVelocity = direction * (0.78 / Math.sqrt(n))

    const shellMeta = {
      radius,
      tiltX,
      tiltY,
      cosX,
      sinX,
      cosY,
      sinY,
      electronCount,
      phaseOffset,
      angularVelocity,
    }
    const electrons: Vec3[] = []
    for (let e = 0; e < electronCount; e++) {
      electrons.push(evaluateShellElectronPosition(shellMeta, e, 0))
    }

    return {
      n,
      radius,
      tiltX,
      tiltY,
      cosX,
      sinX,
      cosY,
      sinY,
      electronCount,
      phaseOffset,
      angularVelocity,
      electrons,
    }
  })

  const outermost = ringLayouts[ringLayouts.length - 1]?.radius ?? nucleus.boundingRadius
  return {
    nucleus,
    shells: ringLayouts,
    boundingRadius: outermost + 0.35,
  }
}
