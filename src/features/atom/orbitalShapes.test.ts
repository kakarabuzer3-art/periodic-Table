import { describe, expect, it } from 'vitest'
import { elements, getElementBySymbol } from '../../data/index.ts'
import rawIsotopes from '../../data/isotopes.json'
import { isotopesOf } from '../../data/isotopeLoader.ts'
import { IsotopeFileSchema, defaultIsotope } from '../../domain/isotopes.ts'
import { buildAtomModel } from './atomModel.ts'
import { buildOrbitalCloudGeometry } from './orbitalGeometry.ts'
import { ORBITALS_BY_LETTER, type OrbitalShapeId } from './orbitalOccupancy.ts'
import {
  computeNucleusLayout,
  computeShellLayout,
  evaluateHydrogenicRadial,
  evaluateRealSphericalHarmonic,
  evaluateShellElectronPosition,
  orbitalVisualScale,
} from './orbitalShapes.ts'

const isotopeFile = IsotopeFileSchema.parse(rawIsotopes)
const E = (symbol: string) => getElementBySymbol(symbol)!

describe('real spherical harmonics for s, p, d, f orbitals', () => {
  const allShapes: OrbitalShapeId[] = [
    ...ORBITALS_BY_LETTER.s,
    ...ORBITALS_BY_LETTER.p,
    ...ORBITALS_BY_LETTER.d,
    ...ORBITALS_BY_LETTER.f,
  ].map((o) => o.id)

  it('evaluates finite values bounded in [-1, 1] for all 16 s/p/d/f orbital shapes', () => {
    for (const shape of allShapes) {
      let minVal = Infinity
      let maxVal = -Infinity
      for (let ti = 0; ti <= 24; ti++) {
        const theta = (ti / 24) * Math.PI
        for (let pi = 0; pi < 36; pi++) {
          const phi = (pi / 36) * Math.PI * 2
          const v = evaluateRealSphericalHarmonic(shape, theta, phi)
          expect(Number.isFinite(v), `${shape} finite`).toBe(true)
          expect(Math.abs(v), `${shape} bounded`).toBeLessThanOrEqual(1.0001)
          if (v < minVal) minVal = v
          if (v > maxVal) maxVal = v
        }
      }
      if (shape === 's') {
        expect(minVal).toBeCloseTo(1, 5)
        expect(maxVal).toBeCloseTo(1, 5)
      } else {
        // Every p, d, f real orbital has both positive and negative wavefunction phase lobes
        expect(maxVal, `${shape} positive phase`).toBeGreaterThan(0.5)
        expect(minVal, `${shape} negative phase`).toBeLessThan(-0.35)
      }
    }
  })

  it('satisfies exact analytical nodal planes and directional maxima for p, d, and f harmonics', () => {
    // pz peaks at +z (theta=0) -> +1, -z (theta=pi) -> -1, nodal plane at equator (theta=pi/2) -> 0
    expect(evaluateRealSphericalHarmonic('pz', 0, 0)).toBeCloseTo(1, 5)
    expect(evaluateRealSphericalHarmonic('pz', Math.PI, 0)).toBeCloseTo(-1, 5)
    expect(evaluateRealSphericalHarmonic('pz', Math.PI / 2, 0)).toBeCloseTo(0, 5)

    // px peaks at +x (theta=pi/2, phi=0) -> +1, -x (theta=pi/2, phi=pi) -> -1, 0 along y (phi=pi/2)
    expect(evaluateRealSphericalHarmonic('px', Math.PI / 2, 0)).toBeCloseTo(1, 5)
    expect(evaluateRealSphericalHarmonic('px', Math.PI / 2, Math.PI)).toBeCloseTo(-1, 5)
    expect(evaluateRealSphericalHarmonic('px', Math.PI / 2, Math.PI / 2)).toBeCloseTo(0, 5)

    // dz2: +1 at poles, -0.5 in equatorial torus (theta=pi/2), nodal cone at cos^2(theta)=1/3
    expect(evaluateRealSphericalHarmonic('dz2', 0, 0)).toBeCloseTo(1, 5)
    expect(evaluateRealSphericalHarmonic('dz2', Math.PI, 0)).toBeCloseTo(1, 5)
    expect(evaluateRealSphericalHarmonic('dz2', Math.PI / 2, 0)).toBeCloseTo(-0.5, 5)
    expect(evaluateRealSphericalHarmonic('dz2', Math.acos(1 / Math.sqrt(3)), 0)).toBeCloseTo(0, 5)

    // dxy: +1 at phi=pi/4, -1 at phi=3pi/4, 0 on x and y axes
    expect(evaluateRealSphericalHarmonic('dxy', Math.PI / 2, Math.PI / 4)).toBeCloseTo(1, 5)
    expect(evaluateRealSphericalHarmonic('dxy', Math.PI / 2, (3 * Math.PI) / 4)).toBeCloseTo(-1, 5)
    expect(evaluateRealSphericalHarmonic('dxy', Math.PI / 2, 0)).toBeCloseTo(0, 5)

    // fxyz: +1 at (+,+,+) octant (cos(t)=1/sqrt(3), phi=pi/4), -1 at (-,+,+) octant (phi=3pi/4), 0 on coordinate planes
    const octantTheta = Math.acos(1 / Math.sqrt(3))
    expect(evaluateRealSphericalHarmonic('fxyz', octantTheta, Math.PI / 4)).toBeCloseTo(1, 5)
    expect(evaluateRealSphericalHarmonic('fxyz', octantTheta, (3 * Math.PI) / 4)).toBeCloseTo(-1, 5)
    expect(evaluateRealSphericalHarmonic('fxyz', Math.PI / 2, Math.PI / 4)).toBeCloseTo(0, 5)

    // Visual scale grows monotonically with principal quantum number n = 1..7
    const scales = [1, 2, 3, 4, 5, 6, 7].map(orbitalVisualScale)
    for (let i = 1; i < scales.length; i++) {
      expect(scales[i]!).toBeGreaterThan(scales[i - 1]!)
    }
  })

  it('evaluates hydrogenic radial wavefunctions with exact radial nodes and builds deterministic |psi|^2 clouds', () => {
    // 1s: positive everywhere, no radial nodes
    expect(evaluateHydrogenicRadial(1, 0, 0)).toBeCloseTo(1, 5)
    expect(evaluateHydrogenicRadial(1, 0, 2)).toBeGreaterThan(0)

    // 2s: exact radial node at r = 2 a_0, sign flips from + to -
    expect(evaluateHydrogenicRadial(2, 0, 0.5)).toBeGreaterThan(0)
    expect(evaluateHydrogenicRadial(2, 0, 2)).toBeCloseTo(0, 6)
    expect(evaluateHydrogenicRadial(2, 0, 4)).toBeLessThan(0)

    // 3s: rho = 2r/3, radial nodes at rho = 3 +/- sqrt(3) -> r = 1.5 * (3 +/- sqrt(3)) a_0
    expect(evaluateHydrogenicRadial(3, 0, 1.5 * (3 - Math.sqrt(3)))).toBeCloseTo(0, 5)
    expect(evaluateHydrogenicRadial(3, 0, 1.5 * (3 + Math.sqrt(3)))).toBeCloseTo(0, 5)

    // 2s probability cloud captures both positive (inner) and negative (outer) radial phase regions
    const cloud2s = buildOrbitalCloudGeometry(2, 's', orbitalVisualScale(2), 600)
    const posAttr = cloud2s.getAttribute('position')
    const colAttr = cloud2s.getAttribute('color')
    expect(posAttr.count).toBeGreaterThan(200)
    expect(colAttr.count).toBe(posAttr.count)
    cloud2s.dispose()
  })
})

