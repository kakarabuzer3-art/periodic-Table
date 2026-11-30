import { Canvas } from '@react-three/fiber'
import { useCallback, useEffect, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import type { AtomModel } from './atomModel.ts'
import type { OrbitalShapeId } from './orbitalOccupancy.ts'
import type { OrbitalStyle } from './OrbitalViewer3D.tsx'
import { AtomScene, type AtomViewMode, type CameraControlHandle, type CameraSnapshot } from './AtomScene.tsx'

export interface AtomCanvasProps {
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
  onContextLost: () => void
  onContextRestored: () => void
}

/**
 * Lazy-loaded React Three Fiber v9 Canvas host.
 * Uses frameloop="demand" whenever idle/static/Orbital/off-screen to avoid unnecessary GPU usage,
 * and switches to a single requestAnimationFrame loop ("always") only while Shell Electron Motion is ON and visible.
 */
export default function AtomCanvas({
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
  onContextLost,
  onContextRestored,
}: AtomCanvasProps) {
  const canvasElRef = useRef<HTMLCanvasElement | null>(null)

  const handleCreated = useCallback(
    ({ gl }: { gl: THREE.WebGLRenderer }) => {
      gl.outputColorSpace = THREE.SRGBColorSpace
      gl.toneMapping = THREE.ACESFilmicToneMapping
      gl.toneMappingExposure = 1.1
      canvasElRef.current = gl.domElement
    },
    [],
  )

  useEffect(() => {
    const el = canvasElRef.current
    if (!el) return
    const onLost = (event: Event) => {
      event.preventDefault()
      onContextLost()
    }
    const onRestored = () => {
      onContextRestored()
    }
    el.addEventListener('webglcontextlost', onLost)
    el.addEventListener('webglcontextrestored', onRestored)
    return () => {
      el.removeEventListener('webglcontextlost', onLost)
      el.removeEventListener('webglcontextrestored', onRestored)
    }
  }, [onContextLost, onContextRestored])

  return (
    <div
      data-testid="atom-canvas-host"
      data-frameloop={animateElectrons ? 'always' : 'demand'}
      className="h-full w-full touch-none select-none"
    >
      <Canvas
        frameloop={animateElectrons ? 'always' : 'demand'}
        dpr={isSoftwareGl ? 1 : [1, 2]}
        camera={{ fov: 40, near: 0.1, far: 150, position: [3.2, 2.3, 5.4] }}
        gl={{
          antialias: !isSoftwareGl,
          alpha: false,
          powerPreference: 'high-performance',
        }}
        onCreated={handleCreated}
      >
        <AtomScene
          model={model}
          mode={mode}
          orbitalN={orbitalN}
          orbitalShape={orbitalShape}
          orbitalStyle={orbitalStyle}
          highlightedShell={highlightedShell}
          animateElectrons={animateElectrons}
          isSoftwareGl={isSoftwareGl}
          cameraSnapshotRef={cameraSnapshotRef}
          onRegisterControls={onRegisterControls}
        />
      </Canvas>
    </div>
  )
}
