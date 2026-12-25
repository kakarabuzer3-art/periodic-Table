/**
 * Representative 3D structures for mixtures, polymers, classes and
 * materials (v7.55.0, Abuzer: petrol/diesel/CNG/LPG aur hydrocarbons ka
 * 3D structure add karo — bara ya kisi aur andaz mein).
 *
 * Honesty rules:
 * - A mixture has NO single molecule. These scenes show its typical main
 *   parts side by side, each labelled, with typical share ranges where a
 *   range is honestly known. Proportions vary by source/season/brand —
 *   the UI says so on every scene.
 * - A polymer scene shows a short repeating fragment with dashed
 *   "continues" ends — never a fake whole polymer molecule.
 * - An alloy/material scene shows a small lattice/network fragment.
 * - Component molecules are real: alkane chains are true zigzag carbon
 *   chains with exact H counts, aromatic rings are true 6-rings, and
 *   simple parts reuse the same schematic bond graph as single entries.
 */
import {
  atomBalls,
  compositionOf,
  electronAccounting,
  electronInfoOf,
  schematicBonds,
} from './chemicalDetail'

export interface SceneAtom {
  readonly symbol: string
  readonly x: number
  readonly y: number
  readonly z: number
}

export interface SceneBond {
  readonly a: number
  readonly b: number
  /** 1 single, 2 double, 3 triple, 0 dashed (ionic contact / continues). */
  readonly order: 0 | 1 | 2 | 3
}

export interface SceneComponent {
  readonly label: string
  readonly formula: string
  /** Typical share in plain words, e.g. "typically ~90% of CNG". */
  readonly share: string
  readonly atoms: readonly SceneAtom[]
  readonly bonds: readonly SceneBond[]
  /** Centre of this component in scene coordinates (for canvas label). */
  readonly cx: number
  readonly cy: number
}

export interface MixtureScene {
  readonly title: string
  readonly intro: string
  /** Structured simple-English answer to "why are these parts shown?"
   * (v7.56.1: short labelled bullets, not a paragraph wall — Abuzer). */
  readonly why: readonly { readonly label: string; readonly text: string }[]
  readonly components: readonly SceneComponent[]
}

/** Total shared electron pairs drawn for a scene: one pair per single
 * bond, two per double, three per triple; dashed contacts share none. */
export const sceneSharedPairs = (scene: MixtureScene): number =>
  scene.components.reduce((sum, c) => sum + c.bonds.reduce((n, b) => n + b.order, 0), 0)

interface Part {
  atoms: SceneAtom[]
  bonds: SceneBond[]
}

const atom = (symbol: string, x: number, y: number, z = 0): SceneAtom => ({ symbol, x, y, z })

/** A simple real molecule from its formula, using the same schematic
 * bond graph + bond orders as the single-entry 3D model. The optional
 * label tells the electron model the compound class when the bare
 * formula cannot (ammonium nitrate is an ionic salt, not covalent). */
function mol(formula: string, label = ''): Part {
  const composition = compositionOf(formula)
  if (!composition) return { atoms: [], bonds: [] }
  const kind = electronInfoOf(composition, label, false).kind
  const { balls, scaled } = atomBalls(composition, formula, kind)
  const bonds = schematicBonds(balls, kind, formula)
  const accounting = electronAccounting(composition, label, false, balls, bonds, scaled)
  return {
    atoms: balls.map((b) => atom(b.symbol, b.x * 1.15, b.y * 1.15, b.z * 1.15)),
    bonds: bonds.map(([a, b], i) => ({
      a,
      b,
      order: (accounting.renderable ? accounting.bondOrders[i] ?? 1 : kind === 'ionic' ? 0 : 1) as 0 | 1 | 2 | 3,
    })),
  }
}

/** True straight-chain alkane: zigzag carbon chain, exact hydrogens.
 * Methane/ethane/propane/butane/octane/cetane all read correctly. */
function alkane(carbons: number): Part {
  const atoms: SceneAtom[] = []
  const bonds: SceneBond[] = []
  for (let i = 0; i < carbons; i++) {
    atoms.push(atom('C', (i - (carbons - 1) / 2) * 0.92, i % 2 === 0 ? 0.3 : -0.3, 0))
    if (i > 0) bonds.push({ a: i - 1, b: i, order: 1 })
  }
  for (let i = 0; i < carbons; i++) {
    const c = atoms[i]!
    const hCount = carbons === 1 ? 4 : i === 0 || i === carbons - 1 ? 3 : 2
    const dirs: [number, number, number][] =
      carbons === 1
        ? [[0.8, 0.8, 0.4], [-0.8, 0.8, -0.4], [0.8, -0.8, -0.4], [-0.8, -0.8, 0.4]]
        : hCount === 3
          ? [[i === 0 ? -0.75 : 0.75, 0.55, 0.35], [i === 0 ? -0.75 : 0.75, -0.55, -0.35], [0, c.y > 0 ? 0.85 : -0.85, 0.45]]
          : [[0, c.y > 0 ? 0.85 : -0.85, 0.4], [0, c.y > 0 ? 0.85 : -0.85, -0.55]]
    for (const [dx, dy, dz] of dirs) {
      atoms.push(atom('H', c.x + dx * 0.62, c.y + dy * 0.62, c.z + dz * 0.62))
      bonds.push({ a: i, b: atoms.length - 1, order: 1 })
    }
  }
  return { atoms, bonds }
}

/**
 * Fatty-acid / surfactant chain with exact valence (v7.57.0 rewrite).
 * The old builder started from a full alkane and bolted the head group
 * on without removing hydrogens, so head carbons reached valence 5-7
 * and biodiesel (labelled methyl oleate C19H36O2) actually drew
 * C17H36O2Na with a soap COONa head.
 *
 * chainCarbons counts the main chain INCLUDING the carbonyl carbon for
 * COOH / COONa / COOCH3 heads (oleic acid = 18, methyl oleate = 18 + the
 * OCH3 carbon = 19). For OH / OSO3Na / NMe3Cl heads every chain carbon
 * is an alkyl carbon and the head replaces one H on the last carbon.
 * doubleAt lists methyl-end carbon indices i where bond i—i+1 is C=C;
 * those carbons carry one H each, never two. Hydrogens are placed by
 * valence: H count = 4 - (heavy bond-order sum) for every carbon.
 */
function fattyChain(
  chainCarbons: number,
  head: 'COOH' | 'COONa' | 'COOCH3' | 'OH' | 'OSO3Na' | 'NMe3Cl',
  doubleAt: number[] = [],
): Part {
  const atoms: SceneAtom[] = []
  const bonds: SceneBond[] = []
  const carbonylHead = head === 'COOH' || head === 'COONa' || head === 'COOCH3'
  for (let i = 0; i < chainCarbons; i++) {
    atoms.push(atom('C', (i - (chainCarbons - 1) / 2) * 0.92, i % 2 === 0 ? 0.3 : -0.3, 0))
    if (i > 0) bonds.push({ a: i - 1, b: i, order: doubleAt.includes(i - 1) ? 2 : 1 })
  }
  const add = (symbol: string, x: number, y: number, z: number, from: number, order: 0 | 1 | 2 | 3) => {
    atoms.push(atom(symbol, x, y, z))
    bonds.push({ a: from, b: atoms.length - 1, order })
    return atoms.length - 1
  }
  const addHydrogens = (carbon: number, count: number) => {
    const c = atoms[carbon]!
    const dirs: [number, number, number][] =
      count === 3
        ? [[-0.75, 0.55, 0.35], [-0.75, -0.55, -0.35], [0, c.y > 0 ? 0.85 : -0.85, 0.45]]
        : count === 2
          ? [[0, c.y > 0 ? 0.85 : -0.85, 0.4], [0, c.y > 0 ? 0.85 : -0.85, -0.55]]
          : count === 1
            ? [[0, c.y > 0 ? 0.9 : -0.9, 0.25]]
            : []
    for (const [dx, dy, dz] of dirs) add('H', c.x + dx * 0.62, c.y + dy * 0.62, c.z + dz * 0.62, carbon, 1)
  }
  // Head group first so carbon H counts can use the true heavy valence.
  const lastC = chainCarbons - 1
  const c = atoms[lastC]!
  if (carbonylHead) {
    // Last chain carbon IS the carbonyl carbon: =O and -O- , no H.
    add('O', c.x + 0.75, c.y + 0.8, 0, lastC, 2)
    const o = add('O', c.x + 0.9, c.y - 0.55, 0.15, lastC, 1)
    if (head === 'COOH') {
      add('H', c.x + 1.5, c.y - 0.9, 0.3, o, 1)
    } else if (head === 'COONa') {
      add('Na', c.x + 1.75, c.y - 0.7, 0.15, o, 0)
    } else {
      // Methyl ester -COOCH3: the biodiesel head (not soap COONa).
      const methyl = add('C', c.x + 1.75, c.y - 0.45, 0.15, o, 1)
      const mc = atoms[methyl]!
      for (const [dx, dy, dz] of [[0.7, 0.55, 0.3], [0.7, -0.55, -0.3], [0.25, 0, 0.8]] as const) {
        add('H', mc.x + dx * 0.62, mc.y + dy * 0.62, mc.z + dz * 0.62, methyl, 1)
      }
    }
  } else if (head === 'OH') {
    const o = add('O', c.x + 0.85, c.y + 0.45, 0, lastC, 1)
    add('H', c.x + 1.35, c.y + 0.95, 0.25, o, 1)
  } else if (head === 'OSO3Na') {
    // Sodium dodecyl SULFATE: chain-O-SO3Na (4 oxygens), not a sulfonate.
    const o = add('O', c.x + 0.85, c.y + 0.4, 0, lastC, 1)
    const s = add('S', c.x + 1.7, c.y + 0.55, 0, o, 1)
    add('O', c.x + 2.05, c.y + 1.35, 0.2, s, 2)
    add('O', c.x + 2.45, c.y - 0.1, 0.55, s, 2)
    const oNa = add('O', c.x + 1.95, c.y - 0.25, -0.65, s, 1)
    add('Na', c.x + 2.8, c.y - 0.55, -0.65, oNa, 0)
  } else {
    // Cetrimonium-type head: -N+(CH3)3 Cl- (fabric softener).
    const n = add('N', c.x + 0.95, c.y + 0.35, 0, lastC, 1)
    const nc = atoms[n]!
    for (const [dx, dy, dz] of [[0.85, 0.65, 0.3], [0.85, -0.6, -0.35], [0.35, 0.1, 0.9]] as const) {
      const methyl = add('C', nc.x + dx, nc.y + dy, nc.z + dz, n, 1)
      const mc = atoms[methyl]!
      for (const [hx, hy, hz] of [[0.65, 0.5, 0.3], [0.65, -0.5, -0.3], [0.1, 0, 0.8]] as const) {
        add('H', mc.x + hx * 0.6, mc.y + hy * 0.6, mc.z + hz * 0.6, methyl, 1)
      }
    }
    add('Cl', nc.x + 0.55, nc.y - 1.05, 0.45, n, 0)
  }
  // Chain hydrogens by exact valence.
  for (let i = 0; i < chainCarbons; i++) {
    let heavyOrder = 0
    for (const b of bonds) {
      if (b.a === i && atoms[b.b]!.symbol !== 'H') heavyOrder += b.order
      if (b.b === i && atoms[b.a]!.symbol !== 'H') heavyOrder += b.order
    }
    // The dashed Na/Cl contact is not a shared bond; it never touches a
    // chain carbon, so heavyOrder is the true covalent order sum.
    addHydrogens(i, Math.max(0, 4 - heavyOrder))
  }
  return { atoms, bonds }
}

