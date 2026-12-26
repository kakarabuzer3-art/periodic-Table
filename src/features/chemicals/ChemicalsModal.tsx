import { ArrowLeft, ArrowRight, ArrowUp, BookOpen, FlaskConical, Maximize2, Pause, Play, Search, X } from 'lucide-react'
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ACID_BASE_CHEMICALS,
  CHEMICAL_SECTIONS,
  countBySection,
  type ChemicalEntry,
  type ChemicalSection,
} from '../../data/acidBaseChemicals.ts'
import {
  ATOMIC_NUMBER,
  ELEMENT_INFO,
  ELECTRONEGATIVITY,
  VALENCE_ELECTRONS,
  MAX_BALLS,
  atomBalls,
  atomElectronRows,
  compositionOf,
  electronAccounting,
  electronInfoOf,
  electronegativityInfo,
  formulaParts,
  isComplexStructure,
  isMetalSymbol,
  phPositionOf,
  schematicBonds,
  strengthOf,
  type Composition,
} from '../../lib/chemicalDetail.ts'
import { CHEMICAL_PHOTOS } from '../../data/chemicalPhotosData.ts'
import { atomFitScale, atomPanLimit, clampAtomPan, atomZoomDoubleTap, atomZoomFromWheel, atomZoomIn, atomZoomOut, clampAtomZoom } from '../../lib/atomZoom.ts'
import { mixtureSceneOf, REPRESENTATIVE_FRAGMENT_IDS, sceneSharedPairs, type MixtureScene } from '../../lib/mixtureStructures.ts'
import { labSupportOf, setLabChemicalDragData } from '../../lib/labChemical.ts'
import { LearnSection } from './LearnSection.tsx'
import { PhSimulator } from './PhSimulator.tsx'
import { CompoundScienceTabs } from './ScientificMethodSection.tsx'
import { LEARN_SECTIONS } from './learnLessons.ts'

/**
 * Acids, Bases & Chemicals (v7.17.0) — new beginner section, built from
 * scratch. Opens with three big option cards (Acids / Bases / Chemicals),
 * a simple pH scale, search, and expandable cards. Mixtures are labelled
 * as mixtures; pH values are approximate ranges with their condition.
 */

type Filter = ChemicalSection
const NEXT_SECTION: Record<ChemicalSection, ChemicalSection> = { acids: 'bases', bases: 'chemicals', chemicals: 'acids' }

/** Honest form label: a polymer/class/material is not a mixture. */
export function formLabelOf(entry: ChemicalEntry): string | null {
  if (entry.isMixture) return 'Mixture'
  if (entry.formKind === 'polymer') return 'Polymer'
  if (entry.formKind === 'class') return 'Class of compounds'
  if (entry.formKind === 'material') return 'Material'
  return null
}

/** Render in batches so opening the section never mounts all 400 cards at
 * once; scrolling loads the next batch automatically (v7.55.1, Abuzer:
 * no Load more button — scrolling must keep going until the section ends). */
const PAGE_SIZE = 24

const SECTION_DOT: Record<ChemicalSection, string> = {
  acids: 'bg-rose-400',
  bases: 'bg-violet-400',
  chemicals: 'bg-emerald-400',
}

const SECTION_CARD: Record<ChemicalSection, string> = {
  acids: 'border-rose-400/50 hover:border-rose-400',
  bases: 'border-violet-400/50 hover:border-violet-400',
  chemicals: 'border-emerald-400/50 hover:border-emerald-400',
}

const SECTION_ACTIVE: Record<ChemicalSection, string> = {
  acids: 'bg-rose-400/15',
  bases: 'bg-violet-400/15',
  chemicals: 'bg-emerald-400/15',
}

/** Renders a formula/reaction with correct number positions: atom counts
 * subscript (H2SO4, Ca(OH)2), coefficients full size (2H2O, ·5H2O),
 * ion charges superscript (Ca2+, SO42- written with caret in data). */
function FormulaText({ formula }: { formula: string }) {
  const parts = formula.split(/(\d+\^?[+-]|\d+)/g).filter(Boolean)
  let prev = ''
  return (
    <span className="font-mono">
      {parts.map((seg, i) => {
        const charge = seg.match(/^(\d+)\^?([+-])$/)
        const isCount = /^\d+$/.test(seg) && /[A-Za-z)\]]$/.test(prev)
        const node = charge ? (
          <sup key={i}>{charge[1]}{charge[2] === '-' ? '−' : '+'}</sup>
        ) : isCount ? (
          <sub key={i}>{seg}</sub>
        ) : (
          <span key={i}>{seg}</span>
        )
        prev = seg
        return node
      })}
    </span>
  )
}

const PH_GRADIENT =
  'linear-gradient(to right, #f43f5e 0%, #fb923c 25%, #facc15 42%, #4ade80 50%, #38bdf8 65%, #818cf8 82%, #a78bfa 100%)'

/**
 * pH line 0–14 with this entry's approximate range marked.
 * Honest states: off-scale superacid/superbase, or no pH (most chemicals).
 */
function PhLine({ entry, detailed }: { entry: ChemicalEntry; detailed?: boolean }) {
  const pos = phPositionOf(entry.ph)
  if (!pos) {
    if (!detailed) return null
    return (
      <div>
        <p className="font-semibold text-text">pH line</p>
        <div className="relative mt-1.5 h-2.5 rounded-full opacity-35" style={{ background: PH_GRADIENT }} aria-hidden="true" />
        <p className="mt-1 text-xs">
          {entry.section === 'chemicals'
            ? 'No pH shown — pH belongs to a solution in water, and no honest single range is listed for this entry.'
            : 'No single pH range — see the pH note below; it depends on the form and concentration.'}
        </p>
      </div>
    )
  }
  const left = (pos.low / 14) * 100
  const width = Math.max(((pos.high - pos.low) / 14) * 100, 2.5)
  const side =
    pos.offScale === 'above'
      ? 'off this simple 0–14 line — very strongly basic; normal pH may not apply'
      : pos.offScale === 'below'
        ? 'off this simple 0–14 line — very strongly acidic; normal pH may not apply'
        : pos.high < 7
          ? 'acid side (left of 7)'
          : pos.low > 7
            ? 'base side (right of 7)'
            : 'around neutral (7)'
  return (
    <div>
      {detailed && <p className="font-semibold text-text">pH line — where it sits</p>}
      <div
        className={`relative ${detailed ? 'mt-1.5 h-3' : 'mt-2 h-2'} rounded-full`}
        style={{ background: PH_GRADIENT }}
        role="img"
        aria-label={`Approximate pH ${pos.low} to ${pos.high} on a 0 to 14 scale, ${side}`}
      >
        <span
          className="absolute top-1/2 h-[160%] -translate-y-1/2 rounded-full border-2 border-white bg-black/45 shadow"
          style={{ left: `min(${left}%, calc(100% - 10px))`, width: `${width}%`, minWidth: 10 }}
          aria-hidden="true"
        />
        <span className="absolute left-1/2 top-1/2 h-[130%] w-px -translate-y-1/2 bg-white/80" aria-hidden="true" />
      </div>
      <div className="mt-1 flex justify-between text-[0.65rem] font-bold text-muted" aria-hidden="true">
        <span>0 acid</span>
        <span>7 neutral</span>
        <span>14 base</span>
      </div>
      {detailed && (
        <p className="mt-1 text-xs">
          Approx. pH {pos.low === pos.high ? pos.low : `${pos.low}–${pos.high}`} — {side}. Exact pH depends on concentration and temperature. The marker uses the first range stated in the pH note below — read its condition; other concentrations give other values.
        </p>
      )}
    </div>
  )
}


const ORDER_WORD = ['', 'single', 'double', 'triple'] as const

/**
 * Clean ball-and-stick 3D view (v7.38.0 redesign after Abuzer's glucose
 * screenshot: the old scatter + glowing dots were clutter a beginner could
 * not follow). Two layers:
 * 1. Default: labelled atoms spaced apart, thick sticks — one stick single
 *    bond, two sticks double, three triple. No electron dots.
 * 2. "Show electrons" reveals tidy electron pairs: a small pill on each bond
 *    midpoint holding the shared pair(s), lone pairs in neat pills around
 *    their atom. Counts stay exact (electronAccounting) — nothing invented.
 * Tap an atom to highlight its bonds; tap/hover a bond sentence below the
 * canvas to highlight those bonds. Drag rotates (a tap is not a drag),
 * Full zoom (v7.44.0, Abuzer: zoom was not working): visible − / +
 * buttons, plain wheel over the canvas, pinch, double-click/tap and
 * keyboard +/−, 30%–500%. Motion off until Rotate is pressed.
 * No bounding frame, no Reset button.
 */
