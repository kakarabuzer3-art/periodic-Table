import { useMemo, useRef, type MutableRefObject } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { cameraDistance, type AtomModel, type Phase2Model } from '../../lib/phase2.ts'

/**
 * Reaction Lab Phase 2 (v5) — the 3D scene.
 *
 * Only @react-three/fiber + three are used here (both proven present
 * by AtomViewer / AtomCanvas). NO drei: whether drei is installed
 * could not be verified (the GitHub connector denied the package.json
 * read), so rotate/zoom are implemented by hand — drag rotates the
 * whole scene, the wheel and the buttons zoom. All labels are plain
 * HTML in the shell around this canvas, never 3D text.
 *
 * What you see, in the same colours everywhere:
 *   red sphere   = proton (+)
 *   grey sphere  = neutron (no charge)
 *   blue sphere  = electron (−)
 * A nucleus is protons + neutrons in the middle. Each electron shell
 * is a ring, and the blue electrons orbit on their rings. The shell
 * counts come from the dataset (el.shells) — never invented.
 *
 * Honest drawing limit: a heavy nucleus (more than 40 nucleons)
 * draws 40 representative spheres in the same red/grey ratio, and
 * the label in the shell always shows the exact counts. Light atoms
 * draw every nucleon.
 */

/** Mutable view state, owned by the full-screen shell. */
export interface Phase2View {
  /** Tilt up/down, radians. Drag changes this. */
  rotX: number
  /** Turn left/right, radians. Drag and Rotate buttons change this. */
  rotY: number
}

const PROTON_COLOR = '#ef4444'
const NEUTRON_COLOR = '#9ca3af'
const ELECTRON_COLOR = '#38bdf8'

