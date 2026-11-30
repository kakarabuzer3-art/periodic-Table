import { useFrame, useThree } from '@react-three/fiber'
import { Suspense, lazy, useEffect, useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import type { AtomModel } from './atomModel.ts'
import type { OrbitalShapeId } from './orbitalOccupancy.ts'
import type { OrbitalStyle } from './OrbitalViewer3D.tsx'
import { computeShellLayout, orbitalVisualScale } from './shellLayout.ts'
import { ShellModel3D } from './ShellModel3D.tsx'

// Separate loading boundary: Orbital geometry & real spherical harmonics load only when Orbital Model is opened.
const OrbitalViewer3D = lazy(() => import('./OrbitalViewer3D.tsx'))

export type AtomViewMode = 'shell' | 'orbital'

export interface CameraControlHandle {
  zoomIn: () => void
  zoomOut: () => void
  resetView: () => void
}

export interface CameraSnapshot {
  elementNumber: number
  mode: AtomViewMode
  dir: [number, number, number]
  dist: number
}

interface Props {
  model: AtomModel
  mode: AtomViewMode
  orbitalN: number
  orbitalShape: OrbitalShapeId
  orbitalStyle?: OrbitalStyle
  highlightedShell?: number | null
  animateElectrons: boolean
  isSoftwareGl: boolean
  cameraSnapshotRef?: RefObject<CameraSnapshot | null>
  onRegisterControls: (handle: CameraControlHandle | null) => void
}

const DEFAULT_DIR = new THREE.Vector3(0.48, 0.34, 0.81).normalize()
const _prevCamPos = new THREE.Vector3()
const _offset = new THREE.Vector3()

/**
 * Computes an appropriate perspective camera distance so the entire atom or orbital
 * sits comfortably framed with breathing room across both wide and narrow viewports.
 */
function cameraDistanceForRadius(radius: number, fovDeg: number): number {
  const halfFovRad = THREE.MathUtils.degToRad(fovDeg * 0.5)
  return Math.max(3.6, (radius / Math.sin(halfFovRad)) * 1.18)
}

export function AtomScene({
  model,
  mode,
  orbitalN,
  orbitalShape,
  orbitalStyle = 'lobe',
  highlightedShell = null,
  animateElectrons,
  isSoftwareGl,
  cameraSnapshotRef,
  onRegisterControls,
}: Props) {
  const { camera, gl, invalidate } = useThree()
  const controlsRef = useRef<OrbitControls | null>(null)
  const framingDistRef = useRef(7)
  const activeContextRef = useRef({ elementNumber: model.atomicNumber, mode })
  const snapshotRef = useRef(cameraSnapshotRef)

  useEffect(() => {
    activeContextRef.current = { elementNumber: model.atomicNumber, mode }
    snapshotRef.current = cameraSnapshotRef
  }, [model.atomicNumber, mode, cameraSnapshotRef])

  const shellLayout = useMemo(
    () => computeShellLayout(model.nucleus.protons, model.nucleus.neutrons, model.shells),
    [model.nucleus.protons, model.nucleus.neutrons, model.shells],
  )

  const framingRadius =
    mode === 'shell' ? shellLayout.boundingRadius : orbitalVisualScale(orbitalN) * 1.12

  // Procedural studio RoomEnvironment for realistic PBR specular depth without external HDR files.
  const envTarget = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const room = new RoomEnvironment()
    const target = pmrem.fromScene(room, 0.04)
    room.dispose()
    pmrem.dispose()
    return target
  }, [gl])

  useEffect(() => {
    invalidate()
    return () => {
      envTarget.dispose()
    }
  }, [envTarget, invalidate])

  // Initialize official Three.js OrbitControls once per canvas and wire to frameloop="demand".
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const controls = new OrbitControls(camera, gl.domElement)
    controls.enableRotate = true
    controls.enableZoom = true
    controls.enablePan = false
    controls.rotateSpeed = 0.85
    controls.zoomSpeed = 0.9
    controls.enableDamping = !isSoftwareGl && !prefersReducedMotion
    controls.dampingFactor = 0.09
    controls.target.set(0, 0, 0)

    const recordSnapshot = () => {
      const targetRef = snapshotRef.current
      if (!targetRef) return
      _offset.copy(camera.position).sub(controls.target)
      const dist = _offset.length()
      if (dist > 1e-4) {
        _offset.divideScalar(dist)
        targetRef.current = {
          elementNumber: activeContextRef.current.elementNumber,
          mode: activeContextRef.current.mode,
          dir: [_offset.x, _offset.y, _offset.z],
          dist,
        }
      }
    }

    const onChange = () => {
      recordSnapshot()
      invalidate()
    }
    controls.addEventListener('change', onChange)
    controlsRef.current = controls

    const zoomBy = (factor: number) => {
      _offset.copy(camera.position).sub(controls.target)
      const nextLen = THREE.MathUtils.clamp(
        _offset.length() * factor,
        controls.minDistance,
        controls.maxDistance,
      )
      _offset.setLength(nextLen)
      camera.position.copy(controls.target).add(_offset)
      controls.update()
      recordSnapshot()
      invalidate()
    }

    const resetView = () => {
      const dist = framingDistRef.current
      controls.target.set(0, 0, 0)
      camera.position.copy(DEFAULT_DIR).multiplyScalar(dist)
      if (snapshotRef.current) snapshotRef.current.current = null
      controls.update()
      invalidate()
    }

    onRegisterControls({
      zoomIn: () => zoomBy(0.8),
      zoomOut: () => zoomBy(1.25),
      resetView,
    })

    return () => {
      onRegisterControls(null)
      controls.removeEventListener('change', onChange)
      controls.dispose()
      controlsRef.current = null
    }
  }, [camera, gl, invalidate, isSoftwareGl, onRegisterControls])

  // Frame camera cleanly when switching elements, modes, or principal quantum number,
  // while preserving user-rotated orientation across responsive breakpoint remounts for the same element/mode.
  useEffect(() => {
    const controls = controlsRef.current
    const fov = camera instanceof THREE.PerspectiveCamera ? camera.fov : 40
    const defaultDist = cameraDistanceForRadius(framingRadius, fov)
    const minDist = Math.max(1.8, framingRadius * 0.65)
    const maxDist = Math.max(12, defaultDist * 2.4)
    framingDistRef.current = defaultDist

    const saved = cameraSnapshotRef?.current
    if (saved && saved.elementNumber === model.atomicNumber && saved.mode === mode) {
      const clampedDist = THREE.MathUtils.clamp(saved.dist, minDist, maxDist)
      camera.position.set(
        saved.dir[0] * clampedDist,
        saved.dir[1] * clampedDist,
        saved.dir[2] * clampedDist,
      )
    } else {
      camera.position.copy(DEFAULT_DIR).multiplyScalar(defaultDist)
    }
    camera.lookAt(0, 0, 0)
    if (controls) {
      controls.target.set(0, 0, 0)
      controls.minDistance = minDist
      controls.maxDistance = maxDist
      controls.update()
    }
    invalidate()
  }, [camera, framingRadius, model.atomicNumber, mode, cameraSnapshotRef, invalidate])

  // Ensure any data update (e.g. isotope change, orbital switch, style, highlight, or motion toggle) repaints cleanly.
  useEffect(() => {
    invalidate()
  }, [model, mode, orbitalN, orbitalShape, orbitalStyle, highlightedShell, animateElectrons, invalidate])

  // Keep OrbitControls damping ticking while settling on GPU devices (also works smoothly during motion).
  useFrame(() => {
    const controls = controlsRef.current
    if (!controls || !controls.enableDamping) return
    _prevCamPos.copy(camera.position)
    controls.update()
    if (!animateElectrons && _prevCamPos.distanceToSquared(camera.position) > 1e-7) {
      invalidate()
    }
  })

  return (
    <>
      <color attach="background" args={['#09101a']} />
      <primitive object={envTarget.texture} attach="environment" />
      <hemisphereLight args={['#b8d4f4', '#162236', 0.95]} />
      <directionalLight position={[6, 8, 7]} intensity={2.0} color="#fff6ea" />
      <directionalLight position={[-6, -4, -6]} intensity={0.75} color="#8ab8f0" />

      {mode === 'shell' ? (
        <ShellModel3D
          layout={shellLayout}
          animateElectrons={animateElectrons}
          isSoftwareGl={isSoftwareGl}
          highlightedShell={highlightedShell}
        />
      ) : (
        <Suspense fallback={null}>
          <OrbitalViewer3D n={orbitalN} shape={orbitalShape} style={orbitalStyle} />
        </Suspense>
      )}
    </>
  )
}