function AtomModel3D({ composition, name, typeLabel, formula, entryId }: { composition: Composition; name: string; typeLabel: string; formula?: string; entryId?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rotation = useRef({ x: 0.22, y: 0.38 })
  const drag = useRef<{ startX: number; startY: number; px: number; py: number; moved: boolean } | null>(null)
  const zoomRef = useRef(1)
  const zoomTargetRef = useRef(1)
  const lastTapRef = useRef<{ t: number; x: number; y: number } | null>(null)
  const panRef = useRef({ x: 0, y: 0 })
  const panLimitsRef = useRef({ x: 0, y: 0 })
  const [showBonds, setShowBonds] = useState(true)
  const bondsRef = useRef(true)
  const [showElectrons, setShowElectrons] = useState(false)
  const [legendOpen, setLegendOpen] = useState(false)
  const electronsRef = useRef(false)
  const complexStructure = isComplexStructure(formula)
  const electronKind = useMemo(() => electronInfoOf(composition, typeLabel, false, entryId).kind, [composition, typeLabel, entryId])
  const [highlight, setHighlight] = useState<string | null>(null)
  const highlightRef = useRef<string | null>(null)
  const [selectedAtom, setSelectedAtom] = useState<number | null>(null)
  const selectedRef = useRef<number | null>(null)
  const [hoverBonds, setHoverBonds] = useState<readonly number[] | null>(null)
  const hoverRef = useRef<readonly number[] | null>(null)
  const [selectedBondKey, setSelectedBondKey] = useState<string | null>(null)
  const selectedBondsRef = useRef<readonly number[] | null>(null)
  const pulseUntilRef = useRef(0)
  const suppressHoverRef = useRef<string | null>(null)
  const [prevName, setPrevName] = useState(name)
  if (prevName !== name) { setPrevName(name); setSelectedAtom(null); setHighlight(null); setSelectedBondKey(null); setHoverBonds(null) }
  // Stale highlight refs must not survive an entry change (Kakar audit):
  // state resets above, refs reset here so the canvas cannot redraw the
  // previous entry's amber bonds on the new entry.
  useEffect(() => {
    selectedRef.current = null; highlightRef.current = null; selectedBondsRef.current = null
    zoomRef.current = 1; zoomTargetRef.current = 1; lastTapRef.current = null; panRef.current = { x: 0, y: 0 }
    hoverRef.current = null; suppressHoverRef.current = null; pulseUntilRef.current = 0
  }, [name])
  const drawnRef = useRef(new Map<number, { cx: number; cy: number; radius: number; symbol: string }>())
  const wrapRef = useRef<HTMLDivElement>(null)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const pinchDist = useRef(0)
  // Motion is OFF by default (Abuzer 2026-12-23): still until Rotate.
  const [autoRotate, setAutoRotate] = useState(false)
  const autoRef = useRef(autoRotate)
  useEffect(() => { autoRef.current = autoRotate }, [autoRotate])
  const { balls, scaled } = useMemo(() => atomBalls(composition, formula, electronKind, entryId), [composition, formula, electronKind, entryId])
  const bonds = useMemo(() => schematicBonds(balls, electronKind, formula, entryId), [balls, electronKind, formula, entryId])
  const accounting = useMemo(
    () => electronAccounting(composition, typeLabel, false, balls, bonds, scaled, entryId),
    [composition, typeLabel, balls, bonds, scaled, entryId],
  )
  // Beginner reading of an ionic model (Abuzer RbOH screenshot 2026-12-24:
  // "dots bond ka kya matlab, electron kahan, oxygen ka electron kahan ja
  // raha"). The dashed line, the yellow transferred dot and the lone dots
  // each get named in plain words with the actual atoms of this entry.
  const ionicReading = useMemo(() => {
    if (electronKind !== 'ionic') return null
    const metal = composition.rows.find((r) => isMetalSymbol(r.symbol))
    if (!metal) return null
    const give = accounting.perAtom.find((r) => r.symbol === metal.symbol)?.contributed ?? VALENCE_ELECTRONS[metal.symbol] ?? 0
    const oCount = composition.rows.find((r) => r.symbol === 'O')?.count ?? 0
    const hCount = composition.rows.find((r) => r.symbol === 'H')?.count ?? 0
    const hydroxide = oCount > 0 && oCount === hCount && composition.rows.every((r) => isMetalSymbol(r.symbol) || r.symbol === 'O' || r.symbol === 'H')
    const cation = `${metal.symbol}${give === 1 ? '+' : `${give}+`}`
    const halide = composition.rows.find((r) => ['F', 'Cl', 'Br', 'I'].includes(r.symbol))
    const anion = hydroxide ? (oCount > 1 ? `${oCount} OH−` : 'OH−') : halide ? `${halide.symbol}−` : null
    const receiver = hydroxide ? 'oxygen' : 'the non-metal atom'
    return { metal: metal.symbol, metalName: metal.name, give, hydroxide, cation, anion, receiver }
  }, [electronKind, composition, accounting])

  /** Bond sentences in plain words, grouped by the two elements.
   * Centre element first (never hydrogen first), real atom counts, and
   * the tap result stated: every stick in the group highlights together.
   * Ionic contact counts are schematic — a real lattice has many
   * neighbours, so the sentence says so instead of claiming exactness. */
  const bondSentences = useMemo(() => {
    // Centre = element whose single most-connected atom has most bonds
    // (Cl degree 4 in HClO4, not oxygen's element-total degree).
    const atomDegree = balls.map(() => 0)
    for (const [x, y] of bonds) { atomDegree[x]!++; atomDegree[y]!++ }
    const degreeOf = new Map<string, number>()
    balls.forEach((ball, i) => {
      degreeOf.set(ball.symbol, Math.max(degreeOf.get(ball.symbol) ?? 0, atomDegree[i]!))
    })
    const groups = new Map<string, { a: string; b: string; indices: number[]; orders: Map<number, number>; aAtoms: Set<number>; bAtoms: Set<number> }>()
    bonds.forEach(([x, y], bi) => {
      let [a, b] = [balls[x]!.symbol, balls[y]!.symbol]
      let [ai, bidx] = [x, y]
      // Centre first: hydrogen never leads; otherwise the element with
      // more connections in this model leads (Cl before O in HClO4).
      if (a === 'H' || (b !== 'H' && (degreeOf.get(b!) ?? 0) > (degreeOf.get(a!) ?? 0))) {
        ;[a, b] = [b, a];[ai, bidx] = [bidx, ai]
      }
      const key = [a, b].sort().join('-')
      const group = groups.get(key) ?? { a: a!, b: b!, indices: [], orders: new Map<number, number>(), aAtoms: new Set<number>(), bAtoms: new Set<number>() }
      if (group.a !== a) { ai = y; bidx = x }
      group.indices.push(bi)
      group.aAtoms.add(ai); group.bAtoms.add(bidx)
      const order = accounting.bondOrders[bi] ?? 0
      group.orders.set(order, (group.orders.get(order) ?? 0) + 1)
      groups.set(key, group)
    })
    return [...groups.values()].map((g) => {
      const nameA = ELEMENT_INFO[g.a]!.name
      const nameB = ELEMENT_INFO[g.b]!.name
      const total = g.indices.length
      const ionicOnly = electronKind === 'ionic' && [...g.orders.keys()].every((o) => o === 0)
      const parts = [...g.orders.entries()]
        .sort((x, y) => y[0] - x[0])
        .map(([order, count]) =>
          order === 0
            ? electronKind === 'ionic'
              ? `${count} schematic ionic contact${count === 1 ? '' : 's'} (attraction, not a shared pair — the count shown is schematic, a real lattice has many neighbours)`
              : `${count} connection${count === 1 ? '' : 's'} shown — bond order not stated for this entry`
            : `${count} ${ORDER_WORD[order] ?? 'single'} bond${count === 1 ? '' : 's'}`,
        )
      const bCount = g.bAtoms.size
      const text = ionicOnly
        ? ionicReading && (g.a === ionicReading.metal || g.b === ionicReading.metal)
          ? `${ionicReading.metalName} gives ${ionicReading.give} electron${ionicReading.give === 1 ? '' : 's'} to ${ionicReading.receiver} and becomes ${ionicReading.cation}${ionicReading.anion ? `; the oxygen and hydrogen become ${ionicReading.anion}` : ''}. The dashed line is the attraction between the opposite charges — not a stick and not a shared pair. Tap to highlight all ${total} shown.`
          : `${nameA} and ${nameB} ions attract each other — ${parts.join(' and ')}. Tap to highlight all ${total} shown.`
        : g.a === g.b
          ? `${nameA} atoms connect to each other with ${parts.join(' and ')}. Tap to highlight all ${total}.`
          : `${nameA} connects to ${bCount} ${nameB.toLowerCase()} atom${bCount === 1 ? '' : 's'} with ${parts.join(' and ')}. Tap to highlight all ${total}.`
      const labelParts = [...g.orders.entries()].sort((x,y)=>y[0]-x[0]).map(([order,count])=> order===0 ? (electronKind==='ionic' ? `${count} schematic ionic contact${count===1?'':'s'}` : `${g.a}–${g.b} connections, bond order not stated (${count})`) : `${g.a}–${g.b} ${ORDER_WORD[order] ?? 'single'} bond${count===1?'':'s'} (${count})`)
      return { key: [g.a, g.b].sort().join('-'), text, indices: g.indices, label: labelParts.join(' and ') }
    })
  }, [balls, bonds, accounting, electronKind, ionicReading])

  const polarLine = useMemo(() => {
    if (electronKind === 'ionic') return 'No δ+ / δ− here: the electron fully moved, so these are full charges (+ and − badges on the model), not slight partial charges.'
    if (electronKind === 'metallic') return 'In a metal the outer electrons form a shared sea, so δ+ / δ− bond-end labels do not apply.'
    let best: { strong: string; weak: string; diff: number } | null = null
    for (const [x, y] of bonds) {
      const sa = balls[x]!.symbol
      const sb = balls[y]!.symbol
      const ea = ELECTRONEGATIVITY[sa]
      const eb = ELECTRONEGATIVITY[sb]
      if (ea === undefined || eb === undefined || sa === sb) continue
      const diff = Math.abs(ea - eb)
      if (!best || diff > best.diff) {
        best = ea > eb ? { strong: sa, weak: sb, diff } : { strong: sb, weak: sa, diff }
      }
    }
    if (!best || best.diff < 0.4) {
      return 'No bond here is strongly polar: the atoms pull with similar strength, so shared pairs stay near the middle of their bonds.'
    }
    const strongName = ELEMENT_INFO[best.strong]!.name
    const weakName = ELEMENT_INFO[best.weak]!.name
    return `In the most polar bond here, ${strongName} pulls the shared pair toward itself, so that ${strongName.toLowerCase()} end is δ− (slightly negative) and that ${weakName.toLowerCase()} end is δ+ (slightly positive). δ marks one bond end, not the whole molecule's charge.`
  }, [balls, bonds, electronKind])

  const selectedCaption = useMemo(() => {
    if (selectedAtom === null) return null
    const symbol = balls[selectedAtom]!.symbol
    const nameOf = ELEMENT_INFO[symbol]!.name
    if (ionicReading) {
      if (symbol === ionicReading.metal) return `${nameOf} gives its ${ionicReading.give} outer electron${ionicReading.give === 1 ? '' : 's'} to ${ionicReading.receiver} and becomes ${ionicReading.cation}. The dashed line is attraction to the negative ion, not a shared pair.`
      if (symbol === 'O' && ionicReading.hydroxide) return `Oxygen receives the electron from ${ionicReading.metalName}. Oxygen started with 6 outer electrons; with the received one, OH− has 3 lone pairs around oxygen plus the O–H shared pair. The yellow pairs around oxygen are lone pairs — not in a bond.`
      if (symbol === 'H' && ionicReading.hydroxide) return `Hydrogen shares its 1 electron with oxygen in the O–H single bond. Together they are the OH− ion.`
    }
    const neighbours = new Map<string, { count: number; orders: Set<number> }>()
    bonds.forEach(([x, y], bi) => {
      if (x !== selectedAtom && y !== selectedAtom) return
      const other = balls[x === selectedAtom ? y : x]!.symbol
      const row = neighbours.get(other) ?? { count: 0, orders: new Set<number>() }
      row.count++
      row.orders.add(accounting.bondOrders[bi] ?? 0)
      neighbours.set(other, row)
    })
    if (!neighbours.size) return `${nameOf} has no bonds in this model.`
    const parts = [...neighbours.entries()].map(([sym, row]) => {
      const orderWords = [...row.orders].map((o) => (o === 0 ? 'ionic' : ORDER_WORD[o] ?? 'single')).join(' and ')
      return `${row.count} ${ELEMENT_INFO[sym]!.name.toLowerCase()} atom${row.count === 1 ? '' : 's'} (${orderWords} bond${row.count === 1 ? '' : 's'})`
    })
    return `${nameOf} bonds to: ${parts.join(', ')}.`
  }, [selectedAtom, balls, bonds, accounting, ionicReading])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let cssWidth = 0
    let cssHeight = 0
    let raf = 0
    let last = performance.now()

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      cssWidth = Math.max(1, Math.round(rect.width))
      cssHeight = Math.max(1, Math.round(rect.height))
      const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3)
      canvas.width = Math.round(cssWidth * dpr)
      canvas.height = Math.round(cssHeight * dpr)
      canvas.dataset.dpr = String(dpr)
      canvas.dataset.renderScale = String(dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const draw = () => {
      if (!cssWidth) resize()
      const width = cssWidth
      const height = cssHeight
      ctx.clearRect(0, 0, width, height)
      const bg = ctx.createRadialGradient(width / 2, height / 2, 10, width / 2, height / 2, Math.max(width, height) * 0.62)
      bg.addColorStop(0, 'rgba(56,189,248,0.10)')
      bg.addColorStop(1, 'rgba(2,6,23,0)')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, width, height)
      const { x: rx, y: ry } = rotation.current
      const cosX = Math.cos(rx)
      const sinX = Math.sin(rx)
      const cosY = Math.cos(ry)
      const sinY = Math.sin(ry)
      const projected = balls.map((b, idx) => {
        const x1 = b.x * cosY + b.z * sinY
        const z1 = -b.x * sinY + b.z * cosY
        const y2 = b.y * cosX - z1 * sinX
        const z2 = b.y * sinX + z1 * cosX
        return { symbol: b.symbol, x: x1, y: y2, z: z2, idx }
      })
      const spanX = Math.max(0.001, Math.max(...projected.map((p) => p.x)) - Math.min(...projected.map((p) => p.x)))
      const spanY = Math.max(0.001, Math.max(...projected.map((p) => p.y)) - Math.min(...projected.map((p) => p.y)))
      const midX = (Math.max(...projected.map((p) => p.x)) + Math.min(...projected.map((p) => p.x))) / 2
      const midY = (Math.max(...projected.map((p) => p.y)) + Math.min(...projected.map((p) => p.y))) / 2
      const radiusFactor = balls.length > 16 ? 0.118 : balls.length > 8 ? 0.132 : 0.15
      // Fit includes ball radius (+badge/orbit margin): whole model at
      // 100% and still whole at 125% (Kakar live finding v7.51.0).
      const maxRadiusUnits = Math.max(...balls.map((b) => ELEMENT_INFO[b.symbol]!.radius)) * radiusFactor * 1.1 + 0.06
      const fit = atomFitScale(width, height, spanX, spanY, maxRadiusUnits)
      const scale = fit * zoomRef.current
      panLimitsRef.current = {
        x: atomPanLimit(width, (spanX / 2 + maxRadiusUnits) * scale),
        y: atomPanLimit(height, (spanY / 2 + maxRadiusUnits) * scale),
      }
      panRef.current.x = clampAtomPan(panRef.current.x, panLimitsRef.current.x)
      panRef.current.y = clampAtomPan(panRef.current.y, panLimitsRef.current.y)
      const screen = new Map<number, { cx: number; cy: number; radius: number; symbol: string; z: number }>()
      for (const p of projected) {
        const info = ELEMENT_INFO[p.symbol]!
        const depth = Math.max(0, Math.min(1, (p.z + 1) / 2))
        const radius = Math.min(110, Math.max(5, info.radius * scale * radiusFactor * (0.9 + depth * 0.2)))
        screen.set(p.idx, {
          cx: width / 2 + panRef.current.x + (p.x - midX) * scale,
          cy: height / 2 + panRef.current.y + (p.y - midY) * scale,
          radius,
          symbol: p.symbol,
          z: p.z,
        })
      }
      drawnRef.current = screen
      const selected = selectedRef.current
      const hover = hoverRef.current ?? selectedBondsRef.current
      const pulse = performance.now() < pulseUntilRef.current ? (Math.sin(performance.now() / 140) + 1) / 2 : 0
      const neighbourOfSelected = new Set<number>()
      if (selected !== null) {
        for (const [a, b] of bonds) {
          if (a === selected) neighbourOfSelected.add(b)
          if (b === selected) neighbourOfSelected.add(a)
        }
      }
      // --- Bond sticks: 1 stick single, 2 double, 3 triple, dashed ionic. ---
      if (bondsRef.current) {
        bonds.forEach(([a, b], bi) => {
          const pa = screen.get(a)!
          const pb = screen.get(b)!
          const order = accounting.renderable ? (accounting.bondOrders[bi] ?? 1) : electronKind === 'ionic' ? 0 : 1
          const isHover = hover !== null && hover.includes(bi)
          const isSelectedBond = selected !== null && (a === selected || b === selected)
          const dimmed = (hover !== null && !isHover) || (selected !== null && !isSelectedBond)
          const dx = pb.cx - pa.cx
          const dy = pb.cy - pa.cy
          const len = Math.hypot(dx, dy) || 1
          const ux = dx / len
          const uy = dy / len
          const px = -uy
          const py = ux
          const x1 = pa.cx + ux * pa.radius * 0.72
          const y1 = pa.cy + uy * pa.radius * 0.72
          const x2 = pb.cx - ux * pb.radius * 0.72
          const y2 = pb.cy - uy * pb.radius * 0.72
          const lanes = order === 2 ? [-4.2, 4.2] : order === 3 ? [-6.4, 0, 6.4] : [0]
          ctx.save()
          ctx.globalAlpha = dimmed ? 0.22 : 1
          ctx.lineCap = 'round'
          ctx.setLineDash(order === 0 ? [5, 5] : [])
          if (isHover) {
            ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2)
            ctx.lineWidth = 15 + pulse * 9; ctx.strokeStyle = `rgba(251,191,36,${0.28 + pulse * 0.3})`; ctx.stroke()
          }
          for (const lane of lanes) {
            ctx.beginPath()
            ctx.moveTo(x1 + px * lane, y1 + py * lane)
            ctx.lineTo(x2 + px * lane, y2 + py * lane)
            ctx.lineWidth = (order <= 1 ? 5 : 3.4) + (isHover ? 4.5 + pulse * 2 : isSelectedBond ? 2.2 : 0)
            ctx.strokeStyle = isHover || isSelectedBond ? '#fbbf24' : document.documentElement.dataset.theme === 'light' ? 'rgba(51,65,85,0.9)' : 'rgba(226,232,240,0.92)'
            ctx.stroke()
          }
          ctx.restore()
        })
      }
      // --- Atoms, back to front. ---
      const ordered = [...projected].sort((a, b) => a.z - b.z)
      for (const p of ordered) {
        const info = ELEMENT_INFO[p.symbol]!
        const d = screen.get(p.idx)!
        const dimmed =
          (highlightRef.current !== null && highlightRef.current !== p.symbol) ||
          (selected !== null && p.idx !== selected && !neighbourOfSelected.has(p.idx))
        ctx.save()
        ctx.globalAlpha = dimmed ? 0.25 : 1
        const grad = ctx.createRadialGradient(d.cx - d.radius * 0.35, d.cy - d.radius * 0.4, d.radius * 0.15, d.cx, d.cy, d.radius)
        grad.addColorStop(0, '#ffffff')
        grad.addColorStop(0.35, info.color)
        grad.addColorStop(1, info.color)
        ctx.beginPath()
        ctx.arc(d.cx, d.cy, d.radius, 0, Math.PI * 2)
        ctx.fillStyle = grad
        ctx.fill()
        ctx.lineWidth = 1.4
        ctx.strokeStyle = 'rgba(255,255,255,0.45)'
        ctx.stroke()
        if (p.idx === selected) {
          ctx.beginPath()
          ctx.arc(d.cx, d.cy, d.radius + 5, 0, Math.PI * 2)
          ctx.lineWidth = 3
          ctx.strokeStyle = '#fbbf24'
          ctx.stroke()
        }
        const dark = p.symbol === 'H' || p.symbol === 'S' || p.symbol === 'F'
        const fontSize = Math.max(10, Math.round(d.radius * (p.symbol.length > 1 ? 0.66 : 0.85)))
        ctx.font = `800 ${fontSize}px system-ui, sans-serif`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.lineWidth = 3
        ctx.strokeStyle = dark ? 'rgba(255,255,255,0.8)' : 'rgba(2,6,23,0.55)'
        ctx.strokeText(p.symbol, d.cx, d.cy + 0.5)
        ctx.fillStyle = dark ? '#1e293b' : '#ffffff'
        ctx.fillText(p.symbol, d.cx, d.cy + 0.5)
        ctx.restore()
      }
      // Highlighted bonds redrawn on top + endpoint rings so the click is unmistakable.
      if (hover !== null && bondsRef.current) {
        const endpoints = new Set<number>()
        bonds.forEach(([a,b],bi)=>{ if(!hover.includes(bi))return; endpoints.add(a); endpoints.add(b)
          const pa=screen.get(a)!, pb=screen.get(b)!
          ctx.save(); ctx.lineCap='round'; ctx.beginPath(); ctx.moveTo(pa.cx,pa.cy); ctx.lineTo(pb.cx,pb.cy)
          ctx.lineWidth=7+pulse*4; ctx.strokeStyle=`rgba(251,191,36,${0.75+pulse*0.25})`; ctx.shadowColor='#fbbf24'; ctx.shadowBlur=16+pulse*14; ctx.stroke(); ctx.restore()
        })
        endpoints.forEach((idx)=>{ const d=screen.get(idx)!; ctx.save(); ctx.beginPath(); ctx.arc(d.cx,d.cy,d.radius+6+pulse*3,0,Math.PI*2); ctx.lineWidth=3.5; ctx.strokeStyle='#fbbf24'; ctx.shadowColor='#fbbf24'; ctx.shadowBlur=12; ctx.stroke(); ctx.restore() })
      }
      // --- Electrons layer (only when switched on): tidy pills, exact count. ---
      if (electronsRef.current && accounting.renderable) {
        const large = balls.length > 12
        const dotR = large ? 2.6 : 3.6
        const pill = (cx: number, cy: number, angle: number, ringA: string, ringB: string) => {
          const halfLen = large ? 8.5 : 11
          const halfWid = large ? 5.5 : 7
          ctx.save()
          ctx.translate(cx, cy)
          ctx.rotate(angle)
          ctx.beginPath()
          ctx.roundRect(-halfLen, -halfWid, halfLen * 2, halfWid * 2, halfWid)
          ctx.fillStyle = 'rgba(2,6,23,0.72)'
          ctx.fill()
          ctx.lineWidth = 1.2
          ctx.strokeStyle = 'rgba(253,224,71,0.85)'
          ctx.stroke()
          for (const [off, ring] of [[-halfLen * 0.48, ringA], [halfLen * 0.48, ringB]] as const) {
            ctx.beginPath()
            ctx.arc(off, 0, dotR, 0, Math.PI * 2)
            ctx.fillStyle = '#fde047'
            ctx.fill()
            ctx.lineWidth = 1.4
            ctx.strokeStyle = ring
            ctx.stroke()
          }
          ctx.restore()
        }
        const ringOf = (sym: string) => ELEMENT_INFO[sym]?.color ?? '#713f12'
        // Lone pairs: neat pills in the free directions around their atom,
        // with a soft halo so they read as "on this atom, not in a bond".
        accounting.perAtom.forEach((row, idx) => {
          if (row.lone <= 0) return
          const d = screen.get(idx)
          if (!d) return
          const neighbourAngles = bonds
            .filter(([a, b]) => a === idx || b === idx)
            .map(([a, b]) => screen.get(a === idx ? b : a))
            .filter(Boolean)
            .map((n) => Math.atan2(n!.cy - d.cy, n!.cx - d.cx))
          const groups = Math.ceil(row.lone / 2)
          const chosen: number[] = []
          for (let g = 0; g < groups; g++) {
            let bestAngle = -Math.PI / 2
            let bestScore = -1
            for (let k = 0; k < 24; k++) {
              const ang = (k / 24) * Math.PI * 2
              const distTo = (list: number[]) =>
                list.length ? Math.min(...list.map((x) => Math.abs(Math.atan2(Math.sin(ang - x), Math.cos(ang - x))))) : Math.PI
              const score = Math.min(distTo(neighbourAngles), distTo(chosen) * 0.9)
              if (score > bestScore) { bestScore = score; bestAngle = ang }
            }
            chosen.push(bestAngle)
          }
          chosen.forEach((ang, g) => {
            const orbit = d.radius + (large ? 11 : 14)
            const gx = d.cx + Math.cos(ang) * orbit
            const gy = d.cy + Math.sin(ang) * orbit
            ctx.save()
            ctx.beginPath()
            ctx.arc(gx, gy, large ? 10 : 13, 0, Math.PI * 2)
            ctx.fillStyle = 'rgba(253,224,71,0.13)'
            ctx.fill()
            ctx.restore()
            const inGroup = Math.min(2, row.lone - g * 2)
            if (electronKind === 'ionic' && balls.length <= 8 && g === 0 && inGroup === 2) {
              ctx.save()
              ctx.font = '700 11px system-ui, sans-serif'
              ctx.textAlign = 'center'
              ctx.textBaseline = 'middle'
              ctx.lineWidth = 4
              ctx.strokeStyle = 'rgba(2,6,23,0.9)'
              ctx.strokeText('lone pair', gx, gy - 18)
              ctx.fillStyle = '#fde68a'
              ctx.fillText('lone pair', gx, gy - 18)
              ctx.restore()
            }
            if (inGroup === 2) {
              pill(gx, gy, ang + Math.PI / 2, ringOf(row.symbol), ringOf(row.symbol))
            } else {
              ctx.save()
              ctx.beginPath()
              ctx.arc(gx, gy, dotR, 0, Math.PI * 2)
              ctx.fillStyle = '#fde047'
              ctx.fill()
              ctx.lineWidth = 1.4
              ctx.strokeStyle = ringOf(row.symbol)
              ctx.stroke()
              ctx.restore()
            }
          })
        })
        // Shared pairs: one pill per pair, centred on the bond midpoint
        // (nudged a little toward the stronger-pulling atom). Double bond =
        // two pills, triple = three, lined up with the sticks.
        bonds.forEach(([a, b], bi) => {
          const order = accounting.bondOrders[bi] ?? 0
          if (order <= 0) return
          const pa = screen.get(a)!
          const pb = screen.get(b)!
          const enA = ELECTRONEGATIVITY[pa.symbol]
          const enB = ELECTRONEGATIVITY[pb.symbol]
          let t = 0.5
          if (enA !== undefined && enB !== undefined && enA !== enB) {
            const shift = Math.min(0.1, Math.abs(enA - enB) * 0.07)
            t = enB > enA ? 0.5 + shift : 0.5 - shift
          }
          const mx = pa.cx + (pb.cx - pa.cx) * t
          const my = pa.cy + (pb.cy - pa.cy) * t
          const ang = Math.atan2(pb.cy - pa.cy, pb.cx - pa.cx)
          const px = Math.cos(ang + Math.PI / 2)
          const py = Math.sin(ang + Math.PI / 2)
          for (let k = 0; k < order; k++) {
            const lane = (k - (order - 1) / 2) * (large ? 13 : 16)
            pill(mx + px * lane, my + py * lane, ang, ringOf(pa.symbol), ringOf(pb.symbol))
          }
          // No δ+/δ− in an ionic model: full charges (Rb+ / OH− badges)
          // are the story there, δ labels only confused (Abuzer RbOH).
          if (electronKind !== 'ionic' && balls.length <= 8 && enA !== undefined && enB !== undefined && Math.abs(enA - enB) >= 0.4) {
            const stronger = enA > enB ? pa : pb
            const weaker = enA > enB ? pb : pa
            ctx.save()
            ctx.font = '800 14px system-ui, sans-serif'
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle'
            ctx.lineWidth = 4
            ctx.strokeStyle = 'rgba(2,6,23,0.85)'
            const label = (text: string, d: { cx: number; cy: number; radius: number }, color: string) => {
              const x = d.cx + px * (d.radius + 26)
              const y = d.cy + py * (d.radius + 26)
              ctx.strokeText(text, x, y)
              ctx.fillStyle = color
              ctx.fillText(text, x, y)
            }
            label('δ−', stronger, '#7dd3fc')
            label('δ+', weaker, '#fda4af')
            ctx.restore()
          }
        })
        // Transferred electrons (ionic): one small dot with an arrow.
        if (accounting.transferredDots > 0) {
          accounting.perAtom.forEach((row, idx) => {
            if (!isMetalSymbol(row.symbol) || row.contributed <= 0) return
            const from = screen.get(idx)
            // Target is the anion atom (oxygen in OH−), never the nearest
            // hydrogen — the electron goes to oxygen (Kakar audit).
            const allTargets = [...screen.entries()].filter(([, d]) => !isMetalSymbol(d.symbol))
            const targets = allTargets.filter(([, d]) => d.symbol === 'O').length
              ? allTargets.filter(([, d]) => d.symbol === 'O')
              : allTargets.filter(([, d]) => d.symbol !== 'H').length
                ? allTargets.filter(([, d]) => d.symbol !== 'H')
                : allTargets
            if (!from || !targets.length) return
            const to = targets.sort((x, y) =>
              ((x[1].cx - from.cx) ** 2 + (x[1].cy - from.cy) ** 2) -
              ((y[1].cx - from.cx) ** 2 + (y[1].cy - from.cy) ** 2))[0]![1]
            for (let k = 0; k < row.contributed; k++) {
              const side = (k - (row.contributed - 1) / 2) * 18
              const ang = Math.atan2(to.cy - from.cy, to.cx - from.cx)
              // Dot sits closer to the receiver: it has moved there and
              // completes a lone pair around oxygen. Static arrow only —
              // motion stays off, no travelling loop or flicker.
              const x = from.cx + (to.cx - from.cx) * 0.64 + Math.cos(ang + Math.PI / 2) * side
              const y = from.cy + (to.cy - from.cy) * 0.64 + Math.sin(ang + Math.PI / 2) * side
              ctx.save()
              ctx.strokeStyle = '#fde047'
              ctx.lineWidth = 2.6
              ctx.lineCap = 'round'
              ctx.beginPath()
              ctx.moveTo(x + Math.cos(ang) * 8, y + Math.sin(ang) * 8)
              ctx.lineTo(x + Math.cos(ang) * 22, y + Math.sin(ang) * 22)
              ctx.moveTo(x + Math.cos(ang) * 22, y + Math.sin(ang) * 22)
              ctx.lineTo(x + Math.cos(ang) * 13 + Math.cos(ang + 2.7) * 8, y + Math.sin(ang) * 13 + Math.sin(ang + 2.7) * 8)
              ctx.moveTo(x + Math.cos(ang) * 22, y + Math.sin(ang) * 22)
              ctx.lineTo(x + Math.cos(ang) * 13 + Math.cos(ang - 2.7) * 8, y + Math.sin(ang) * 13 + Math.sin(ang - 2.7) * 8)
              ctx.stroke()
              ctx.beginPath()
              ctx.arc(x, y, 5.5, 0, Math.PI * 2)
              ctx.fillStyle = '#fde047'
              ctx.fill()
              ctx.lineWidth = 1.6
              ctx.strokeStyle = ringOf(row.symbol)
              ctx.stroke()
              if (balls.length <= 8 && k === 0) {
                const lx = (from.cx + to.cx) / 2
                const ly = (from.cy + to.cy) / 2 - 20
                ctx.font = '800 13px system-ui, sans-serif'
                ctx.textAlign = 'center'
                ctx.textBaseline = 'middle'
                ctx.lineWidth = 4
                ctx.strokeStyle = 'rgba(2,6,23,0.9)'
                const label = `${row.contributed} e⁻ ${row.symbol} → ${to.symbol}`
                ctx.strokeText(label, lx, ly)
                ctx.fillStyle = '#fde047'
                ctx.fillText(label, lx, ly)
              }
              ctx.restore()
            }
          })
        }
        // Metallic sea: exactly the valence electrons, small and still.
        for (let k = 0; k < accounting.seaDots; k++) {
          const a = k * 2.4
          ctx.save()
          ctx.beginPath()
          ctx.arc(width / 2 + panRef.current.x + Math.cos(a) * scale * 0.8, height / 2 + panRef.current.y + Math.sin(a * 1.3) * scale * 0.65, 3, 0, Math.PI * 2)
          ctx.fillStyle = '#fde047'
          ctx.fill()
          ctx.restore()
        }
      }
      // Full-charge badges on ionic models (Rb+ / OH−), visible with or
      // without electron dots, so the dashed attraction reads as + / −.
      if (ionicReading) {
        const badge = (d: { cx: number; cy: number; radius: number }, text: string, color: string) => {
          const x = d.cx + d.radius * 0.72
          const y = d.cy - d.radius * 0.82
          ctx.save()
          ctx.font = '800 14px system-ui, sans-serif'
          const w = ctx.measureText(text).width + 14
          ctx.beginPath()
          ctx.roundRect(x - w / 2, y - 11, w, 22, 11)
          ctx.fillStyle = 'rgba(2,6,23,0.88)'
          ctx.fill()
          ctx.lineWidth = 1.6
          ctx.strokeStyle = color
          ctx.stroke()
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillStyle = color
          ctx.fillText(text, x, y + 0.5)
          ctx.restore()
        }
        balls.forEach((b, idx) => {
          const d = screen.get(idx)
          if (!d) return
          if (b.symbol === ionicReading.metal) badge(d, ionicReading.cation, '#fda4af')
          else if (ionicReading.hydroxide && b.symbol === 'O') badge(d, 'OH−', '#7dd3fc')
          else if (!ionicReading.hydroxide && ['F', 'Cl', 'Br', 'I'].includes(b.symbol)) badge(d, `${b.symbol}−`, '#7dd3fc')
        })
      }
    }

    const loop = (now: number) => {
      const dt = Math.min(50, now - last)
      last = now
      if (autoRef.current && !drag.current?.moved) rotation.current.y += dt * 0.00035
      const zoomDiff = zoomTargetRef.current - zoomRef.current
      const zooming = Math.abs(zoomDiff) > 0.001
      if (zooming) zoomRef.current += zoomDiff * 0.22
      else zoomRef.current = zoomTargetRef.current
      if (zooming || (autoRef.current && !drag.current?.moved) || performance.now() < pulseUntilRef.current) draw()
      raf = requestAnimationFrame(loop)
    }

    resize()
    draw()
    raf = requestAnimationFrame(loop)
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { resize(); draw() }) : null
    observer?.observe(canvas)
    const onFullscreen = () => { requestAnimationFrame(() => { resize(); draw() }) }
    document.addEventListener('fullscreenchange', onFullscreen)
    const onMove = (ev: PointerEvent) => {
      const d = drag.current
      if (!d) return
      if (!d.moved && Math.hypot(ev.clientX - d.startX, ev.clientY - d.startY) < 6) return
      d.moved = true
      if (zoomTargetRef.current > 1.05) {
        // Pan bound = actual overflow per axis (from draw), so any
        // clipped edge can be dragged back into view (v7.51.0).
        panRef.current.x = clampAtomPan(panRef.current.x + (ev.clientX - d.px), panLimitsRef.current.x)
        panRef.current.y = clampAtomPan(panRef.current.y + (ev.clientY - d.py), panLimitsRef.current.y)
      } else {
        rotation.current.y += (ev.clientX - d.px) * 0.012
        rotation.current.x += (ev.clientY - d.py) * 0.012
      }
      d.px = ev.clientX
      d.py = ev.clientY
      draw()
    }
    const onUp = () => { drag.current = null }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    ;(canvas as HTMLCanvasElement & { __redraw?: () => void }).__redraw = draw
    return () => {
      cancelAnimationFrame(raf)
      observer?.disconnect()
      document.removeEventListener('fullscreenchange', onFullscreen)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
  }, [balls, bonds, electronKind, accounting, ionicReading])

  const redraw = () => {
    const canvas = canvasRef.current as (HTMLCanvasElement & { __redraw?: () => void }) | null
    canvas?.__redraw?.()
  }
  const changeZoom = (next: number) => {
    const clamped = clampAtomZoom(next)
    zoomTargetRef.current = clamped
    if (clamped <= 1) panRef.current = { x: 0, y: 0 }
    requestAnimationFrame(redraw)
  }
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const onWheel = (ev: WheelEvent) => {
      // Plain wheel over the canvas zooms (Abuzer v7.44.0). At the zoom
      // limit in that direction, let the page scroll instead of trapping
      // the wheel over the canvas forever.
      const atMin = zoomTargetRef.current <= 0.3001 && ev.deltaY > 0
      const atMax = zoomTargetRef.current >= 4.999 && ev.deltaY < 0
      if (atMin || atMax) return
      ev.preventDefault()
      changeZoom(atomZoomFromWheel(zoomTargetRef.current, ev.deltaY, ev.deltaMode))
    }
    canvas.addEventListener('wheel', onWheel, { passive: false })
    return () => canvas.removeEventListener('wheel', onWheel)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const controlClass = 'inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-full border border-line bg-panel-2 px-2.5 text-xs font-bold text-text transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40'
  const setHover = (indices: readonly number[] | null) => {
    setHoverBonds(indices)
    hoverRef.current = indices
    requestAnimationFrame(redraw)
  }
  const selectedSentence = bondSentences.find((x) => x.key === selectedBondKey) ?? null
  const chooseBond = (sentence: (typeof bondSentences)[number]) => {
    if (selectedBondKey === sentence.key) {
      setSelectedBondKey(null); selectedBondsRef.current = null; pulseUntilRef.current = 0
      suppressHoverRef.current = sentence.key; setHoverBonds(null); hoverRef.current = null
    } else {
      setSelectedBondKey(sentence.key); selectedBondsRef.current = sentence.indices
      setSelectedAtom(null); selectedRef.current = null
      if (!bondsRef.current) { bondsRef.current = true; setShowBonds(true) }
      pulseUntilRef.current = performance.now() + 2600
      wrapRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'center' })
    }
    requestAnimationFrame(redraw)
  }
  const stickMark = (lanes: number[]) => (
    <svg width="26" height="12" viewBox="0 0 34 14" aria-hidden="true" className="flex-none">
      {lanes.map((y) => (
        <line key={y} x1="2" y1={y} x2="32" y2={y} stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      ))}
    </svg>
  )
  const pairMark = (
    <svg width="26" height="12" viewBox="0 0 34 14" aria-hidden="true" className="flex-none">
      <rect x="6" y="1.5" width="22" height="11" rx="5.5" fill="rgba(2,6,23,0.72)" stroke="#fde047" />
      <circle cx="13" cy="7" r="2.8" fill="#fde047" />
      <circle cx="21" cy="7" r="2.8" fill="#fde047" />
    </svg>
  )

  return (
    <div>
      <p className="font-semibold text-text">3D atom view — drag to rotate, tap an atom</p>
      <p className="mt-0.5 text-[11px] leading-snug">Ball = atom · stick = bond (1/2/3 sticks = single/double/triple). Drag to rotate · scroll/pinch to zoom.</p>
      {ionicReading && (
        <p className="mt-2 rounded-lg border border-sky-400/40 bg-sky-400/10 p-3 text-sm leading-relaxed">
          <strong className="font-semibold text-text">The story in one line:</strong>{' '}
          {ionicReading.metalName} ({ionicReading.metal}) gives {ionicReading.give} electron{ionicReading.give === 1 ? '' : 's'} to {ionicReading.receiver},
          so {ionicReading.metal} becomes <strong className="text-rose-300">{ionicReading.cation}</strong>
          {ionicReading.anion && <> and {ionicReading.hydroxide ? 'oxygen + hydrogen become' : 'the non-metal becomes'} <strong className="text-sky-300">{ionicReading.anion}</strong></>}.
          The <strong className="text-text">dashed line</strong> is the attraction between the + and − charges — it is not a stick and not a shared pair.
          {ionicReading.hydroxide && <> Oxygen started with 6 outer electrons and receives 1, so in OH− it has 3 lone pairs around it plus the O–H shared pair.</>}
          {' '}Press <strong className="text-text">Show electrons</strong> and the yellow dot with the arrow shows the electron that moved.
        </p>
      )}
      <div ref={wrapRef} className="atom-wrap relative fullscreen:flex fullscreen:h-full fullscreen:w-full fullscreen:flex-col fullscreen:bg-[#020617] fullscreen:p-4">
      <canvas
        ref={canvasRef}
        role="img"
        tabIndex={0}
        aria-label={`Schematic 3D atom-count model of ${name}: ${composition.rows
          .map((r) => `${r.count} ${r.name}`)
          .join(', ')}. Tap an atom to see what it bonds to. Press plus or minus keys to zoom.`}
        onKeyDown={(ev) => {
          if (ev.key === '+' || ev.key === '=') { ev.preventDefault(); changeZoom(atomZoomIn(zoomTargetRef.current)) }
          else if (ev.key === '-' || ev.key === '_') { ev.preventDefault(); changeZoom(atomZoomOut(zoomTargetRef.current)) }
        }}
        onDoubleClick={() => changeZoom(atomZoomDoubleTap(zoomTargetRef.current))}
        className="atom-canvas mt-2 block h-[380px] w-full cursor-grab touch-none rounded-xl border border-line/60 bg-ink/60 active:cursor-grabbing fullscreen:mt-0 fullscreen:h-auto fullscreen:min-h-0 fullscreen:flex-1 sm:h-[480px]"
        onPointerDown={(ev) => {
          pointers.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY })
          if (pointers.current.size === 2) {
            const [a, b] = [...pointers.current.values()]
            pinchDist.current = Math.hypot(a!.x - b!.x, a!.y - b!.y)
            drag.current = null
          } else {
            drag.current = { startX: ev.clientX, startY: ev.clientY, px: ev.clientX, py: ev.clientY, moved: false }
          }
          ev.currentTarget.setPointerCapture?.(ev.pointerId)
        }}
        onPointerMove={(ev) => {
          if (!pointers.current.has(ev.pointerId)) return
          pointers.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY })
          if (pointers.current.size === 2) {
            const [a, b] = [...pointers.current.values()]
            const d = Math.hypot(a!.x - b!.x, a!.y - b!.y)
            if (pinchDist.current > 0) changeZoom(zoomTargetRef.current * (d / pinchDist.current))
            pinchDist.current = d
          }
        }}
        onPointerUp={(ev) => {
          pointers.current.delete(ev.pointerId)
          pinchDist.current = 0
          const d = drag.current
          drag.current = null
          // A tap (not a drag) selects the nearest atom, or clears on empty space.
          if (!d || d.moved || pointers.current.size > 0) return
          const now = performance.now()
          const lastTap = lastTapRef.current
          if (lastTap && now - lastTap.t < 350 && Math.hypot(ev.clientX - lastTap.x, ev.clientY - lastTap.y) < 48) {
            lastTapRef.current = null
            changeZoom(atomZoomDoubleTap(zoomTargetRef.current))
            return
          }
          lastTapRef.current = { t: now, x: ev.clientX, y: ev.clientY }
          const rect = ev.currentTarget.getBoundingClientRect()
          const x = ev.clientX - rect.left
          const y = ev.clientY - rect.top
          let best: number | null = null
          let bestDist = Infinity
          for (const [idx, pos] of drawnRef.current) {
            const dist = Math.hypot(pos.cx - x, pos.cy - y)
            if (dist <= pos.radius + 10 && dist < bestDist) { best = idx; bestDist = dist }
          }
          const next = best === selectedRef.current ? null : best
          setSelectedBondKey(null); selectedBondsRef.current = null
          setSelectedAtom(next)
          selectedRef.current = next
          requestAnimationFrame(redraw)
        }}
        onPointerCancel={(ev) => { pointers.current.delete(ev.pointerId); pinchDist.current = 0; drag.current = null }}
      />
      <p className="mt-1.5 min-h-4 text-xs font-semibold text-text" role="status">
        {selectedSentence ? `Highlighted in amber: ${selectedSentence.label}. Tap the same line again to clear.` : selectedCaption ?? 'Tap an atom or bond line to highlight.'}
      </p>
      <button type="button" aria-expanded={legendOpen} onClick={() => setLegendOpen((v) => !v)} className="mt-1 inline-flex min-h-11 items-center rounded-full border border-line bg-panel-2 px-2.5 text-[11px] font-bold text-muted sm:hidden">{legendOpen ? 'Hide legend' : 'Legend — tap to open'}</button>
      <ul className={`mt-1 ${legendOpen ? 'flex' : 'hidden'} flex-wrap items-center gap-x-3 gap-y-1 text-[11px] leading-tight text-muted sm:flex`} aria-label="How to read the 3D model">
        {composition.rows.map((row) => (
          <li key={row.symbol} className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full border border-black/30" style={{ background: ELEMENT_INFO[row.symbol]!.color }} aria-hidden="true" />
            {row.symbol} = {row.name}
          </li>
        ))}
        <li className="inline-flex items-center gap-1.5 text-slate-200">{stickMark([7])}<span className="text-muted">single bond</span></li>
        <li className="inline-flex items-center gap-1.5 text-slate-200">{stickMark([4, 10])}<span className="text-muted">double bond</span></li>
        <li className="inline-flex items-center gap-1.5 text-slate-200">{stickMark([2.5, 7, 11.5])}<span className="text-muted">triple bond</span></li>
        {electronKind === 'ionic' && (
          <li className="inline-flex items-center gap-1.5">
            <svg width="26" height="12" viewBox="0 0 34 14" aria-hidden="true" className="flex-none"><line x1="2" y1="7" x2="32" y2="7" stroke="#94a3b8" strokeWidth="3" strokeDasharray="5 4" strokeLinecap="round" /></svg>
            <span className="text-muted">dashed = ionic attraction</span>
          </li>
        )}
        <li className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2 w-6 flex-none rounded-full bg-amber-400" aria-hidden="true" />
          <span className="text-muted">amber = highlighted</span>
        </li>
        {showElectrons && (
          <>
            <li className="inline-flex items-center gap-1.5">{pairMark} yellow pair on bond = shared pair</li>
            <li className="inline-flex items-center gap-1.5">{pairMark} yellow pair on atom = lone pair</li>
            {electronKind === 'ionic' && ionicReading && (
              <li className="inline-flex items-center gap-1.5">
                <span className="inline-block h-3 w-3 flex-none rounded-full border border-yellow-900 bg-yellow-300" aria-hidden="true" />
                yellow dot + arrow = {ionicReading.give} electron{ionicReading.give === 1 ? '' : 's'} moved {ionicReading.metal} → {ionicReading.hydroxide ? 'O' : 'non-metal'}
              </li>
            )}
          </>
        )}
      </ul>
      <div className="mt-1.5 flex flex-wrap items-center gap-1.5 fullscreen:shrink-0" aria-label="3D view controls">
        <span className="text-[11px] font-semibold text-muted">Scroll/pinch zoom · drag rotate</span>
        <button type="button" aria-label={autoRotate ? 'Pause auto-rotate' : 'Play auto-rotate'} aria-pressed={autoRotate} onClick={() => setAutoRotate((v) => !v)} className={controlClass}>
          {autoRotate ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
          {autoRotate ? 'Pause' : 'Rotate'}
        </button>
        <button type="button" aria-label="Toggle bonds" aria-pressed={showBonds} onClick={() => { const v = !showBonds; setShowBonds(v); bondsRef.current = v; requestAnimationFrame(redraw) }} className={controlClass}>
          Bonds {showBonds ? 'on' : 'off'}
        </button>
        <button type="button" aria-label="Toggle electrons" disabled={complexStructure || !accounting.renderable} title={complexStructure ? 'Bond structure is not shown for this complex entry, so electron dots would be invented' : accounting.renderable ? undefined : 'Electron dots are not drawn for this entry — too many atoms or unknown valence, so dots would be invented'} aria-pressed={showElectrons} onClick={() => { const v = !showElectrons; setShowElectrons(v); electronsRef.current = v; requestAnimationFrame(redraw) }} className={controlClass}>
          {showElectrons ? 'Hide electrons' : 'Show electrons'}
        </button>
{typeof document !== 'undefined' && document.fullscreenEnabled && (
        <button type="button" aria-label="Fullscreen 3D view" onClick={() => { void wrapRef.current?.requestFullscreen?.().catch(() => undefined) }} className={controlClass}>
          <Maximize2 size={14} aria-hidden="true" /> Fullscreen
        </button>)}
      </div>
      </div>
      <div className="mt-3">
        {complexStructure ? (
          <p className="rounded-lg border border-amber-400/40 bg-amber-400/10 p-3 text-xs leading-relaxed">
            <strong className="font-semibold text-text">Bond structure not shown for this entry.</strong>{' '}
            Its real structure has rings or special groups that a formula alone cannot tell, so drawing sticks
            would invent wrong bonds. The balls above show only which atoms and how many — an honest atom count.
          </p>
        ) : (<>
        <p className="text-xs font-semibold text-text">Bonds in plain words — tap a line and the model above will show it in amber</p>
        <ul className="mt-1.5 space-y-1">
          {bondSentences.map((sentence) => {
            const active = selectedBondKey === sentence.key
            const hovering = hoverBonds !== null && sentence.indices.every((i) => hoverBonds.includes(i))
            return (
              <li key={sentence.key}>
                <button
                  type="button"
                  aria-pressed={active}
                  onMouseEnter={() => { if (suppressHoverRef.current !== sentence.key) setHover(sentence.indices) }}
                  onMouseLeave={() => { suppressHoverRef.current = null; setHover(null) }}
                  onFocus={() => { if (suppressHoverRef.current !== sentence.key) setHover(sentence.indices) }}
                  onBlur={() => setHover(null)}
                  onClick={() => chooseBond(sentence)}
                  className={`min-h-11 w-full rounded-lg border px-3 py-2 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-accent ${active ? 'border-amber-300 bg-amber-400/25 font-semibold text-text shadow-[0_0_0_2px_rgba(251,191,36,0.35)]' : hovering ? 'border-amber-400/70 bg-amber-400/10 text-text' : 'border-line/60 bg-panel-2/60 text-muted hover:border-accent/60 hover:text-text'}`}
                >
                  {active ? '● Highlighted — ' : ''}{sentence.text}
                </button>
              </li>
            )
          })}
        </ul>
        <p className="mt-2 text-xs">{polarLine}</p>
        </>)}
      </div>
      {showElectrons && (
        <p className="mt-2 flex items-center gap-2 text-xs"><span className="inline-block h-3 w-3 flex-none rounded-full border border-yellow-900 bg-yellow-300" aria-hidden="true" /> Yellow dot = electron; the ring colour shows which atom it came from. In this schematic Lewis model each shared pair is drawn with one electron from each atom (dative bonds in real chemistry can differ). Pairs around an atom are lone pairs; a dot with an arrow is a transferred electron. Only outer (valence) electrons are drawn, each once.</p>
      )}
      <p className="mt-2 text-xs">
        Schematic atom-count model — ball colours/sizes show which elements and how many. It is{' '}
        <strong className="font-semibold text-text">not the exact molecular structure</strong> (a
        formula alone does not tell bond positions).
        {scaled && ` Large formula: balls scaled down to ${MAX_BALLS} in proportion.`}
      </p>
      <p className="mt-3 font-semibold text-text">Atom basics</p>
      <p className="mt-0.5 text-xs">Z is the atomic number. One neutral atom has Z electrons in total; only the outer electrons take part in bonds. Tap a chip to highlight that element in the model.</p>
      <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Element colour legend and atom basics">
        {composition.rows.map((row) => (
          <li key={row.symbol}>
          <button
            type="button"
            aria-label={`Highlight ${row.name}`}
            aria-pressed={highlight === row.symbol}
            onClick={() => { const v = highlight === row.symbol ? null : row.symbol; setHighlight(v); highlightRef.current = v; requestAnimationFrame(redraw) }}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold text-text ${highlight === row.symbol ? 'border-accent bg-accent/20' : 'border-line bg-panel-2'}`}
          >
            <span
              className="h-3 w-3 rounded-full border border-black/30"
              style={{ background: ELEMENT_INFO[row.symbol]!.color }}
              aria-hidden="true"
            />
            {row.symbol} · {row.name} × {row.count} · Z {ATOMIC_NUMBER[row.symbol] ?? '—'} · {ATOMIC_NUMBER[row.symbol] ?? '—'} e⁻ total · {VALENCE_ELECTRONS[row.symbol] ?? '—'} outer
          </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Electrons shared / transferred — beginner panel, exact accounting. */
/**
 * Representative multi-molecule 3D scene for mixtures / polymers /
 * materials (v7.55.0, Abuzer: petrol, diesel, CNG, LPG ka 3D structure).
 * A mixture has no single molecule, so its typical main parts stand side
 * by side, each labelled with its typical share. Drag rotates, zoom with
 * buttons or wheel, motion off until Rotate. Dashed = ionic contact,
 * metallic lattice, or "chain continues" for polymer fragments.
 */
function MixtureModel3D({ scene, name }: { scene: MixtureScene; name: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rotation = useRef({ x: 0.18, y: 0.3 })
  const drag = useRef<{ px: number; py: number } | null>(null)
  const zoomRef = useRef(1)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const pinchDist = useRef(0)
  const lastTap = useRef<{ t: number; x: number; y: number } | null>(null)
  const [showElectrons, setShowElectrons] = useState(false)
  const electronsRef = useRef(false)
  const [autoRotate, setAutoRotate] = useState(false)
  const autoRef = useRef(false)
  useEffect(() => { autoRef.current = autoRotate }, [autoRotate])
  const [prevName, setPrevName] = useState(name)
  if (prevName !== name) { setPrevName(name); setAutoRotate(false); setShowElectrons(false) }
  useEffect(() => { rotation.current = { x: 0.18, y: 0.3 }; zoomRef.current = 1; electronsRef.current = false }, [name])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let raf = 0
    let last = performance.now()
    const draw = () => {
      const rect = canvas.getBoundingClientRect()
      const width = Math.max(1, Math.round(rect.width))
      const height = Math.max(1, Math.round(rect.height))
      const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3)
      if (canvas.width !== Math.round(width * dpr)) {
        canvas.width = Math.round(width * dpr)
        canvas.height = Math.round(height * dpr)
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)
      const bg = ctx.createRadialGradient(width / 2, height / 2, 10, width / 2, height / 2, Math.max(width, height) * 0.62)
      bg.addColorStop(0, 'rgba(56,189,248,0.10)')
      bg.addColorStop(1, 'rgba(2,6,23,0)')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, width, height)
      const { x: rx, y: ry } = rotation.current
      const cosX = Math.cos(rx); const sinX = Math.sin(rx)
      const cosY = Math.cos(ry); const sinY = Math.sin(ry)
      const project = (x: number, y: number, z: number) => {
        const x1 = x * cosY + z * sinY
        const z1 = -x * sinY + z * cosY
        return { x: x1, y: y * cosX - z1 * sinX, z: y * sinX + z1 * cosX }
      }
      const all = scene.components.flatMap((c) => c.atoms.map((a) => project(a.x, a.y, a.z)))
      const spanX = Math.max(0.001, Math.max(...all.map((p) => p.x)) - Math.min(...all.map((p) => p.x)))
      const spanY = Math.max(0.001, Math.max(...all.map((p) => p.y)) - Math.min(...all.map((p) => p.y))) + 1.6
      const midX = (Math.max(...all.map((p) => p.x)) + Math.min(...all.map((p) => p.x))) / 2
      const midY = (Math.max(...all.map((p) => p.y)) + Math.min(...all.map((p) => p.y))) / 2
      const scale = Math.min(width / (spanX + 1.6), height / (spanY + 1.2)) * zoomRef.current
      const toScreen = (p: { x: number; y: number }) => ({ cx: width / 2 + (p.x - midX) * scale, cy: height / 2 + (p.y - midY) * scale })
      const light = document.documentElement.dataset.theme === 'light'
      for (const component of scene.components) {
        const projected = component.atoms.map((a) => ({ ...project(a.x, a.y, a.z), symbol: a.symbol }))
        const screen = projected.map(toScreen)
        // Sticks first.
        for (const bond of component.bonds) {
          const pa = screen[bond.a]!
          const pb = screen[bond.b]!
          const dx = pb.cx - pa.cx; const dy = pb.cy - pa.cy
          const len = Math.hypot(dx, dy) || 1
          const px = -dy / len; const py = dx / len
          const lanes = bond.order === 2 ? [-3.4, 3.4] : bond.order === 3 ? [-5, 0, 5] : [0]
          ctx.save()
          ctx.lineCap = 'round'
          ctx.setLineDash(bond.order === 0 ? [5, 5] : [])
          for (const lane of lanes) {
            ctx.beginPath()
            ctx.moveTo(pa.cx + px * lane, pa.cy + py * lane)
            ctx.lineTo(pb.cx + px * lane, pb.cy + py * lane)
            ctx.lineWidth = bond.order <= 1 ? 4 : 2.8
            ctx.strokeStyle = light ? 'rgba(51,65,85,0.85)' : 'rgba(226,232,240,0.9)'
            ctx.stroke()
          }
          ctx.restore()
        }
        // Shared electron pairs (Show electrons): one yellow pair pill at
        // every bond midpoint; a double bond gets two pairs, triple three.
        // Dashed contacts (order 0) are not shared pairs, so none drawn.
        if (electronsRef.current) {
          for (const bond of component.bonds) {
            if (bond.order === 0) continue
            const pa = screen[bond.a]!
            const pb = screen[bond.b]!
            const dx = pb.cx - pa.cx; const dy = pb.cy - pa.cy
            const len = Math.hypot(dx, dy) || 1
            const px = -dy / len; const py = dx / len
            const ux = dx / len; const uy = dy / len
            const lanes = bond.order === 2 ? [-4.2, 4.2] : bond.order === 3 ? [-6, 0, 6] : [0]
            for (const lane of lanes) {
              const mx = (pa.cx + pb.cx) / 2 + px * lane
              const my = (pa.cy + pb.cy) / 2 + py * lane
              ctx.save()
              ctx.beginPath()
              ctx.ellipse(mx, my, 8.5, 5, Math.atan2(dy, dx), 0, Math.PI * 2)
              ctx.fillStyle = 'rgba(2,6,23,0.82)'; ctx.fill()
              ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.2; ctx.stroke()
              ctx.fillStyle = '#fde047'
              for (const off of [-3.4, 3.4]) {
                ctx.beginPath(); ctx.arc(mx + ux * off, my + uy * off, 2.3, 0, Math.PI * 2); ctx.fill()
              }
              ctx.restore()
            }
          }
        }
        // Balls back to front.
        const ordered = projected.map((p, i) => ({ p, i })).sort((a, b) => a.p.z - b.p.z)
        for (const { p, i } of ordered) {
          const d = screen[i]!
          if (p.symbol === '…') {
            ctx.save()
            ctx.font = '800 18px system-ui, sans-serif'
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
            ctx.fillStyle = light ? '#334155' : '#e2e8f0'
            ctx.fillText('…', d.cx, d.cy)
            ctx.restore()
            continue
          }
          const info = ELEMENT_INFO[p.symbol] ?? { color: '#94a3b8', radius: 0.9, name: p.symbol, weight: 0 }
          const radius = Math.max(4.5, Math.min(30, info.radius * scale * 0.21))
          const grad = ctx.createRadialGradient(d.cx - radius * 0.35, d.cy - radius * 0.4, radius * 0.15, d.cx, d.cy, radius)
          grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.35, info.color); grad.addColorStop(1, info.color)
          ctx.save()
          ctx.beginPath(); ctx.arc(d.cx, d.cy, radius, 0, Math.PI * 2)
          ctx.fillStyle = grad; ctx.fill()
          ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.stroke()
          if (radius >= 8) {
            const dark = p.symbol === 'H' || p.symbol === 'S' || p.symbol === 'F'
            ctx.font = `800 ${Math.max(9, Math.round(radius * (p.symbol.length > 1 ? 0.66 : 0.85)))}px system-ui, sans-serif`
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
            ctx.lineWidth = 3; ctx.strokeStyle = dark ? 'rgba(255,255,255,0.8)' : 'rgba(2,6,23,0.55)'
            ctx.strokeText(p.symbol, d.cx, d.cy + 0.5)
            ctx.fillStyle = dark ? '#1e293b' : '#ffffff'
            ctx.fillText(p.symbol, d.cx, d.cy + 0.5)
          }
          ctx.restore()
        }
        // Component label under its molecule.
        const labelPos = toScreen(project(component.cx, component.cy, 0))
        ctx.save()
        ctx.font = '700 12.5px system-ui, sans-serif'
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
        const text = `${component.label} · ${component.formula}`
        const w = ctx.measureText(text).width + 16
        ctx.beginPath(); ctx.roundRect(labelPos.cx - w / 2, labelPos.cy - 11, w, 22, 11)
        ctx.fillStyle = light ? 'rgba(255,255,255,0.88)' : 'rgba(2,6,23,0.78)'; ctx.fill()
        ctx.strokeStyle = 'rgba(56,189,248,0.55)'; ctx.lineWidth = 1; ctx.stroke()
        ctx.fillStyle = light ? '#0f172a' : '#e2e8f0'
        ctx.fillText(text, labelPos.cx, labelPos.cy + 0.5)
        ctx.restore()
      }
    }
    const loop = (now: number) => {
      const dt = Math.min(50, now - last)
      last = now
      if (autoRef.current) rotation.current.y += dt * 0.00045
      draw()
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    const onWheel = (ev: WheelEvent) => {
      ev.preventDefault()
      zoomRef.current = Math.min(3, Math.max(0.4, zoomRef.current * (ev.deltaY < 0 ? 1.12 : 0.89)))
    }
    canvas.addEventListener('wheel', onWheel, { passive: false })
    return () => { cancelAnimationFrame(raf); canvas.removeEventListener('wheel', onWheel) }
  }, [scene])

  const sharedPairs = sceneSharedPairs(scene)
  const controlClass = 'inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-full border border-line bg-panel-2 px-2.5 text-xs font-bold text-text transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40'
  return (
    <div>
      <p className="font-semibold text-text">3D structure — {scene.title}</p>
      <p className="mt-0.5 text-[11px] leading-snug">{scene.intro} Drag to rotate · scroll/pinch to zoom.</p>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Representative 3D structure of ${name}: ${scene.components.map((c) => `${c.label} ${c.formula}, ${c.share}`).join('; ')}`}
        className="mt-2 block h-[380px] w-full cursor-grab touch-none rounded-xl border border-line/60 bg-ink/60 active:cursor-grabbing sm:h-[480px]"
        onDoubleClick={() => { zoomRef.current = zoomRef.current > 1.05 ? 1 : 1.8 }}
        onPointerDown={(ev) => {
          pointers.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY })
          if (pointers.current.size === 2) {
            const [a, b] = [...pointers.current.values()]
            pinchDist.current = Math.hypot(a!.x - b!.x, a!.y - b!.y)
            drag.current = null
          } else drag.current = { px: ev.clientX, py: ev.clientY }
          ev.currentTarget.setPointerCapture?.(ev.pointerId)
        }}
        onPointerMove={(ev) => {
          if (!pointers.current.has(ev.pointerId)) return
          pointers.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY })
          if (pointers.current.size === 2) {
            const [a, b] = [...pointers.current.values()]
            const d = Math.hypot(a!.x - b!.x, a!.y - b!.y)
            if (pinchDist.current > 0) zoomRef.current = Math.min(3, Math.max(0.4, zoomRef.current * (d / pinchDist.current)))
            pinchDist.current = d
            return
          }
          if (!drag.current) return
          rotation.current.y += (ev.clientX - drag.current.px) * 0.008
          rotation.current.x += (ev.clientY - drag.current.py) * 0.008
          rotation.current.x = Math.max(-1.2, Math.min(1.2, rotation.current.x))
          drag.current = { px: ev.clientX, py: ev.clientY }
        }}
        onPointerUp={(ev) => {
          pointers.current.delete(ev.pointerId); pinchDist.current = 0; drag.current = null
          const now = performance.now()
          const last = lastTap.current
          if (last && now - last.t < 350 && Math.hypot(ev.clientX - last.x, ev.clientY - last.y) < 48) {
            lastTap.current = null
            zoomRef.current = zoomRef.current > 1.05 ? 1 : 1.8
          } else lastTap.current = { t: now, x: ev.clientX, y: ev.clientY }
        }}
        onPointerCancel={(ev) => { pointers.current.delete(ev.pointerId); pinchDist.current = 0; drag.current = null }}
      />
      {/* Order (Abuzer v7.56.1): 3D view -> controls directly under it ->
          component chips -> Why detail. */}
      <div className="mt-1.5 flex flex-wrap items-center gap-1.5" aria-label="3D view controls">
        <span className="text-[11px] font-semibold text-muted">Scroll/pinch zoom · drag rotate</span>
        <button type="button" aria-label="Toggle electrons" aria-pressed={showElectrons} onClick={() => { const v = !showElectrons; setShowElectrons(v); electronsRef.current = v }} className={controlClass}>
          {showElectrons ? 'Hide electrons' : 'Show electrons'}
        </button>
        <button type="button" aria-label={autoRotate ? 'Pause auto-rotate' : 'Play auto-rotate'} aria-pressed={autoRotate} onClick={() => setAutoRotate((v) => !v)} className={controlClass}>
          {autoRotate ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />} {autoRotate ? 'Pause' : 'Rotate'}
        </button>
      </div>
      {showElectrons && <p className="mt-2 text-xs" role="status">Yellow pair on a bond = 2 shared electrons. This scene shows <strong className="text-text">{sharedPairs} shared pairs</strong> ({sharedPairs * 2} shared electrons) — one pair for a single bond, two for a double bond. Dashed contacts share no pair, and lone pairs on atoms are not drawn in this mixture view.</p>}
      <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Parts of this mixture">
        {scene.components.map((c) => (
          <li key={c.label} className="rounded-full border border-accent/50 bg-accent/10 px-2.5 py-1 text-xs font-semibold text-text">
            {c.label} <FormulaText formula={c.formula} /> — {c.share}
          </li>
        ))}
      </ul>
      <div className="mt-2.5 rounded-lg border border-sky-400/40 bg-sky-400/10 p-3 text-sm leading-relaxed">
        <p className="font-semibold text-text">Why these parts?</p>
        <ul className="mt-1.5 list-disc space-y-1 pl-5">
          {scene.why.map((point) => (
            <li key={point.label}><strong className="font-semibold text-text">{point.label}</strong> {point.text}</li>
          ))}
        </ul>
      </div>
      <p className="mt-2 text-xs">Each ball is one atom; one stick is a single bond, two sticks a double bond, dashed is an ionic/metallic contact or “the chain continues”. Ball sizes are schematic, not exact atomic sizes.</p>
    </div>
  )
}