/** Dicarboxylic acid HOOC-(CH2)n-COOH (adipic acid, nylon building block). */
function dicarboxylicAcid(totalCarbons: number): Part {
  const atoms: SceneAtom[] = []
  const bonds: SceneBond[] = []
  for (let i = 0; i < totalCarbons; i++) {
    atoms.push(atom('C', (i - (totalCarbons - 1) / 2) * 0.92, i % 2 === 0 ? 0.3 : -0.3, 0))
    if (i > 0) bonds.push({ a: i - 1, b: i, order: 1 })
  }
  const add = (symbol: string, x: number, y: number, z: number, from: number, order: 0 | 1 | 2 | 3) => {
    atoms.push(atom(symbol, x, y, z))
    bonds.push({ a: from, b: atoms.length - 1, order })
    return atoms.length - 1
  }
  for (const end of [0, totalCarbons - 1]) {
    const c = atoms[end]!
    const dir = end === 0 ? -1 : 1
    add('O', c.x + dir * 0.75, c.y + 0.8, 0, end, 2)
    const o = add('O', c.x + dir * 0.9, c.y - 0.55, 0.15, end, 1)
    add('H', c.x + dir * 1.5, c.y - 0.9, 0.3, o, 1)
  }
  for (let i = 1; i < totalCarbons - 1; i++) {
    const c = atoms[i]!
    for (const dz of [0.4, -0.55]) {
      add('H', c.x, c.y + (c.y > 0 ? 0.53 : -0.53), dz * 0.62, i, 1)
    }
  }
  return { atoms, bonds }
}

/** Benzene ring with substituents (toluene, phenol, chloroxylenol…). */
function aromatic(subs: readonly string[]): Part {
  const atoms: SceneAtom[] = []
  const bonds: SceneBond[] = []
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2 - Math.PI / 2
    atoms.push(atom('C', Math.cos(ang) * 0.95, Math.sin(ang) * 0.95, 0))
  }
  for (let i = 0; i < 6; i++) bonds.push({ a: i, b: (i + 1) % 6, order: i % 2 === 0 ? 2 : 1 })
  subs.forEach((sub, i) => {
    const c = atoms[i]!
    const ux = c.x / 0.95
    const uy = c.y / 0.95
    const add = (symbol: string, dist: number, side = 0, from = i, order: 0 | 1 | 2 | 3 = 1) => {
      atoms.push(atom(symbol, c.x + ux * dist - uy * side, c.y + uy * dist + ux * side, side * 0.4))
      bonds.push({ a: from, b: atoms.length - 1, order })
      return atoms.length - 1
    }
    if (sub === 'H') add('H', 0.6)
    else if (sub === 'link') {
      // Ipso carbon bonded to something outside the ring (polystyrene
      // backbone, bisphenol bridge): NO hydrogen here — adding one made
      // this carbon valence 5 (v7.57.0).
    } else if (sub === 'vinyl') {
      // Styrene -CH=CH2 side chain.
      const ch = add('C', 0.95)
      const ch2 = add('C', 1.75, 0.45, ch, 2)
      add('H', 1.25, -0.55, ch)
      add('H', 2.25, 0.95, ch2)
      add('H', 2.05, -0.05, ch2)
    } else if (sub === 'CH3') {
      const m = add('C', 0.95)
      const mc = atoms[m]!
      for (const [dx, dy, dz] of [[0.5, 0.5, 0.3], [0.5, -0.5, -0.3], [0, 0, 0.75]] as const) {
        atoms.push(atom('H', mc.x + dx * 0.6, mc.y + dy * 0.6, dz * 0.6))
        bonds.push({ a: m, b: atoms.length - 1, order: 1 })
      }
    } else if (sub === 'OH') {
      const o = add('O', 0.85)
      add('H', 1.35, 0.35, o)
    } else if (sub === 'Cl') add('Cl', 0.95)
    else if (sub === 'COOH') {
      const cc = add('C', 0.95)
      add('O', 1.55, 0.55, cc, 2)
      const o = add('O', 1.6, -0.5, cc, 1)
      add('H', 2.1, -0.8, o)
    } else if (sub === 'NO2') {
      const n = add('N', 0.9)
      add('O', 1.5, 0.55, n, 2)
      add('O', 1.5, -0.55, n, 1)
    }
  })
  return { atoms, bonds }
}

/**
 * Vinyl polymer fragment: 3 true repeat units (6 backbone carbons),
 * dashed ends = the chain continues (…n). Polymer-specific valence
 * (v7.57.0 — the old generic builder drew PTFE as C6H9F3, polypropylene
 * methyls with no H, and polystyrene ipso carbons with valence 5):
 * - polyethylene  -[CH2-CH2]3-        C6H12
 * - polypropylene -[CH2-CH(CH3)]3-    C9H18  (methyl = CH3)
 * - PVC           -[CH2-CHCl]3-       C6H9Cl3
 * - polystyrene   -[CH2-CH(Ph)]3-     C24H24 (ipso C has no H)
 * - PTFE          -[CF2-CF2]3-        C6F12  (no H at all)
 * Terminal backbone carbons are CH2/CF2: one backbone bond + two
 * substituents + the dashed continuation = valence 4.
 */
function vinylPolymer(substituent: 'H' | 'CH3' | 'Cl' | 'phenyl' | 'F'): Part {
  const atoms: SceneAtom[] = []
  const bonds: SceneBond[] = []
  const n = 6
  for (let i = 0; i < n; i++) {
    atoms.push(atom('C', (i - (n - 1) / 2) * 0.92, i % 2 === 0 ? 0.3 : -0.3, 0))
    if (i > 0) bonds.push({ a: i - 1, b: i, order: 1 })
  }
  const add = (symbol: string, x: number, y: number, z: number, from: number) => {
    atoms.push(atom(symbol, x, y, z))
    bonds.push({ a: from, b: atoms.length - 1, order: 1 })
    return atoms.length - 1
  }
  for (let i = 0; i < n; i++) {
    const c = atoms[i]!
    const up = c.y > 0 ? 1 : -1
    if (substituent === 'F') {
      // PTFE: every backbone carbon is CF2.
      add('F', c.x, c.y + up * 0.72, 0.42, i)
      add('F', c.x, c.y + up * 0.72, -0.48, i)
      continue
    }
    if (i % 2 === 0) {
      // CH2 carbon of the repeat unit.
      add('H', c.x, c.y + up * 0.55, 0.45, i)
      add('H', c.x, c.y + up * 0.55, -0.5, i)
      continue
    }
    // CH(substituent) carbon.
    add('H', c.x, c.y + up * 0.55, 0.45, i)
    if (substituent === 'H') {
      add('H', c.x, c.y + up * 0.55, -0.5, i)
    } else if (substituent === 'CH3') {
      const methyl = add('C', c.x, c.y + up * 0.95, -0.3, i)
      const mc = atoms[methyl]!
      for (const [dx, dy, dz] of [[0.55, 0.5, 0.25], [-0.55, 0.5, -0.25], [0, 0.15, -0.8]] as const) {
        add('H', mc.x + dx * 0.6, mc.y + up * dy * 0.6, mc.z + dz * 0.6, methyl)
      }
    } else if (substituent === 'phenyl') {
      // Phenyl ring bonded through its ipso carbon (ring atom 0, 'link'
      // = no H on that carbon).
      const ring = aromatic(['link', 'H', 'H', 'H', 'H', 'H'])
      const base = atoms.length
      ring.atoms.forEach((a) => atoms.push(atom(a.symbol, c.x + a.x * 0.8, c.y + up * 1.75 + up * a.y * 0.8, a.z - 0.25)))
      ring.bonds.forEach((b) => bonds.push({ a: base + b.a, b: base + b.b, order: b.order }))
      bonds.push({ a: i, b: base, order: 1 })
    } else {
      add(substituent, c.x, c.y + up * 0.9, -0.25, i)
    }
  }
  // Dashed continuation ends.
  atoms.push(atom('…', atoms[0]!.x - 0.95, atoms[0]!.y + 0.35, 0))
  bonds.push({ a: 0, b: atoms.length - 1, order: 0 })
  atoms.push(atom('…', atoms[n - 1]!.x + 0.95, atoms[n - 1]!.y - 0.35, 0))
  bonds.push({ a: n - 1, b: atoms.length - 1, order: 0 })
  return { atoms, bonds }
}

/** Small metal lattice fragment (alloys): rows of atoms, dashed =
 * metallic bonding to neighbours, no single molecule. */
function lattice(rows: readonly (readonly string[])[]): Part {
  const atoms: SceneAtom[] = []
  const bonds: SceneBond[] = []
  rows.forEach((row, r) => {
    row.forEach((symbol, c) => {
      atoms.push(atom(symbol, (c - (row.length - 1) / 2) * 1.05 + (r % 2 ? 0.5 : 0), (rows.length / 2 - r) * 0.95, (r % 2) * 0.35))
    })
  })
  for (let i = 0; i < atoms.length; i++) {
    for (let j = i + 1; j < atoms.length; j++) {
      const a = atoms[i]!
      const b = atoms[j]!
      if (Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) < 1.25) bonds.push({ a: i, b: j, order: 0 })
    }
  }
  return { atoms, bonds }
}

/**
 * True graphene honeycomb (v7.57.0): hexagons tiled edge to edge, every
 * carbon bonded to at most 3 neighbours. The old rectangular grid gave
 * interior carbons degree 6 — a square lattice, not graphene.
 */