describe('deterministic nucleus & shell layout for all 118 elements', () => {
  it('places exact proton, neutron, and electron counts for every element and updates cleanly across isotopes', () => {
    for (const el of elements) {
      const defIso = defaultIsotope(isotopesOf(isotopeFile, el.number))!
      const model = buildAtomModel(el, defIso.a)
      const layout = computeShellLayout(model.nucleus.protons, model.nucleus.neutrons, model.shells)

      const protonsPlaced = layout.nucleus.nucleons.filter((n) => n.kind === 'proton').length
      const neutronsPlaced = layout.nucleus.nucleons.filter((n) => n.kind === 'neutron').length
      expect(protonsPlaced, `${el.symbol} protons`).toBe(model.nucleus.protons)
      expect(neutronsPlaced, `${el.symbol} neutrons`).toBe(model.nucleus.neutrons)
      expect(layout.nucleus.nucleons).toHaveLength(defIso.a)

      expect(layout.shells).toHaveLength(model.shells.length)
      const totalElectronsPlaced = layout.shells.reduce((sum, s) => sum + s.electrons.length, 0)
      expect(totalElectronsPlaced, `${el.symbol} electrons`).toBe(model.electrons)
      // Inner shell always sits outside the nucleus bounding sphere
      expect(layout.shells[0]!.radius).toBeGreaterThan(layout.nucleus.boundingRadius)
    }

    // Isotope switch verification: Carbon-12 vs Carbon-14
    const c12 = computeNucleusLayout(6, 6)
    const c14 = computeNucleusLayout(6, 8)
    expect(c12.nucleons.filter((n) => n.kind === 'proton')).toHaveLength(6)
    expect(c12.nucleons.filter((n) => n.kind === 'neutron')).toHaveLength(6)
    expect(c14.nucleons.filter((n) => n.kind === 'proton')).toHaveLength(6)
    expect(c14.nucleons.filter((n) => n.kind === 'neutron')).toHaveLength(8)

    // Deterministic output: identical inputs yield identical coordinates (no jitter on rerender)
    const au1 = computeShellLayout(79, 118, E('Au').shells)
    const au2 = computeShellLayout(79, 118, E('Au').shells)
    expect(au1).toEqual(au2)
  })
})

