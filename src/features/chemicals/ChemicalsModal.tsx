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
  isMetalSymbol,
  phPositionOf,
  schematicBonds,
  strengthOf,
  type Composition,
} from '../../lib/chemicalDetail.ts'
import { CHEMICAL_PHOTOS } from '../../data/chemicalPhotosData.ts'
import { LearnSection } from './LearnSection.tsx'
import { LEARN_LESSONS } from './learnLessons.ts'

/**
 * Acids, Bases & Chemicals (v7.17.0) — new beginner section, built from
 * scratch. Opens with three big option cards (Acids / Bases / Chemicals),
 * a simple pH scale, search, and expandable cards. Mixtures are labelled
 * as mixtures; pH values are approximate ranges with their condition.
 */

type Filter = ChemicalSection | 'all'

/** Render in pages so opening the section never mounts all 399 cards at once. */
const PAGE_SIZE = 48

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

/** Renders a plain formula like "H2SO4" / "Ca(OH)2" with subscript numbers. */
function FormulaText({ formula }: { formula: string }) {
  return (
    <span className="font-mono">
      {formula.split(/(\d+)/g).map((seg, i) =>
        /^\d+$/.test(seg) ? <sub key={i}>{seg}</sub> : <span key={i}>{seg}</span>,
      )}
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
            ? 'No pH — this is not an acid or base in water, so it has no place on the pH line.'
            : 'No single pH range — see the pH note below; it depends on the form and concentration.'}
        </p>
      </div>
    )
  }
  const left = (pos.low / 14) * 100
  const width = Math.max(((pos.high - pos.low) / 14) * 100, 2.5)
  const side =
    pos.offScale === 'above'
      ? 'off the scale — stronger than pH 14 (reacts with water)'
      : pos.offScale === 'below'
        ? 'off the scale — stronger than pH 0'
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
          style={{ left: `${left}%`, width: `${width}%`, minWidth: 10 }}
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
          Approx. pH {pos.low === pos.high ? pos.low : `${pos.low}–${pos.high}`} — {side}. Exact pH
          depends on concentration, so this is an honest range, not an exact number.
        </p>
      )}
    </div>
  )
}

const ZOOM_MIN = 0.6
const ZOOM_MAX = 2.2

/**
 * Lightweight canvas 3D ball model — drag to rotate. Schematic, not structure.
 * Sharpness (v7.26.0): the canvas backing store is sized to the CSS box ×
 * devicePixelRatio (capped at 3) and redrawn on resize, so balls and symbol
 * labels stay crisp instead of a fixed 320×220 bitmap being stretched.
 */