function ElectronsPanel({ entry }: { entry: ChemicalEntry }) {
  const composition = useMemo(
    () => (entry.formula && !entry.isMixture ? compositionOf(entry.formula) : null),
    [entry.formula, entry.isMixture],
  )
  const info = electronInfoOf(composition, entry.typeLabel, entry.isMixture ?? false, entry.id)
  const atomRows = atomElectronRows(composition, entry.typeLabel, entry.isMixture ?? false, entry.id)
  const en = electronegativityInfo(composition, entry.typeLabel, entry.isMixture ?? false, entry.formula ?? undefined, entry.id)
  return (
    <div>
      <p className="font-semibold text-text">Electrons — how many are shared or transferred</p>
      <p className="mt-1 text-xs leading-relaxed">{info.explanation}</p>
      {atomRows.length > 0 && (
        <div className="mt-3 overflow-x-auto">
          <p className="text-xs font-semibold text-text">Electrons of every atom — first, second, third</p>
          <p className="mt-0.5 text-xs">Where a whole-number count is shown: electrons the atom itself puts into bonds + its lone electrons = its own outer electrons. Where the formula alone cannot fix that split, the table says so instead of inventing fractions. Atomic number Z also equals the total electrons in one neutral atom.</p>
          <table className="mt-1.5 w-full text-left text-xs">
            <thead>
              <tr className="border-b border-line text-muted">
                <th className="py-1.5 pr-2 font-semibold">Atom</th>
                <th className="hidden py-1.5 pr-2 font-semibold sm:table-cell">Z = total electrons (neutral atom)</th>
                <th className="py-1.5 pr-2 font-semibold">Outer electrons (each atom)</th>
                <th className="py-1.5 pr-2 font-semibold">In bonds (each atom)</th>
                <th className="py-1.5 pr-2 font-semibold">Lone (each atom)</th>
                <th className="hidden py-1.5 pr-2 font-semibold md:table-cell">Electronegativity</th>
                <th className="hidden py-1.5 font-semibold lg:table-cell">What it does · charge</th>
              </tr>
            </thead>
            <tbody>
              {atomRows.map((r) => (
                <tr key={r.symbol} className="border-b border-line/50 align-top">
                  <td className="py-1.5 pr-2 font-semibold text-text">{r.symbol} · {r.name} × {r.count}</td>
                  <td className="hidden py-1.5 pr-2 sm:table-cell">{r.atomicNumber ?? '—'}</td>
                  <td className="py-1.5 pr-2">{r.valenceEach === null ? 'depends on compound' : r.valenceEach}</td>
                  <td className="py-1.5 pr-2">{r.contributedEach === null ? 'not fixed by formula alone' : `${r.contributedEach} (total ${r.contributedTotal})`}</td>
                  <td className="py-1.5 pr-2">{r.loneEach === null ? '—' : `${r.loneEach} (total ${r.loneTotal})`}</td>
                  <td className="hidden py-1.5 pr-2 md:table-cell">{r.electronegativity === null ? 'no value' : r.electronegativity.toFixed(2)}</td>
                  <td className="hidden py-1.5 lg:table-cell">{r.role}{r.charge ? <> · <strong className="text-text">{r.charge}</strong></> : null}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {info.totalValence !== null && (
        <p className="mt-2 text-xs">
          Exact from the formula — total outer (valence) electrons: <strong className="text-text">{info.totalValence}</strong>
          {info.sharedPairs !== null && <> · estimate: approx. <strong className="text-text">{info.sharedPairs} shared pairs</strong> ({info.sharedPairs * 2} shared electrons) — schematic Lewis estimate, not an exact count</>}
          {' '}· Press Show electrons in the 3D view to see the valence-electron dots where the model can draw them exactly; inner electrons are not shown, and very large or unknown-valence formulas are not drawn with invented dots.
        </p>
      )}
      {atomRows.some((r) => r.symbol === 'O') && (
        <div className="mt-3 rounded-lg border border-red-400/40 bg-red-400/10 p-3 text-xs leading-relaxed">
          <p className="font-semibold text-text">Where are oxygen's 6 outer electrons?</p>
          <p className="mt-1">Oxygen has atomic number 8: 8 electrons in total, 6 outer. How the 6 split between bonds and lone pairs depends on the compound — see the oxygen row in the table for this entry. Examples: in a terminal C=O / Cl=O double bond, 2 are in shared pairs and 4 are lone (2 + 4 = 6); in an OH group, 1 + 1 are in bonds and 4 are lone (1 + 1 + 4 = 6); in water each oxygen has 2 bond electrons and 4 lone; in peroxide (O–O) each oxygen still has 6 outer electrons of its own (1 in the O–O bond, 1 in the O–H or other bond, 4 lone); an oxide ion O2− is different — it has gained 2 electrons, so it has 8 outer electrons, all lone. A neutral oxygen atom always starts with 6; ions gain or lose. No electron is missing or counted twice.</p>
        </div>
      )}
      {en.rows.length > 0 && (
        <div className="mt-3">
          <p className="text-xs font-semibold text-text">Electronegativity — who pulls the electrons?</p>
          <p className="mt-1 text-xs leading-relaxed">
            Electronegativity is how strongly an atom pulls shared electrons toward itself.
            A higher number means a stronger pull. Values are on the Pauling scale, which runs
            from about 0.7 (caesium, weakest pull) to about 4.0 (fluorine, strongest pull) —
            so 3.44 for oxygen is near the strong end, and 2.20 for hydrogen is in the middle.
          </p>
          <ul className="mt-1.5 flex flex-wrap gap-1.5" aria-label="Electronegativity values">
            {en.rows.map((r) => (
              <li key={r.symbol} className="rounded-full border border-line bg-panel-2 px-2.5 py-1 text-xs font-semibold text-text">
                {r.symbol} · {r.name}: {r.en === null ? 'no value' : r.en.toFixed(2)}
              </li>
            ))}
          </ul>
          {en.pairs.length > 0 && (
            <ul className="mt-2 space-y-1 text-xs">
              {en.pairs.map((pair) => (
                <li key={`${pair.a}-${pair.b}`} className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="font-semibold text-text">{pair.a}–{pair.b}</span>
                  <span>ΔEN {pair.delta.toFixed(2)}</span>
                  <span className="rounded-full border border-accent/50 bg-accent/10 px-2 py-0.5 font-semibold text-text">{pair.kind}</span>
                  {pair.deltaMinus && pair.deltaPlus && (
                    <span>{pair.deltaPlus} δ+ → {pair.deltaMinus} δ− ({pair.deltaMinus} pulls the pair toward itself)</span>
                  )}
                  {pair.kind === 'ionic' && pair.pulls && <span>the electron transfers to {pair.pulls}</span>}
                  {pair.kind === 'nonpolar covalent' && <span>the pair stays near the middle</span>}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-1.5 text-xs leading-relaxed">{en.explanation}</p>
        </div>
      )}
    </div>
  )
}

/** Which element is used how much — atom count, atom % and mass %. */
function CompositionDetail({ entry }: { entry: ChemicalEntry }) {
  const composition = useMemo(
    () => (entry.formula && !entry.isMixture ? compositionOf(entry.formula) : null),
    [entry.formula, entry.isMixture],
  )
  if (!composition) {
    return (
      <div>
        <p className="font-semibold text-text">Element composition</p>
        <p className="mt-1 text-xs leading-relaxed">
          {formLabelOf(entry) ?? 'No single formula'} — no single formula, so no honest fixed composition or molar mass. Main parts are described in “What it is” above.
        </p>
      </div>
    )
  }
  return (
    <div className="space-y-3">
      <div>
        <p className="font-semibold text-text">
          Element composition — which element, how much
          {composition.molarMass !== null && (
            <span className="font-normal text-muted">
              {' '}
              · molar mass approx. {composition.molarMass.toFixed(2)} g/mol
            </span>
          )}
        </p>
        <ul className="mt-1.5 space-y-1.5">
          {composition.rows.map((row) => (
            <li key={row.symbol} className="text-xs">
              <span className="flex items-baseline justify-between gap-2">
                <span className="font-semibold text-text">
                  {row.symbol} · {row.name} × {row.count}
                </span>
                <span>
                  {row.atomPercent.toFixed(1)}% of atoms · {row.massPercent.toFixed(1)}% by mass
                </span>
              </span>
              <span className="mt-0.5 block h-1.5 overflow-hidden rounded-full bg-panel-2" aria-hidden="true">
                <span
                  className="block h-full rounded-full"
                  style={{
                    width: `${Math.max(row.massPercent, 1.5)}%`,
                    background: ELEMENT_INFO[row.symbol]!.color,
                  }}
                />
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-1 text-xs">
          Total {composition.totalAtoms} atoms in the formula as written (one molecule for a molecular substance, one formula unit for an ionic solid, or the simplest ratio for a network/element form like graphite or silica). Mass % uses CIAAW 2024 atomic
          weights.
          {composition.variablePart &&
            ' The “·xH2O” water part is variable, so it is not counted and no single molar mass is claimed.'}
        </p>
      </div>
    </div>
  )
}

/**
 * Lab Measure + drop tray inside View Detail (v7.57.7, Abuzer screenshot:
 * same system as Quantum Lab Measure bottom — amount presets, computed
 * cards, specimen card, dashed Lab drop tray). Replaces the v7.57.6
 * Pick/drop section. Scroll down in detail to reach it; cards stay clean.
 * Only 6 chemicals have honest state/molar/density data + a real Lab
 * reaction; others show Not known cards, no invented numbers.
 */
function fmtNum(n:number|null,digits=4):string{
  if(n===null||!Number.isFinite(n))return 'Not known'
  if(n!==0&&(Math.abs(n)>=1e6||Math.abs(n)<0.001)){const[e,m]=n.toExponential(2).split('e');return `${e} × 10^${Number(m)}`}
  return String(Number(n.toPrecision(digits)))
}
function LabMeasureDrop({entry}:{entry:ChemicalEntry}){
  const support=labSupportOf(entry.id)
  const composition=useMemo(()=>entry.formula&&!entry.isMixture?compositionOf(entry.formula):null,[entry.formula,entry.isMixture])
  const [amountText,setAmountText]=useState(String(support?.defaultAmount??''))
  const [unit,setUnit]=useState<string>(support?.unit??'g')
  const [conc,setConc]=useState(support?.concentration??support?.concentrationOptions?.[0])
  const [trayItems,setTrayItems]=useState<{id:number;label:string}[]>([])
  const [dragging,setDragging]=useState(false)
  const [justDropped,setJustDropped]=useState(false)
  const [dragOver,setDragOver]=useState(false)
  const raw=Number(amountText)
  const factor=unit==='L'||unit==='kg'?1000:unit==='mg'||unit==='mmol'?0.001:1
  const amount=raw*factor // in support.unit
  const amountValid=support!==null&&Number.isFinite(amount)&&amount>0
  const options=amountValid?{amount,concentration:conc}:{}
  const presets=support?.unit==='mL'?[{v:10,u:'mL'},{v:25,u:'mL'},{v:50,u:'mL'},{v:100,u:'mL'},{v:1,u:'L'}]
    :support?.unit==='g'?[{v:100,u:'mg'},{v:1,u:'g'},{v:5,u:'g'},{v:10,u:'g'},{v:100,u:'g'},{v:1,u:'kg'}]
    :support?.unit==='mol'?[{v:1,u:'mmol'},{v:5,u:'mmol'},{v:10,u:'mmol'},{v:50,u:'mmol'},{v:1,u:'mol'}]:[]
  const unitOptions=support?.unit==='mL'?['mL','L']:support?.unit==='g'?['mg','g','kg']:['mmol','mol']
  // Honest computed values for supported 6 only.
  let moles:number|null=null,mass:number|null=null,volumeMl:number|null=null
  if(support&&amountValid){
    if(support.concentrationOptions&&conc){moles=conc*(amount/1000);mass=moles*support.molarMass;volumeMl=amount}
    else if(support.unit==='g'){mass=amount;moles=amount/support.molarMass;volumeMl=support.density?amount/support.density:null}
    else if(support.unit==='mol'){moles=amount;mass=amount*support.molarMass;volumeMl=amount*22400}
    else if(support.unit==='mL'){volumeMl=amount;mass=support.density?amount*support.density:null;moles=mass!==null?mass/support.molarMass:null}
  }
  const particles=moles!==null?moles*6.02214076e23:null
  const cards:[string,string][]=support?[
    [support.concentrationOptions?'Mass of solute':'Mass (balance)',mass!==null?`${fmtNum(mass)} g`:'Not known'],
    ['Moles (n)',moles!==null?`${fmtNum(moles)} mol`:'Not known'],
    [support.state==='gas'?'Volume (gas, approx. STP)':'Volume',volumeMl!==null?`${fmtNum(volumeMl)} mL`:'Not known'],
    ['Particles',particles!==null?fmtNum(particles,3):'Not known'],
    ['Density',support.density?`${support.density} g/cm³`:'Solution — depends on concentration'],
    ['Molar mass',`${support.molarMass} g/mol`],
    ['State',support.state.toUpperCase()],
    ['Concentration',conc?`${conc} M`:'Pure substance'],
  ]:[
    ['Mass (balance)','Not known'],['Moles (n)','Not known'],['Volume','Not known'],['Particles','Not known'],
    ['Density','Not known'],['Molar mass',composition?.molarMass?`${composition.molarMass.toFixed(2)} g/mol`:'Not known'],
    ['State','Not known'],['Lab reaction','Not built yet'],
  ]
  const dropIn=()=>{if(support&&!amountValid)return;setTrayItems((items)=>[...items,{id:Date.now()+items.length,label:`${entry.name}${support&&amountValid?` — ${fmtNum(amount)} ${support.unit}${conc?` · ${conc} M`:''}`:' — amount not known'}`}]);setJustDropped(true);window.setTimeout(()=>setJustDropped(false),900)}
  return(
    <section aria-label={`Lab Measure and drop tray for ${entry.name}`} className="mt-6 rounded-xl border border-line bg-panel p-4 text-sm leading-relaxed text-muted sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="flex items-center gap-1.5 font-bold text-text"><FlaskConical size={16} aria-hidden="true"/> Lab Measure — pick it, drop it in the tray</h4>
        {support?<span className="rounded-full border border-teal-300/60 bg-teal-400/15 px-2 py-0.5 text-[0.68rem] font-bold text-text">Lab ready · {support.state}</span>
        :<span className="rounded-full border border-amber-400/60 bg-amber-400/15 px-2 py-0.5 text-[0.68rem] font-bold text-text">Lab reaction not built yet</span>}
      </div>
      {support?(
      <>
      <p className="mt-1 text-xs">Same system as the Quantum Table: measure {entry.name} as a {support.state} in {support.unit}{support.concentrationOptions?' with a concentration':''}, pick the specimen on the left and drop it into the tray on the right — exactly like the Quantum Table.</p>
      <div className="mt-3 flex flex-wrap items-stretch gap-2">
        <input aria-label={`${entry.name} amount for Lab`} type="number" min="0" step="any" inputMode="decimal" value={amountText}
          onChange={(ev)=>{setAmountText(ev.target.value);}} aria-invalid={!amountValid}
          className="h-11 min-w-0 flex-1 rounded-lg border border-line bg-ink/40 px-3 font-mono text-sm font-bold text-text focus:border-accent focus:outline-none"/>
        <select aria-label={`${entry.name} amount unit`} value={unit} onChange={(ev)=>{setUnit(ev.target.value);}}
          className="h-11 rounded-lg border border-line bg-ink/40 px-3 font-mono text-sm font-bold text-text focus:border-accent focus:outline-none">
          {unitOptions.map((u)=><option key={u} value={u}>{u}</option>)}
        </select>
        {support.concentrationOptions&&(
          <select aria-label={`${entry.name} concentration for Lab`} value={conc} onChange={(ev)=>{setConc(Number(ev.target.value));}}
            className="h-11 rounded-lg border border-line bg-ink/40 px-3 font-mono text-sm font-bold text-text focus:border-accent focus:outline-none">
            {support.concentrationOptions.map((c)=><option key={c} value={c}>{c} M</option>)}
          </select>)}
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Quick amounts">
        {presets.map((preset)=>(
          <button key={`${preset.v}${preset.u}`} type="button" aria-pressed={raw===preset.v&&unit===preset.u}
            onClick={()=>{setAmountText(String(preset.v));setUnit(preset.u);}}
            className={`min-h-11 rounded-lg border px-3 font-mono text-xs font-bold text-text transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-accent ${raw===preset.v&&unit===preset.u?'border-accent bg-accent/15':'border-line bg-panel-2'}`}>
            {preset.v} {preset.u}
          </button>))}
      </div>
      {support.state==='gas'&&<p className="mt-3 rounded-lg border border-line bg-ink/40 px-3 py-2 text-xs"><strong className="text-text">Pressure (gas volume)</strong> 1 atm = 1.013 bar · 101.3 kPa — volume card is the approx. STP volume.</p>}
      {!amountValid&&<p role="alert" className="mt-2 text-xs font-semibold text-amber-500">Set an amount above 0 first — the tray needs a real amount.</p>}
      </>
      ):<p className="mt-1 text-xs">Honest limit: the Lab engine does not understand {entry.name} yet, so no state, amount or reaction is invented here. You can still drop it in the tray to test the pick/drop — no reaction is invented.</p>}
      <div className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
        {cards.map(([label,value])=>(
          <div key={label} className="rounded-lg border border-line bg-ink/40 px-3 py-2">
            <span className="block text-xs">{label}</span>
            <span className="mt-0.5 block font-mono text-sm font-bold text-text">{value}</span>
          </div>))}
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <button type="button" draggable={support?amountValid:true}
          onDragStart={(ev)=>{setDragging(true);setLabChemicalDragData(ev.dataTransfer,entry,options)}} onDragEnd={()=>setDragging(false)}
          onClick={dropIn} onKeyDown={(ev)=>{if(ev.key==='Enter'){ev.preventDefault();dropIn()}}}
          aria-label={`Specimen ${entry.name}${support&&amountValid?`, ${amount} ${support.unit}${conc?`, ${conc} M`:''}`:''}. Drag into the Lab drop tray, or press Enter.`}
          className={`group flex min-h-11 items-center gap-3 rounded-2xl border-2 bg-gradient-to-br from-panel to-ink/60 p-3 text-left shadow-lg transition duration-300 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-accent ${dragging?'scale-[0.97] -rotate-1 border-accent shadow-[0_18px_40px_-16px_var(--color-accent)]':support&&!amountValid?'border-line opacity-50':'cursor-grab border-line hover:-translate-y-0.5 hover:border-accent/70 hover:shadow-[0_16px_36px_-18px_var(--color-accent)] active:cursor-grabbing'}`}>
          <span className="flex h-14 w-14 flex-none flex-col items-center justify-center rounded-lg border border-line bg-panel-2 px-1 text-center">
            <span className="max-w-full truncate font-mono text-xs font-bold text-text">{entry.formula??'?'}</span>
            <span className="text-[0.6rem] font-bold uppercase text-muted">{support?support.state:'unknown'}</span>
          </span>
          <span className="min-w-0">
            <span className="block truncate font-bold text-text">{entry.formula??entry.name} {entry.name}</span>
            <span className="block font-mono text-sm font-bold text-text">{support?(amountValid?`${fmtNum(amount)} ${support.unit}${conc?` · ${conc} M`:''}`:'—'):'No amount yet'}</span>
            <span className="block text-xs font-bold text-accent transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none">⠿ Pick me — drag into the tray →</span><span className="block text-[0.68rem]">Touch: tap me, or press Enter.</span>
          </span>
        </button>
        <div role="status" aria-label="Lab drop tray"
          onDragOver={(ev)=>{ev.preventDefault();setDragOver(true)}}
          onDragLeave={()=>setDragOver(false)}
          onDrop={(ev)=>{ev.preventDefault();setDragOver(false);setDragging(false);dropIn()}}
          className={`relative overflow-hidden rounded-2xl border-2 border-dashed p-3 transition duration-300 motion-reduce:transition-none ${dragOver?'scale-[1.015] border-accent bg-accent/15 shadow-[0_0_36px_-8px_var(--color-accent)]':trayItems.length?'border-teal-300/70 bg-teal-400/10':'border-line/70 bg-gradient-to-b from-panel/80 to-ink/70'}`}>
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-3 top-1.5 h-1 rounded-full bg-white/10"/>
          <p className="flex items-center gap-1.5 font-bold text-text"><FlaskConical size={15} className="text-accent" aria-hidden="true"/> Lab drop tray
            {trayItems.length>0&&<span className={`rounded-full bg-teal-300 px-1.5 py-px font-mono text-[0.62rem] font-extrabold text-slate-950 ${justDropped?'animate-bounce':''}`}>{trayItems.length}</span>}
          </p>
          {trayItems.length===0?<p className="mt-1.5 text-xs leading-relaxed">{dragOver?'Release to drop the specimen here.':'Drop the specimen here — it stays present in the tray, like the Quantum Table. Touch / keyboard: tap the specimen or focus it and press Enter.'}</p>
          :<>
            <p className="mt-1 text-xs font-semibold text-text">✓ Present in the tray{!support?' — honest limit: Lab reaction not built yet, nothing fake added':''}</p>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {trayItems.map((item)=>(
                <li key={item.id} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-teal-300/60 bg-panel px-2.5 py-1 text-xs font-bold text-text shadow">
                  <span className="grid h-5 min-w-5 place-items-center rounded-md bg-teal-400/25 px-1 font-mono text-[0.62rem] font-extrabold">{entry.formula??'?'}</span>
                  {item.label}
                  <button type="button" aria-label={`Remove ${item.label} from tray`} onClick={()=>setTrayItems((items)=>items.filter((i)=>i.id!==item.id))} className="grid h-7 w-7 place-items-center rounded-full text-muted transition hover:bg-panel-2 hover:text-text focus-visible:outline-2 focus-visible:outline-accent">×</button>
                </li>))}
            </ul>
            <button type="button" onClick={()=>setTrayItems([])} className="mt-2 min-h-11 rounded-full border border-line bg-panel-2 px-4 text-xs font-bold text-text transition hover:border-accent focus-visible:outline-2 focus-visible:outline-accent">Clear tray</button>
          </>}
        </div>
      </div>
    </section>
  )
}

const ChemicalCard = memo(function ChemicalCard({
  entry,
  onOpen,
}: {
  entry: ChemicalEntry
  onOpen: (entry: ChemicalEntry) => void
}) {
  const sectionLabel = CHEMICAL_SECTIONS.find((s) => s.id === entry.section)?.label ?? entry.section
  return (
    <article
      className="flex flex-col rounded-xl border border-line bg-panel transition-colors hover:border-accent/60"
      style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 300px' }}
    >
      <button
        type="button"
        aria-label={`${entry.name} — view detail`}
        onClick={() => onOpen(entry)}
        className="flex w-full flex-1 flex-col p-4 pb-2 text-left focus-visible:outline-2 focus-visible:outline-accent"
      >
        <span className="block text-base font-bold text-text">{entry.name}</span>
        <span className="mt-0.5 block text-sm text-muted">
          {entry.isMixture || entry.formula === null ? (
            <span className="font-semibold">{formLabelOf(entry) ?? 'No single formula'} — no single formula</span>
          ) : (
            <FormulaText formula={entry.formula} />
          )}
        </span>
        <span className="mt-2.5 flex flex-wrap gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-panel-2 px-2 py-0.5 text-[0.68rem] font-bold text-text">
            <span className={`h-2 w-2 rounded-full ${SECTION_DOT[entry.section]}`} aria-hidden="true" />
            {sectionLabel}
          </span>
          <span className="rounded-full border border-line bg-panel-2 px-2 py-0.5 text-[0.68rem] font-semibold text-muted">
            {entry.typeLabel}
          </span>
          <span className="rounded-full border border-accent/50 bg-accent/10 px-2 py-0.5 text-[0.68rem] font-bold text-text">
            Strength: {strengthOf(entry.section, entry.typeLabel, entry.ph)}
          </span>
          {formLabelOf(entry) && (
            <span className="rounded-full border border-amber-400/60 bg-amber-400/15 px-2 py-0.5 text-[0.68rem] font-bold text-text">
              {formLabelOf(entry)}
            </span>
          )}
        </span>
        <span className="mt-2.5 block text-sm text-muted">
          <strong className="font-semibold text-text">Where you meet it: </strong>
          {entry.where}
        </span>
        <span className="mt-1.5 block text-sm text-muted">
          <strong className="font-semibold text-text">Safety: </strong>
          {entry.safety}
        </span>
        <PhLine entry={entry} />
        <span className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-accent">
          View detail <ArrowRight size={15} aria-hidden="true" />
        </span>
      </button>
    </article>
  )
})


/** One plain line explaining strength/pH for a student. No invented values. */
function strengthExplanation(entry: ChemicalEntry): string {
  const strength = strengthOf(entry.section, entry.typeLabel, entry.ph)
  if (strength === 'Not rated') return 'Not rated on the school strong–weak scale: this entry is a Lewis acid, an amino acid, a polymer or another special case where that simple label would mislead. Read its type and pH note instead.'
  if (strength === 'Amphoteric') return 'Amphoteric means it can behave like a base with an acid and like an acid with a base.'
  if (entry.section === 'acids') {
    if (strength === 'Superacid' || strength === 'Very strong') return 'This is a very strong acid: in water it gives H+ very readily. Strength is not concentration, and normal pH may not describe it well. It is dangerous; only trained people handle it.'
    if (strength === 'Strong') return 'A strong acid ionises almost completely in water, giving H+. Its pH still depends on concentration: a very dilute strong acid need not be near pH 0.'
    if (strength === 'Normal (moderate)') return 'A moderate acid ionises partly in water. Its pH depends on concentration as well as strength.'
    return 'A weak acid ionises only partly in water. Weak does not mean dilute or safe: a concentrated weak acid can still have a low pH and burn.'
  }
  if (entry.section === 'bases') {
    if (strength === 'Superbase' || strength === 'Very strong') return 'This is a very strong base: it accepts H+ very readily, and some react strongly even with water. Normal pH may not describe it well.'
    if (strength === 'Strong') return 'A strong base ionises or reacts almost completely in water to give OH−. Its pH still depends on concentration: a very dilute strong base need not be near pH 14.'
    if (strength === 'Normal (moderate)') return 'A moderate base produces OH− or accepts H+ only partly in water. Its pH depends on concentration as well as strength.'
    return 'A weak base accepts H+ or produces OH− only partly in water. Weak does not mean dilute or safe.'
  }
  return 'pH belongs to a solution in water, not to a dry substance by itself. Any range shown here is for a stated or typical solution, not an exact property.'
}

/** Read the formula aloud in simple words. */
function FormulaReading({ entry }: { entry: ChemicalEntry }) {
  const parts = entry.formula && !entry.isMixture ? formulaParts(entry.formula) : null
  return (
    <section className="rounded-xl border border-line bg-panel p-5 text-sm leading-relaxed text-muted">
      <h4 className="font-bold text-text">Read the formula</h4>
      {parts && entry.formula ? (
        <>
          <p className="mt-1">
            Read <FormulaText formula={entry.formula} /> like this: each element symbol (one capital letter, sometimes followed by a small letter, like Cl) names an element, and the small number after it tells how many atoms. No number means 1. Brackets mean the whole group inside is repeated, and a dot part such as ·5H2O means water joined in the crystal.
          </p>
          <ul className="mt-2 space-y-1">
            {parts.map((part) => (
              <li key={part.symbol}>
                <strong className="font-semibold text-text">{part.symbol}{part.count !== 1 ? part.count : ''}</strong>
                {' '}= {part.count} {part.name} atom{part.count === 1 ? '' : 's'}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-1">
          This has no single fixed formula ({(formLabelOf(entry) ?? 'no single formula').toLowerCase()}), so no fake formula is shown here.
        </p>
      )}
    </section>
  )
}

/**
 * Detail PAGE inside the full-screen section (v7.25.0) — clicking a card
 * replaces the grid with a clean two-column detail page. No drawer, no
 * inline expansion. Back returns to the list with filter/search/scroll kept.
 */
/** Real-world photograph from Wikimedia Commons, or an honest no-photo box.
 * Tap the photo for a fullscreen zoom view (wheel / pinch / double-tap / drag). */
function RealWorldPhoto({ entry }: { entry: ChemicalEntry }) {
  const photo = CHEMICAL_PHOTOS[entry.id]
  const [failed, setFailed] = useState(false)
  const [lightbox, setLightbox] = useState(false)
  const [photoZoom, setPhotoZoom] = useState(1)
  const [photoPan, setPhotoPan] = useState({ x: 0, y: 0 })
  const photoPointers = useRef(new Map<number, { x: number; y: number }>())
  const photoPinch = useRef(0)
  const photoDrag = useRef<{ px: number; py: number } | null>(null)
  // View persists when reopened (zoom/pan kept); zooming back to 100% resets pan.
  const closeLightbox = () => setLightbox(false)
  useEffect(() => {
    if (!lightbox) return
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') { ev.stopPropagation(); closeLightbox() }
      else if (ev.key.startsWith('Arrow')) {
        ev.preventDefault()
        const step = 40
        setPhotoPan((pan) => ({
          x: Math.max(-600, Math.min(600, pan.x + (ev.key === 'ArrowLeft' ? step : ev.key === 'ArrowRight' ? -step : 0))),
          y: Math.max(-600, Math.min(600, pan.y + (ev.key === 'ArrowUp' ? step : ev.key === 'ArrowDown' ? -step : 0))),
        }))
      } else if (ev.key === '+' || ev.key === '=') setPhotoZoom((z) => clampPhotoZoom(z * 1.25))
      else if (ev.key === '-') setPhotoZoom((z) => clampPhotoZoom(z / 1.25))
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [lightbox])
  const clampPhotoZoom = (v: number) => Math.min(5, Math.max(1, Math.round(v * 100) / 100))
  return (
    <section className="overflow-hidden rounded-xl border border-line bg-panel text-sm leading-relaxed text-muted" aria-label="Real-world photo">
      <div className="p-5 pb-3">
        <h4 className="font-bold text-text">How it looks in the real world</h4>
      </div>
      {photo && !failed ? (
        <figure>
          <button type="button" aria-label={`Zoom photo of ${entry.name}`} onClick={() => setLightbox(true)} className="block aspect-[4/3] w-full cursor-zoom-in overflow-hidden bg-panel-2">
            <img
              src={photo.thumbUrl}
              alt={`Real-world photo of ${entry.name}: ${photo.caption}`}
              loading="eager"
              decoding="async"
              onError={() => setFailed(true)}
              className="h-full w-full object-contain"
            />
          </button>
          <figcaption className="space-y-1 p-5 pt-3">
            <p>{photo.caption} <span className="text-xs">Tap the photo to zoom.</span></p>
            <p className="text-xs">
              Photo: {photo.credit}.{' '}
              <a href={photo.sourceUrl} target="_blank" rel="noreferrer" className="font-semibold text-accent underline underline-offset-2 hover:opacity-80">
                Source and licence
              </a>
            </p>
          </figcaption>
        </figure>
      ) : (
        <p className="px-5 pb-5">
          {failed ? 'The verified photo could not load just now. Check your connection and reopen this entry. ' : 'No verified real photo yet for this entry. '}We do not show a fake, generated or
          wrong picture — when a reliable real photograph is found, it will appear here.
        </p>
      )}
      {lightbox && photo && (
        <div role="dialog" aria-modal="true" aria-label={`Photo of ${entry.name}, zoom view`} className="fixed inset-0 z-[70] flex flex-col bg-black/95 p-4">
          <div className="flex flex-wrap items-center gap-2 pb-3">
            <span className="mr-auto text-sm font-bold text-white">{entry.name} — {Math.round(photoZoom * 100)}%</span>
            <span className="text-xs font-semibold text-white/80">Scroll or pinch to zoom · drag to move</span>
            <button type="button" autoFocus aria-label="Close photo zoom" onClick={closeLightbox} className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-lg border border-white/30 px-3 font-bold text-white"><X size={18} aria-hidden="true" /> Close</button>
          </div>
          <div
            className="min-h-0 flex-1 touch-none overflow-hidden"
            onWheel={(ev) => { ev.preventDefault(); setPhotoZoom((z) => clampPhotoZoom(z * Math.exp(-ev.deltaY * 0.0015))) }}
            onDoubleClick={() => setPhotoZoom((z) => (z > 1.5 ? 1 : 2.5))}
            onPointerDown={(ev) => {
              photoPointers.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY })
              if (photoPointers.current.size === 2) {
                const [a, b] = [...photoPointers.current.values()]
                photoPinch.current = Math.hypot(a!.x - b!.x, a!.y - b!.y)
                photoDrag.current = null
              } else photoDrag.current = { px: ev.clientX, py: ev.clientY }
            }}
            onPointerMove={(ev) => {
              if (!photoPointers.current.has(ev.pointerId)) return
              photoPointers.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY })
              if (photoPointers.current.size === 2) {
                const [a, b] = [...photoPointers.current.values()]
                const d = Math.hypot(a!.x - b!.x, a!.y - b!.y)
                if (photoPinch.current > 0) setPhotoZoom((z) => clampPhotoZoom(z * (d / photoPinch.current)))
                photoPinch.current = d
              } else if (photoDrag.current && photoZoom > 1) {
                const dx = ev.clientX - photoDrag.current.px
                const dy = ev.clientY - photoDrag.current.py
                photoDrag.current = { px: ev.clientX, py: ev.clientY }
                setPhotoPan((pan) => ({ x: Math.max(-600, Math.min(600, pan.x + dx)), y: Math.max(-600, Math.min(600, pan.y + dy)) }))
              }
            }}
            onPointerUp={(ev) => { photoPointers.current.delete(ev.pointerId); photoPinch.current = 0; photoDrag.current = null }}
            onPointerCancel={(ev) => { photoPointers.current.delete(ev.pointerId); photoPinch.current = 0; photoDrag.current = null }}
          >
            <img src={photo.thumbUrl} alt={`Real-world photo of ${entry.name}: ${photo.caption}`} draggable={false} className="h-full w-full select-none object-contain" style={{ transform: `translate(${photoPan.x}px, ${photoPan.y}px) scale(${photoZoom})` }} />
          </div>
          <p className="pt-3 text-xs text-white/80">{photo.caption} Photo: {photo.credit}. Wheel, pinch or double-tap to zoom; drag to move when zoomed.</p>
        </div>
      )}
    </section>
  )
}

function DetailPage({
  entry,
  positionLabel,
  onBack,
  onPrev,
  onNext,
}: {
  entry: ChemicalEntry
  positionLabel: string
  onBack: () => void
  onPrev: (() => void) | null
  onNext: (() => void) | null
}) {
  const backRef = useRef<HTMLButtonElement>(null)
  const sectionLabel = CHEMICAL_SECTIONS.find((s) => s.id === entry.section)?.label ?? entry.section
  const subgroup = entry.typeLabel.split(' ·')[0] ?? entry.typeLabel
  const composition = useMemo(
    () => (entry.formula && !entry.isMixture ? compositionOf(entry.formula) : null),
    [entry.formula, entry.isMixture],
  )
  useEffect(() => { backRef.current?.focus() }, [entry.id])
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      const t = ev.target as HTMLElement | null
      if (t?.tagName === 'INPUT' || t?.tagName === 'TEXTAREA' || t?.tagName === 'SELECT' || t?.isContentEditable) return
      if (ev.altKey || ev.ctrlKey || ev.metaKey) return
      if (ev.key === 'ArrowRight') { ev.preventDefault(); onNext?.() }
      if (ev.key === 'ArrowLeft') { ev.preventDefault(); onPrev?.() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onNext, onPrev])
  const badges = (
    <div className="mt-3 flex flex-wrap gap-1.5">
      <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-panel-2 px-2 py-0.5 text-[0.68rem] font-bold text-text">
        <span className={`h-2 w-2 rounded-full ${SECTION_DOT[entry.section]}`} aria-hidden="true" />
        {sectionLabel}
      </span>
      <span className="rounded-full border border-line bg-panel-2 px-2 py-0.5 text-[0.68rem] font-semibold text-muted">{entry.typeLabel}</span>
      <span className="rounded-full border border-accent/50 bg-accent/10 px-2 py-0.5 text-[0.68rem] font-bold text-text">
        Strength: {strengthOf(entry.section, entry.typeLabel, entry.ph)}
      </span>
      {formLabelOf(entry) && (
        <span className="rounded-full border border-amber-400/60 bg-amber-400/15 px-2 py-0.5 text-[0.68rem] font-bold text-text">{formLabelOf(entry)}</span>
      )}
    </div>
  )
  return (
    <article aria-label={`${entry.name} detail page`} className="mx-auto w-full max-w-[1400px] px-4 pb-10 sm:px-6">
      <div className="sticky top-0 z-20 -mx-4 border-b border-line/70 bg-ink/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button ref={backRef} type="button" onClick={onBack} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-accent bg-accent/15 px-4 text-sm font-bold text-accent transition-colors hover:bg-accent/25 focus-visible:outline-2 focus-visible:outline-accent">
            <ArrowLeft size={14} aria-hidden="true" /> Back to list
          </button>
          <nav aria-label="Breadcrumb" className="order-3 w-full text-xs font-semibold text-muted sm:order-none sm:w-auto sm:text-sm">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>{sectionLabel}</li><li aria-hidden="true">›</li>
              <li>{subgroup}</li><li aria-hidden="true">›</li>
              <li aria-current="page" className="text-text">{entry.name}</li>
            </ol>
          </nav>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-muted">{positionLabel}</span>
            <button type="button" disabled={!onPrev} onClick={onPrev ?? undefined} aria-label="Previous entry" className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-line bg-panel-2 px-3 text-sm font-bold text-text hover:border-accent disabled:cursor-not-allowed disabled:opacity-40">
              <ArrowLeft size={14} aria-hidden="true" /> Previous
            </button>
            <button type="button" disabled={!onNext} onClick={onNext ?? undefined} aria-label="Next entry" className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-line bg-panel-2 px-3 text-sm font-bold text-text hover:border-accent disabled:cursor-not-allowed disabled:opacity-40">
              Next <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <header className="mt-6">
        <h3 className="text-3xl font-bold text-text sm:text-4xl">{entry.name}</h3>
        <p className="mt-1 text-lg text-muted">
          {entry.isMixture || entry.formula === null ? (
            <span className="font-semibold">{formLabelOf(entry) ?? 'No single formula'} — no single formula</span>
          ) : (
            <FormulaText formula={entry.formula} />
          )}
        </p>
        {badges}
        <section className="mt-5 rounded-xl border border-accent/40 bg-accent/10 p-5 text-sm leading-relaxed text-muted" aria-label="In simple words">
          <h4 className="font-bold text-text">In simple words</h4>
          <p className="mt-1">
            {entry.name} — {entry.typeLabel}. {entry.what}{' '}
            You meet it here: {entry.where}. What it does: {entry.uses}
          </p>
          <ul className="mt-3 list-disc space-y-1 pl-5">
            <li>{entry.isMixture || !entry.formula ? `This is a ${(formLabelOf(entry) ?? 'substance').toLowerCase()} — it has no single fixed formula.` : <>The formula <FormulaText formula={entry.formula} /> tells the count of each atom.</>}</li>
            <li>Strength: {strengthOf(entry.section, entry.typeLabel, entry.ph)}.</li>
            <li>Remember the safety note: {entry.safety}</li>
          </ul>
        </section>
        <CompoundScienceTabs entry={entry} hasPhoto={Boolean(CHEMICAL_PHOTOS[entry.id])} strength={strengthOf(entry.section, entry.typeLabel, entry.ph)} />
      </header>

      <div className="mt-6 grid items-start gap-5 lg:grid-cols-2">
        <div className="min-w-0 space-y-5">
          <RealWorldPhoto key={entry.id} entry={entry} />
          <section className="rounded-xl border border-line bg-panel p-5 text-sm leading-relaxed text-muted">
            {composition && !REPRESENTATIVE_FRAGMENT_IDS.has(entry.id) ? (
              <AtomModel3D composition={composition} name={entry.name} typeLabel={entry.typeLabel} formula={entry.formula ?? undefined} entryId={entry.id} />
            ) : mixtureSceneOf(entry.id) ? (
              <MixtureModel3D scene={mixtureSceneOf(entry.id)!} name={entry.name} />
            ) : (
              <>
                <p className="font-semibold text-text">3D atom view</p>
                <p className="mt-1">No 3D model — this is a mixture/class with no single formula, so drawing one molecule would be fake.</p>
              </>
            )}
          </section>
          <section className="rounded-xl border border-line bg-panel p-5 text-sm leading-relaxed text-muted">
            <PhLine entry={entry} detailed />
            {entry.ph && (
              <p className="mt-2"><strong className="font-semibold text-text">pH note: </strong>{entry.ph}</p>
            )}
            <p className="mt-3">
              <strong className="font-semibold text-text">Strength: </strong>
              {strengthOf(entry.section, entry.typeLabel, entry.ph)} — a school classification from its type; pH range also depends on concentration, so strength and pH are not the same thing.
            </p>
            <p className="mt-2">{strengthExplanation(entry)}</p>
            <p className="mt-2 text-xs">Read the pH line like this: lower numbers are more acidic, about 7 is neutral in pure water at room temperature, and higher numbers are more alkaline. The 0–14 line is a simple school scale, not a hard limit. The marker is an approximate solution range.</p>
          </section>
        </div>

        <div className="min-w-0 space-y-5">
          <FormulaReading entry={entry} />
          <section className="rounded-xl border border-line bg-panel p-5 text-sm leading-relaxed text-muted">
            <CompositionDetail entry={entry} />
          </section>
          <section className="rounded-xl border border-line bg-panel p-5 text-sm leading-relaxed text-muted">
            <ElectronsPanel entry={entry} />
          </section>
          <section className="rounded-xl border border-line bg-panel p-5 text-sm leading-relaxed text-muted">
            <h4 className="font-bold text-text">What it is</h4>
            <p className="mt-1">{entry.what}</p>
            <h4 className="mt-4 font-bold text-text">Where you meet it</h4>
            <p className="mt-1">{entry.where}</p>
            <h4 className="mt-4 font-bold text-text">Uses</h4>
            <p className="mt-1">{entry.uses}</p>
            {entry.reaction && (
              <>
                <h4 className="mt-4 font-bold text-text">Example reaction</h4>
                <p className="mt-1"><FormulaText formula={entry.reaction} /></p>
              </>
            )}
          </section>
          <section className="rounded-xl border border-warn/40 bg-warn/10 p-5 text-sm leading-relaxed text-muted">
            <h4 className="font-bold text-text">Safety</h4>
            <p className="mt-1">{entry.safety}</p>
          </section>
        </div>
      </div>
      <LabMeasureDrop key={entry.id} entry={entry} />
    </article>
  )
}

export function ChemicalsModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [filter, setFilter] = useState<Filter>('acids')
  const [acidGroup, setAcidGroup] = useState<string>('all')
  const [baseGroup, setBaseGroup] = useState<string>('all')
  const [chemGroup, setChemGroup] = useState<string>('all')
  const [query, setQuery] = useState('')
  const [showTop, setShowTop] = useState(false)
  // Compact collapsing header (v7.54.1): scrolling down hides the title
  // description + group chips so cards get the screen; a slim bar with
  // section tabs + search stays. Scroll up (or back to top) brings it back.
  const [headerCollapsed, setHeaderCollapsed] = useState(false)
  const lastScrollTop = useRef(0)
  const scrollUpDistance = useRef(0)
  const headerToggleAt = useRef(0)
  // Infinite scroll (v7.55.1): an IntersectionObserver sentinel below the
  // grid loads the next batch; where IO is unavailable this scroll handler
  // is the fallback. pagingRef mirrors the current list for the handler,
  // which is defined before the filtered list below.
  const [page, setPage] = useState<{ key: string; count: number }>({ key: '', count: PAGE_SIZE })
  const sentinelRef = useRef<HTMLDivElement>(null)
  const pagingRef = useRef({ key: '', count: PAGE_SIZE, total: 0 })
  const loadNextBatch = useCallback(() => {
    const { key, count, total } = pagingRef.current
    if (!key || count >= total) return
    setPage({ key, count: Math.min(count + PAGE_SIZE, total) })
  }, [])
  const handleListScroll = (ev: React.UIEvent<HTMLDivElement>) => {
    const el = ev.currentTarget
    const top = el.scrollTop
    setShowTop(top > 600)
    if (typeof IntersectionObserver === 'undefined' && el.scrollHeight > el.clientHeight && el.scrollHeight - top - el.clientHeight < 800) loadNextBatch()
    const delta = top - lastScrollTop.current
    lastScrollTop.current = top
    if (top < 72) { setHeaderCollapsed(false); scrollUpDistance.current = 0; return }
    // Anti-dance: collapsing/expanding changes the sticky bar height, and
    // scroll anchoring then shifts scrollTop by itself. Ignore direction
    // for a short window after each toggle so that shift cannot re-trigger
    // the opposite toggle; lastScrollTop above stays in sync meanwhile.
    if (performance.now() - headerToggleAt.current < 450) return
    if (delta > 4 && top > 220) { setHeaderCollapsed(true); headerToggleAt.current = performance.now(); scrollUpDistance.current = 0 }
    else if (delta < -4) {
      scrollUpDistance.current += -delta
      if (scrollUpDistance.current > 70) { setHeaderCollapsed(false); headerToggleAt.current = performance.now(); scrollUpDistance.current = 0 }
    } else if (delta > 0) scrollUpDistance.current = 0
  }
  const resetHeaderForScroll = (top: number) => {
    lastScrollTop.current = top
    scrollUpDistance.current = 0
    setHeaderCollapsed(top > 220)
  }
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showLearn, setShowLearn] = useState(false)
  const [returnToLearn, setReturnToLearn] = useState(false)
  const stateRef = useRef({ selectedId, showLearn, query, returnToLearn })
  const onCloseRef = useRef(onClose)
  useEffect(() => { stateRef.current = { selectedId, showLearn, query, returnToLearn }; onCloseRef.current = onClose })
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const listScrollTop = useRef(0)
  const clearFilters = () => { setAcidGroup('all'); setBaseGroup('all'); setChemGroup('all'); setQuery(''); setSelectedId(null) }
  const hasActiveFilter = acidGroup !== 'all' || baseGroup !== 'all' || chemGroup !== 'all' || query.trim() !== ''

  useEffect(() => {
    if (!isOpen) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = previousOverflow
      previouslyFocused?.focus?.()
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const onKey = (ev: KeyboardEvent) => {
      const st = stateRef.current
      const target = ev.target as HTMLElement | null
      const typing = target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA'
      if (ev.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), input, a[href], [tabindex]:not([tabindex="-1"])')
        if (focusables.length) {
          const first = focusables[0]!, last = focusables[focusables.length - 1]!
          if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus() }
          else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus() }
        }
        return
      }
      if (ev.key === 'Escape') {
        if (typing && st.query) { setQuery(''); return }
        if (st.selectedId) { setSelectedId(null); if (st.returnToLearn) { setShowLearn(true); setReturnToLearn(false) } else resetHeaderForScroll(listScrollTop.current)
    requestAnimationFrame(() => { if (scrollRef.current) scrollRef.current.scrollTop = listScrollTop.current }) }
        else if (st.showLearn) { setShowLearn(false); resetHeaderForScroll(listScrollTop.current)
    requestAnimationFrame(() => { if (scrollRef.current) scrollRef.current.scrollTop = listScrollTop.current }) }
        else onCloseRef.current()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen])

  const visible = useMemo(() => {
    const norm = (t: string) => t.toLowerCase().replace(/[₀₁₂₃₄₅₆₇₈₉]/g, (c) => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(c))).replace(/aluminum/g, 'aluminium').replace(/cesium/g, 'caesium').replace(/sulfur/g, 'sulphur')
    const tokens = norm(query.trim()).split(/\s+/).filter(Boolean)
    return ACID_BASE_CHEMICALS.filter((e) => {
      // Search is global (v7.56.0, Abuzer: petrol searched from Acids did
      // not appear): any typed search looks in Acids + Bases + Chemicals,
      // ignoring the current section and group chips. Cards carry their
      // section badge, and clearing returns to the section you were in.
      if (tokens.length) {
        const haystack = norm([e.name, e.formula ?? 'mixture', e.typeLabel, e.section, e.where, e.what, e.uses, e.safety, e.reaction ?? ''].join(' '))
        return tokens.every((t) => haystack.includes(t))
      }
      if (e.section !== filter) return false
      if (filter === 'acids' && acidGroup !== 'all' && !e.typeLabel.startsWith(acidGroup)) return false
      if (filter === 'bases' && baseGroup !== 'all' && !e.typeLabel.startsWith(baseGroup)) return false
      if (filter === 'chemicals' && chemGroup !== 'all' && !e.typeLabel.startsWith(chemGroup)) return false
      return true
    })
  }, [filter, acidGroup, baseGroup, chemGroup, query])

  const pageKey = [filter, acidGroup, baseGroup, chemGroup, query].join('|')
  const visibleCount = page.key === pageKey ? page.count : PAGE_SIZE
  useEffect(() => { pagingRef.current = { key: pageKey, count: visibleCount, total: visible.length } })
  // Auto-load the next batch when the sentinel nears the viewport (800px
  // early, so scrolling never waits). Re-observing after each batch chains
  // loads while the sentinel is still in range — e.g. a short filtered
  // list on a tall screen fills itself until the end card shows.
  useEffect(() => {
    if (!isOpen || selectedId || showLearn || visibleCount >= visible.length) return
    const sentinel = sentinelRef.current
    if (!sentinel || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => { if (entries.some((e) => e.isIntersecting)) loadNextBatch() },
      { root: scrollRef.current, rootMargin: '800px 0px' },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [isOpen, selectedId, showLearn, visibleCount, visible.length, pageKey, loadNextBatch])
  const selectedIndexEarly = selectedId ? visible.findIndex((e) => e.id === selectedId) : -1
  const openDetail = useCallback((entry: ChemicalEntry) => {
    listScrollTop.current = scrollRef.current?.scrollTop ?? 0
    setSelectedId(entry.id)
    resetHeaderForScroll(0)
    requestAnimationFrame(() => { if (scrollRef.current) scrollRef.current.scrollTop = 0 })
  }, [])
  const backToList = useCallback(() => {
    if (returnToLearn) { setSelectedId(null); setShowLearn(true); setReturnToLearn(false); return }
    setPage((pg) => ({ key: pageKey, count: Math.max(pg.key === pageKey ? pg.count : PAGE_SIZE, selectedIndexEarly + 1) }))
    setSelectedId(null)
    resetHeaderForScroll(listScrollTop.current)
    requestAnimationFrame(() => { if (scrollRef.current) scrollRef.current.scrollTop = listScrollTop.current })
  }, [returnToLearn, pageKey, selectedIndexEarly])
  const goToEntry = useCallback((id: string) => {
    setSelectedId(id)
    resetHeaderForScroll(0)
    requestAnimationFrame(() => { if (scrollRef.current) scrollRef.current.scrollTop = 0 })
  }, [])
  const openLearn = useCallback(() => {
    listScrollTop.current = scrollRef.current?.scrollTop ?? 0
    setShowLearn(true)
    resetHeaderForScroll(0)
    requestAnimationFrame(() => { if (scrollRef.current) scrollRef.current.scrollTop = 0 })
  }, [])
  const backFromLearn = useCallback(() => {
    setShowLearn(false)
    resetHeaderForScroll(listScrollTop.current)
    requestAnimationFrame(() => { if (scrollRef.current) scrollRef.current.scrollTop = listScrollTop.current })
  }, [])
  const openEntryFromLearn = useCallback((id: string) => {
    setReturnToLearn(true)
    setShowLearn(false)
    setSelectedId(id)
    resetHeaderForScroll(0)
    requestAnimationFrame(() => { if (scrollRef.current) scrollRef.current.scrollTop = 0 })
  }, [])
  const goToSection = useCallback((section: ChemicalSection) => {
    setFilter(section); setAcidGroup('all'); setBaseGroup('all'); setChemGroup('all'); setQuery(''); setSelectedId(null)
    resetHeaderForScroll(0)
    requestAnimationFrame(() => { if (scrollRef.current) scrollRef.current.scrollTop = 0 })
  }, [])
  const displayed = visible.slice(0, visibleCount)
  const selectedIndex = selectedId ? visible.findIndex((e) => e.id === selectedId) : -1
  const selected = selectedIndex >= 0 ? visible[selectedIndex]! : selectedId ? ACID_BASE_CHEMICALS.find((e) => e.id === selectedId) ?? null : null

  // Detail/Learn pages always get the slim band (close + their own back bar
  // stay visible); the list collapses/expands with scroll direction.
  const slimHeader = headerCollapsed || selected !== null || showLearn

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-ink text-text"
      role="dialog"
      aria-modal="true"
      aria-label="Acids, Bases & Chemicals"
      data-fullscreen="true"
      ref={dialogRef}
    >
      <header data-testid="chemicals-header" data-collapsed={slimHeader} className={`flex-none border-b border-line bg-panel/95 px-4 backdrop-blur transition-[padding] duration-300 motion-reduce:transition-none sm:px-6 ${slimHeader ? 'py-1.5' : 'py-2'}`}>
        <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className={`flex items-center gap-2 font-bold text-text transition-[font-size] duration-300 motion-reduce:transition-none ${slimHeader ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'}`}>
              <FlaskConical size={24} aria-hidden="true" className={`flex-none text-accent transition-all duration-300 motion-reduce:transition-none ${slimHeader ? 'h-5 w-5' : 'h-6 w-6'}`} />
              Acids, Bases &amp; Chemicals
              <span className={`rounded-full border border-line bg-panel-2 px-2.5 py-0.5 text-xs font-bold text-muted ${slimHeader ? 'hidden' : 'hidden sm:inline-flex'}`}>
                {ACID_BASE_CHEMICALS.length} entries
              </span>
            </h2>
            <div aria-hidden={slimHeader} className={`hidden transition-all duration-300 motion-reduce:transition-none md:grid ${slimHeader ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100'}`}>
              <p className="mt-0.5 max-w-3xl overflow-hidden text-xs leading-relaxed text-muted">
                Real chemicals from home, kitchen, farm and factory — in simple words. Pick a section,
                search, then tap any card — a clean detail page opens. Mixtures like petrol honestly have no single formula.
              </p>
            </div>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close Acids, Bases & Chemicals"
            className="inline-flex h-11 w-11 flex-none items-center justify-center rounded-lg border border-line text-text transition-colors hover:border-accent hover:bg-panel-2 focus-visible:outline-2 focus-visible:outline-accent"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div
        ref={scrollRef}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
        data-testid="chemicals-scroll"
        onScroll={handleListScroll}
      >
        {selected ? (
          <DetailPage
            entry={selected}
            positionLabel={selectedIndex >= 0 ? `${selectedIndex + 1} of ${visible.length} in current list` : 'Opened from Learn'}
            onBack={backToList}
            onPrev={selectedIndex > 0 ? () => goToEntry(visible[selectedIndex - 1]!.id) : null}
            onNext={selectedIndex >= 0 && selectedIndex < visible.length - 1 ? () => goToEntry(visible[selectedIndex + 1]!.id) : null}
          />
        ) : showLearn ? (
          <LearnSection onBack={backFromLearn} onOpenEntry={openEntryFromLearn} />
        ) : (
        <div className="mx-auto w-full max-w-[1600px] px-4 pb-10 sm:px-6">
        <PhSimulator />

        <p className="mt-3 rounded-lg border border-rose-400/40 bg-rose-400/10 p-3 text-xs leading-relaxed text-muted">
          <strong className="font-semibold text-text">Major known acids:</strong> chemistry has thousands
          of organic acids, so literally listing every acid is impossible. This section covers the
          best-known and most important acids (inorganic, organic, fatty, amino and superacids).
          <strong className="font-semibold text-text"> Major known bases:</strong> likewise, there are
          thousands of organic bases, so literally listing every base is impossible. The Bases section
          covers the best-known hydroxides, oxides/carbonates, amines, superbases and amphoteric bases.
          <strong className="font-semibold text-text"> Major known chemicals:</strong> sources reported in 2025
          about 119 million compounds in PubChem and about 300 million substances in the CAS registry,
          with more than 350,000 registered chemicals on the market — natural and artificial. Literally
          listing them all is impossible. The Chemicals section is a beginner selection of well-known chemicals from many subjects: salts/minerals, gases, fuels, metals/alloys, fertilizers, medicine, plastics,
          food, cleaning, industry/lab and natural/body.
        </p>

        {/* Three big option cards */}
        <div className="mt-4 grid gap-3 sm:grid-cols-3" role="group" aria-label="Choose a section">
          {CHEMICAL_SECTIONS.map((section) => {
            const active = filter === section.id
            return (
              <button
                key={section.id}
                type="button"
                aria-pressed={active}
                aria-label={`${section.label}, ${countBySection(section.id)} items`}
                onClick={() => goToSection(section.id)}
                className={`rounded-xl border-2 bg-ink/40 p-4 text-left transition-colors ${SECTION_CARD[section.id]} ${
                  active ? SECTION_ACTIVE[section.id] : ''
                }`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-lg font-bold text-text">
                    <span className={`h-3 w-3 rounded-full ${SECTION_DOT[section.id]}`} aria-hidden="true" />
                    {section.label}
                  </span>
                  <span className="rounded-full border border-line bg-panel-2 px-2 py-0.5 text-xs font-bold text-text">
                    {countBySection(section.id)}
                  </span>
                </span>
                <span className="mt-1.5 block text-sm leading-relaxed text-muted">{section.meaning}</span>
                <span className="mt-2 block text-xs font-semibold text-accent">
                  {active ? 'You are in this section' : `Go to ${section.label}`}
                </span>
              </button>
            )
          })}
        </div>

        {/* Learn: acids, bases and chemicals in daily life */}
        <button
          type="button"
          onClick={openLearn}
          className="mt-4 flex min-h-11 w-full items-center gap-3 rounded-xl border-2 border-accent/60 bg-accent/10 p-4 text-left transition-colors hover:bg-accent/15 focus-visible:outline-2 focus-visible:outline-accent"
        >
          <BookOpen size={24} aria-hidden="true" className="flex-none text-accent" />
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-bold text-text">Learn: acids, bases &amp; chemicals</span>
            <span className="mt-0.5 block text-sm leading-relaxed text-muted">
              {LEARN_SECTIONS.length} sections — acids and bases in daily life, pH, salts,
              mixtures, labels and safety, in simple words with real examples.
            </span>
          </span>
          <span className="flex-none rounded-full border border-accent/60 bg-panel-2 px-2.5 py-0.5 text-xs font-bold text-accent">
            Start learning
          </span>
        </button>


        <div data-testid="chemicals-toolbar" data-collapsed={headerCollapsed} className={`sticky top-0 z-20 -mx-4 mt-4 border-b border-line/70 bg-ink/95 px-4 backdrop-blur transition-[padding] duration-300 motion-reduce:transition-none sm:-mx-6 sm:px-6 ${headerCollapsed ? 'py-2' : 'py-3'}`}>
        <div className="flex flex-wrap items-center gap-2">
          {/* Slim section tabs: only in the collapsed bar, so the section can
              still be switched while the big cards are scrolled away. */}
          <div
            role="group"
            aria-label="Sections"
            aria-hidden={!headerCollapsed}
            inert={!headerCollapsed}
            className={`flex flex-none items-center gap-1 overflow-hidden transition-all duration-300 motion-reduce:transition-none ${headerCollapsed ? 'max-w-80 opacity-100' : 'pointer-events-none max-w-0 opacity-0'}`}
          >
            {CHEMICAL_SECTIONS.map((section) => (
              <button
                key={section.id}
                type="button"
                aria-pressed={filter === section.id}
                aria-label={`${section.label} section`}
                onClick={() => goToSection(section.id)}
                className={`min-h-11 whitespace-nowrap rounded-full border px-2.5 text-xs font-bold transition-colors sm:px-3 ${filter === section.id ? `${SECTION_CARD[section.id]} ${SECTION_ACTIVE[section.id]} text-text` : 'border-line bg-panel-2 text-muted hover:border-accent'}`}
              >
                {section.label}
                {filter === section.id && <span className="ml-1 font-semibold text-muted lg:hidden">{displayed.length}/{visible.length}</span>}
              </button>
            ))}
            <span className="hidden whitespace-nowrap text-xs font-bold text-muted lg:inline" role="status">
              {displayed.length}/{visible.length} shown
            </span>
          </div>
          <label className="relative min-w-36 flex-1">
            <span className="sr-only">Search all sections — Acids, Bases and Chemicals</span>
            <Search
              size={14}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={query}
              onChange={(ev) => setQuery(ev.target.value)}
              placeholder="Search all — Acids, Bases & Chemicals (name, formula or use)"
              aria-label="Search acids, bases and chemicals"
              className="min-h-11 w-full rounded-lg border border-line bg-panel-2 pl-9 pr-3 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none"
            />
          </label>
          {hasActiveFilter && (
            <button type="button" onClick={clearFilters} className="min-h-11 rounded-lg border border-line bg-panel-2 px-3.5 text-sm font-bold text-text transition-colors hover:border-accent">
              Clear filters
            </button>
          )}
        </div>

        <div
          aria-hidden={headerCollapsed}
          inert={headerCollapsed}
          className={`overflow-hidden transition-all duration-300 motion-reduce:transition-none ${headerCollapsed ? 'pointer-events-none max-h-0 opacity-0' : 'max-h-72 opacity-100'}`}
        >
        {!query.trim() && filter === 'bases' && (
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Base groups">
            {['all', 'Hydroxides', 'Oxides', 'Amines & organic', 'Very strong bases', 'Superbases', 'Amphoteric & special'].map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={baseGroup === g}
                onClick={() => setBaseGroup(g)}
                className={`min-h-11 rounded-full border px-3 text-xs font-bold sm:min-h-9 transition-colors ${
                  baseGroup === g
                    ? 'border-violet-400 bg-violet-400/15 text-text'
                    : 'border-line bg-panel-2 text-muted hover:border-violet-400'
                }`}
              >
                {g === 'all' ? 'All bases' : g === 'Oxides' ? 'Oxides & carbonates' : g}
              </button>
            ))}
          </div>
        )}

        {!query.trim() && filter === 'acids' && (
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Acid groups">
            {['all', 'Inorganic', 'Organic', 'Fatty acid', 'Amino acid', 'Superacid & special'].map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={acidGroup === g}
                onClick={() => setAcidGroup(g)}
                className={`min-h-11 rounded-full border px-3 text-xs font-bold sm:min-h-9 transition-colors ${
                  acidGroup === g
                    ? 'border-rose-400 bg-rose-400/15 text-text'
                    : 'border-line bg-panel-2 text-muted hover:border-rose-400'
                }`}
              >
                {g === 'all' ? 'All acids' : g}
              </button>
            ))}
          </div>
        )}

        {!query.trim() && filter === 'chemicals' && (
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Chemical groups">
            {['all', 'Salts & minerals', 'Gases', 'Fuels & energy', 'Metals & alloys/compounds', 'Elements & materials', 'Fertilizers & agriculture', 'Medicine & health', 'Plastics & polymers', 'Food & kitchen', 'Cleaning & home', 'Industry & lab', 'Natural & body'].map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={chemGroup === g}
                onClick={() => setChemGroup(g)}
                className={`min-h-11 rounded-full border px-3 text-xs font-bold sm:min-h-9 transition-colors ${
                  chemGroup === g
                    ? 'border-emerald-400 bg-emerald-400/15 text-text'
                    : 'border-line bg-panel-2 text-muted hover:border-emerald-400'
                }`}
              >
                {g === 'all' ? 'All chemicals' : g}
              </button>
            ))}
          </div>
        )}

        <p className="mt-3 text-xs text-muted" role="status">
          {query.trim()
            ? `Search results from all sections — showing ${displayed.length} of ${visible.length} matching “${query.trim()}” (${CHEMICAL_SECTIONS.map((sec) => `${visible.filter((e) => e.section === sec.id).length} ${sec.label}`).join(' · ')}). Each card shows its section. Clear the search to return to ${CHEMICAL_SECTIONS.find((s) => s.id === filter)?.label ?? filter}.`
            : `Showing ${displayed.length} of ${visible.length} in ${CHEMICAL_SECTIONS.find((s) => s.id === filter)?.label ?? filter} (${countBySection(filter)} in this section). Only this section is shown — but search looks in all three.`}
        </p>
        </div>
        </div>

        {visible.length === 0 ? (
          <div className="mt-4 rounded-xl border border-warn/40 bg-warn/10 p-5 text-center">
            <p className="text-base font-bold text-text">No match in Acids, Bases or Chemicals.</p>
            <p className="mt-1 text-sm text-muted">Search already looked in all three sections. Try a shorter word or clear the search:</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <button type="button" onClick={clearFilters} className="min-h-11 rounded-lg border border-accent bg-accent/15 px-4 text-sm font-bold text-accent">Clear search and filters</button>
            </div>
          </div>
        ) : (
          <>
            <div className="mt-4 grid items-stretch gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {displayed.map((entry) => (
                <ChemicalCard key={entry.id} entry={entry} onOpen={openDetail} />
              ))}
            </div>
            {visibleCount < visible.length && (
              <div ref={sentinelRef} data-testid="chemicals-scroll-sentinel" className="mt-6 text-center" role="status">
                <div className="mx-auto h-1.5 w-full max-w-md overflow-hidden rounded-full bg-panel-2" aria-hidden="true">
                  <div className="h-full rounded-full bg-accent transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${Math.round((displayed.length / visible.length) * 100)}%` }} />
                </div>
                <p className="mt-2 text-xs text-muted">
                  Showing {displayed.length} of {visible.length} — keep scrolling, more {query.trim() ? 'results' : CHEMICAL_SECTIONS.find((s) => s.id === filter)?.label ?? filter} load automatically.
                  {query.trim() ? ' Search results come from all three sections.' : ' The other sections appear only after this one finishes.'}
                </p>
              </div>
            )}
            {visibleCount >= visible.length && (() => {
              const thisLabel = CHEMICAL_SECTIONS.find((s) => s.id === filter)?.label ?? filter
              const filtered = query.trim() !== '' || acidGroup !== 'all' || baseGroup !== 'all' || chemGroup !== 'all'
              const others = [NEXT_SECTION[filter], ...CHEMICAL_SECTIONS.map((s) => s.id).filter((id) => id !== filter && id !== NEXT_SECTION[filter])]
              return (
                <div className="mt-6 rounded-xl border-2 border-accent/60 bg-accent/10 p-5 text-center" role="region" aria-label={`${thisLabel} section finished`}>
                  <p className="text-lg font-bold text-text">
                    {filtered ? (query.trim() ? `End of search results — ${visible.length} shown from all sections.` : `End of this list — ${visible.length} shown in ${thisLabel}.`) : `${thisLabel} finished — you have seen all ${visible.length} ${thisLabel.toLowerCase()}.`}
                  </p>
                  {filtered ? (
                    <p className="mt-1 text-sm text-muted">{query.trim() ? 'That is every match from all three sections. Clear the search to return to your section.' : `That is every match in ${thisLabel}. Clear the filters to see the whole section.`}</p>
                  ) : (
                    <p className="mt-1 text-sm text-muted">Which section do you want to see now?</p>
                  )}
                  {!filtered && (
                  <div className="mx-auto mt-4 grid max-w-2xl gap-3 sm:grid-cols-2">
                    {others.map((id) => {
                      const meta = CHEMICAL_SECTIONS.find((s) => s.id === id)!
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => goToSection(id)}
                          aria-label={`Switch to ${meta.label} section (${countBySection(id)} entries)`}
                          className="min-h-12 rounded-xl border-2 border-accent/70 bg-panel p-4 text-left transition-colors hover:border-accent hover:bg-accent/15 focus-visible:outline-2 focus-visible:outline-accent"
                        >
                          <span className="flex items-center justify-between gap-2">
                            <span className="text-base font-bold text-text">{meta.label}</span>
                            <span className="rounded-full border border-line bg-panel-2 px-2.5 py-0.5 text-xs font-bold text-muted">{countBySection(id)} items</span>
                          </span>
                          <span className="mt-1 block text-xs leading-relaxed text-muted">{meta.meaning}</span>
                          <span className="mt-2 block text-sm font-bold text-accent">Switch to {meta.label} →</span>
                        </button>
                      )
                    })}
                  </div>
                  )}
                  <div className="mt-3 flex flex-wrap justify-center gap-2">
                    {filtered && (
                      <button type="button" onClick={clearFilters} className="min-h-11 rounded-lg border border-accent bg-accent/15 px-5 text-sm font-bold text-accent transition-colors hover:bg-accent/25">
                        Clear search and filters
                      </button>
                    )}
                    <button type="button" onClick={() => scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })} className="min-h-11 rounded-lg border border-line bg-panel-2 px-5 text-sm font-bold text-text transition-colors hover:border-accent">
                      Stay in {thisLabel} — back to top
                    </button>
                  </div>
                </div>
              )
            })()}
          </>
        )}

        <p className="mt-6 border-t border-line/60 pt-3 text-xs leading-relaxed text-muted">
          General learning information only — not a safety data sheet (SDS). For real handling, always
          read the product label and official safety instructions.
        </p>
        </div>
        )}
      </div>
      {showTop && (
        <button
          type="button"
          aria-label="Back to top"
          onClick={() => scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
          className="absolute bottom-5 right-5 z-30 inline-flex h-11 w-11 items-center justify-center rounded-full border border-accent bg-panel text-accent shadow-xl transition-colors hover:bg-panel-2"
        >
          <ArrowUp size={20} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
