import * as THREE from 'three'
import type { OrbitalShapeId } from './orbitalOccupancy.ts'
import {
  angularQuantumNumber,
  evaluateHydrogenicRadial,
  evaluateRealSphericalHarmonic,
  hydrogenicRadialExtent,
} from './orbitalShapes.ts'

export interface OrbitalSurfaceGeometries {
  positive: THREE.BufferGeometry
  negative: THREE.BufferGeometry | null
}

function halton(index: number, base: number): number {
  let result = 0
  let f = 1 / base
  let i = index
  while (i > 0) {
    result += f * (i % base)
    i = Math.floor(i / base)
    f /= base
  }
  return result
}

/**
 * Generates a deterministic 3D quantum probability density point cloud sampling
 * P(r, theta, phi) proportional to r^2 * |R_{n,l}(r) * Y_{l,m}(theta, phi)|^2.
 * Reveals radial nodes (e.g. 2s, 3s, 3p) as well as angular nodal planes/cones, colored by wavefunction phase sign.
 */
export function buildOrbitalCloudGeometry(
  n: number,
  shape: OrbitalShapeId,
  scale: number,
  targetPoints = 4200,
): THREE.BufferGeometry {
  const l = angularQuantumNumber(shape)
  const effectiveN = Math.max(l + 1, n)
  const rMax = hydrogenicRadialExtent(effectiveN)

  // First pass: estimate peak radial shell weight r^2 * |R(r)|^2 for accurate rejection sampling
  let maxRadialWeight = 1e-9
  for (let i = 1; i <= 240; i++) {
    const r = (i / 240) * rMax
    const rad = evaluateHydrogenicRadial(effectiveN, l, r)
    const w = r * r * rad * rad
    if (w > maxRadialWeight) maxRadialWeight = w
  }

  const positions = new Float32Array(targetPoints * 3)
  const colors = new Float32Array(targetPoints * 3)

  const posColor = new THREE.Color('#38bdf8')
  const negColor = new THREE.Color('#f59e0b')

  let accepted = 0
  let sampleIdx = 1
  const maxAttempts = targetPoints * 40
  const sceneRadius = scale * 1.18

  while (accepted < targetPoints && sampleIdx < maxAttempts) {
    const uR = halton(sampleIdx, 2)
    const uCosT = halton(sampleIdx, 3)
    const uPhi = halton(sampleIdx, 5)
    const uAccept = halton(sampleIdx, 7)
    sampleIdx++

    const r = uR * rMax
    const cosT = 2 * uCosT - 1
    const theta = Math.acos(Math.max(-1, Math.min(1, cosT)))
    const sinT = Math.sin(theta)
    const phi = uPhi * Math.PI * 2

    const radial = evaluateHydrogenicRadial(effectiveN, l, r)
    const angular = evaluateRealSphericalHarmonic(shape, theta, phi)
    const weight = (r * r * radial * radial * (angular * angular)) / maxRadialWeight

    if (uAccept <= weight) {
      const rScene = (r / rMax) * sceneRadius
      const xChem = sinT * Math.cos(phi)
      const yChem = sinT * Math.sin(phi)
      const zChem = cosT

      const pIdx = accepted * 3
      positions[pIdx] = rScene * xChem
      positions[pIdx + 1] = rScene * zChem
      positions[pIdx + 2] = -rScene * yChem

      const sign = radial * angular >= 0 ? posColor : negColor
      colors[pIdx] = sign.r
      colors[pIdx + 1] = sign.g
      colors[pIdx + 2] = sign.b
      accepted++
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions.subarray(0, accepted * 3), 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors.subarray(0, accepted * 3), 3))
  geometry.computeBoundingSphere()
  return geometry
}

/**
 * Generates smooth, indexed 3D spherical-harmonic lobe BufferGeometries for positive and negative
 * wavefunction phases.
 *
 * Chemistry quantization axis (+Z) is mapped to Three.js +Y via a right-handed rotation
 * (x_3d = x_chem, y_3d = z_chem, z_3d = -y_chem) so pz, dz^2 and fz^3 stand upright.
 *
 * Vertices on the opposite-sign side of a nodal surface clamp smoothly to the origin (r = 0) and
 * zero-area triangles are omitted, producing clean closed lobes with smooth vertex normals.
 */
export function buildOrbitalGeometries(
  shape: OrbitalShapeId,
  scale: number,
  thetaSegments = 56,
  phiSegments = 84,
): OrbitalSurfaceGeometries {
  if (shape === 's') {
    const sphere = new THREE.SphereGeometry(scale * 0.72, 48, 32)
    sphere.computeBoundingSphere()
    return { positive: sphere, negative: null }
  }

  const positive = buildSignedLobeGeometry(shape, scale, 1, thetaSegments, phiSegments)
  const negative = buildSignedLobeGeometry(shape, scale, -1, thetaSegments, phiSegments)
  return { positive, negative }
}

function buildSignedLobeGeometry(
  shape: OrbitalShapeId,
  scale: number,
  sign: 1 | -1,
  thetaSegments: number,
  phiSegments: number,
): THREE.BufferGeometry {
  const cols = phiSegments + 1
  const rows = thetaSegments + 1
  const vertexCount = rows * cols
  const positions = new Float32Array(vertexCount * 3)
  const radii = new Float32Array(vertexCount)

  let ptr = 0
  let rIdx = 0
  for (let ti = 0; ti <= thetaSegments; ti++) {
    const theta = (ti / thetaSegments) * Math.PI
    const sinT = Math.sin(theta)
    const cosT = Math.cos(theta)

    for (let pi = 0; pi <= phiSegments; pi++) {
      const phi = (pi / phiSegments) * Math.PI * 2
      const val = evaluateRealSphericalHarmonic(shape, theta, phi) * sign
      const r = val > 0 ? scale * val : 0
      radii[rIdx++] = r

      // Chemistry (x, y, z) = (sinT*cosP, sinT*sinP, cosT) -> Three.js right-handed (x, z, -y)
      const xChem = sinT * Math.cos(phi)
      const yChem = sinT * Math.sin(phi)
      const zChem = cosT

      positions[ptr++] = r * xChem
      positions[ptr++] = r * zChem
      positions[ptr++] = -r * yChem
    }
  }

  const indices: number[] = []
  for (let ti = 0; ti < thetaSegments; ti++) {
    for (let pi = 0; pi < phiSegments; pi++) {
      const a = ti * cols + pi
      const b = a + 1
      const c = (ti + 1) * cols + pi
      const d = c + 1

      // Emit triangle only if at least one vertex extends beyond the nodal surface
      if (radii[a]! > 1e-4 || radii[c]! > 1e-4 || radii[b]! > 1e-4) {
        indices.push(a, c, b)
      }
      if (radii[b]! > 1e-4 || radii[c]! > 1e-4 || radii[d]! > 1e-4) {
        indices.push(b, c, d)
      }
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  return geometry
}
