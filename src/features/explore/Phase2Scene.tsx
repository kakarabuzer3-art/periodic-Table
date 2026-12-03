import { useMemo, useRef, type MutableRefObject } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { cameraDistance, smoothZoomTowards, type AtomModel, type Phase2Model } from '../../lib/phase2.ts'
import type { SectionSelection } from '../../lib/phase2Sections.ts'

/**
 * Reaction Lab Phase 2 (v6) — the 3D scene, section-wise.
 *
 * Only @react-three/fiber + three are used here (both proven present
 * by AtomViewer / AtomCanvas). NO drei: rotate/zoom are implemented
 * by hand — drag rotates the whole scene, the wheel and the buttons
 * zoom. All labels are plain HTML in the shell around this canvas,
 * never 3D text.
 *
 * What you see, in the same colours everywhere:
 *   red sphere   = proton (+)
 *   grey sphere  = neutron (no charge)
 *   blue sphere  = electron (−)
 *   amber        = the outermost electron being pulled off
 *                  (ionization layer only)
 * A nucleus is protons + neutrons in the middle. Each electron shell
 * is a ring, and the blue electrons orbit on their rings. The shell
 * counts come from the dataset (el.shells) — never invented.
 *
 * v6 — SECTION LAYERS. Every layer is gated by the section bar, so
 * deselecting a section hides ONLY that layer:
 *   Bonding    -> BondLink: the bond itself (link, shared glow,
 *                 sea slab, charges). No moving electrons here.
 *   Shells     -> ElectronShells: rings + orbiting electrons. The
 *                 outer (valence) ring is highlighted; inner rings
 *                 are dimmed. Off: nucleus only.
 *   Electrons  -> ElectronMoves: the electrons that move between
 *                 atoms (ionic transfer sphere, covalent shared
 *                 pair, drifting sea dots).
 *   Ionization -> IonizationHighlight: one amber outermost electron
 *                 per atom, pulsing, plus its ring.
 *
 * Honest drawing limit: a heavy nucleus (more than 40 nucleons)
 * draws 40 representative spheres in the same red/grey ratio, and
 * the label in the shell always shows the exact counts. Light atoms
 * draw every nucleon. Real electrons live in probability clouds,
 * not on fixed tracks — the lab says so in plain words on screen.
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
const VALENCE_COLOR = '#34d399'
const IONIZATION_COLOR = '#fbbf24'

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
/*                                                                     */
/* Research: only the OUTER (valence) shell takes part in a reaction;  */
/* inner shells stay put. So the outer ring is highlighted emerald     */
/* and the inner rings are dimmed. When the Shells section is off,     */
/* the whole component returns null — nucleus only.                    */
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

  const outerShell = atom.shells.length - 1
  return (
    <group>
      {atom.shells.map((_count, shell) => {
        const radius = 1.15 + shell * 0.75
        const tilt = 0.45 + shell * 0.18
        const isValence = shell === outerShell
        return (
          <group key={shell} rotation={[tilt, 0, 0]}>
            <mesh>
              <torusGeometry args={[radius, isValence ? 0.03 : 0.015, 8, 72]} />
              <meshBasicMaterial
                color={isValence ? VALENCE_COLOR : '#475569'}
                transparent
                opacity={isValence ? 1 : 0.5}
              />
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
/* Ionization highlight — one amber outermost electron per atom,       */
/* pulsing on its outer ring. Shown only when the Ionization Energy    */
/* section is on. This is the electron that ionization energy is      */
/* about: the most loosely held one, the first to be pulled off.       */
/* ------------------------------------------------------------------ */
function IonizationHighlight({ atom, playing }: { atom: AtomModel; playing: boolean }) {
  const outerShell = atom.shells.length - 1
  const radius = 1.15 + outerShell * 0.75
  const tilt = 0.45 + outerShell * 0.18
  const pulseRef = useRef<THREE.Group | null>(null)

  useFrame((state) => {
    if (!playing || !pulseRef.current) return
    const s = 1 + 0.12 * Math.sin(state.clock.elapsedTime * 2.5)
    pulseRef.current.scale.set(s, s, s)
  })

  return (
    <group rotation={[tilt, 0, 0]}>
      <group ref={pulseRef}>
        <mesh>
          <torusGeometry args={[radius, 0.045, 8, 72]} />
          <meshBasicMaterial color={IONIZATION_COLOR} transparent opacity={0.55} />
        </mesh>
        <mesh position={[radius, 0, 0]}>
          <sphereGeometry args={[0.16, 10, 8]} />
          <meshStandardMaterial color={IONIZATION_COLOR} emissive="#f59e0b" emissiveIntensity={1} roughness={0.4} />
        </mesh>
      </group>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* One atom in 3D: nucleus always, shells + ionization highlight      */
/* only when their sections are on.                                    */
/* ------------------------------------------------------------------ */
function Atom3D({
  atom,
  position,
  playing,
  speed,
  showShells,
  showIonization,
}: {
  atom: AtomModel
  position: [number, number, number]
  playing: boolean
  speed: number
  showShells: boolean
  showIonization: boolean
}) {
  return (
    <group position={position}>
      <Nucleus atom={atom} />
      {showShells && <ElectronShells atom={atom} playing={playing} speed={speed} />}
      {showIonization && <IonizationHighlight atom={atom} playing={playing} />}
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* BondLink — the BONDING layer: the bond itself, no moving            */
/* electrons. Ionic: a link between donor and acceptor (the charges    */
/* are named in the aside). Covalent: a glowing shared region in the   */
/* middle. Metallic: a faint slab holding the metal atoms together.    */
/* Inert / single / multi / none: nothing — there is no bond to draw. */
/* ------------------------------------------------------------------ */
function BondLink({ model }: { model: Phase2Model }) {
  const donorIndex = model.atoms.findIndex((a) => a.symbol === model.donorSymbol)
  const acceptorIndex = model.atoms.findIndex((a) => a.symbol === model.acceptorSymbol)
  const donorPos = donorIndex >= 0 ? model.layout.positions[donorIndex] : null
  const acceptorPos = acceptorIndex >= 0 ? model.layout.positions[acceptorIndex] : null

  if (model.kind === 'ionic' && donorPos && acceptorPos) {
    const dx = acceptorPos.x - donorPos.x
    const dy = acceptorPos.y - donorPos.y
    const length = Math.sqrt(dx * dx + dy * dy)
    const midX = (donorPos.x + acceptorPos.x) / 2
    const midY = (donorPos.y + acceptorPos.y) / 2
    const angle = Math.atan2(dy, dx) - Math.PI / 2
    return (
      <mesh position={[midX, midY, 0.3]} rotation={[0, 0, angle]}>
        <cylinderGeometry args={[0.05, 0.05, Math.max(0.1, length - 1.6), 8]} />
        <meshBasicMaterial color={VALENCE_COLOR} transparent opacity={0.7} />
      </mesh>
    )
  }

  if (model.kind === 'covalent' && donorPos && acceptorPos) {
    const midX = (donorPos.x + acceptorPos.x) / 2
    const midY = (donorPos.y + acceptorPos.y) / 2
    return (
      <mesh position={[midX, midY, 0.3]}>
        <sphereGeometry args={[0.55, 12, 10]} />
        <meshBasicMaterial color={VALENCE_COLOR} transparent opacity={0.18} />
      </mesh>
    )
  }

  if (model.kind === 'metallic') {
    const xs = model.layout.positions.map((p) => p.x)
    const ys = model.layout.positions.map((p) => p.y)
    const minX = Math.min(...xs)
    const maxX = Math.max(...xs)
    const minY = Math.min(...ys)
    const maxY = Math.max(...ys)
    return (
      <mesh position={[(minX + maxX) / 2, (minY + maxY) / 2, -0.4]}>
        <boxGeometry args={[Math.max(2, maxX - minX + 2.4), Math.max(2, maxY - minY + 2.4), 0.15]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.08} />
      </mesh>
    )
  }

  return null
}

/* ------------------------------------------------------------------ */
/* ElectronMoves — the ELECTRONS layer: the electrons that move        */
/* between atoms. Ionic: one electron flies donor -> acceptor on an    */
/* arc. Covalent: the shared pair pulses in the middle. Metallic:      */
/* free electrons drift in the sea. Off: nothing moves.                */
/* ------------------------------------------------------------------ */
function ElectronMoves({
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
  const seaRef = useRef<THREE.Group | null>(null)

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
    if (model.kind === 'metallic' && seaRef.current) {
      seaRef.current.position.x = Math.sin(state.clock.elapsedTime * 0.8 * speed) * 0.18
      seaRef.current.position.y = Math.cos(state.clock.elapsedTime * 0.6 * speed) * 0.12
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
    // time); the group drifts slowly when playing.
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
      <group ref={seaRef}>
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
/* wheel and the buttons zoom (camera distance). Each layer is gated   */
/* by its section — deselecting a section hides only that layer.       */
/*                                                                     */
/* v6.1 — DAMPED ZOOM. `zoom` is the TARGET zoom from the shell. The   */
/* camera does not jump straight to it: every frame it glides 12%     */
/* of the way there (smoothZoomTowards), so a wheel notch or a button  */
/* click feels like a slow glide, not a hard jump.                     */
/* ------------------------------------------------------------------ */
function Scene({
  model,
  view,
  playing,
  speed,
  zoom,
  sections,
}: {
  model: Phase2Model
  view: MutableRefObject<Phase2View>
  playing: boolean
  speed: number
  zoom: number
  sections: SectionSelection
}) {
  const groupRef = useRef<THREE.Group | null>(null)
  const baseDistance = cameraDistance(model.layout)
  // The zoom the camera is actually at right now. Starts at the
  // target so the first frame is already correct, then glides.
  const appliedZoomRef = useRef(zoom)

  useFrame((state) => {
    const group = groupRef.current
    if (group) {
      group.rotation.x = view.current.rotX
      group.rotation.y = view.current.rotY
    }
    appliedZoomRef.current = smoothZoomTowards(appliedZoomRef.current, zoom)
    state.camera.position.z = baseDistance / appliedZoomRef.current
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
            showShells={sections.shells}
            showIonization={sections.ionization}
          />
        )
      })}
      {sections.bonding && <BondLink model={model} />}
      {sections.electrons && <ElectronMoves model={model} playing={playing} speed={speed} />}
    </group>
  )
}

export interface Phase2SceneProps {
  model: Phase2Model
  view: MutableRefObject<Phase2View>
  playing: boolean
  speed: number
  zoom: number
  sections: SectionSelection
}

export function Phase2Scene({ model, view, playing, speed, zoom, sections }: Phase2SceneProps) {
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
      <Scene model={model} view={view} playing={playing} speed={speed} zoom={zoom} sections={sections} />
    </Canvas>
  )
}