function grapheneSheet(hexCols = 3, hexRows = 2): Part {
  const d = 0.82
  const atoms: SceneAtom[] = []
  const indexOf = new Map<string, number>()
  const vertex = (x: number, y: number): number => {
    const key = `${x.toFixed(3)},${y.toFixed(3)}`
    const existing = indexOf.get(key)
    if (existing !== undefined) return existing
    atoms.push(atom('C', x, y, 0))
    indexOf.set(key, atoms.length - 1)
    return atoms.length - 1
  }
  for (let col = 0; col < hexCols; col++) {
    for (let row = 0; row < hexRows; row++) {
      const cx = col * 1.5 * d
      const cy = row * Math.sqrt(3) * d + (col % 2 ? (Math.sqrt(3) / 2) * d : 0)
      for (let k = 0; k < 6; k++) {
        const ang = (k / 6) * Math.PI * 2
        vertex(cx + Math.cos(ang) * d, cy + Math.sin(ang) * d)
      }
    }
  }
  const xs = atoms.map((a) => a.x)
  const ys = atoms.map((a) => a.y)
  const midX = (Math.max(...xs) + Math.min(...xs)) / 2
  const midY = (Math.max(...ys) + Math.min(...ys)) / 2
  atoms.forEach((a, i) => { atoms[i] = atom('C', a.x - midX, a.y - midY, 0) })
  const bonds: SceneBond[] = []
  for (let i = 0; i < atoms.length; i++) {
    for (let j = i + 1; j < atoms.length; j++) {
      const dist = Math.hypot(atoms[i]!.x - atoms[j]!.x, atoms[i]!.y - atoms[j]!.y)
      if (dist > d * 0.9 && dist < d * 1.1) bonds.push({ a: i, b: j, order: 1 })
    }
  }
  return { atoms, bonds }
}

/** Graphite: two honeycomb layers, weak dashed contacts between them. */
function graphiteLayers(): Part {
  const layer = grapheneSheet(3, 2)
  const atoms: SceneAtom[] = [
    ...layer.atoms.map((a) => atom('C', a.x, a.y, -0.45)),
    ...layer.atoms.map((a) => atom('C', a.x + 0.42, a.y + 0.26, 0.45)),
  ]
  const bonds: SceneBond[] = [
    ...layer.bonds,
    ...layer.bonds.map((b) => ({ a: b.a + layer.atoms.length, b: b.b + layer.atoms.length, order: b.order })),
  ]
  // A few dashed interlayer contacts (weak attraction, not shared pairs).
  const contacts: { a: number; b: number; dist: number }[] = []
  for (let i = 0; i < layer.atoms.length; i++) {
    for (let j = 0; j < layer.atoms.length; j++) {
      const a = atoms[i]!
      const b = atoms[layer.atoms.length + j]!
      contacts.push({ a: i, b: layer.atoms.length + j, dist: Math.hypot(a.x - b.x, a.y - b.y) })
    }
  }
  contacts.sort((x, y) => x.dist - y.dist)
  const used = new Set<number>()
  for (const c of contacts) {
    if (used.size >= 12) break
    if (used.has(c.a) || used.has(c.b)) continue
    used.add(c.a); used.add(c.b)
    bonds.push({ a: c.a, b: c.b, order: 0 })
  }
  return { atoms, bonds }
}

/** Diamond fragment: central C tetrahedrally bonded to 4 C, each of
 * those to 3 more (dashed = network continues). Interior carbons have
 * the true diamond degree 4. */
function diamondFragment(): Part {
  const atoms: SceneAtom[] = [atom('C', 0, 0, 0)]
  const bonds: SceneBond[] = []
  const dirs: [number, number, number][] = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]]
  const norm = (v: [number, number, number]): [number, number, number] => {
    const len = Math.hypot(v[0], v[1], v[2])
    return [v[0] / len, v[1] / len, v[2] / len]
  }
  dirs.forEach((dir, i) => {
    const u = norm(dir)
    atoms.push(atom('C', u[0] * 1.05, u[1] * 1.05, u[2] * 1.05))
    const neighbour = atoms.length - 1
    bonds.push({ a: 0, b: neighbour, order: 1 })
    dirs.forEach((other, j) => {
      if (j === i) return
      const v = norm(other)
      const p = atoms[neighbour]!
      atoms.push(atom('C', p.x - v[0] * 1.05, p.y - v[1] * 1.05, p.z - v[2] * 1.05))
      const outer = atoms.length - 1
      bonds.push({ a: neighbour, b: outer, order: 1 })
      const o = atoms[outer]!
      atoms.push(atom('…', o.x - v[0] * 0.8, o.y - v[1] * 0.8, o.z - v[2] * 0.8))
      bonds.push({ a: outer, b: atoms.length - 1, order: 0 })
    })
  })
  return { atoms, bonds }
}

/** Sulfur S8 crown ring: each S bonded to 2 neighbours. */
function sulfurRing(): Part {
  const atoms: SceneAtom[] = []
  const bonds: SceneBond[] = []
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2
    atoms.push(atom('S', Math.cos(ang) * 1.2, Math.sin(ang) * 1.2, i % 2 ? 0.38 : -0.38))
    bonds.push({ a: i, b: (i + 1) % 8, order: 1 })
  }
  return { atoms, bonds }
}

/** White phosphorus P4 tetrahedron: each P bonded to the other three. */
function phosphorusTetrahedron(): Part {
  const dirs: [number, number, number][] = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]]
  const atoms = dirs.map(([x, y, z]) => atom('P', x * 0.72, y * 0.72, z * 0.72))
  const bonds: SceneBond[] = []
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) bonds.push({ a: i, b: j, order: 1 })
  return { atoms, bonds }
}

/** Red phosphorus (simplified): P4 units linked into a network — shown
 * as a ladder fragment where interior P atoms bond to 3 neighbours. */
function redPhosphorusNetwork(): Part {
  const atoms: SceneAtom[] = []
  const bonds: SceneBond[] = []
  const rungs = 4
  for (let i = 0; i < rungs; i++) {
    atoms.push(atom('P', (i - (rungs - 1) / 2) * 1.05, 0.55, i % 2 ? 0.25 : -0.25))
    atoms.push(atom('P', (i - (rungs - 1) / 2) * 1.05, -0.55, i % 2 ? -0.25 : 0.25))
    bonds.push({ a: i * 2, b: i * 2 + 1, order: 1 })
    if (i > 0) {
      bonds.push({ a: (i - 1) * 2, b: i * 2, order: 1 })
      bonds.push({ a: (i - 1) * 2 + 1, b: i * 2 + 1, order: 1 })
    }
  }
  for (const end of [0, 1, (rungs - 1) * 2, (rungs - 1) * 2 + 1]) {
    const p = atoms[end]!
    atoms.push(atom('…', p.x + (p.x < 0 ? -0.9 : 0.9), p.y, p.z))
    bonds.push({ a: end, b: atoms.length - 1, order: 0 })
  }
  return { atoms, bonds }
}

/**
 * Fullerene C60 cage (v7.57.0): a true truncated icosahedron — 60
 * carbons, every carbon degree 3, 90 bonds (30 double on the
 * hexagon-hexagon edges + 60 single on pentagon-hexagon edges in one
 * resonance picture). Built by truncating an icosahedron at 1/3 of
 * every edge, so the counts are exact by construction.
 */
function fullereneCage(): Part {
  const phi = (1 + Math.sqrt(5)) / 2
  const verts: [number, number, number][] = []
  for (const s1 of [1, -1]) for (const s2 of [1, -1]) {
    verts.push([0, s1, s2 * phi], [s1, s2 * phi, 0], [s1 * phi, 0, s2])
  }
  const dist = (a: [number, number, number], b: [number, number, number]) =>
    Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
  const edges: [number, number][] = []
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) {
    if (Math.abs(dist(verts[i]!, verts[j]!) - 2) < 0.01) edges.push([i, j])
  }
  // One truncated vertex per directed edge, at 1/3 from its tail.
  const atoms: SceneAtom[] = []
  const directed = new Map<string, number>()
  const scale = 1.32
  for (const [a, b] of edges) {
    for (const [tail, head] of [[a, b], [b, a]] as const) {
      const t = verts[tail]!
      const h = verts[head]!
      atoms.push(atom('C',
        (t[0] + (h[0] - t[0]) / 3) * scale,
        (t[1] + (h[1] - t[1]) / 3) * scale,
        (t[2] + (h[2] - t[2]) / 3) * scale))
      directed.set(`${tail}->${head}`, atoms.length - 1)
    }
  }
  const bonds: SceneBond[] = []
  // Middle third of each original edge: hexagon-hexagon bond (double).
  for (const [a, b] of edges) {
    bonds.push({ a: directed.get(`${a}->${b}`)!, b: directed.get(`${b}->${a}`)!, order: 2 })
  }
  // Pentagon around each original vertex: single bonds in angular order.
  for (let v = 0; v < 12; v++) {
    const centre = verts[v]!
    const len = Math.hypot(centre[0], centre[1], centre[2])
    const axis: [number, number, number] = [centre[0] / len, centre[1] / len, centre[2] / len]
    const helper: [number, number, number] = Math.abs(axis[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]
    const u: [number, number, number] = [
      axis[1] * helper[2] - axis[2] * helper[1],
      axis[2] * helper[0] - axis[0] * helper[2],
      axis[0] * helper[1] - axis[1] * helper[0],
    ]
    const w: [number, number, number] = [
      axis[1] * u[2] - axis[2] * u[1],
      axis[2] * u[0] - axis[0] * u[2],
      axis[0] * u[1] - axis[1] * u[0],
    ]
    const ring = edges
      .flatMap(([a, b]) => (a === v ? [b] : b === v ? [a] : []))
      .map((head) => {
        const idx = directed.get(`${v}->${head}`)!
        const p = atoms[idx]!
        return { idx, angle: Math.atan2(p.x * w[0] + p.y * w[1] + p.z * w[2], p.x * u[0] + p.y * u[1] + p.z * u[2]) }
      })
      .sort((x, y) => x.angle - y.angle)
    ring.forEach((r, k) => {
      bonds.push({ a: r.idx, b: ring[(k + 1) % ring.length]!.idx, order: 1 })
    })
  }
  return { atoms, bonds }
}

/** Silica network fragment: Si bridged by O (glass, silica gel, quartz).
 * Edge Si atoms carry dashed stubs where the network was cut — inside
 * the real network every Si bonds to 4 O and every O bridges 2 Si. */
function silicaNetwork(): Part {
  const atoms: SceneAtom[] = []
  const bonds: SceneBond[] = []
  const si: [number, number][] = [[-1.5, 0.8], [0, 1.15], [1.5, 0.8], [-0.75, -0.75], [0.85, -0.8]]
  si.forEach(([x, y]) => atoms.push(atom('Si', x, y, 0)))
  const bridges: [number, number][] = [[0, 1], [1, 2], [0, 3], [1, 3], [1, 4], [2, 4], [3, 4]]
  for (const [a, b] of bridges) {
    const pa = atoms[a]!
    const pb = atoms[b]!
    atoms.push(atom('O', (pa.x + pb.x) / 2, (pa.y + pb.y) / 2, 0.3))
    bonds.push({ a, b: atoms.length - 1, order: 1 }, { a: b, b: atoms.length - 1, order: 1 })
  }
  const degree = atoms.map(() => 0)
  for (const b of bonds) { degree[b.a]!++; degree[b.b]!++ }
  for (let i = 0; i < si.length; i++) {
    const p = atoms[i]!
    const missing = 4 - degree[i]!
    for (let k = 0; k < missing; k++) {
      const ang = Math.atan2(p.y, p.x) + (k - (missing - 1) / 2) * 0.85
      atoms.push(atom('…', p.x + Math.cos(ang) * 0.95, p.y + Math.sin(ang) * 0.95, k % 2 ? 0.45 : -0.45))
      bonds.push({ a: i, b: atoms.length - 1, order: 0 })
    }
  }
  return { atoms, bonds }
}