function AtomModel3D({ composition, name, typeLabel }: { composition: Composition; name: string; typeLabel: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rotation = useRef({ x: 0.32, y: 0.45 })
  const dragging = useRef<{ px: number; py: number } | null>(null)
  const zoomRef = useRef(1)
  const [showBonds, setShowBonds] = useState(true)
  const bondsRef = useRef(true)
  const [showElectrons, setShowElectrons] = useState(true)
  const electronsRef = useRef(true)
  const electronKind = useMemo(() => electronInfoOf(composition, typeLabel, false).kind, [composition, typeLabel])
  const [highlight, setHighlight] = useState<string | null>(null)
  const highlightRef = useRef<string | null>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const pinchDist = useRef(0)
  // Motion is OFF by default (Abuzer 2026-12-23): the model sits still and
  // every electron dot stays visible until the user presses Rotate.
  const [autoRotate, setAutoRotate] = useState(false)
  const autoRef = useRef(autoRotate)
  useEffect(() => { autoRef.current = autoRotate }, [autoRotate])
  const { balls, scaled } = useMemo(() => atomBalls(composition), [composition])
  const bonds = useMemo(() => schematicBonds(balls, electronKind), [balls, electronKind])
  const accounting = useMemo(
    () => electronAccounting(composition, typeLabel, false, balls, bonds, scaled),
    [composition, typeLabel, balls, bonds, scaled],
  )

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
      const dpr = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3) // supersample: backing >=2x CSS, blur 0%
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
      // Soft backdrop glow so balls read clearly against the panel.
      const bg = ctx.createRadialGradient(width / 2, height / 2, 10, width / 2, height / 2, Math.max(width, height) * 0.62)
      bg.addColorStop(0, 'rgba(56,189,248,0.14)')
      bg.addColorStop(1, 'rgba(2,6,23,0)')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, width, height)
      const { x: rx, y: ry } = rotation.current
      const cosX = Math.cos(rx)
      const sinX = Math.sin(rx)
      const cosY = Math.cos(ry)
      const sinY = Math.sin(ry)
      const projected = balls.map((b) => {
        const x1 = b.x * cosY + b.z * sinY
        const z1 = -b.x * sinY + b.z * cosY
        const y2 = b.y * cosX - z1 * sinX
        const z2 = b.y * sinX + z1 * cosX
        return { symbol: b.symbol, x: x1, y: y2, z: z2, idx: balls.indexOf(b) }
      })
      // Fit the whole molecule inside the canvas with clear margin, so
      // atoms never crowd the edges or overlap each other.
      const spanX = Math.max(0.001, Math.max(...projected.map((p) => p.x)) - Math.min(...projected.map((p) => p.x)))
      const spanY = Math.max(0.001, Math.max(...projected.map((p) => p.y)) - Math.min(...projected.map((p) => p.y)))
      const fit = Math.min(Math.min(width, height) * 0.42, (width - 150) / spanX, (height - 150) / spanY)
      const scale = Math.max(40, fit) * zoomRef.current
      const screen = projected.map((p) => ({ ...p, cx: width / 2 + p.x * scale, cy: height / 2 + p.y * scale }))
      // Bond sticks under the balls.
      if (bondsRef.current) {
        for (const [a, b] of bonds) {
          const pa = screen[a]!, pb = screen[b]!
          const depth = ((pa.z + pb.z) / 2 + 1) / 2
          ctx.beginPath()
          ctx.moveTo(pa.cx, pa.cy); ctx.lineTo(pb.cx, pb.cy)
          ctx.lineWidth = Math.max(2, scale * 0.026 * (0.7 + depth * 0.6))
          ctx.lineCap = 'round'
          ctx.strokeStyle = `rgba(203,213,225,${0.45 + depth * 0.45})`
          ctx.stroke()
        }
      }
      projected.sort((a, b) => a.z - b.z)
      const drawn = new Map<number, { cx: number; cy: number; radius: number; symbol: string }>()
      for (const p of projected) {
        const info = ELEMENT_INFO[p.symbol]!
        const dimmed = highlightRef.current !== null && highlightRef.current !== p.symbol
        ctx.globalAlpha = dimmed ? 0.18 : 1
        const depth = (p.z + 1) / 2
        const radius = Math.min(36, Math.max(8, info.radius * scale * 0.15 * (0.82 + depth * 0.36)))
        const cx = width / 2 + p.x * scale
        const cy = height / 2 + p.y * scale
        // Ground shadow for depth.
        ctx.beginPath()
        ctx.ellipse(cx, cy + radius * 0.92, radius * 0.78, radius * 0.24, 0, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(0,0,0,0.28)'
        ctx.fill()
        const grad = ctx.createRadialGradient(cx - radius * 0.38, cy - radius * 0.42, radius * 0.12, cx, cy, radius)
        grad.addColorStop(0, '#ffffff')
        grad.addColorStop(0.32, info.color)
        grad.addColorStop(0.82, info.color)
        grad.addColorStop(1, '#0f172a')
        ctx.beginPath()
        ctx.arc(cx, cy, radius, 0, Math.PI * 2)
        ctx.fillStyle = grad
        ctx.fill()
        ctx.lineWidth = 1.25
        ctx.strokeStyle = 'rgba(255,255,255,0.35)'
        ctx.stroke()
        // Specular highlight.
        ctx.beginPath()
        ctx.ellipse(cx - radius * 0.36, cy - radius * 0.44, radius * 0.28, radius * 0.16, -0.6, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(255,255,255,0.55)'
        ctx.fill()
        if (radius >= 10) {
          const dark = p.symbol === 'H' || p.symbol === 'S' || p.symbol === 'F'
          ctx.font = `800 ${Math.max(10, Math.round(radius * 0.82))}px system-ui, sans-serif`
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.lineWidth = 3
          ctx.strokeStyle = dark ? 'rgba(255,255,255,0.75)' : 'rgba(2,6,23,0.55)'
          ctx.strokeText(p.symbol, cx, cy + 0.5)
          ctx.fillStyle = dark ? '#1e293b' : '#ffffff'
          ctx.fillText(p.symbol, cx, cy + 0.5)
        }
        ctx.globalAlpha = 1
        drawn.set(p.idx, { cx, cy, radius, symbol: p.symbol })
      }
      // --- Electrons: exact accounting dots (v7.30.0 HCl fix) ---
      // Every valence electron drawn exactly once: shared pair = 1 from
      // each atom (ring colour = origin atom), lone pairs around their
      // atom, transferred dot metal -> non-metal, metallic sea. No extra
      // valence-orbit dots on top — that double-counted H in HCl.
      if (electronsRef.current && accounting.renderable) {
        // Electron dots are STATIC: fixed positions, always visible.
        // No wobble, no orbiting, no pulsing — nothing appears/disappears.
        const dotR = balls.length > 16 ? 3.6 : 5.5
        const dot = (x: number, y: number, r: number, ring: string, label = false) => {
          ctx.save()
          ctx.shadowColor = 'rgba(253,224,71,0.95)'
          ctx.shadowBlur = 10
          ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2)
          ctx.fillStyle = '#fde047'; ctx.fill()
          ctx.shadowBlur = 0
          ctx.lineWidth = 2.2; ctx.strokeStyle = ring; ctx.stroke()
          ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.32, 0, Math.PI * 2)
          ctx.fillStyle = '#fffbeb'; ctx.fill()
          if (label) {
            ctx.font = '800 10px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
            ctx.fillStyle = '#713f12'; ctx.fillText('e−', x, y + 0.5)
          }
          ctx.restore()
        }
        const ringOf = (sym: string) => ELEMENT_INFO[sym]?.color ?? '#713f12'
        // Lone pairs: grouped in pairs around their own atom, starting
        // opposite the average bond direction. Cl in HCl: 3 lone pairs.
        accounting.perAtom.forEach((row, idx) => {
          if (row.lone <= 0) return
          const d = drawn.get(idx)
          if (!d) return
          const neighbours = bonds.filter(([a, b]) => a === idx || b === idx)
            .map(([a, b]) => drawn.get(a === idx ? b : a)).filter(Boolean)
          let base = -Math.PI / 2
          if (neighbours.length) {
            const mx = neighbours.reduce((sum, n) => sum + (n!.cx - d.cx), 0)
            const my = neighbours.reduce((sum, n) => sum + (n!.cy - d.cy), 0)
            base = Math.atan2(-my, -mx)
          }
          const groups = Math.ceil(row.lone / 2)
          for (let g = 0; g < groups; g++) {
            const ang = base + (groups === 1 ? 0 : (g / groups) * Math.PI * 2)
            const orbit = d.radius + 16
            const gx = d.cx + Math.cos(ang) * orbit
            const gy = d.cy + Math.sin(ang) * orbit * 0.82
            const inGroup = Math.min(2, row.lone - g * 2)
            for (let k = 0; k < inGroup; k++) {
              const off = inGroup === 1 ? 0 : (k === 0 ? -6 : 6)
              dot(gx + Math.cos(ang + Math.PI / 2) * off, gy + Math.sin(ang + Math.PI / 2) * off, dotR, ringOf(row.symbol))
            }
          }
        })
        // Shared pairs on bonds, shifted toward the higher-electronegativity
        // atom (HCl pair sits closer to Cl). Double/triple = 2/3 pairs.
        bonds.forEach(([a, b], bi) => {
          const order = accounting.bondOrders[bi] ?? 0
          if (order <= 0) return
          const pa = drawn.get(a), pb = drawn.get(b)
          if (!pa || !pb) return
          const enA = ELECTRONEGATIVITY[pa.symbol], enB = ELECTRONEGATIVITY[pb.symbol]
          let t = 0.5
          if (enA !== undefined && enB !== undefined && enA !== enB) {
            const shift = Math.min(0.18, Math.abs(enA - enB) * 0.12)
            t = enB > enA ? 0.5 + shift : 0.5 - shift
          }
          const mx = pa.cx + (pb.cx - pa.cx) * t
          const my = pa.cy + (pb.cy - pa.cy) * t
          const ang = Math.atan2(pb.cy - pa.cy, pb.cx - pa.cx)
          const px = Math.cos(ang + Math.PI / 2), py = Math.sin(ang + Math.PI / 2)
          for (let k = 0; k < order; k++) {
            const lane = (k - (order - 1) / 2) * 22
            dot(mx + px * (lane - 6.5), my + py * (lane - 6.5), dotR, ringOf(pa.symbol))
            dot(mx + px * (lane + 6.5), my + py * (lane + 6.5), dotR, ringOf(pb.symbol))
          }
          // δ+/δ− + pull arrow on small models so HCl/CO2/NH3 read clearly.
          if (balls.length <= 4 && enA !== undefined && enB !== undefined && Math.abs(enA - enB) >= 0.4) {
            const stronger = enA > enB ? pa : pb
            const weaker = enA > enB ? pb : pa
            ctx.save()
            ctx.font = '800 15px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
            ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(2,6,23,0.8)'
            const label = (text: string, d: { cx: number; cy: number; radius: number }, color: string) => {
              const x = d.cx + px * (d.radius + 20), y = d.cy + py * (d.radius + 20)
              ctx.strokeText(text, x, y); ctx.fillStyle = color; ctx.fillText(text, x, y)
            }
            label('δ−', stronger, '#7dd3fc')
            label('δ+', weaker, '#fda4af')
            // Pull arrow: shared pair dragged toward stronger atom.
            const ax = weaker.cx + (stronger.cx - weaker.cx) * 0.32 - px * 22
            const ay = weaker.cy + (stronger.cy - weaker.cy) * 0.32 - py * 22
            const bx = weaker.cx + (stronger.cx - weaker.cx) * 0.68 - px * 22
            const by = weaker.cy + (stronger.cy - weaker.cy) * 0.68 - py * 22
            const aAng = Math.atan2(by - ay, bx - ax)
            ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 2.5; ctx.lineCap = 'round'
            ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by)
            ctx.lineTo(bx + Math.cos(aAng + 2.7) * 9, by + Math.sin(aAng + 2.7) * 9)
            ctx.moveTo(bx, by)
            ctx.lineTo(bx + Math.cos(aAng - 2.7) * 9, by + Math.sin(aAng - 2.7) * 9)
            ctx.stroke()
            ctx.restore()
          }
        })
        // Transferred electrons: metal -> nearest non-metal, counted once.
        if (accounting.transferredDots > 0) {
          let slot = 0
          accounting.perAtom.forEach((row, idx) => {
            if (!isMetalSymbol(row.symbol) || row.contributed <= 0) return
            const from = drawn.get(idx)
            const targets = [...drawn.entries()].filter(([, d]) => !isMetalSymbol(d.symbol))
            if (!from || !targets.length) return
            const to = targets.sort((x, y) =>
              ((x[1].cx - from.cx) ** 2 + (x[1].cy - from.cy) ** 2) -
              ((y[1].cx - from.cx) ** 2 + (y[1].cy - from.cy) ** 2))[0]![1]
            for (let k = 0; k < row.contributed; k++) {
              // Static: the transferred electron rests halfway, arrow shows
              // the direction. It never travels, loops or disappears.
              const t = 0.5
              const side = (slot - (row.contributed - 1) / 2) * 20
              slot++
              const ang = Math.atan2(to.cy - from.cy, to.cx - from.cx)
              const x = from.cx + (to.cx - from.cx) * t + Math.cos(ang + Math.PI / 2) * side
              const y = from.cy + (to.cy - from.cy) * t + Math.sin(ang + Math.PI / 2) * side
              ctx.save()
              ctx.strokeStyle = 'rgba(253,224,71,0.9)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round'
              ctx.beginPath()
              ctx.moveTo(x + Math.cos(ang) * 14, y + Math.sin(ang) * 14)
              ctx.lineTo(x + Math.cos(ang) * 4 + Math.cos(ang + 2.6) * 8, y + Math.sin(ang) * 4 + Math.sin(ang + 2.6) * 8)
              ctx.moveTo(x + Math.cos(ang) * 14, y + Math.sin(ang) * 14)
              ctx.lineTo(x + Math.cos(ang) * 4 + Math.cos(ang - 2.6) * 8, y + Math.sin(ang) * 4 + Math.sin(ang - 2.6) * 8)
              ctx.stroke(); ctx.restore()
              dot(x, y, 7, ringOf(row.symbol), true)
            }
          })
        }
        // Metallic sea: exactly the valence electrons, no invented count.
        for (let k = 0; k < accounting.seaDots; k++) {
          const a = k * 2.4
          dot(width / 2 + Math.cos(a) * scale * 0.85, height / 2 + Math.sin(a * 1.3) * scale * 0.7, 3.6, '#fde047')
        }
      }
    }

    const loop = (now: number) => {
      const dt = Math.min(50, now - last)
      last = now
      if (autoRef.current && !dragging.current) {
        rotation.current.y += dt * 0.00035
        draw()
      }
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
      if (!dragging.current) return
      rotation.current.y += (ev.clientX - dragging.current.px) * 0.012
      rotation.current.x += (ev.clientY - dragging.current.py) * 0.012
      dragging.current = { px: ev.clientX, py: ev.clientY }
      draw()
    }
    const onUp = () => { dragging.current = null }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    // Expose a redraw for zoom/reset buttons without re-mounting the canvas.
    ;(canvas as HTMLCanvasElement & { __redraw?: () => void }).__redraw = draw
    return () => {
      cancelAnimationFrame(raf)
      observer?.disconnect()
      document.removeEventListener('fullscreenchange', onFullscreen)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
  }, [balls, bonds, electronKind, accounting])

  const redraw = () => {
    const canvas = canvasRef.current as (HTMLCanvasElement & { __redraw?: () => void }) | null
    canvas?.__redraw?.()
  }
  const changeZoom = (next: number) => {
    const clamped = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round(next * 100) / 100))
    zoomRef.current = clamped
    requestAnimationFrame(redraw)
  }
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const onWheel = (ev: WheelEvent) => {
      ev.preventDefault()
      changeZoom(zoomRef.current + (ev.deltaY < 0 ? 0.1 : -0.1))
    }
    canvas.addEventListener('wheel', onWheel, { passive: false })
    return () => canvas.removeEventListener('wheel', onWheel)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const controlClass = 'inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg border border-line bg-panel-2 px-3 text-sm font-bold text-text transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40'

  return (
    <div>
      <p className="font-semibold text-text">3D atom view — drag to rotate</p>
      <p className="mt-0.5 text-xs">Each ball is one atom, and the letter is its element symbol (C = Carbon, H = Hydrogen, O = Oxygen). A stick between two balls is a bond. Yellow dots are electrons and they stay still — motion is off until you press Rotate. Drag to turn the model yourself.</p>
      <div ref={wrapRef} className="atom-wrap relative fullscreen:flex fullscreen:h-full fullscreen:w-full fullscreen:flex-col fullscreen:bg-[#020617] fullscreen:p-4">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Schematic 3D atom-count model of ${name}: ${composition.rows
          .map((r) => `${r.count} ${r.name}`)
          .join(', ')}`}
        className="atom-canvas mt-2 block h-[340px] w-full cursor-grab touch-none rounded-xl border border-line/60 bg-ink/60 active:cursor-grabbing fullscreen:mt-0 fullscreen:h-auto fullscreen:min-h-0 fullscreen:flex-1 sm:h-[420px]"
        onPointerDown={(ev) => {
          pointers.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY })
          if (pointers.current.size === 2) {
            const [a, b] = [...pointers.current.values()]
            pinchDist.current = Math.hypot(a!.x - b!.x, a!.y - b!.y)
            dragging.current = null
          } else {
            dragging.current = { px: ev.clientX, py: ev.clientY }
          }
          ev.currentTarget.setPointerCapture?.(ev.pointerId)
        }}
        onPointerMove={(ev) => {
          if (!pointers.current.has(ev.pointerId)) return
          pointers.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY })
          if (pointers.current.size === 2) {
            const [a, b] = [...pointers.current.values()]
            const d = Math.hypot(a!.x - b!.x, a!.y - b!.y)
            if (pinchDist.current > 0) changeZoom(zoomRef.current * (d / pinchDist.current))
            pinchDist.current = d
          }
        }}
        onPointerUp={(ev) => { pointers.current.delete(ev.pointerId); pinchDist.current = 0 }}
        onPointerCancel={(ev) => { pointers.current.delete(ev.pointerId); pinchDist.current = 0 }}
      />
      <div className="mt-2.5 flex flex-wrap items-center gap-2 fullscreen:shrink-0" aria-label="3D view controls">
        <button type="button" aria-label={autoRotate ? 'Pause auto-rotate' : 'Play auto-rotate'} aria-pressed={autoRotate} onClick={() => setAutoRotate((v) => !v)} className={controlClass}>
          {autoRotate ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          {autoRotate ? 'Pause' : 'Rotate'}
        </button>
        <button type="button" aria-label="Toggle bonds" aria-pressed={showBonds} onClick={() => { const v = !showBonds; setShowBonds(v); bondsRef.current = v; requestAnimationFrame(redraw) }} className={controlClass}>
          Bonds {showBonds ? 'on' : 'off'}
        </button>
        <button type="button" aria-label="Fullscreen 3D view" onClick={() => { void wrapRef.current?.requestFullscreen?.().catch(() => undefined) }} className={controlClass}>
          <Maximize2 size={16} aria-hidden="true" /> Fullscreen
        </button>
        <button type="button" aria-label="Toggle electrons" aria-pressed={showElectrons} onClick={() => { const v = !showElectrons; setShowElectrons(v); electronsRef.current = v; requestAnimationFrame(redraw) }} className={controlClass}>
          Electrons {showElectrons ? 'on' : 'off'}
        </button>
      </div>
      </div>
      <p className="mt-2 flex items-center gap-2 text-xs"><span className="inline-block h-3 w-3 rounded-full border border-yellow-900 bg-yellow-300 shadow-[0_0_8px_rgba(253,224,71,0.9)]" aria-hidden="true" /> Yellow dot = electron; the ring colour shows which atom it came from. In every shared pair, 1 electron comes from one atom and 1 from the other. Pairs around an atom are lone pairs; a dot with an arrow is a transferred electron. Every electron is counted exactly once.</p>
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
function ElectronsPanel({ entry }: { entry: ChemicalEntry }) {
  const composition = useMemo(
    () => (entry.formula && !entry.isMixture ? compositionOf(entry.formula) : null),
    [entry.formula, entry.isMixture],
  )
  const info = electronInfoOf(composition, entry.typeLabel, entry.isMixture ?? false)
  const atomRows = atomElectronRows(composition, entry.typeLabel, entry.isMixture ?? false)
  const en = electronegativityInfo(composition, entry.typeLabel, entry.isMixture ?? false)
  return (
    <div>
      <p className="font-semibold text-text">Electrons — how many are shared or transferred</p>
      <p className="mt-1 text-xs leading-relaxed">{info.explanation}</p>
      {atomRows.length > 0 && (
        <div className="mt-3 overflow-x-auto">
          <p className="text-xs font-semibold text-text">Electrons of every atom — first, second, third</p>
          <p className="mt-0.5 text-xs">The count is exact: electrons put into bonds + lone electrons left over = the atom's own outer electrons. No electron is counted twice. Atomic number Z also equals the total electrons in one neutral atom.</p>
          <table className="mt-1.5 w-full min-w-[920px] text-left text-xs">
            <thead>
              <tr className="border-b border-line text-muted">
                <th className="py-1.5 pr-2 font-semibold">Atom</th>
                <th className="py-1.5 pr-2 font-semibold">Atomic number (Z)</th>
                <th className="py-1.5 pr-2 font-semibold">Total electrons (neutral atom)</th>
                <th className="py-1.5 pr-2 font-semibold">Outer electrons (each atom)</th>
                <th className="py-1.5 pr-2 font-semibold">In bonds (each atom)</th>
                <th className="py-1.5 pr-2 font-semibold">Lone (each atom)</th>
                <th className="py-1.5 pr-2 font-semibold">Own outer total</th>
                <th className="py-1.5 pr-2 font-semibold">Electronegativity</th>
                <th className="py-1.5 pr-2 font-semibold">What it does</th>
                <th className="py-1.5 font-semibold">Charge</th>
              </tr>
            </thead>
            <tbody>
              {atomRows.map((r) => (
                <tr key={r.symbol} className="border-b border-line/50 align-top">
                  <td className="py-1.5 pr-2 font-semibold text-text">{r.symbol} · {r.name} × {r.count}</td>
                  <td className="py-1.5 pr-2">{r.atomicNumber ?? '—'}</td>
                  <td className="py-1.5 pr-2">{r.totalElectronsEach ?? '—'}</td>
                  <td className="py-1.5 pr-2">{r.valenceEach === null ? 'depends on compound' : r.valenceEach}</td>
                  <td className="py-1.5 pr-2">{r.contributedEach === null ? 'depends on compound' : `${r.contributedEach} (total ${r.contributedTotal})`}</td>
                  <td className="py-1.5 pr-2">{r.loneEach === null ? '—' : `${r.loneEach} (total ${r.loneTotal})`}</td>
                  <td className="py-1.5 pr-2">{r.valenceEach === null ? '—' : `${r.valenceEach} (total ${r.valenceTotal})`}</td>
                  <td className="py-1.5 pr-2">{r.electronegativity === null ? 'no value' : r.electronegativity.toFixed(2)}</td>
                  <td className="py-1.5 pr-2">{r.role}</td>
                  <td className="py-1.5 font-semibold text-text">{r.charge ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {info.totalValence !== null && (
        <p className="mt-2 text-xs">
          Total outer (valence) electrons: <strong className="text-text">{info.totalValence}</strong>
          {info.sharedPairs !== null && <> · approx. <strong className="text-text">{info.sharedPairs} shared pairs</strong> ({info.sharedPairs * 2} shared electrons) — schematic Lewis estimate</>}
          {' '}· The 3D model also shows exactly {info.totalValence} electron dots, no more.
        </p>
      )}
      {atomRows.some((r) => r.symbol === 'O') && (
        <div className="mt-3 rounded-lg border border-red-400/40 bg-red-400/10 p-3 text-xs leading-relaxed">
          <p className="font-semibold text-text">Where are oxygen's 6 outer electrons?</p>
          <p className="mt-1">
            Oxygen has atomic number 8, so one neutral oxygen atom has 8 electrons in total and
            6 in its outer shell. None is missing: a terminal oxygen in a double bond puts
            <strong className="text-text"> 2 of its own electrons into the two shared pairs</strong> (one electron in
            each pair — look for the two red-ring dots on the bond) and keeps
            <strong className="text-text"> 4 lone electrons</strong> around itself: 2 + 4 = 6. An OH oxygen puts
            1 electron into its bond to the centre atom and 1 into its bond to hydrogen, and also
            keeps 4 lone electrons: 1 + 1 + 4 = 6.
          </p>
        </div>
      )}
      {en.rows.length > 0 && (
        <div className="mt-3">
          <p className="text-xs font-semibold text-text">Electronegativity — who pulls the electrons?</p>
          <p className="mt-1 text-xs leading-relaxed">
            Electronegativity is how strongly an atom pulls shared electrons toward itself.
            A higher number means a stronger pull.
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
          Mixture / class — no single formula, so no honest fixed composition or molar mass. Main
          parts are described in “What it is” above; the exact mix changes by source and brand.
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
          Total {composition.totalAtoms} atoms in one formula unit. Mass % uses CIAAW 2024 atomic
          weights.
          {composition.variablePart &&
            ' The “·xH2O” water part is variable, so it is not counted and no single molar mass is claimed.'}
        </p>
      </div>
    </div>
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
      className="rounded-xl border border-line bg-panel transition-colors hover:border-accent/60"
      style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 260px' }}
    >
      <button
        type="button"
        aria-label={`${entry.name} — view detail`}
        onClick={() => onOpen(entry)}
        className="flex h-full w-full flex-col p-4 text-left focus-visible:outline-2 focus-visible:outline-accent"
      >
        <span className="block text-base font-bold text-text">{entry.name}</span>
        <span className="mt-0.5 block text-sm text-muted">
          {entry.isMixture || entry.formula === null ? (
            <span className="font-semibold">Mixture — no single formula</span>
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
          {entry.isMixture && (
            <span className="rounded-full border border-amber-400/60 bg-amber-400/15 px-2 py-0.5 text-[0.68rem] font-bold text-text">
              Mixture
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
  if (strength === 'Amphoteric') return 'Amphoteric means it can behave like a base with an acid and like an acid with a base.'
  if (entry.section === 'acids') {
    if (strength === 'Superacid' || strength === 'Very strong') return 'This is a very strong acid — at the far left of the pH line. It is dangerous to skin and eyes; only trained people handle it.'
    if (strength === 'Strong') return 'A strong acid mostly splits apart in water and gives H+, so it sits on the left of the pH line, near 0.'
    if (strength === 'Normal (moderate)') return 'A normal (moderate) acid — neither very weak nor the strongest. It sits on the left of the pH line, some distance from 0.'
    return 'A weak acid splits apart only a little in water, so its pH is below 7 but far from 0. Weak does not mean safe — care is still needed.'
  }
  if (entry.section === 'bases') {
    if (strength === 'Superbase' || strength === 'Very strong') return 'This is a very strong base — at the far right of the pH line; some react strongly even with water.'
    if (strength === 'Strong') return 'A strong base mostly gives OH- in water, so it sits on the right of the pH line, near 14.'
    if (strength === 'Normal (moderate)') return 'A normal (moderate) base — on the right of the pH line, some distance from 14.'
    return 'A weak base has only a small effect in water, so its pH is above 7 but far from 14.'
  }
  return 'This is an ordinary chemical, not an acid or base, so it has no pH of its own. pH belongs to a solution in water.'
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
            Read <FormulaText formula={entry.formula} /> like this: each letter is an element, and
            the small number after it tells how many atoms of that element there are. No number
            means 1 atom.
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
          This has no single fixed formula because it is a mixture or class — several things are
          mixed together and the mix can change a little by source. So no fake formula is shown here.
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
/** Real-world photograph from Wikimedia Commons, or an honest no-photo box. */
function RealWorldPhoto({ entry }: { entry: ChemicalEntry }) {
  const photo = CHEMICAL_PHOTOS[entry.id]
  return (
    <section className="overflow-hidden rounded-xl border border-line bg-panel text-sm leading-relaxed text-muted" aria-label="Real-world photo">
      <div className="p-5 pb-3">
        <h4 className="font-bold text-text">How it looks in the real world</h4>
      </div>
      {photo ? (
        <figure>
          <div className="aspect-[4/3] w-full overflow-hidden bg-panel-2">
            <img
              src={photo.thumbUrl}
              alt={photo.caption}
              loading="lazy"
              className="h-full w-full object-contain"
            />
          </div>
          <figcaption className="space-y-1 p-5 pt-3">
            <p>{photo.caption}</p>
            <p className="text-xs">
              Photo: {photo.credit}.{' '}
              <a
                href={photo.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-accent underline underline-offset-2 hover:opacity-80"
              >
                Source and licence
              </a>
            </p>
          </figcaption>
        </figure>
      ) : (
        <p className="px-5 pb-5">
          No verified real photo yet for this entry. We do not show a fake, generated or
          wrong picture — when a reliable real photograph is found, it will appear here.
        </p>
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
      {entry.isMixture && (
        <span className="rounded-full border border-amber-400/60 bg-amber-400/15 px-2 py-0.5 text-[0.68rem] font-bold text-text">Mixture</span>
      )}
    </div>
  )
  return (
    <article aria-label={`${entry.name} detail page`} className="mx-auto w-full max-w-[1400px] px-4 pb-10 sm:px-6">
      <div className="sticky top-0 z-20 -mx-4 border-b border-line/70 bg-ink/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button ref={backRef} type="button" onClick={onBack} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-accent bg-accent/15 px-4 text-sm font-bold text-accent transition-colors hover:bg-accent/25 focus-visible:outline-2 focus-visible:outline-accent">
            <ArrowLeft size={16} aria-hidden="true" /> Back to list
          </button>
          <nav aria-label="Breadcrumb" className="order-3 w-full text-xs font-semibold text-muted sm:order-none sm:w-auto sm:text-sm">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>{sectionLabel}</li><li aria-hidden="true">›</li>
              <li>{subgroup}</li><li aria-hidden="true">›</li>
              <li aria-current="page" className="text-text">{entry.name}</li>
            </ol>
          </nav>
          <div className="flex items-center gap-2">
            <span className="hidden text-xs font-bold text-muted md:inline">{positionLabel}</span>
            <button type="button" disabled={!onPrev} onClick={onPrev ?? undefined} aria-label="Previous entry" className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-line bg-panel-2 px-3 text-sm font-bold text-text hover:border-accent disabled:cursor-not-allowed disabled:opacity-40">
              <ArrowLeft size={16} aria-hidden="true" /> Previous
            </button>
            <button type="button" disabled={!onNext} onClick={onNext ?? undefined} aria-label="Next entry" className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-line bg-panel-2 px-3 text-sm font-bold text-text hover:border-accent disabled:cursor-not-allowed disabled:opacity-40">
              Next <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <header className="mt-6">
        <h3 className="text-3xl font-bold text-text sm:text-4xl">{entry.name}</h3>
        <p className="mt-1 text-lg text-muted">
          {entry.isMixture || entry.formula === null ? (
            <span className="font-semibold">Mixture — no single formula</span>
          ) : (
            <FormulaText formula={entry.formula} />
          )}
        </p>
        {badges}
        <section className="mt-5 rounded-xl border border-accent/40 bg-accent/10 p-5 text-sm leading-relaxed text-muted" aria-label="In simple words">
          <h4 className="font-bold text-text">In simple words</h4>
          <p className="mt-1">
            {entry.name} is {entry.section === 'acids' ? 'an acid' : entry.section === 'bases' ? 'a base' : 'a chemical'}. {entry.what}{' '}
            You meet it here: {entry.where}. What it does: {entry.uses}
          </p>
          <ul className="mt-3 list-disc space-y-1 pl-5">
            <li>{entry.isMixture || !entry.formula ? 'This is a mixture — it has no single fixed formula.' : <>The formula <FormulaText formula={entry.formula} /> tells the count of each atom.</>}</li>
            <li>Strength: {strengthOf(entry.section, entry.typeLabel, entry.ph)}.</li>
            <li>Remember the safety note: {entry.safety}</li>
          </ul>
        </section>
      </header>

      <div className="mt-6 grid items-start gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          <RealWorldPhoto entry={entry} />
          <section className="rounded-xl border border-line bg-panel p-5 text-sm leading-relaxed text-muted">
            {composition ? (
              <AtomModel3D composition={composition} name={entry.name} typeLabel={entry.typeLabel} />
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
              {strengthOf(entry.section, entry.typeLabel, entry.ph)} — judged from its type and approximate pH range, not a fake exact number.
            </p>
            <p className="mt-2">{strengthExplanation(entry)}</p>
            <p className="mt-2 text-xs">Read the pH line like this: 0 = strongest acid, 7 = neutral (neither acid nor base), 14 = strongest base. The marker shows where this chemical stands.</p>
          </section>
        </div>

        <div className="space-y-5">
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
    </article>
  )
}

export function ChemicalsModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [filter, setFilter] = useState<Filter>('all')
  const [acidGroup, setAcidGroup] = useState<string>('all')
  const [baseGroup, setBaseGroup] = useState<string>('all')
  const [chemGroup, setChemGroup] = useState<string>('all')
  const [query, setQuery] = useState('')
  const [showTop, setShowTop] = useState(false)
  const [page, setPage] = useState<{ key: string; count: number }>({ key: '', count: PAGE_SIZE })
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showLearn, setShowLearn] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const listScrollTop = useRef(0)
  const clearFilters = () => { setFilter('all'); setAcidGroup('all'); setBaseGroup('all'); setChemGroup('all'); setQuery(''); setSelectedId(null) }
  const hasActiveFilter = filter !== 'all' || query.trim() !== ''

  useEffect(() => {
    if (!isOpen) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKey = (ev: KeyboardEvent) => { if (ev.key !== 'Escape') return; if (selectedId) { setSelectedId(null); requestAnimationFrame(() => { if (scrollRef.current) scrollRef.current.scrollTop = listScrollTop.current }) } else if (showLearn) { setShowLearn(false); requestAnimationFrame(() => { if (scrollRef.current) scrollRef.current.scrollTop = listScrollTop.current }) } else onClose() }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
      previouslyFocused?.focus?.()
    }
  }, [isOpen, onClose, selectedId, showLearn])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ACID_BASE_CHEMICALS.filter((e) => {
      if (filter !== 'all' && e.section !== filter) return false
      if (filter === 'acids' && acidGroup !== 'all' && !e.typeLabel.startsWith(acidGroup)) return false
      if (filter === 'bases' && baseGroup !== 'all' && !e.typeLabel.startsWith(baseGroup)) return false
      if (filter === 'chemicals' && chemGroup !== 'all' && !e.typeLabel.startsWith(chemGroup)) return false
      if (!q) return true
      const haystack = [e.name, e.formula ?? 'mixture', e.typeLabel, e.where, e.what, e.uses]
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [filter, acidGroup, baseGroup, chemGroup, query])

  const pageKey = [filter, acidGroup, baseGroup, chemGroup, query].join('|')
  const visibleCount = page.key === pageKey ? page.count : PAGE_SIZE
  const openDetail = useCallback((entry: ChemicalEntry) => {
    listScrollTop.current = scrollRef.current?.scrollTop ?? 0
    setSelectedId(entry.id)
    requestAnimationFrame(() => { if (scrollRef.current) scrollRef.current.scrollTop = 0 })
  }, [])
  const backToList = useCallback(() => {
    setSelectedId(null)
    requestAnimationFrame(() => { if (scrollRef.current) scrollRef.current.scrollTop = listScrollTop.current })
  }, [])
  const goToEntry = useCallback((id: string) => {
    setSelectedId(id)
    requestAnimationFrame(() => { if (scrollRef.current) scrollRef.current.scrollTop = 0 })
  }, [])
  const openLearn = useCallback(() => {
    listScrollTop.current = scrollRef.current?.scrollTop ?? 0
    setShowLearn(true)
    requestAnimationFrame(() => { if (scrollRef.current) scrollRef.current.scrollTop = 0 })
  }, [])
  const backFromLearn = useCallback(() => {
    setShowLearn(false)
    requestAnimationFrame(() => { if (scrollRef.current) scrollRef.current.scrollTop = listScrollTop.current })
  }, [])
  const openEntryFromLearn = useCallback((id: string) => {
    // Clear filters so the example entry is in the visible list, then open it.
    setFilter('all'); setAcidGroup('all'); setBaseGroup('all'); setChemGroup('all'); setQuery('')
    setShowLearn(false)
    setSelectedId(id)
    requestAnimationFrame(() => { if (scrollRef.current) scrollRef.current.scrollTop = 0 })
  }, [])
  const displayed = visible.slice(0, visibleCount)
  const selectedIndex = selectedId ? visible.findIndex((e) => e.id === selectedId) : -1
  const selected = selectedIndex >= 0 ? visible[selectedIndex]! : null

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-ink text-text"
      role="dialog"
      aria-modal="true"
      aria-label="Acids, Bases & Chemicals"
      data-fullscreen="true"
    >
      <header className="flex-none border-b border-line bg-panel/95 px-4 py-3 backdrop-blur sm:px-6">
        <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 text-xl font-bold text-text sm:text-2xl">
              <FlaskConical size={24} aria-hidden="true" className="flex-none text-accent" />
              Acids, Bases &amp; Chemicals
              <span className="hidden rounded-full border border-line bg-panel-2 px-2.5 py-0.5 text-xs font-bold text-muted sm:inline-flex">
                {ACID_BASE_CHEMICALS.length} entries
              </span>
            </h2>
            <p className="mt-0.5 hidden max-w-3xl text-sm text-muted md:block">
              Real chemicals from home, kitchen, farm and factory — in simple words. Pick a section,
              search, then tap any card — a clean detail page opens. Mixtures like petrol honestly have no single formula.
            </p>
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
        onScroll={(ev) => setShowTop(ev.currentTarget.scrollTop > 600)}
      >
        {selected ? (
          <DetailPage
            key={selected.id}
            entry={selected}
            positionLabel={`${selectedIndex + 1} of ${visible.length} in current list`}
            onBack={backToList}
            onPrev={selectedIndex > 0 ? () => goToEntry(visible[selectedIndex - 1]!.id) : null}
            onNext={selectedIndex < visible.length - 1 ? () => goToEntry(visible[selectedIndex + 1]!.id) : null}
          />
        ) : showLearn ? (
          <LearnSection onBack={backFromLearn} onOpenEntry={openEntryFromLearn} />
        ) : (
        <div className="mx-auto w-full max-w-[1600px] px-4 pb-10 sm:px-6">
        {/* Simple pH scale for beginners */}
        <div className="mt-4 rounded-xl border border-line bg-panel p-3.5" aria-label="Simple pH scale">
          <div
            className="h-3 rounded-full"
            style={{
              background:
                'linear-gradient(to right, #f43f5e 0%, #fb923c 25%, #facc15 42%, #4ade80 50%, #38bdf8 65%, #818cf8 82%, #a78bfa 100%)',
            }}
            aria-hidden="true"
          />
          <div className="mt-1.5 flex justify-between text-[0.7rem] font-bold text-muted">
            <span>0 · Strong acid</span>
            <span>7 · Neutral (pure water)</span>
            <span>14 · Strong base</span>
          </div>
          <p className="mt-1 text-xs text-muted">
            pH below 7 = acid, above 7 = base. The exact pH depends on how concentrated (strong) the
            solution is, so cards give approximate ranges, not fake exact numbers.
          </p>
        </div>

        <p className="mt-3 rounded-lg border border-rose-400/40 bg-rose-400/10 p-3 text-xs leading-relaxed text-muted">
          <strong className="font-semibold text-text">Major known acids:</strong> chemistry has thousands
          of organic acids, so literally listing every acid is impossible. This section covers the
          best-known and most important acids (inorganic, organic, fatty, amino and superacids).
          <strong className="font-semibold text-text"> Major known bases:</strong> likewise, there are
          thousands of organic bases, so literally listing every base is impossible. The Bases section
          covers the best-known hydroxides, oxides/carbonates, amines, superbases and amphoteric bases.
          <strong className="font-semibold text-text"> Major known chemicals:</strong> sources report
          about 119 million compounds in PubChem and about 300 million substances in the CAS registry,
          with more than 350,000 registered chemicals on the market — natural and artificial. Literally
          listing them all is impossible. The Chemicals section covers the best-known chemicals from
          every subject: salts/minerals, gases, fuels, metals/alloys, fertilizers, medicine, plastics,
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
                onClick={() => setFilter(active ? 'all' : section.id)}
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
                  {active ? 'Showing this section — tap to show all' : `Show ${section.label.toLowerCase()}`}
                </span>
              </button>
            )
          })}
        </div>

        {/* Learn: basic to advanced lessons */}
        <button
          type="button"
          onClick={openLearn}
          className="mt-4 flex min-h-11 w-full items-center gap-3 rounded-xl border-2 border-accent/60 bg-accent/10 p-4 text-left transition-colors hover:bg-accent/15 focus-visible:outline-2 focus-visible:outline-accent"
        >
          <BookOpen size={24} aria-hidden="true" className="flex-none text-accent" />
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-bold text-text">Learn: acids, bases &amp; bonding</span>
            <span className="mt-0.5 block text-sm leading-relaxed text-muted">
              {LEARN_LESSONS.length} lessons from basic to advanced — atoms, shells, bonding types, pH and
              safety, in simple words with real examples.
            </span>
          </span>
          <span className="flex-none rounded-full border border-accent/60 bg-panel-2 px-2.5 py-0.5 text-xs font-bold text-accent">
            Start learning
          </span>
        </button>

        <div className="sticky top-0 z-20 -mx-4 mt-4 border-b border-line/70 bg-ink/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-56 flex-1">
            <span className="sr-only">Search acids, bases and chemicals</span>
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={query}
              onChange={(ev) => setQuery(ev.target.value)}
              placeholder="Search name, formula or use — e.g. vinegar, NaOH, petrol"
              aria-label="Search acids, bases and chemicals"
              className="min-h-11 w-full rounded-lg border border-line bg-panel-2 pl-9 pr-3 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none"
            />
          </label>
          <button
            type="button"
            aria-pressed={filter === 'all'}
            onClick={() => setFilter('all')}
            className={`min-h-11 rounded-lg border px-3.5 text-sm font-bold transition-colors ${
              filter === 'all'
                ? 'border-accent bg-accent/15 text-accent'
                : 'border-line bg-panel-2 text-text hover:border-accent'
            }`}
          >
            Show all ({ACID_BASE_CHEMICALS.length})
          </button>
          {hasActiveFilter && (
            <button type="button" onClick={clearFilters} className="min-h-11 rounded-lg border border-line bg-panel-2 px-3.5 text-sm font-bold text-text transition-colors hover:border-accent">
              Clear filters
            </button>
          )}
        </div>

        {filter === 'bases' && (
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Base groups">
            {['all', 'Hydroxides', 'Oxides & carbonates', 'Amines & organic', 'Superbases', 'Amphoteric & special'].map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={baseGroup === g}
                onClick={() => setBaseGroup(g)}
                className={`min-h-9 rounded-full border px-3 text-xs font-bold transition-colors ${
                  baseGroup === g
                    ? 'border-violet-400 bg-violet-400/15 text-text'
                    : 'border-line bg-panel-2 text-muted hover:border-violet-400'
                }`}
              >
                {g === 'all' ? 'All bases' : g}
              </button>
            ))}
          </div>
        )}

        {filter === 'acids' && (
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Acid groups">
            {['all', 'Inorganic', 'Organic', 'Fatty acid', 'Amino acid', 'Superacid & special'].map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={acidGroup === g}
                onClick={() => setAcidGroup(g)}
                className={`min-h-9 rounded-full border px-3 text-xs font-bold transition-colors ${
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

        {filter === 'chemicals' && (
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Chemical groups">
            {['all', 'Salts & minerals', 'Gases', 'Fuels & energy', 'Metals & alloys/compounds', 'Fertilizers & agriculture', 'Medicine & health', 'Plastics & polymers', 'Food & kitchen', 'Cleaning & home', 'Industry & lab', 'Natural & body'].map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={chemGroup === g}
                onClick={() => setChemGroup(g)}
                className={`min-h-9 rounded-full border px-3 text-xs font-bold transition-colors ${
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
          {`Showing ${visible.length} of ${ACID_BASE_CHEMICALS.length}${
            filter !== 'all'
              ? ` in ${CHEMICAL_SECTIONS.find((s) => s.id === filter)?.label ?? filter}`
              : ''
          }${query.trim() ? ` matching “${query.trim()}”` : ''}.`}
        </p>
        </div>

        {visible.length === 0 ? (
          <div className="mt-4 rounded-xl border border-warn/40 bg-warn/10 p-5 text-center">
            <p className="text-base font-bold text-text">Nothing matches your search.</p>
            <p className="mt-1 text-sm text-muted">Try a shorter word — for example “acid”, “NaOH” or “petrol” — or clear the filters.</p>
            <button type="button" onClick={clearFilters} className="mt-3 min-h-11 rounded-lg border border-accent bg-accent/15 px-4 text-sm font-bold text-accent">Clear search and filters</button>
          </div>
        ) : (
          <>
            <div className="mt-4 grid items-stretch gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {displayed.map((entry) => (
                <ChemicalCard key={entry.id} entry={entry} onOpen={openDetail} />
              ))}
            </div>
            {visibleCount < visible.length && (
              <div className="mt-6 text-center">
                <button
                  type="button"
                  onClick={() => setPage({ key: pageKey, count: visibleCount + PAGE_SIZE })}
                  className="min-h-11 rounded-lg border border-accent bg-accent/15 px-5 text-sm font-bold text-accent transition-colors hover:bg-accent/25"
                >
                  Load more ({visible.length - visibleCount} remaining)
                </button>
                <p className="mt-2 text-xs text-muted">
                  Showing first {displayed.length} of {visible.length} — load more or search to find
                  any of the {ACID_BASE_CHEMICALS.length} entries.
                </p>
              </div>
            )}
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