describe('animated Bohr-style shell electron motion — pure kinematics', () => {
  it('keeps every electron strictly on its assigned tilted shell plane and radius for all 118 elements over time', () => {
    const sampleTimes = [0, 0.25, 1.0, 2.75]
    for (const el of elements) {
      const defIso = defaultIsotope(isotopesOf(isotopeFile, el.number))!
      const model = buildAtomModel(el, defIso.a)
      const layout = computeShellLayout(model.nucleus.protons, model.nucleus.neutrons, model.shells)

      let totalElectronSlots = 0
      for (const shell of layout.shells) {
        expect(shell.electronCount).toBe(shell.electrons.length)
        expect(Math.abs(shell.angularVelocity)).toBeGreaterThan(0.2)
        totalElectronSlots += shell.electronCount

        // Unit normal of the shell's tilted plane: Ry(tiltY) * Rx(tiltX) * (0, 0, 1)
        const nx = Math.cos(shell.tiltX) * Math.sin(shell.tiltY)
        const ny = -Math.sin(shell.tiltX)
        const nz = Math.cos(shell.tiltX) * Math.cos(shell.tiltY)

        for (const t of sampleTimes) {
          for (let e = 0; e < shell.electronCount; e++) {
            const pos = evaluateShellElectronPosition(shell, e, t)
            if (t === 0) {
              // Exact identity with static placement when OFF / t = 0
              expect(pos.x).toBeCloseTo(shell.electrons[e]!.x, 10)
              expect(pos.y).toBeCloseTo(shell.electrons[e]!.y, 10)
              expect(pos.z).toBeCloseTo(shell.electrons[e]!.z, 10)
            }
            // Constant distance from stationary nucleus equal to shell radius
            const r = Math.hypot(pos.x, pos.y, pos.z)
            expect(r, `${el.symbol} n=${shell.n} radius at t=${t}`).toBeCloseTo(shell.radius, 8)
            // Strictly confined to the shell's tilted plane (pos · normal === 0)
            const planeDist = pos.x * nx + pos.y * ny + pos.z * nz
            expect(planeDist, `${el.symbol} n=${shell.n} plane at t=${t}`).toBeCloseTo(0, 8)
          }
        }
      }
      expect(totalElectronSlots, `${el.symbol} total animated electrons`).toBe(model.electrons)
    }
  })

  it('produces smooth, even angular spacing and distinct rotation planes for H, C, Na, Fe, Cu, Au, U, Og', () => {
    for (const sym of ['H', 'C', 'Na', 'Fe', 'Cu', 'Au', 'U', 'Og'] as const) {
      const el = E(sym)
      const defIso = defaultIsotope(isotopesOf(isotopeFile, el.number))!
      const model = buildAtomModel(el, defIso.a)
      const layout = computeShellLayout(model.nucleus.protons, model.nucleus.neutrons, model.shells)

      // Multi-shell elements have distinct tilt planes across shells
      if (layout.shells.length > 1) {
        const planes = new Set(layout.shells.map((s) => `${s.tiltX.toFixed(3)},${s.tiltY.toFixed(3)}`))
        expect(planes.size, `${sym} distinct shell planes`).toBe(layout.shells.length)
      }

      // Every electron advances smoothly in time (non-zero displacement from t=0 to t=1.0)
      for (const shell of layout.shells) {
        const p0 = evaluateShellElectronPosition(shell, 0, 0)
        const p1 = evaluateShellElectronPosition(shell, 0, 1.0)
        const disp = Math.hypot(p1.x - p0.x, p1.y - p0.y, p1.z - p0.z)
        expect(disp, `${sym} n=${shell.n} moves smoothly`).toBeGreaterThan(0.1)

        // Adjacent electrons on the same shell maintain identical chord length at all times
        if (shell.electronCount >= 2) {
          const expectedChord = 2 * shell.radius * Math.sin(Math.PI / shell.electronCount)
          for (let e = 0; e < shell.electronCount; e++) {
            const a = evaluateShellElectronPosition(shell, e, 1.3)
            const b = evaluateShellElectronPosition(shell, (e + 1) % shell.electronCount, 1.3)
            const chord = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z)
            expect(chord, `${sym} n=${shell.n} even spacing`).toBeCloseTo(expectedChord, 7)
          }
        }
      }
    }
  })
})