/**
 * Silicone (PDMS) fragment (v7.57.0): -[Si(CH3)2-O]3- with dashed
 * ends. The old scene reused the silica network — no methyl groups at
 * all, which is glass, not silicone.
 */
function siliconeFragment(): Part {
  const atoms: SceneAtom[] = []
  const bonds: SceneBond[] = []
  const add = (symbol: string, x: number, y: number, z: number, from: number, order: 0 | 1 | 2 | 3 = 1) => {
    atoms.push(atom(symbol, x, y, z))
    bonds.push({ a: from, b: atoms.length - 1, order })
    return atoms.length - 1
  }
  // Backbone …-Si-O-Si-O-Si-O-…
  const backbone: number[] = []
  for (let i = 0; i < 6; i++) {
    atoms.push(atom(i % 2 === 0 ? 'Si' : 'O', (i - 2.5) * 0.95, i % 2 === 0 ? 0.28 : -0.28, 0))
    backbone.push(atoms.length - 1)
    if (i > 0) bonds.push({ a: backbone[i - 1]!, b: backbone[i]!, order: 1 })
  }
  for (const siIdx of [backbone[0]!, backbone[2]!, backbone[4]!]) {
    const si = atoms[siIdx]!
    for (const dz of [0.75, -0.75]) {
      const methyl = add('C', si.x, si.y + 0.85, dz, siIdx)
      const mc = atoms[methyl]!
      for (const [dx, dy, hz] of [[0.6, 0.45, 0.3], [-0.6, 0.45, -0.3], [0, 0.35, dz > 0 ? 0.85 : -0.85]] as const) {
        add('H', mc.x + dx * 0.6, mc.y + dy * 0.6, mc.z + hz * 0.6, methyl)
      }
    }
  }
  const first = atoms[backbone[0]!]!
  const last = atoms[backbone[5]!]!
  add('…', first.x - 0.95, first.y - 0.3, 0, backbone[0]!, 0)
  add('…', last.x + 0.95, last.y + 0.3, 0, backbone[5]!, 0)
  return { atoms, bonds }
}

/** Bisphenol A, exact C15H16O2: two phenol rings joined by C(CH3)2
 * (v7.57.0: was one ring drawn as C7H8O). */
function bisphenolA(): Part {
  const atoms: SceneAtom[] = []
  const bonds: SceneBond[] = []
  const placeRing = (centreX: number, subs: readonly string[]): number => {
    const ring = aromatic(subs)
    const base = atoms.length
    // Rotate 90° so the para axis (ring atoms 0 and 3) is horizontal.
    ring.atoms.forEach((a) => atoms.push(atom(a.symbol, centreX + a.y, -a.x, a.z)))
    ring.bonds.forEach((b) => bonds.push({ a: base + b.a, b: base + b.b, order: b.order }))
    return base
  }
  const left = placeRing(-1.9, ['OH', 'H', 'H', 'link', 'H', 'H'])
  const right = placeRing(1.9, ['link', 'H', 'H', 'OH', 'H', 'H'])
  atoms.push(atom('C', 0, 0, 0))
  const bridge = atoms.length - 1
  bonds.push({ a: left + 3, b: bridge, order: 1 }, { a: right, b: bridge, order: 1 })
  for (const dy of [0.95, -0.95]) {
    atoms.push(atom('C', 0, dy, 0.25))
    const methyl = atoms.length - 1
    bonds.push({ a: bridge, b: methyl, order: 1 })
    const mc = atoms[methyl]!
    for (const [dx, hy, hz] of [[0.6, 0.5, 0.3], [-0.6, 0.5, -0.3], [0, 0.2, 0.85]] as const) {
      atoms.push(atom('H', mc.x + dx * 0.6, mc.y + Math.sign(dy) * hy * 0.6, mc.z + hz * 0.6))
      bonds.push({ a: methyl, b: atoms.length - 1, order: 1 })
    }
  }
  return { atoms, bonds }
}

/** Carbonate link -O-C(=O)-O- with dashed ends (polycarbonate).
 * Not a CO2 molecule (v7.57.0). */
function carbonateLink(): Part {
  const atoms: SceneAtom[] = [
    atom('C', 0, 0, 0),
    atom('O', 0, 0.95, 0),
    atom('O', -0.9, -0.5, 0.15),
    atom('O', 0.9, -0.5, 0.15),
    atom('…', -1.75, -0.85, 0.15),
    atom('…', 1.75, -0.85, 0.15),
  ]
  const bonds: SceneBond[] = [
    { a: 0, b: 1, order: 2 },
    { a: 0, b: 2, order: 1 },
    { a: 0, b: 3, order: 1 },
    { a: 2, b: 4, order: 0 },
    { a: 3, b: 5, order: 0 },
  ]
  return { atoms, bonds }
}

/** Phosphate group PO4 as in DNA/RNA backbone: P(=O)(O-)(O-…)(O-…). */
function phosphatePart(): Part {
  const atoms: SceneAtom[] = [
    atom('P', 0, 0, 0),
    atom('O', 0, 0.95, 0),
    atom('O', -0.9, -0.5, 0.2),
    atom('O', 0.9, -0.5, 0.2),
    atom('O', 0, -0.35, -0.95),
    atom('…', 1.75, -0.85, 0.2),
    atom('…', 0, -0.65, -1.85),
  ]
  const bonds: SceneBond[] = [
    { a: 0, b: 1, order: 2 },
    { a: 0, b: 2, order: 1 },
    { a: 0, b: 3, order: 1 },
    { a: 0, b: 4, order: 1 },
    { a: 3, b: 5, order: 0 },
    { a: 4, b: 6, order: 0 },
  ]
  return { atoms, bonds }
}

/**
 * Haemoglobin heme centre (v7.57.0): iron held by exactly FOUR
 * porphyrin nitrogens in a flat ring (the old lattice drew Fe with 6
 * nitrogen neighbours). A histidine N from the protein (below,
 * dashed) and an O2 (above, dashed) complete the real 6-coordinate
 * centre. Ring sticks are single: the ring electrons are delocalised.
 */
function hemeCentre(): Part {
  const atoms: SceneAtom[] = []
  const bonds: SceneBond[] = []
  // Ring sequence per pyrrole unit: N, Cα, Cβ, Cβ, Cα, then meso C.
  const sequence: { symbol: string; kind: 'N' | 'alpha' | 'beta' | 'meso' }[] = []
  for (let unit = 0; unit < 4; unit++) {
    sequence.push(
      { symbol: 'N', kind: 'N' },
      { symbol: 'C', kind: 'alpha' },
      { symbol: 'C', kind: 'beta' },
      { symbol: 'C', kind: 'beta' },
      { symbol: 'C', kind: 'alpha' },
      { symbol: 'C', kind: 'meso' },
    )
  }
  const radius = 1.85
  sequence.forEach((entry, i) => {
    const ang = (i / sequence.length) * Math.PI * 2 + Math.PI / 2
    const r = entry.kind === 'N' ? radius * 0.72 : radius
    atoms.push(atom(entry.symbol, Math.cos(ang) * r, Math.sin(ang) * r, 0))
  })
  const add = (symbol: string, x: number, y: number, z: number, from: number, order: 0 | 1 | 2 | 3 = 1) => {
    atoms.push(atom(symbol, x, y, z))
    bonds.push({ a: from, b: atoms.length - 1, order })
    return atoms.length - 1
  }
  for (let unit = 0; unit < 4; unit++) {
    const base = unit * 6
    const [n, a1, b1, b2, a2, meso] = [base, base + 1, base + 2, base + 3, base + 4, base + 5]
    const nextA1 = ((unit + 1) % 4) * 6 + 1
    bonds.push(
      { a: n, b: a1, order: 1 }, { a: a1, b: b1, order: 1 },
      { a: b1, b: b2, order: 1 }, { a: b2, b: a2, order: 1 },
      { a: a2, b: n, order: 1 },
      { a: a2, b: meso, order: 1 }, { a: meso, b: nextA1, order: 1 },
    )
    for (const ch of [b1, b2, meso]) {
      const c = atoms[ch]!
      const len = Math.hypot(c.x, c.y) || 1
      add('H', c.x + (c.x / len) * 0.55, c.y + (c.y / len) * 0.55, 0.15, ch)
    }
  }
  atoms.push(atom('Fe', 0, 0, 0))
  const fe = atoms.length - 1
  for (let unit = 0; unit < 4; unit++) bonds.push({ a: fe, b: unit * 6, order: 1 })
  // Histidine N below (protein side) and O2 above: dashed coordination.
  add('N', 0, 0, -1.15, fe, 0)
  const o1 = add('O', 0.25, 0, 1.15, fe, 0)
  add('O', 0.85, 0.35, 1.55, o1, 2)
  return { atoms, bonds }
}

type SugarSub = 'OH' | 'CH2OH' | 'COOH' | 'NHCOCH3' | 'glycoO' | 'glycoDash'

/**
 * Sugar ring with exact atom counts (v7.57.0). The old sugarRing drew
 * C5H5O6 for every sugar: glucose's 6th carbon was missing, fructose
 * was identical to glucose, and ribose got a 6-membered ring. Here the
 * ring atoms and substituents are explicit and ring-carbon hydrogens
 * follow valence (H = 4 - ring bonds - substituent bonds).
 */
