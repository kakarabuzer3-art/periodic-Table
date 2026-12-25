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
 * bond graph + bond orders as the single-entry 3D model. */
function mol(formula: string): Part {
  const composition = compositionOf(formula)
  if (!composition) return { atoms: [], bonds: [] }
  const kind = electronInfoOf(composition, '', false).kind
  const { balls, scaled } = atomBalls(composition, formula, kind)
  const bonds = schematicBonds(balls, kind, formula)
  const accounting = electronAccounting(composition, '', false, balls, bonds, scaled)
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

/** Fatty-acid / surfactant chain: long carbon zigzag with a head group.
 * doubleAt lists carbon indices that carry a C=C double bond. */
function fattyChain(carbons: number, head: 'COOH' | 'COONa' | 'OH' | 'SO3Na', doubleAt: number[] = []): Part {
  const part = alkane(carbons)
  const atoms = [...part.atoms]
  const bonds = part.bonds.map((b) => {
    if (b.a < carbons && b.b < carbons && doubleAt.includes(b.a)) return { ...b, order: 2 as const }
    return b
  })
  // Head group on the last carbon: replace one of its hydrogens.
  const lastC = carbons - 1
  const c = atoms[lastC]!
  const add = (symbol: string, x: number, y: number, z: number, from: number, order: 0 | 1 | 2 | 3) => {
    atoms.push(atom(symbol, x, y, z))
    bonds.push({ a: from, b: atoms.length - 1, order })
    return atoms.length - 1
  }
  if (head === 'OH') {
    const o = add('O', c.x + 0.85, c.y + 0.45, 0, lastC, 1)
    add('H', c.x + 1.35, c.y + 0.95, 0.25, o, 1)
  } else if (head === 'COOH' || head === 'COONa') {
    add('O', c.x + 0.8, c.y + 0.75, 0, lastC, 2)
    const o = add('O', c.x + 0.85, c.y - 0.6, 0.2, lastC, 1)
    if (head === 'COOH') add('H', c.x + 1.45, c.y - 0.95, 0.35, o, 1)
    else add('Na', c.x + 1.7, c.y - 0.75, 0.2, o, 0)
  } else {
    const s = add('S', c.x + 0.95, c.y + 0.3, 0, lastC, 1)
    add('O', c.x + 1.35, c.y + 1.1, 0, s, 2)
    add('O', c.x + 1.75, c.y - 0.35, 0.4, s, 2)
    const o = add('O', c.x + 1.3, c.y - 0.15, -0.7, s, 1)
    add('Na', c.x + 2.1, c.y - 0.5, -0.7, o, 0)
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
    else if (sub === 'CH3') {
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

/** Vinyl polymer fragment: 6-carbon chain, substituent on every 2nd
 * carbon, dashed ends = the chain continues (…n). */
function vinylPolymer(substituent: 'H' | 'CH3' | 'Cl' | 'phenyl' | 'F'): Part {
  const atoms: SceneAtom[] = []
  const bonds: SceneBond[] = []
  const n = 6
  for (let i = 0; i < n; i++) {
    atoms.push(atom('C', (i - (n - 1) / 2) * 0.92, i % 2 === 0 ? 0.3 : -0.3, 0))
    if (i > 0) bonds.push({ a: i - 1, b: i, order: 1 })
  }
  for (let i = 0; i < n; i++) {
    const c = atoms[i]!
    const up = c.y > 0 ? 1 : -1
    atoms.push(atom('H', c.x, c.y + up * 0.55, 0.45))
    bonds.push({ a: i, b: atoms.length - 1, order: 1 })
    if (i % 2 === 1 && substituent !== 'H') {
      if (substituent === 'CH3') {
        atoms.push(atom('C', c.x, c.y + up * 0.95, -0.3))
        bonds.push({ a: i, b: atoms.length - 1, order: 1 })
      } else if (substituent === 'phenyl') {
        const ring = aromatic(['H', 'H', 'H', 'H', 'H', 'H'])
        const base = atoms.length
        ring.atoms.forEach((a) => atoms.push(atom(a.symbol, c.x + a.x * 0.8, c.y + up * 1.55 + a.y * 0.8, a.z)))
        ring.bonds.forEach((b) => bonds.push({ a: base + b.a, b: base + b.b, order: b.order }))
        bonds.push({ a: i, b: base + 4, order: 1 })
      } else {
        atoms.push(atom(substituent, c.x, c.y + up * 0.9, -0.25))
        bonds.push({ a: i, b: atoms.length - 1, order: 1 })
      }
    } else {
      atoms.push(atom('H', c.x, c.y + up * 0.55, -0.5))
      bonds.push({ a: i, b: atoms.length - 1, order: 1 })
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

/** Graphene / activated-carbon honeycomb sheet fragment. */
function grapheneSheet(cols = 4, rows = 3): Part {
  const atoms: SceneAtom[] = []
  const bonds: SceneBond[] = []
  const dx = 0.82
  const dy = 0.72
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      atoms.push(atom('C', (c - (cols - 1) / 2) * dx + (r % 2 ? dx / 2 : 0), (r - (rows - 1) / 2) * dy, 0))
    }
  }
  for (let i = 0; i < atoms.length; i++) {
    for (let j = i + 1; j < atoms.length; j++) {
      const a = atoms[i]!
      const b = atoms[j]!
      if (Math.hypot(a.x - b.x, a.y - b.y) < 0.95) bonds.push({ a: i, b: j, order: 1 })
    }
  }
  return { atoms, bonds }
}

/** Silica network fragment: Si atoms bridged by O (glass, silica gel). */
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
  return { atoms, bonds }
}

/** Glucose ring unit (starch / cellulose / pectin building block). */
function sugarRing(): Part {
  const atoms: SceneAtom[] = []
  const bonds: SceneBond[] = []
  const ringSyms = ['C', 'C', 'C', 'C', 'C', 'O']
  ringSyms.forEach((s, i) => {
    const ang = (i / 6) * Math.PI * 2 - Math.PI / 2
    atoms.push(atom(s, Math.cos(ang) * 0.95, Math.sin(ang) * 0.95, i % 2 ? 0.22 : -0.1))
  })
  for (let i = 0; i < 6; i++) bonds.push({ a: i, b: (i + 1) % 6, order: 1 })
  for (let i = 0; i < 5; i++) {
    const c = atoms[i]!
    const ux = c.x / 0.95
    const uy = c.y / 0.95
    atoms.push(atom('O', c.x + ux * 0.8, c.y + uy * 0.8, 0.35))
    bonds.push({ a: i, b: atoms.length - 1, order: 1 })
    atoms.push(atom('H', c.x + ux * 1.25, c.y + uy * 1.25, 0.55))
    bonds.push({ a: atoms.length - 2, b: atoms.length - 1, order: 1 })
  }
  return { atoms, bonds }
}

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
    comp('Methyl oleate (example)', 'C19H36O2', 'typical biodiesel molecule', fattyChain(17, 'COONa', [8])),
    comp('Methanol (used to make it)', 'CH3OH', 'reactant, mostly removed', mol('CH4O')),
  ]),
  bitumen: scene('Inside bitumen — the heaviest, stickiest part', MIX, [
    comp('Very long chain (example)', 'C24H50', 'heavy hydrocarbon part', alkane(20)),
    comp('Ring part (example)', 'C6H6 ring part', 'aromatic part', aromatic(['H', 'H', 'H', 'H', 'H', 'H'])),
  ]),
  'paraffin-wax': scene('Inside paraffin wax — long straight chains', MIX + ' Chains around C20–C40 pack together into a solid wax.', [
    comp('Long alkane (example)', 'C24H50', 'typical wax chain', alkane(18)),
  ]),
  coal: scene('Inside coal — mostly a carbon network', 'Representative 3D — coal is mainly fused carbon rings with hydrogen, oxygen and sulfur impurities. No single molecule exists.', [
    comp('Fused carbon rings (fragment)', 'mostly C', 'main part', grapheneSheet(5, 3)),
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
    comp('Glucose centre', 'C6H12O6', 'central sugar', sugarRing()),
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
    comp('Adipic acid part', 'C6H10O4', 'other building block', fattyChain(4, 'COOH')),
  ]),
  silicone: scene('Silicone — silicon–oxygen backbone', POLY + ' The Si–O backbone is why silicone stays flexible and heat-resistant.', [
    comp('Silicone fragment', '(SiO)n backbone', 'repeating unit', silicaNetwork()),
  ]),
  'natural-rubber': scene('Natural rubber — isoprene units', POLY, [
    comp('Isoprene unit', 'C5H8', 'repeating unit', mol('C5H8')),
  ]),
  'synthetic-rubber': scene('Synthetic rubber — styrene + butadiene units', POLY, [
    comp('Butadiene unit', 'C4H6', 'main unit', mol('C4H6')),
    comp('Styrene unit', 'C8H8', 'second unit', aromatic(['H', 'H', 'H', 'H', 'H', 'H'])),
  ]),
  bakelite: scene('Bakelite — phenol + formaldehyde network', 'Representative 3D — bakelite is a hard cross-linked network, not single chains. Its two building blocks are shown.', [
    comp('Phenol', 'C6H6O', 'building block', aromatic(['OH', 'H', 'H', 'H', 'H', 'H'])),
    comp('Formaldehyde', 'CH2O', 'building block', mol('CH2O')),
  ]),
  'epoxy-resin': scene('Epoxy resin — ring parts that cross-link hard', 'Representative 3D — epoxy hardens when its parts cross-link into a network. A typical ring part is shown.', [
    comp('Bisphenol ring part', 'C15H16O2 part', 'typical part', aromatic(['OH', 'H', 'H', 'CH3', 'H', 'H'])),
  ]),
  polycarbonate: scene('Polycarbonate — carbonate links + rings', POLY, [
    comp('Bisphenol ring part', 'C15H16O2 part', 'ring part', aromatic(['OH', 'H', 'H', 'CH3', 'H', 'H'])),
    comp('Carbonate link', 'CO3 part', 'linking group', mol('CO2')),
  ]),
  'acrylic-pmma': scene('Acrylic (PMMA) — ester side groups', POLY, [
    comp('Methyl methacrylate unit', 'C5H8O2', 'repeating unit', mol('C5H8O2')),
  ]),
  starch: scene('Starch — glucose rings joined in chains', POLY, [
    comp('Glucose ring unit', 'C6H10O5 unit', 'repeating unit', sugarRing()),
  ]),
  cellulose: scene('Cellulose — glucose rings, straighter chains', POLY + ' Same glucose unit as starch, joined differently — that is why we cannot digest it.', [
    comp('Glucose ring unit', 'C6H10O5 unit', 'repeating unit', sugarRing()),
  ]),
  pectin: scene('Pectin — sugar-acid ring units', POLY, [
    comp('Galacturonic acid unit', 'C6H8O6 unit', 'repeating unit', sugarRing()),
  ]),
  'pectic-acid': scene('Pectic acid — sugar-acid ring units', POLY, [
    comp('Galacturonic acid unit', 'C6H8O6 unit', 'repeating unit', sugarRing()),
  ]),
  'alginic-acid': scene('Alginic acid — seaweed sugar-acid units', POLY, [
    comp('Mannuronic acid unit', 'C6H8O6 unit', 'repeating unit', sugarRing()),
  ]),
  'hyaluronic-acid': scene('Hyaluronic acid — two sugar units repeating', POLY, [
    comp('Sugar ring unit', 'C6H10O5 unit', 'one of two units', sugarRing()),
    comp('Sugar-acid ring unit', 'C6H8O6 unit', 'second unit', sugarRing()),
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
    comp('Iron centre (simplified)', 'Fe in heme ring', 'carries oxygen', lattice([['N', 'N'], ['N', 'Fe', 'N'], ['N', 'N']])),
    comp('Glycine (protein unit)', 'C2H5NO2', 'protein building block', mol('C2H5NO2')),
  ]),
  dna: scene('DNA — sugar-phosphate backbone + bases', 'Representative 3D — DNA is a very long double helix. Its three building parts are shown separately.', [
    comp('Phosphate part', 'PO4 part', 'backbone', mol('H3PO4')),
    comp('Deoxyribose sugar', 'C5H10O4', 'backbone', sugarRing()),
    comp('Adenine base (example)', 'C5H5N5', 'one of 4 bases', mol('C5H5N5')),
  ]),
  rna: scene('RNA — sugar-phosphate backbone + bases', 'Representative 3D — RNA is a single-stranded chain. Its three building parts are shown separately.', [
    comp('Phosphate part', 'PO4 part', 'backbone', mol('H3PO4')),
    comp('Ribose sugar', 'C5H10O5', 'backbone', sugarRing()),
    comp('Uracil base (example)', 'C4H4N2O2', 'one of 4 bases', mol('C4H4N2O2')),
  ]),
  graphene: scene('Graphene — one-atom-thick carbon sheet', 'Representative 3D — a fragment of the honeycomb carbon sheet. Real graphene continues far beyond this piece.', [
    comp('Graphene fragment', 'C sheet', 'honeycomb fragment', grapheneSheet(5, 4)),
  ]),
  'activated-carbon': scene('Activated carbon — porous carbon network', 'Representative 3D — activated carbon is a sponge-like carbon network full of tiny pores that trap impurities.', [
    comp('Carbon network fragment', 'mostly C', 'porous fragment', grapheneSheet(4, 3)),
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
    comp('Sodium stearate (example)', 'C18H35NaO2', 'typical soap molecule', fattyChain(16, 'COONa')),
  ]),
  detergent: scene('Inside detergent — synthetic surfactant', MIX, [
    comp('Sodium dodecyl sulfate (example)', 'C12H25NaO4S', 'typical detergent molecule', fattyChain(11, 'SO3Na')),
  ]),
  shampoo: scene('Inside shampoo — gentle surfactant + water', MIX, [
    comp('Surfactant (example)', 'C12H25NaO4S type', 'cleaning part', fattyChain(11, 'SO3Na')),
    comp('Water', 'H2O', 'most of the bottle', mol('H2O')),
  ]),
  'dishwashing-liquid': scene('Inside dishwashing liquid — surfactant + water', MIX, [
    comp('Surfactant (example)', 'C12H25NaO4S type', 'grease-cutting part', fattyChain(11, 'SO3Na')),
    comp('Water', 'H2O', 'main part', mol('H2O')),
  ]),
  'fabric-softener': scene('Inside fabric softener — cationic surfactant', MIX, [
    comp('Long-chain ammonium (example)', 'C19H42ClN type', 'softening part', fattyChain(16, 'OH')),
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
    comp('Glucose', 'C6H12O6', 'typically ~30% of honey', sugarRing()),
    comp('Fructose', 'C6H12O6', 'typically ~38% of honey', sugarRing()),
    comp('Water', 'H2O', 'typically ~17% of honey', mol('H2O')),
  ]),
  'olive-oil': scene('Inside olive oil — fatty-acid chains', MIX, [
    comp('Oleic acid chain (main part)', 'C18H34O2 part', 'main fatty acid', fattyChain(16, 'COOH', [8])),
    comp('Glycerol backbone', 'C3H8O3', 'holds 3 chains', mol('C3H8O3')),
  ]),
  'omega-3': scene('Omega-3 — long chains with many double bonds', 'Representative 3D — omega-3 is a class of fatty acids (EPA, DHA). One long-chain example with double bonds is shown.', [
    comp('EPA-type chain (example)', 'C20H30O2', 'class example', fattyChain(18, 'COOH', [4, 7, 10, 13, 16])),
  ]),
  'baking-powder': scene('Inside baking powder — base + acid + starch', MIX + ' Wetting it makes CO2 bubbles that raise the dough.', [
    comp('Sodium hydrogencarbonate', 'NaHCO3', 'base part', mol('NaHCO3')),
    comp('Citric acid (acid part)', 'C6H8O7', 'acid part', mol('C6H8O7')),
  ]),
  yeast: scene('Yeast — living cells that make CO2', 'Representative 3D — yeast is living single-celled fungus, not a chemical molecule. The sugar it eats and gas it makes are shown.', [
    comp('Glucose (food)', 'C6H12O6', 'what yeast eats', sugarRing()),
    comp('Carbon dioxide (made)', 'CO2', 'bubbles that raise dough', mol('CO2')),
  ]),
  ors: scene('Inside ORS — salts + glucose in water', MIX, [
    comp('Sodium chloride', 'NaCl', 'salt part', mol('NaCl')),
    comp('Potassium chloride', 'KCl', 'salt part', mol('KCl')),
    comp('Glucose', 'C6H12O6', 'sugar part', sugarRing()),
  ]),
  compost: scene('Inside compost — decaying plant matter', 'Representative 3D — compost is rotting plant material; microbes break cellulose down into humus, water and CO2.', [
    comp('Cellulose (plant fibre)', 'C6H10O5 unit', 'main plant part', sugarRing()),
    comp('Water', 'H2O', 'moisture part', mol('H2O')),
    comp('Carbon dioxide (released)', 'CO2', 'gas part', mol('CO2')),
  ]),
  cement: scene('Inside cement — calcium silicate minerals', 'Representative 3D — cement powder is ground clinker minerals plus gypsum; it hardens by reacting with water.', [
    comp('Calcium oxide part', 'CaO part', 'clinker part', mol('CaO')),
    comp('Silica part', 'SiO2 part', 'clinker part', silicaNetwork()),
    comp('Gypsum part', 'CaSO4·2H2O', 'controls setting', mol('CaSO4')),
  ]),
  superphosphate: scene('Inside superphosphate fertilizer', MIX, [
    comp('Calcium dihydrogenphosphate', 'Ca(H2PO4)2', 'phosphate part', mol('CaH4P2O8')),
    comp('Calcium sulfate', 'CaSO4', 'gypsum part', mol('CaSO4')),
  ]),
  'calcium-ammonium-nitrate': scene('Inside CAN fertilizer', MIX, [
    comp('Ammonium nitrate', 'NH4NO3', 'nitrogen part', mol('NH4NO3')),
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
    comp('Methyl orange (one dye)', 'C14H14N3NaO3S', 'one dye part', aromatic(['CH3', 'H', 'H', 'H', 'H', 'H'])),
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