/* ------------------------------------------------------------------ */
/* Nucleus — protons + neutrons packed in a small ball.                */
/* Positions come from a Fibonacci sphere so the ball looks even,     */
/* not clumped. Drawn nucleons are capped (see phase2.ts); the        */
/* label in the shell shows the exact counts.                          */
/* ------------------------------------------------------------------ */
function Nucleus({ atom }: { atom: AtomModel }) {
  const nucleons = useMemo(() => {
    const list: { pos: [number, number, number]; proton: boolean }[] = []
    const n = atom.drawnNucleons
    const golden = Math.PI * (3 - Math.sqrt(5))
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / Math.max(1, n - 1)) * 2
      const r = Math.sqrt(Math.max(0, 1 - y * y))
      const theta = golden * i
      const rad = n <= 1 ? 0 : 0.52
      list.push({
        pos: [Math.cos(theta) * r * rad, y * rad, Math.sin(theta) * r * rad],
        proton: i < atom.drawnProtons,
      })
    }
    return list
  }, [atom])

  return (
    <group>
      {nucleons.map((n, i) => (
        <mesh key={i} position={n.pos}>
          <sphereGeometry args={[0.16, 10, 8]} />
          <meshStandardMaterial color={n.proton ? PROTON_COLOR : NEUTRON_COLOR} roughness={0.5} />
        </mesh>
      ))}
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Electron shells — one ring per shell, blue electrons orbiting.     */
/* The angles live in a ref and are advanced in useFrame, never in    */
/* React state, so orbiting never re-renders anything.                 */
/* ------------------------------------------------------------------ */
function ElectronShells({
  atom,
  playing,
  speed,
}: {
  atom: AtomModel
  playing: boolean
  speed: number
}) {
  // One angle per electron, in shell order. useRef initialises once.
  const angles = useRef<number[] | null>(null)
  if (angles.current === null) {
    const list: number[] = []
    atom.shells.forEach((count, shell) => {
      for (let i = 0; i < count; i++) {
        list.push((i / Math.max(1, count)) * Math.PI * 2 + shell * 0.7)
      }
    })
    angles.current = list
  }
  const electronRefs = useRef<(THREE.Mesh | null)[]>([])

  // Flat list of (shell, radius) per electron, in the same order.
  const electronShells = useMemo(() => {
    const list: { shell: number; radius: number }[] = []
    atom.shells.forEach((count, shell) => {
      for (let i = 0; i < count; i++) list.push({ shell, radius: 1.15 + shell * 0.75 })
    })
    return list
  }, [atom])

  useFrame((_, delta) => {
    if (!playing) return
    const a = angles.current
    if (!a) return
    for (let i = 0; i < a.length; i++) {
      const shell = electronShells[i]?.shell ?? 0
      a[i] = (a[i] ?? 0) + delta * speed * (0.55 + shell * 0.12)
      const mesh = electronRefs.current[i]
      if (!mesh) continue
      const radius = electronShells[i]?.radius ?? 1.15
      mesh.position.set(Math.cos(a[i] ?? 0) * radius, Math.sin(a[i] ?? 0) * radius, 0)
    }
  })

  return (
    <group>
      {atom.shells.map((_count, shell) => {
        const radius = 1.15 + shell * 0.75
        const tilt = 0.45 + shell * 0.18
        return (
          <group key={shell} rotation={[tilt, 0, 0]}>
            <mesh>
              <torusGeometry args={[radius, 0.015, 8, 72]} />
              <meshBasicMaterial color="#475569" transparent opacity={0.85} />
            </mesh>
          </group>
        )
      })}
      {electronShells.map((e, i) => (
        <group key={i} rotation={[0.45 + e.shell * 0.18, 0, 0]}>
          <mesh
            ref={(m) => {
              electronRefs.current[i] = m
            }}
            position={[Math.cos(angles.current?.[i] ?? 0) * e.radius, Math.sin(angles.current?.[i] ?? 0) * e.radius, 0]}
          >
            <sphereGeometry args={[0.09, 8, 8]} />
            <meshStandardMaterial color={ELECTRON_COLOR} emissive="#0ea5e9" emissiveIntensity={0.7} roughness={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* One atom in 3D: nucleus + shells, at its grid position.             */
/* ------------------------------------------------------------------ */
function Atom3D({
  atom,
  position,
  playing,
  speed,
}: {
  atom: AtomModel
  position: [number, number, number]
  playing: boolean
  speed: number
}) {
  return (
    <group position={position}>
      <Nucleus atom={atom} />
      <ElectronShells atom={atom} playing={playing} speed={speed} />
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Bond effects — drawn from the animation model only.                 */
/* ------------------------------------------------------------------ */
function BondEffects({
  model,
  playing,
  speed,
}: {
  model: Phase2Model
  playing: boolean
  speed: number
}) {
  const donorIndex = model.atoms.findIndex((a) => a.symbol === model.donorSymbol)
  const acceptorIndex = model.atoms.findIndex((a) => a.symbol === model.acceptorSymbol)
  const transferRef = useRef<THREE.Mesh | null>(null)
  const progress = useRef(0)
  const pairRef = useRef<THREE.Group | null>(null)

  const donorPos = donorIndex >= 0 ? model.layout.positions[donorIndex] : null
  const acceptorPos = acceptorIndex >= 0 ? model.layout.positions[acceptorIndex] : null

  useFrame((state, delta) => {
    if (!playing) return
    if (model.kind === 'ionic' && donorPos && acceptorPos && transferRef.current) {
      progress.current += delta * speed * 0.35
      const t = progress.current
      if (t > 1.5) progress.current = 0
      const p = Math.min(1, Math.max(0, t))
      const x = donorPos.x + (acceptorPos.x - donorPos.x) * p
      const y = donorPos.y + (acceptorPos.y - donorPos.y) * p + Math.sin(Math.PI * p) * 1.4
      transferRef.current.position.set(x, y, 0.6)
      transferRef.current.visible = t < 1.15
    }
    if (model.kind === 'covalent' && pairRef.current) {
      const s = 1 + 0.25 * Math.sin(state.clock.elapsedTime * 3 * speed)
      pairRef.current.scale.set(s, s, s)
    }
  })

  if (model.kind === 'ionic' && donorPos && acceptorPos) {
    return (
      <mesh ref={transferRef} position={[donorPos.x, donorPos.y, 0.6]}>
        <sphereGeometry args={[0.17, 10, 8]} />
        <meshStandardMaterial color={ELECTRON_COLOR} emissive="#0ea5e9" emissiveIntensity={1} roughness={0.4} />
      </mesh>
    )
  }

  if (model.kind === 'covalent' && donorPos && acceptorPos) {
    const midX = (donorPos.x + acceptorPos.x) / 2
    const midY = (donorPos.y + acceptorPos.y) / 2
    return (
      <group ref={pairRef} position={[midX, midY, 0.6]}>
        <mesh position={[-0.22, 0, 0]}>
          <sphereGeometry args={[0.13, 8, 8]} />
          <meshStandardMaterial color={ELECTRON_COLOR} emissive="#0ea5e9" emissiveIntensity={0.9} roughness={0.4} />
        </mesh>
        <mesh position={[0.22, 0, 0]}>
          <sphereGeometry args={[0.13, 8, 8]} />
          <meshStandardMaterial color={ELECTRON_COLOR} emissive="#0ea5e9" emissiveIntensity={0.9} roughness={0.4} />
        </mesh>
      </group>
    )
  }

  if (model.kind === 'metallic') {
    // Free electrons drift in the space between the metal atoms.
    // Positions are fixed by index (no random numbers at render
    // time), and useFrame in the parent is not needed: they sit
    // still when paused, which is the honest "paused" picture.
    const sea: { x: number; y: number }[] = []
    const xs = model.layout.positions.map((p) => p.x)
    const ys = model.layout.positions.map((p) => p.y)
    const minX = Math.min(...xs)
    const maxX = Math.max(...xs)
    const minY = Math.min(...ys)
    const maxY = Math.max(...ys)
    for (let i = 0; i < 12; i++) {
      const fx = (i % 4) / 3
      const fy = Math.floor(i / 4) / 2
      sea.push({
        x: minX + fx * Math.max(1, maxX - minX) + Math.sin(i * 2.3) * 0.5,
        y: minY + fy * Math.max(1, maxY - minY) + Math.cos(i * 1.7) * 0.5,
      })
    }
    return (
      <group>
        {sea.map((p, i) => (
          <mesh key={i} position={[p.x, p.y, 0.6]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshStandardMaterial color={ELECTRON_COLOR} emissive="#0ea5e9" emissiveIntensity={0.7} roughness={0.4} />
          </mesh>
        ))}
      </group>
    )
  }

  return null
}

/* ------------------------------------------------------------------ */
/* The scene itself. Drag rotates (the shell owns the angles), the    */
/* wheel and the buttons zoom (camera distance).                       */
/* ------------------------------------------------------------------ */
function Scene({
  model,
  view,
  playing,
  speed,
  zoom,
}: {
  model: Phase2Model
  view: MutableRefObject<Phase2View>
  playing: boolean
  speed: number
  zoom: number
}) {
  const groupRef = useRef<THREE.Group | null>(null)
  const baseDistance = cameraDistance(model.layout)

  useFrame((state) => {
    const group = groupRef.current
    if (group) {
      group.rotation.x = view.current.rotX
      group.rotation.y = view.current.rotY
    }
    state.camera.position.z = baseDistance / zoom
    state.camera.lookAt(0, 0, 0)
  })

  return (
    <group ref={groupRef}>
      {model.atoms.map((atom, i) => {
        const pos = model.layout.positions[i]
        if (!pos) return null
        return (
          <Atom3D
            key={atom.symbol}
            atom={atom}
            position={[pos.x, pos.y, 0]}
            playing={playing}
            speed={speed}
          />
        )
      })}
      <BondEffects model={model} playing={playing} speed={speed} />
    </group>
  )
}

export interface Phase2SceneProps {
  model: Phase2Model
  view: MutableRefObject<Phase2View>
  playing: boolean
  speed: number
  zoom: number
}

export function Phase2Scene({ model, view, playing, speed, zoom }: Phase2SceneProps) {
  const baseDistance = cameraDistance(model.layout)
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, baseDistance], fov: 42 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      aria-label={`3D view of ${model.atoms.map((a) => a.symbol).join(', ')}`}
    >
      <color attach="background" args={['#0b1020']} />
      <ambientLight intensity={0.9} />
      <directionalLight position={[4, 6, 8]} intensity={1.2} />
      <directionalLight position={[-5, -3, 4]} intensity={0.4} />
      <Scene model={model} view={view} playing={playing} speed={speed} zoom={zoom} />
    </Canvas>
  )
}