function sugarRing(ring: readonly ('C' | 'O')[], subs: readonly (readonly SugarSub[])[], flipFirst = false): Part {
  const atoms: SceneAtom[] = []
  const bonds: SceneBond[] = []
  const radius = ring.length === 6 ? 0.95 : 0.85
  ring.forEach((symbol, i) => {
    const ang = (i / ring.length) * Math.PI * 2 - Math.PI / 2
    atoms.push(atom(symbol, Math.cos(ang) * radius, Math.sin(ang) * radius, i % 2 ? 0.18 : -0.08))
  })
  for (let i = 0; i < ring.length; i++) bonds.push({ a: i, b: (i + 1) % ring.length, order: 1 })
  const add = (symbol: string, x: number, y: number, z: number, from: number, order: 0 | 1 | 2 | 3 = 1) => {
    atoms.push(atom(symbol, x, y, z))
    bonds.push({ a: from, b: atoms.length - 1, order })
    return atoms.length - 1
  }
  ring.forEach((symbol, i) => {
    if (symbol !== 'C') return
    const c = atoms[i]!
    const baseAng = Math.atan2(c.y, c.x)
    const list = subs[i] ?? []
    list.forEach((sub, k) => {
      const spread = list.length > 1 ? (k - (list.length - 1) / 2) * 0.95 : 0
      const flip = flipFirst && i === 0 ? -1 : 1
      const ang = baseAng + spread * flip
      const ux = Math.cos(ang)
      const uy = Math.sin(ang)
      const z = flip * (k % 2 ? -0.3 : 0.35)
      if (sub === 'OH') {
        const o = add('O', c.x + ux * 0.85, c.y + uy * 0.85, z, i)
        add('H', c.x + ux * 1.35, c.y + uy * 1.35, z + 0.2, o)
      } else if (sub === 'CH2OH') {
        const ch2 = add('C', c.x + ux * 0.9, c.y + uy * 0.9, z, i)
        const cc = atoms[ch2]!
        const o = add('O', cc.x + ux * 0.75 - uy * 0.4, cc.y + uy * 0.75 + ux * 0.4, z + 0.25, ch2)
        add('H', cc.x + ux * 1.2 - uy * 0.75, cc.y + uy * 1.2 + ux * 0.75, z + 0.45, o)
        add('H', cc.x + ux * 0.25, cc.y + uy * 0.25, z + 0.65, ch2)
        add('H', cc.x - uy * 0.55, cc.y + ux * 0.55, z - 0.45, ch2)
      } else if (sub === 'COOH') {
        const ccIdx = add('C', c.x + ux * 0.9, c.y + uy * 0.9, z, i)
        const cc = atoms[ccIdx]!
        add('O', cc.x + ux * 0.7 - uy * 0.55, cc.y + uy * 0.7 + ux * 0.55, z, ccIdx, 2)
        const o = add('O', cc.x + ux * 0.75 + uy * 0.5, cc.y + uy * 0.75 - ux * 0.5, z + 0.2, ccIdx)
        add('H', cc.x + ux * 1.25 + uy * 0.8, cc.y + uy * 1.25 - ux * 0.8, z + 0.4, o)
      } else if (sub === 'NHCOCH3') {
        const n = add('N', c.x + ux * 0.9, c.y + uy * 0.9, z, i)
        const nc = atoms[n]!
        add('H', nc.x - uy * 0.55, nc.y + ux * 0.55, z + 0.4, n)
        const carbonyl = add('C', nc.x + ux * 0.9, nc.y + uy * 0.9, z, n)
        const cc = atoms[carbonyl]!
        add('O', cc.x + ux * 0.65 - uy * 0.6, cc.y + uy * 0.65 + ux * 0.6, z, carbonyl, 2)
        const methyl = add('C', cc.x + ux * 0.85 + uy * 0.45, cc.y + uy * 0.85 - ux * 0.45, z + 0.2, carbonyl)
        const mc = atoms[methyl]!
        for (const [dx, dy, dz] of [[0.6, 0.45, 0.3], [-0.6, 0.45, -0.3], [0, 0.2, 0.85]] as const) {
          add('H', mc.x + dx * 0.6, mc.y + dy * 0.6, mc.z + dz * 0.6, methyl)
        }
      } else if (sub === 'glycoO') {
        const o = add('O', c.x + ux * 0.85, c.y + uy * 0.85, z, i)
        add('…', c.x + ux * 1.7, c.y + uy * 1.7, z, o, 0)
      } else {
        add('…', c.x + ux * 0.95, c.y + uy * 0.95, z, i, 0)
      }
    })
    const hCount = Math.max(0, 4 - 2 - list.length)
    for (let h = 0; h < hCount; h++) {
      const ang = baseAng + (hCount > 1 ? (h - (hCount - 1) / 2) * 1.1 : 0.55)
      add('H', c.x + Math.cos(ang) * 0.58, c.y + Math.sin(ang) * 0.58, h % 2 ? -0.5 : 0.5, i)
    }
  })
  return { atoms, bonds }
}

/** Glucose: 6-membered pyranose ring (5C + O) with a CH2OH arm. C6H12O6. */
const glucoseSugar = (): Part =>
  sugarRing(['C', 'C', 'C', 'C', 'C', 'O'], [['OH'], ['OH'], ['OH'], ['OH'], ['CH2OH'], []])

/** Fructose: 5-membered furanose ring (4C + O), anomeric carbon carries
 * OH and CH2OH and has no H; second CH2OH arm. Also C6H12O6. */
const fructoseSugar = (): Part =>
  sugarRing(['C', 'C', 'C', 'C', 'O'], [['OH', 'CH2OH'], ['OH'], ['OH'], ['CH2OH'], []])

/** Ribose: 5-membered ring, C5H10O5. */
const riboseSugar = (): Part =>
  sugarRing(['C', 'C', 'C', 'C', 'O'], [['OH'], ['OH'], ['OH'], ['CH2OH'], []])

/** Deoxyribose: ribose with one OH replaced by H (CH2). C5H10O4. */
const deoxyriboseSugar = (): Part =>
  sugarRing(['C', 'C', 'C', 'C', 'O'], [['OH'], [], ['OH'], ['CH2OH'], []])

/** Glucose unit inside starch/cellulose chains: C6H10O5, glycosidic
 * links at both ends (dashed). Alpha (starch) vs beta (cellulose)
 * link direction is flipped. */
const polysaccharideUnit = (beta: boolean): Part =>
  sugarRing(
    ['C', 'C', 'C', 'C', 'C', 'O'],
    [['glycoO'], ['OH'], ['OH'], ['glycoDash'], ['CH2OH'], []],
    beta,
  )

/** Sugar-acid unit (pectin/alginic/hyaluronic GlcA): C6H8O6, COOH arm. */
const uronicUnit = (): Part =>
  sugarRing(['C', 'C', 'C', 'C', 'C', 'O'], [['glycoO'], ['OH'], ['OH'], ['glycoDash'], ['COOH'], []])

/** N-acetylglucosamine unit (hyaluronic acid second unit): C8H13NO5. */
const glucosamineUnit = (): Part =>
  sugarRing(['C', 'C', 'C', 'C', 'C', 'O'], [['glycoO'], ['NHCOCH3'], ['OH'], ['glycoDash'], ['CH2OH'], []])

interface ComponentSpec {
  label: string
  formula: string
  share: string
  part: Part
}

const comp = (label: string, formula: string, share: string, part: Part): ComponentSpec => ({ label, formula, share, part })

/** Lay components side by side in rows, centred, with breathing room. */
function scene(title: string, intro: string, specs: ComponentSpec[], why?: MixtureScene['why']): MixtureScene {
  const widths = specs.map((s) => {
    const xs = s.part.atoms.map((a) => a.x)
    return Math.max(1.6, Math.max(...xs) - Math.min(...xs) + 1.5)
  })
  const totalWidth = widths.reduce((sum, w) => sum + w, 0)
  const rows: number[][] = [[]]
  let rowWidth = 0
  specs.forEach((_, i) => {
    if (rowWidth + widths[i]! > 15 && rows[rows.length - 1]!.length > 0) {
      rows.push([])
      rowWidth = 0
    }
    rows[rows.length - 1]!.push(i)
    rowWidth += widths[i]!
  })
  const components: SceneComponent[] = specs.map((s) => ({ label: s.label, formula: s.formula, share: s.share, atoms: s.part.atoms, bonds: s.part.bonds, cx: 0, cy: 0 }))
  rows.forEach((row, r) => {
    const w = row.reduce((sum, i) => sum + widths[i]!, 0)
    let x = -w / 2
    const y = (rows.length - 1 - r) * 4.4 - ((rows.length - 1) * 4.4) / 2
    for (const i of row) {
      const s = specs[i]!
      const xs = s.part.atoms.map((a) => a.x)
      const ys = s.part.atoms.map((a) => a.y)
      const midX = (Math.max(...xs) + Math.min(...xs)) / 2
      const midY = (Math.max(...ys) + Math.min(...ys)) / 2
      const cx = x + widths[i]! / 2
      components[i] = {
        label: s.label,
        formula: s.formula,
        share: s.share,
        atoms: s.part.atoms.map((a) => atom(a.symbol, a.x - midX + cx, a.y - midY + y, a.z)),
        bonds: s.part.bonds,
        cx,
        cy: y - (Math.max(...ys) - Math.min(...ys)) / 2 - 0.85,
      }
      x += widths[i]!
    }
  })
  void totalWidth
  return {
    title,
    intro,
    why: why ?? [
      { label: 'What is it?', text: 'Not one single molecule — showing one fake molecule would be wrong.' },
      { label: `Why ${specs.length === 1 ? 'this piece' : `these ${specs.length} pieces`}?`, text: `Typical example${specs.length === 1 ? '' : 's'} of what is really inside — like showing a few fruits from a mixed fruit basket, not pretending the basket is one fruit.` },
      { label: 'Each piece', text: specs.map((sp) => `${sp.label} (${sp.formula}) — ${sp.share}`).join('; ') + '.' },
      { label: 'Remember', text: 'Real proportions vary by source, brand and season.' },
    ],
    components,
  }
}

const MIX = 'Representative 3D — this is a mixture, so there is no single molecule. These are its typical main parts; real proportions vary.'
const POLY = 'Representative 3D — a short repeating fragment of the long chain. Dashed ends mean the chain continues many thousands of times.'

