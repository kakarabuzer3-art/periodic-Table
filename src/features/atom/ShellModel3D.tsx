import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { evaluateShellElectronPositionInto, type AtomShellLayout } from './shellLayout.ts'

const _matrix = new THREE.Matrix4()
const _pos = new THREE.Vector3()
const _quat = new THREE.Quaternion()
const _scale = new THREE.Vector3()

interface Props {
  layout: AtomShellLayout
  animateElectrons: boolean
  isSoftwareGl: boolean
  highlightedShell?: number | null
}

/**
 * 3D educational shell model built strictly from AtomModel via computeShellLayout:
 *  - Protons and neutrons rendered as two stationary InstancedMeshes with distinct size, color and roughness.
 *  - Energy-level shell rings rendered as clean, tilted TorusGeometry loops.
 *  - Electrons rendered as one InstancedMesh: stationary by default, or smoothly rotated along each
 *    shell's tilted plane when the user explicitly turns Electron Motion ON.
 */
export function ShellModel3D({ layout, animateElectrons, isSoftwareGl, highlightedShell = null }: Props) {
  const { invalidate } = useThree()
  const protonMeshRef = useRef<THREE.InstancedMesh>(null)
  const neutronMeshRef = useRef<THREE.InstancedMesh>(null)
  const electronMeshRef = useRef<THREE.InstancedMesh>(null)
  const elapsedRef = useRef(0)

  const protons = useMemo(
    () => layout.nucleus.nucleons.filter((n) => n.kind === 'proton'),
    [layout.nucleus.nucleons],
  )
  const neutrons = useMemo(
    () => layout.nucleus.nucleons.filter((n) => n.kind === 'neutron'),
    [layout.nucleus.nucleons],
  )
  const totalElectrons = useMemo(
    () => layout.shells.reduce((sum, s) => sum + s.electronCount, 0),
    [layout.shells],
  )

  // Shared unit sphere geometry & physically based materials — created once and disposed on unmount.
  const resources = useMemo(() => {
    const sphereGeo = new THREE.SphereGeometry(1, isSoftwareGl ? 12 : 18, isSoftwareGl ? 10 : 14)
    const protonMat = new THREE.MeshStandardMaterial({
      color: '#e05858',
      roughness: 0.34,
      metalness: 0.14,
      emissive: '#380b0b',
      emissiveIntensity: 0.25,
    })
    const neutronMat = new THREE.MeshStandardMaterial({
      color: '#889db8',
      roughness: 0.6,
      metalness: 0.24,
      emissive: '#111a26',
      emissiveIntensity: 0.15,
    })
    const electronMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      roughness: 0.22,
      metalness: 0.12,
      emissive: '#0c4a6e',
      emissiveIntensity: 0.55,
    })
    const innerRingMat = new THREE.MeshStandardMaterial({
      color: '#6b85a8',
      roughness: 0.55,
      metalness: 0.2,
      transparent: true,
      opacity: 0.42,
    })
    const dimmedRingMat = new THREE.MeshStandardMaterial({
      color: '#4b6282',
      roughness: 0.6,
      metalness: 0.15,
      transparent: true,
      opacity: 0.18,
    })
    const outerRingMat = new THREE.MeshStandardMaterial({
      color: '#60a5fa',
      roughness: 0.36,
      metalness: 0.28,
      emissive: '#1e40af',
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.72,
    })
    const activeRingMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      roughness: 0.22,
      metalness: 0.3,
      emissive: '#0284c7',
      emissiveIntensity: 0.9,
      transparent: true,
      opacity: 0.95,
    })
    return { sphereGeo, protonMat, neutronMat, electronMat, innerRingMat, dimmedRingMat, outerRingMat, activeRingMat }
  }, [isSoftwareGl])

  // Per-shell ring geometries, recreated only when shell radii change and disposed cleanly.
  const ringGeometries = useMemo(
    () =>
      layout.shells.map(
        (shell) =>
          new THREE.TorusGeometry(shell.radius, 0.015, isSoftwareGl ? 6 : 10, isSoftwareGl ? 48 : 72),
      ),
    [layout.shells, isSoftwareGl],
  )

  useEffect(() => {
    return () => {
      resources.sphereGeo.dispose()
      resources.protonMat.dispose()
      resources.neutronMat.dispose()
      resources.electronMat.dispose()
      resources.innerRingMat.dispose()
      resources.dimmedRingMat.dispose()
      resources.outerRingMat.dispose()
      resources.activeRingMat.dispose()
    }
  }, [resources])

  useEffect(() => {
    return () => {
      for (const geo of ringGeometries) geo.dispose()
    }
  }, [ringGeometries])

  // Populate stationary proton instances
  useEffect(() => {
    const mesh = protonMeshRef.current
    if (!mesh || protons.length === 0) return
    const r = layout.nucleus.nucleonRadius * 1.03
    _scale.setScalar(r)
    for (let i = 0; i < protons.length; i++) {
      const p = protons[i]!.position
      _pos.set(p.x, p.y, p.z)
      _matrix.compose(_pos, _quat, _scale)
      mesh.setMatrixAt(i, _matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [protons, layout.nucleus.nucleonRadius])

  // Populate stationary neutron instances
  useEffect(() => {
    const mesh = neutronMeshRef.current
    if (!mesh || neutrons.length === 0) return
    const r = layout.nucleus.nucleonRadius * 0.96
    _scale.setScalar(r)
    for (let i = 0; i < neutrons.length; i++) {
      const p = neutrons[i]!.position
      _pos.set(p.x, p.y, p.z)
      _matrix.compose(_pos, _quat, _scale)
      mesh.setMatrixAt(i, _matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [neutrons, layout.nucleus.nucleonRadius])

  // Write exact static (t = 0) electron positions on layout change, highlight change, or when motion is switched OFF.
  useEffect(() => {
    const mesh = electronMeshRef.current
    if (!mesh || totalElectrons === 0) return
    elapsedRef.current = 0
    const baseR = totalElectrons > 54 ? 0.092 : totalElectrons > 18 ? 0.105 : 0.12
    let idx = 0
    for (const shell of layout.shells) {
      const r =
        highlightedShell === null
          ? baseR
          : highlightedShell === shell.n
            ? baseR * 1.38
            : baseR * 0.78
      _scale.setScalar(r)
      for (let e = 0; e < shell.electronCount; e++) {
        const p = shell.electrons[e]!
        _pos.set(p.x, p.y, p.z)
        _matrix.compose(_pos, _quat, _scale)
        mesh.setMatrixAt(idx++, _matrix)
      }
    }
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
    invalidate()
  }, [layout.shells, totalElectrons, animateElectrons, highlightedShell, invalidate])

  // Time-based animation updating the single existing electron InstancedMesh in place when ON.
  useFrame((_, delta) => {
    if (!animateElectrons) return
    const mesh = electronMeshRef.current
    if (!mesh || totalElectrons === 0) return

    // Clamp delta to prevent jumps after tab switches or frame stalls.
    elapsedRef.current += Math.min(delta, 0.05)
    const t = elapsedRef.current
    const baseR = totalElectrons > 54 ? 0.092 : totalElectrons > 18 ? 0.105 : 0.12

    let idx = 0
    for (const shell of layout.shells) {
      const r =
        highlightedShell === null
          ? baseR
          : highlightedShell === shell.n
            ? baseR * 1.38
            : baseR * 0.78
      _scale.setScalar(r)
      for (let e = 0; e < shell.electronCount; e++) {
        evaluateShellElectronPositionInto(shell, e, t, _pos)
        _matrix.compose(_pos, _quat, _scale)
        mesh.setMatrixAt(idx++, _matrix)
      }
    }
    mesh.instanceMatrix.needsUpdate = true
  })

  const lastShellIndex = layout.shells.length - 1

  return (
    <group name="atom-shell-model">
      {protons.length > 0 && (
        <instancedMesh
          key={`p-${protons.length}`}
          ref={protonMeshRef}
          args={[resources.sphereGeo, resources.protonMat, protons.length]}
          frustumCulled={false}
        />
      )}

      {neutrons.length > 0 && (
        <instancedMesh
          key={`n-${neutrons.length}`}
          ref={neutronMeshRef}
          args={[resources.sphereGeo, resources.neutronMat, neutrons.length]}
          frustumCulled={false}
        />
      )}

      {layout.shells.map((shell, idx) => {
        const ringMat =
          highlightedShell !== null
            ? highlightedShell === shell.n
              ? resources.activeRingMat
              : resources.dimmedRingMat
            : idx === lastShellIndex
              ? resources.outerRingMat
              : resources.innerRingMat
        return (
          <mesh
            key={`shell-${shell.n}`}
            geometry={ringGeometries[idx]}
            material={ringMat}
            rotation={[shell.tiltX, shell.tiltY, 0, 'YXZ']}
          />
        )
      })}

      {totalElectrons > 0 && (
        <instancedMesh
          key={`e-${totalElectrons}`}
          ref={electronMeshRef}
          args={[resources.sphereGeo, resources.electronMat, totalElectrons]}
          frustumCulled={false}
        />
      )}
    </group>
  )
}