export const MIXTURE_SCENES: Record<string, MixtureScene> = {
  // ---------------------------------------------------------- Fuels
  lpg: scene('Inside LPG — two gases squeezed into liquid', MIX, [
    comp('Propane', 'C3H8', 'typically ~40–60% of LPG', alkane(3)),
    comp('Butane', 'C4H10', 'typically ~40–60% of LPG', alkane(4)),
  ], [
    { label: 'What is LPG?', text: 'Mainly two gases — propane and butane — squeezed into a liquid inside the cylinder.' },
    { label: 'Why 2 pieces?', text: 'These are the two real gases inside. Open the valve and both escape together as gas and burn.' },
    { label: 'Remember', text: 'The exact propane–butane mix varies by country and season.' },
  ]),
  petrol: scene('Inside petrol — many hydrocarbons, C4–C12', MIX + ' Real petrol has 100+ different hydrocarbons; three typical examples are shown.', [
    comp('Octane (example)', 'C8H18', 'one of many C4–C12 chains', alkane(8)),
    comp('Heptane (example)', 'C7H16', 'one of many C4–C12 chains', alkane(7)),
    comp('Toluene (ring example)', 'C7H8', 'aromatic ring part', aromatic(['CH3', 'H', 'H', 'H', 'H', 'H'])),
  ], [
    { label: 'What is petrol?', text: 'A mixture of 100+ different hydrocarbons — not one compound, so there is no single petrol molecule to draw.' },
    { label: 'Why 3 pieces?', text: 'Only examples of the kinds inside. Real petrol has many more molecules than these three.' },
    { label: 'Octane + heptane', text: 'Straight-chain hydrocarbons (C4–C12 family) — the main burning part of petrol.' },
    { label: 'Toluene', text: 'A ring-shaped aromatic hydrocarbon — petrol also contains ring molecules like this.' },
    { label: 'Real example', text: 'Pump numbers 92 / 95 are an octane rating: a comparison scale where iso-octane = 100 and heptane = 0. It does not mean the petrol is pure octane.' },
    { label: 'Remember', text: 'Every drop is many chain + ring molecules mixed; the exact mix changes with refinery and season.' },
  ]),
  diesel: scene('Inside diesel — longer chains than petrol, C10–C20', MIX + ' Longer chains = heavier fuel that ignites by compression.', [
    comp('Cetane (example)', 'C16H34', 'typical long diesel chain', alkane(16)),
    comp('Dodecane (example)', 'C12H26', 'shorter diesel chain', alkane(12)),
  ], [
    { label: 'What is diesel?', text: 'A mixture of longer hydrocarbon chains than petrol (about C10–C20).' },
    { label: 'Why 2 pieces?', text: 'Typical example chains — not the whole fuel.' },
    { label: 'Real example', text: 'Cetane is the reference for the cetane number, like octane rating for petrol: it shows how easily diesel ignites under compression.' },
    { label: 'Remember', text: 'Longer chains = heavier fuel; exact mix varies.' },
  ]),
  kerosene: scene('Inside kerosene — medium chains, C10–C16', MIX, [
    comp('Dodecane (example)', 'C12H26', 'typical kerosene chain', alkane(12)),
    comp('Decane (example)', 'C10H22', 'shorter kerosene chain', alkane(10)),
  ]),
  'natural-gas': scene('Inside natural gas / CNG — mostly methane', MIX + ' CNG is this same gas compressed into a cylinder.', [
    comp('Methane', 'CH4', 'typically ~70–90% of natural gas', alkane(1)),
    comp('Ethane', 'C2H6', 'small part', alkane(2)),
    comp('Propane', 'C3H8', 'small part', alkane(3)),
  ], [
    { label: 'What is it?', text: 'Mostly methane, with smaller amounts of ethane and propane.' },
    { label: 'Why 3 pieces?', text: 'The three real main gases inside, biggest part first.' },
    { label: 'Real example', text: 'CNG is this same mixture compressed into a strong cylinder for vehicles — pressure changes, molecules do not.' },
    { label: 'Remember', text: 'Exact shares vary by gas field.' },
  ]),
  biogas: scene('Inside biogas — methane + carbon dioxide', MIX, [
    comp('Methane', 'CH4', 'typically ~55–65% of biogas', alkane(1)),
    comp('Carbon dioxide', 'CO2', 'typically ~35–45% of biogas', mol('CO2')),
  ]),
  'crude-oil': scene('Inside crude oil — hundreds of hydrocarbons', MIX + ' Refineries separate it by chain length into petrol, diesel, kerosene and bitumen.', [
    comp('Short chain (example)', 'C6H14', 'light part → petrol range', alkane(6)),
    comp('Long chain (example)', 'C16H34', 'heavy part → diesel/bitumen range', alkane(16)),
    comp('Ring part (example)', 'C7H8', 'aromatic part', aromatic(['CH3', 'H', 'H', 'H', 'H', 'H'])),
  ]),
  biodiesel: scene('Inside biodiesel — fatty-acid methyl esters', MIX + ' Made by reacting vegetable oil or animal fat with methanol.', [
    comp('Methyl oleate (example)', 'C19H36O2', 'typical biodiesel molecule', fattyChain(18, 'COOCH3', [8])),
    comp('Methanol (used to make it)', 'CH3OH', 'reactant, mostly removed', mol('CH4O')),
  ]),
  bitumen: scene('Inside bitumen — the heaviest, stickiest part', MIX, [
    comp('Very long chain (example)', 'C24H50', 'heavy hydrocarbon part', alkane(24)),
    comp('Ring part (example)', 'C6H6 ring part', 'aromatic part', aromatic(['H', 'H', 'H', 'H', 'H', 'H'])),
  ]),
  'paraffin-wax': scene('Inside paraffin wax — long straight chains', MIX + ' Chains around C20–C40 pack together into a solid wax.', [
    comp('Long alkane (example)', 'C24H50', 'typical wax chain', alkane(24)),
  ]),
  coal: scene('Inside coal — mostly a carbon network', 'Representative 3D — coal is mainly fused carbon rings with hydrogen, oxygen and sulfur impurities. No single molecule exists.', [
    comp('Fused carbon rings (fragment)', 'mostly C', 'main part', grapheneSheet(3, 2)),
    comp('Methane (trapped gas)', 'CH4', 'small part', alkane(1)),
  ]),

  // ---------------------------------------------------------- Acids / bases mixtures
  'aqua-regia': scene('Inside aqua regia — two acids mixed 1 : 3', MIX, [
    comp('Hydrochloric acid', 'HCl', '3 parts', mol('HCl')),
    comp('Nitric acid', 'HNO3', '1 part', mol('HNO3')),
  ]),
  'magic-acid': scene('Inside magic acid — a superacid mixture', MIX, [
    comp('Fluorosulfonic acid', 'HSO3F', 'main acid part', mol('HSO3F')),
    comp('Antimony pentafluoride', 'SbF5', 'makes it far stronger', mol('SbF5')),
  ]),
  'humic-acid': scene('Inside humic substances — no fixed structure', 'Representative 3D — humic acid is a changing family of large organic molecules from decayed plants. One typical fragment is shown; the real structure varies.', [
    comp('Aromatic fragment with –COOH', 'varies', 'typical fragment', aromatic(['COOH', 'OH', 'H', 'H', 'OH', 'H'])),
  ]),
  'fulvic-acid': scene('Inside fulvic acid — smaller humic fragments', 'Representative 3D — fulvic acid is the smaller, more soluble part of humic substances. Structure varies; one typical fragment is shown.', [
    comp('Aromatic fragment with –COOH', 'varies', 'typical fragment', aromatic(['COOH', 'H', 'OH', 'H', 'H', 'H'])),
  ]),
  'tannic-acid': scene('Inside tannic acid — gallic acid units on glucose', MIX, [
    comp('Gallic acid unit', 'C7H6O5', 'repeated units', aromatic(['COOH', 'OH', 'OH', 'OH', 'H', 'H'])),
    comp('Glucose centre', 'C6H12O6', 'central sugar', glucoseSugar()),
  ]),
  'phosphazene-base': scene('Phosphazene base — P=N repeating backbone', POLY, [
    comp('P=N repeat fragment', '(PN)n backbone', 'repeating unit', mol('H6N2P2')),
  ]),
  'grignard-reagents': scene('Grignard reagent — carbon–magnesium–halogen', 'Representative 3D — Grignard reagents are a class RMgX. One example, methylmagnesium bromide, is shown.', [
    comp('Methylmagnesium bromide (example)', 'CH3MgBr', 'class example', mol('CH3MgBr')),
  ]),

  // ---------------------------------------------------------- Polymers / materials
  polyethylene: scene('Polyethylene — repeating –CH2–CH2– chain', POLY, [
    comp('Polyethylene fragment', '(C2H4)n', 'repeating unit', vinylPolymer('H')),
  ]),
  polypropylene: scene('Polypropylene — chain with methyl side groups', POLY, [
    comp('Polypropylene fragment', '(C3H6)n', 'repeating unit', vinylPolymer('CH3')),
  ]),
  pvc: scene('PVC — chain with chlorine side atoms', POLY, [
    comp('PVC fragment', '(C2H3Cl)n', 'repeating unit', vinylPolymer('Cl')),
  ]),
  polystyrene: scene('Polystyrene — chain with benzene rings', POLY, [
    comp('Polystyrene fragment', '(C8H8)n', 'repeating unit', vinylPolymer('phenyl')),
  ]),
  ptfe: scene('Teflon (PTFE) — chain covered in fluorine', POLY, [
    comp('PTFE fragment', '(C2F4)n', 'repeating unit', vinylPolymer('F')),
  ]),
  'pet-plastic': scene('PET plastic — ester links in the chain', POLY, [
    comp('Terephthalate ring part', 'C8H6O4 part', 'ring + ester part', aromatic(['COOH', 'H', 'H', 'COOH', 'H', 'H'])),
    comp('Ethylene glycol part', 'C2H6O2', 'linking part', mol('C2H6O2')),
  ]),
  nylon: scene('Nylon — amide links, like protein bonds', POLY, [
    comp('Hexamethylenediamine part', 'C6H16N2', 'one building block', mol('C6H16N2')),
    comp('Adipic acid part', 'C6H10O4', 'other building block', dicarboxylicAcid(6)),
  ]),
  silicone: scene('Silicone — Si–O backbone with methyl groups', POLY + ' The flexible Si–O backbone with water-repelling methyl (CH3) groups on every silicon is why silicone stays flexible and heat-resistant. PDMS type shown; recipes vary.', [
    comp('Silicone (PDMS) fragment', '(C2H6OSi)n', 'repeating unit', siliconeFragment()),
  ]),
  'natural-rubber': scene('Natural rubber — isoprene units', POLY, [
    comp('Isoprene unit', 'C5H8', 'repeating unit', mol('C5H8')),
  ]),
  'synthetic-rubber': scene('Synthetic rubber — styrene + butadiene units', POLY, [
    comp('Butadiene unit', 'C4H6', 'main unit', mol('C4H6')),
    comp('Styrene unit', 'C8H8', 'second unit', aromatic(['vinyl', 'H', 'H', 'H', 'H', 'H'])),
  ]),
  bakelite: scene('Bakelite — phenol + formaldehyde network', 'Representative 3D — bakelite is a hard cross-linked network, not single chains. Its two building blocks are shown.', [
    comp('Phenol', 'C6H6O', 'building block', aromatic(['OH', 'H', 'H', 'H', 'H', 'H'])),
    comp('Formaldehyde', 'CH2O', 'building block', mol('CH2O')),
  ]),
  'epoxy-resin': scene('Epoxy resin — ring parts that cross-link hard', 'Representative 3D — epoxy hardens when its parts cross-link into a network. A typical ring part is shown.', [
    comp('Bisphenol A part', 'C15H16O2', 'typical part', bisphenolA()),
  ]),
  polycarbonate: scene('Polycarbonate — carbonate links + rings', POLY, [
    comp('Bisphenol A part', 'C15H16O2', 'ring part', bisphenolA()),
    comp('Carbonate link', '–O–CO–O– link', 'linking group', carbonateLink()),
  ]),
  'acrylic-pmma': scene('Acrylic (PMMA) — ester side groups', POLY, [
    comp('Methyl methacrylate unit', 'C5H8O2', 'repeating unit', mol('C5H8O2')),
  ]),
  starch: scene('Starch — glucose rings joined in chains', POLY + ' Alpha links between glucose units; dashed ends continue the chain.', [
    comp('Glucose ring unit', 'C6H10O5 unit', 'repeating unit', polysaccharideUnit(false)),
  ]),
  cellulose: scene('Cellulose — glucose rings, straighter chains', POLY + ' Same glucose unit as starch but beta links (flipped link direction) make straight chains — that is why we cannot digest it.', [
    comp('Glucose ring unit', 'C6H10O5 unit', 'repeating unit', polysaccharideUnit(true)),
  ]),
  pectin: scene('Pectin — sugar-acid ring units', POLY, [
    comp('Galacturonic acid unit', 'C6H8O6 unit', 'repeating unit', uronicUnit()),
  ]),
  'pectic-acid': scene('Pectic acid — sugar-acid ring units', POLY, [
    comp('Galacturonic acid unit', 'C6H8O6 unit', 'repeating unit', uronicUnit()),
  ]),
  'alginic-acid': scene('Alginic acid — seaweed sugar-acid units', POLY, [
    comp('Mannuronic acid unit', 'C6H8O6 unit', 'repeating unit', uronicUnit()),
  ]),
  'hyaluronic-acid': scene('Hyaluronic acid — two sugar units repeating', POLY, [
    comp('Glucuronic acid unit', 'C6H8O6 unit', 'one of two units', uronicUnit()),
    comp('N-acetylglucosamine unit', 'C8H13NO5 unit', 'second unit', glucosamineUnit()),
  ]),
  gelatin: scene('Gelatin — protein chains from collagen', 'Representative 3D — gelatin is broken-down collagen protein. Amino-acid building blocks are shown.', [
    comp('Glycine (building block)', 'C2H5NO2', 'most common unit', mol('C2H5NO2')),
    comp('Proline (building block)', 'C5H9NO2', 'common unit', mol('C5H9NO2')),
  ]),
  protein: scene('Proteins — amino acids joined in chains', 'Representative 3D — proteins are long amino-acid chains folded into shapes. Two building blocks are shown.', [
    comp('Glycine', 'C2H5NO2', 'building block', mol('C2H5NO2')),
    comp('Alanine', 'C3H7NO2', 'building block', mol('C3H7NO2')),
  ]),
  keratin: scene('Keratin — tough protein of hair and nails', 'Representative 3D — keratin is a protein chain with sulfur cross-links. Building blocks are shown.', [
    comp('Cysteine (sulfur unit)', 'C3H7NO2S', 'cross-link unit', mol('C3H7NO2S')),
    comp('Alanine', 'C3H7NO2', 'building block', mol('C3H7NO2')),
  ]),
  collagen: scene('Collagen — triple-helix protein', 'Representative 3D — collagen is three protein chains wound together. Its main building block is shown.', [
    comp('Glycine', 'C2H5NO2', 'every third unit', mol('C2H5NO2')),
    comp('Proline', 'C5H9NO2', 'common unit', mol('C5H9NO2')),
  ]),
  haemoglobin: scene('Haemoglobin — protein + iron heme groups', 'Representative 3D — haemoglobin is a large folded protein holding four iron-containing heme groups. The iron centre idea is shown simplified.', [
    comp('Heme iron centre', 'FeN4 core', 'Fe held by 4 ring nitrogens; O2 binds above', hemeCentre()),
    comp('Glycine (protein unit)', 'C2H5NO2', 'protein building block', mol('C2H5NO2')),
  ]),
  dna: scene('DNA — sugar-phosphate backbone + bases', 'Representative 3D — DNA is a very long double helix. Its three building parts are shown separately.', [
    comp('Phosphate part', 'PO4 part', 'backbone', phosphatePart()),
    comp('Deoxyribose sugar', 'C5H10O4', 'backbone (5-membered ring)', deoxyriboseSugar()),
    comp('Adenine base (example)', 'C5H5N5', 'one of 4 bases', mol('C5H5N5')),
  ]),
  rna: scene('RNA — sugar-phosphate backbone + bases', 'Representative 3D — RNA is a single-stranded chain. Its three building parts are shown separately.', [
    comp('Phosphate part', 'PO4 part', 'backbone', phosphatePart()),
    comp('Ribose sugar', 'C5H10O5', 'backbone (5-membered ring)', riboseSugar()),
    comp('Uracil base (example)', 'C4H4N2O2', 'one of 4 bases', mol('C4H4N2O2')),
  ]),
  graphene: scene('Graphene — one-atom-thick carbon sheet', 'Representative 3D — a fragment of the honeycomb carbon sheet. Real graphene continues far beyond this piece.', [
    comp('Graphene fragment', 'C sheet', 'honeycomb fragment', grapheneSheet(3, 2)),
  ]),
  'activated-carbon': scene('Activated carbon — porous carbon network', 'Representative 3D — activated carbon is a sponge-like carbon network full of tiny pores that trap impurities.', [
    comp('Carbon network fragment', 'mostly C', 'porous fragment', grapheneSheet(3, 2)),
  ]),
  glass: scene('Glass — silicon–oxygen network', 'Representative 3D — glass is a disordered Si–O network, not separate molecules. A network fragment is shown.', [
    comp('Silica network fragment', 'SiO2 network', 'main part', silicaNetwork()),
  ]),
  'silica-gel': scene('Silica gel — porous silica network', 'Representative 3D — silica gel is a porous Si–O network that absorbs water into its pores.', [
    comp('Silica network fragment', 'SiO2 network', 'porous part', silicaNetwork()),
    comp('Water (absorbed)', 'H2O', 'trapped in pores', mol('H2O')),
  ]),
  asbestos: scene('Asbestos — silicate chains (banned, dangerous)', 'Representative 3D — asbestos minerals are silicate chains that split into harmful fibres. A chain fragment is shown; never handle it.', [
    comp('Silicate chain fragment', 'Si–O chain', 'fibre mineral', silicaNetwork()),
  ]),
  // Representative fragments for network/element entries whose bare
  // formula (C, S, P, SiO2, C60) is a ratio, not a molecule (v7.57.0:
  // these used to draw one ball with zero bonds, or O=Si=O).
  graphite: scene('Graphite — honeycomb carbon layers', 'Representative 3D — two fragments of the flat honeycomb layers. Each carbon bonds to 3 neighbours in its layer; dashed lines are the weak attraction between layers, which slide over each other (pencil lead).', [
    comp('Graphite layers (fragment)', 'C layers', 'each C bonded to 3 neighbours', graphiteLayers()),
  ]),
  diamond: scene('Diamond — 3D carbon network', 'Representative 3D — a fragment of the rigid network. The centre carbon and its neighbours each bond to 4 carbons in a tetrahedron; dashed ends continue the network.', [
    comp('Diamond network (fragment)', 'C network', 'each C bonded to 4 neighbours', diamondFragment()),
  ]),
  sulfur: scene('Sulfur — S8 crown rings', 'Representative 3D — ordinary sulfur is eight-atom crown-shaped rings. Each sulfur bonds to 2 neighbours and keeps two lone pairs.', [
    comp('Sulfur ring', 'S8', 'one ring molecule', sulfurRing()),
  ]),
  phosphorus: scene('Phosphorus — P4 units and linked networks', 'Representative 3D — white phosphorus is P4 tetrahedra (each P bonded to the other 3, very reactive); red phosphorus links these units into a safer network (simplified ladder fragment, dashed ends continue).', [
    comp('White phosphorus unit', 'P4', 'tetrahedron', phosphorusTetrahedron()),
    comp('Red phosphorus network (simplified)', 'P network', 'linked units fragment', redPhosphorusNetwork()),
  ]),
  fullerene: scene('Fullerene — C60 football cage', 'Representative 3D — the exact cage: 60 carbons, each bonded to 3 neighbours, 90 bonds in total (30 double + 60 single in one resonance picture).', [
    comp('Buckyball cage', 'C60', '60 carbons, 90 bonds', fullereneCage()),
  ]),
  silica: scene('Silica — silicon–oxygen network', 'Representative 3D — quartz/sand is a network, not O=Si=O molecules: every silicon bonds to 4 oxygens and every oxygen bridges 2 silicons. Dashed stubs show where this fragment was cut from the network.', [
    comp('Silica network fragment', 'SiO2 network', 'Si bonded to 4 O, O bridges 2 Si', silicaNetwork()),
  ]),

  // ---------------------------------------------------------- Alloys
  steel: scene('Steel — iron with a little carbon', 'Representative 3D — steel is iron atoms in a lattice with a small amount of carbon squeezed between them.', [
    comp('Iron lattice + carbon', 'Fe + <2% C', 'typically under 2% carbon', lattice([['Fe', 'Fe', 'Fe', 'Fe'], ['Fe', 'C', 'Fe', 'Fe'], ['Fe', 'Fe', 'Fe', 'Fe']])),
  ]),
  'stainless-steel': scene('Stainless steel — iron + chromium + nickel', 'Representative 3D — chromium forms a protective oxide skin so it does not rust easily.', [
    comp('Fe–Cr–Ni lattice', 'Fe + ~18% Cr + ~8% Ni', 'typical 304 grade', lattice([['Fe', 'Cr', 'Fe', 'Ni'], ['Fe', 'Fe', 'Cr', 'Fe'], ['Ni', 'Fe', 'Fe', 'Cr']])),
  ]),
  brass: scene('Brass — copper + zinc lattice', 'Representative 3D — brass atoms sit in one mixed metal lattice.', [
    comp('Cu–Zn lattice', 'Cu + Zn', 'typically ~60% Cu, ~40% Zn', lattice([['Cu', 'Zn', 'Cu', 'Zn'], ['Zn', 'Cu', 'Zn', 'Cu'], ['Cu', 'Zn', 'Cu', 'Zn']])),
  ]),
  bronze: scene('Bronze — copper + tin lattice', 'Representative 3D — bronze is mostly copper with tin mixed into the lattice.', [
    comp('Cu–Sn lattice', 'Cu + Sn', 'typically ~88% Cu, ~12% Sn', lattice([['Cu', 'Cu', 'Sn', 'Cu'], ['Cu', 'Sn', 'Cu', 'Cu'], ['Cu', 'Cu', 'Cu', 'Sn']])),
  ]),
  solder: scene('Solder — tin + lead lattice', 'Representative 3D — traditional solder melts easily to join wires. Lead-free types also exist.', [
    comp('Sn–Pb lattice', 'Sn + Pb', 'traditional ~63% Sn, ~37% Pb', lattice([['Sn', 'Pb', 'Sn', 'Pb'], ['Pb', 'Sn', 'Pb', 'Sn'], ['Sn', 'Pb', 'Sn', 'Pb']])),
  ]),
  amalgam: scene('Dental amalgam — mercury + silver alloy', 'Representative 3D — amalgam sets hard as mercury alloys with silver-tin powder.', [
    comp('Hg–Ag–Sn lattice', 'Hg + Ag + Sn', 'typically ~50% mercury', lattice([['Hg', 'Ag', 'Hg', 'Sn'], ['Ag', 'Hg', 'Sn', 'Hg'], ['Hg', 'Sn', 'Hg', 'Ag']])),
  ]),

  // ---------------------------------------------------------- Everyday mixtures
  soap: scene('Inside soap — long chain with a salt head', MIX + ' The chain end grabs grease, the head end loves water.', [
    comp('Sodium stearate (example)', 'C18H35NaO2', 'typical soap molecule', fattyChain(18, 'COONa')),
  ]),
  detergent: scene('Inside detergent — synthetic surfactant', MIX, [
    comp('Sodium dodecyl sulfate (example)', 'C12H25NaO4S', 'typical detergent molecule', fattyChain(12, 'OSO3Na')),
  ]),
  shampoo: scene('Inside shampoo — gentle surfactant + water', MIX, [
    comp('Surfactant (example)', 'C12H25NaO4S type', 'cleaning part', fattyChain(12, 'OSO3Na')),
    comp('Water', 'H2O', 'most of the bottle', mol('H2O')),
  ]),
  'dishwashing-liquid': scene('Inside dishwashing liquid — surfactant + water', MIX, [
    comp('Surfactant (example)', 'C12H25NaO4S type', 'grease-cutting part', fattyChain(12, 'OSO3Na')),
    comp('Water', 'H2O', 'main part', mol('H2O')),
  ]),
  'fabric-softener': scene('Inside fabric softener — cationic surfactant', MIX, [
    comp('Long-chain ammonium (example)', 'C19H42ClN type', 'softening part', fattyChain(16, 'NMe3Cl')),
    comp('Water', 'H2O', 'main part', mol('H2O')),
  ]),
  toothpaste: scene('Inside toothpaste — mild abrasive + fluoride', MIX, [
    comp('Calcium carbonate', 'CaCO3', 'mild abrasive part', mol('CaCO3')),
    comp('Sodium fluoride', 'NaF', 'fluoride part', mol('NaF')),
  ]),
  'hand-sanitizer': scene('Inside hand sanitizer — alcohol + water', MIX, [
    comp('Ethanol', 'C2H6O', 'typically ~60–70%', mol('C2H6O')),
    comp('Water', 'H2O', 'rest of the bottle', mol('H2O')),
  ]),
  'glass-cleaner': scene('Inside glass cleaner — ammonia + water', MIX, [
    comp('Ammonia', 'NH3', 'small part', mol('NH3')),
    comp('Water', 'H2O', 'main part', mol('H2O')),
    comp('Ethanol', 'C2H6O', 'helps it dry fast', mol('C2H6O')),
  ]),
  'air-freshener': scene('Inside air freshener — fragrance molecules', MIX, [
    comp('Limonene (example fragrance)', 'C10H16', 'citrus smell part', mol('C10H16')),
    comp('Ethanol', 'C2H6O', 'carrier part', mol('C2H6O')),
  ]),
  'disinfectant-liquid': scene('Inside disinfectant liquid — phenolic part', MIX, [
    comp('Phenol-type part', 'C6H6O type', 'germ-killing part', aromatic(['OH', 'H', 'H', 'H', 'H', 'H'])),
    comp('Water', 'H2O', 'main part', mol('H2O')),
  ]),
  'antiseptic-dettol-type': scene('Inside antiseptic liquid — chloroxylenol', MIX, [
    comp('Chloroxylenol', 'C8H9ClO', 'active part', aromatic(['OH', 'CH3', 'H', 'Cl', 'H', 'CH3'])),
    comp('Water / alcohol base', 'H2O', 'carrier part', mol('H2O')),
  ]),
  'iodine-tincture': scene('Inside iodine tincture — iodine in alcohol', MIX, [
    comp('Iodine', 'I2', 'active part', mol('I2')),
    comp('Ethanol', 'C2H6O', 'solvent part', mol('C2H6O')),
  ]),
  sunscreen: scene('Inside sunscreen — mineral UV blockers', MIX, [
    comp('Zinc oxide', 'ZnO', 'UV-blocking part', mol('ZnO')),
    comp('Titanium dioxide', 'TiO2', 'UV-blocking part', mol('TiO2')),
  ]),
  honey: scene('Inside honey — glucose + fructose sugars', MIX, [
    comp('Glucose', 'C6H12O6', 'typically ~30% of honey', glucoseSugar()),
    comp('Fructose', 'C6H12O6', 'typically ~38% of honey', fructoseSugar()),
    comp('Water', 'H2O', 'typically ~17% of honey', mol('H2O')),
  ]),
  'olive-oil': scene('Inside olive oil — fatty-acid chains', MIX, [
    comp('Oleic acid chain (main part)', 'C18H34O2 part', 'main fatty acid', fattyChain(18, 'COOH', [8])),
    comp('Glycerol backbone', 'C3H8O3', 'holds 3 chains', mol('C3H8O3')),
  ]),
  'omega-3': scene('Omega-3 — long chains with many double bonds', 'Representative 3D — omega-3 is a class of fatty acids (EPA, DHA). One long-chain example with double bonds is shown.', [
    comp('EPA-type chain (example)', 'C20H30O2', 'class example', fattyChain(20, 'COOH', [2, 5, 8, 11, 14])),
  ]),
  'baking-powder': scene('Inside baking powder — base + acid + starch', MIX + ' Wetting it makes CO2 bubbles that raise the dough.', [
    comp('Sodium hydrogencarbonate', 'NaHCO3', 'base part', mol('NaHCO3')),
    comp('Citric acid (acid part)', 'C6H8O7', 'acid part', mol('C6H8O7')),
  ]),
  yeast: scene('Yeast — living cells that make CO2', 'Representative 3D — yeast is living single-celled fungus, not a chemical molecule. The sugar it eats and gas it makes are shown.', [
    comp('Glucose (food)', 'C6H12O6', 'what yeast eats', glucoseSugar()),
    comp('Carbon dioxide (made)', 'CO2', 'bubbles that raise dough', mol('CO2')),
  ]),
  ors: scene('Inside ORS — salts + glucose in water', MIX, [
    comp('Sodium chloride', 'NaCl', 'salt part', mol('NaCl')),
    comp('Potassium chloride', 'KCl', 'salt part', mol('KCl')),
    comp('Glucose', 'C6H12O6', 'sugar part', glucoseSugar()),
  ]),
  compost: scene('Inside compost — decaying plant matter', 'Representative 3D — compost is rotting plant material; microbes break cellulose down into humus, water and CO2.', [
    comp('Cellulose (plant fibre)', 'C6H10O5 unit', 'main plant part', polysaccharideUnit(true)),
    comp('Water', 'H2O', 'moisture part', mol('H2O')),
    comp('Carbon dioxide (released)', 'CO2', 'gas part', mol('CO2')),
  ]),
  cement: scene('Inside cement — calcium silicate minerals', 'Representative 3D — cement powder is ground clinker minerals plus gypsum; it hardens by reacting with water.', [
    comp('Calcium oxide part', 'CaO part', 'clinker part', mol('CaO')),
    comp('Silica network part', 'SiO2 network', 'clinker part', silicaNetwork()),
    comp('Gypsum part', 'CaSO4·2H2O', 'controls setting', mol('CaSO4·2H2O', 'salt')),
  ]),
  superphosphate: scene('Inside superphosphate fertilizer', MIX, [
    comp('Calcium dihydrogenphosphate', 'Ca(H2PO4)2', 'phosphate part', mol('CaH4P2O8')),
    comp('Calcium sulfate', 'CaSO4', 'gypsum part', mol('CaSO4')),
  ]),
  'calcium-ammonium-nitrate': scene('Inside CAN fertilizer', MIX, [
    comp('Ammonium nitrate', 'NH4NO3', 'nitrogen part', mol('NH4NO3', 'salt')),
    comp('Calcium carbonate', 'CaCO3', 'limestone part', mol('CaCO3')),
  ]),
  'npk-fertilizer': scene('Inside NPK fertilizer — N, P and K salts', MIX, [
    comp('Urea (nitrogen)', 'CH4N2O', 'N part', mol('CH4N2O')),
    comp('Potassium chloride (potassium)', 'KCl', 'K part', mol('KCl')),
    comp('Phosphate part', 'H3PO4 part', 'P part', mol('H3PO4')),
  ]),
  penicillin: scene('Penicillin — beta-lactam ring antibiotics', 'Representative 3D — penicillins are a class sharing a four-membered beta-lactam ring. A simplified core idea is shown.', [
    comp('Beta-lactam core (simplified)', 'C3H5NO ring part', 'active ring', mol('C3H5NO')),
    comp('Sulfur ring part (simplified)', 'C3H6S part', 'second ring', mol('C3H6S')),
  ]),
  'universal-indicator': scene('Universal indicator — a dye mixture', MIX + ' Several dyes change colour at different pH values, giving the full rainbow scale.', [
    comp('Methyl orange (one dye)', 'C14H14N3NaO3S', 'one dye part', mol('C14H14N3NaO3S')),
    comp('Water / alcohol base', 'H2O', 'carrier part', mol('H2O')),
  ]),
  litmus: scene('Litmus — natural dye mixture', MIX + ' Litmus comes from lichens and is a mixture of dyes.', [
    comp('Dye ring part (representative)', 'varies', 'colour part', aromatic(['OH', 'H', 'OH', 'H', 'H', 'H'])),
    comp('Water base', 'H2O', 'carrier part', mol('H2O')),
  ]),
  'fehling-solution': scene('Fehling solution — copper + alkali + tartrate', MIX, [
    comp('Copper sulfate', 'CuSO4', 'blue copper part', mol('CuSO4')),
    comp('Sodium hydroxide', 'NaOH', 'alkali part', mol('NaOH')),
  ]),
  'bleaching-powder': scene('Inside bleaching powder — chlorinated lime', MIX, [
    comp('Calcium hypochlorite', 'Ca(OCl)2', 'active bleaching part', mol('CaCl2O2')),
    comp('Calcium hydroxide', 'Ca(OH)2', 'lime part', mol('Ca(OH)2')),
  ]),
  'copper-carbonate': scene('Basic copper carbonate — carbonate + hydroxide', MIX, [
    comp('Copper carbonate part', 'CuCO3 part', 'carbonate part', mol('CuCO3')),
    comp('Copper hydroxide part', 'Cu(OH)2 part', 'hydroxide part', mol('Cu(OH)2')),
  ]),
}

export const mixtureSceneOf = (entryId: string): MixtureScene | null => MIXTURE_SCENES[entryId] ?? null

/** Entries with a written formula whose honest 3D is still a
 * representative fragment scene (network/element forms), not the
 * formula ball model (v7.57.0). */
export const REPRESENTATIVE_FRAGMENT_IDS = new Set([
  'graphite', 'diamond', 'sulfur', 'phosphorus', 'fullerene', 'silica',
])
