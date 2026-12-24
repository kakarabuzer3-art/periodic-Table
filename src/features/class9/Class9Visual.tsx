import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import type { VisualKind } from './class9Lessons'
import type { Class9Family } from './class9Families'
import { classify } from '../../domain/classification'
import { positionOf } from '../../domain/layout'
import { CANONICAL_ELEMENTS } from '../../domain/canonical'

/**
 * Lightweight canvas 3D-style visuals for Class 9 lessons (v7.47.0).
 * Motion is OFF until the student presses Play. Drag rotates the
 * atom / bonding / organic models. Zoom buttons scale every visual.
 */
export function Class9Visual({ kind, caption, family }: { kind: VisualKind; caption: string; family?: Class9Family }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [playing, setPlaying] = useState(false)
  const [zoom, setZoom] = useState(1)
  const stateRef = useRef({ angle: 0.6, tilt: 0.45, t: 0, playing: false, zoom: 1 })
  stateRef.current.playing = playing
  stateRef.current.zoom = zoom

  useEffect(() => {
    setPlaying(false)
    setZoom(1)
    stateRef.current.angle = 0.6
    stateRef.current.t = 0
  }, [kind, family?.id])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let raf = 0
    let last = performance.now()

    const ball = (x: number, y: number, r: number, color: string, label?: string) => {
      const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.15, x, y, r)
      g.addColorStop(0, color)
      g.addColorStop(0.35, color)
      g.addColorStop(1, color)
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill()
      if (label) {
        ctx.fillStyle = '#fff'; ctx.font = `bold ${Math.max(10, r * 0.8)}px system-ui`
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, x, y)
      }
    }
    const stick = (x1: number, y1: number, x2: number, y2: number, w = 5, color = '#cbd5e1') => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2)
      ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke()
    }
    const text = (s: string, x: number, y: number, size = 14, color = '#e2e8f0', bold = false) => {
      ctx.fillStyle = color; ctx.font = `${bold ? 'bold ' : ''}${size}px system-ui`
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y)
    }

    const draw = (now: number) => {
      const dt = Math.min(50, now - last); last = now
      const st = stateRef.current
      if (st.playing) st.t += dt / 1000
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const w = canvas.clientWidth, h = canvas.clientHeight
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr; canvas.height = h * dpr
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      const bg = ctx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, Math.max(w, h) * 0.7)
      bg.addColorStop(0, '#12233d'); bg.addColorStop(1, '#081120')
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h)
      ctx.save()
      ctx.translate(w / 2, h / 2); ctx.scale(st.zoom, st.zoom); ctx.translate(-w / 2, -h / 2)
      const cx = w / 2, cy = h / 2, t = st.t

      const atomModel = (ox: number, protons: number, neutrons: number, shells: number[], symbol: string) => {
        const R = shells.map((_, i) => 58 + i * 44)
        shells.forEach((n, si) => {
          ctx.beginPath()
          ctx.ellipse(ox, cy, R[si]!, R[si]! * Math.cos(st.tilt), st.angle * 0.3, 0, Math.PI * 2)
          ctx.strokeStyle = 'rgba(56,189,248,0.45)'; ctx.lineWidth = 1.5; ctx.stroke()
          for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2 + t * (1.2 - si * 0.3) + si
            const ex = ox + Math.cos(a) * R[si]!
            const ey = cy + Math.sin(a) * R[si]! * Math.cos(st.tilt)
            ball(ex, ey, 7, '#38bdf8')
          }
        })
        const total = protons + neutrons
        for (let i = 0; i < total; i++) {
          const a = (i / total) * Math.PI * 2
          const rr = total > 1 ? 19 : 0
          ball(ox + Math.cos(a) * rr, cy + Math.sin(a) * rr, 12, (i % 2 === 0 && i / 2 < protons) || i >= neutrons * 2 ? '#f59e0b' : '#94a3b8')
        }
        text(symbol, ox, cy + 168, 16, '#e2e8f0', true)
      }

      switch (kind) {
        case 'states': {
          const labels = ['SOLID', 'LIQUID', 'GAS']
          labels.forEach((lab, k) => {
            const ox = cx + (k - 1) * Math.min(190, w * 0.3)
            ctx.strokeStyle = 'rgba(148,163,184,0.5)'; ctx.lineWidth = 1.5
            ctx.strokeRect(ox - 72, cy - 78, 144, 156)
            for (let i = 0; i < 16; i++) {
              const gx = (i % 4) - 1.5, gy = Math.floor(i / 4) - 1.5
              let x = ox + gx * 32, y = cy + gy * 34
              if (k === 0) { x += Math.sin(t * 6 + i) * 1.6; y += Math.cos(t * 5 + i) * 1.6 }
              if (k === 1) { x += Math.sin(t * 1.6 + i * 1.7) * 9; y = cy + 18 + gy * 16 + Math.cos(t * 1.3 + i) * 5 }
              if (k === 2) {
                x = ox + Math.sin(t * (0.7 + (i % 5) * 0.23) + i * 2.4) * 58
                y = cy + Math.cos(t * (0.9 + (i % 4) * 0.27) + i * 1.9) * 62
              }
              ball(x, y, 10, ['#38bdf8', '#22d3ee', '#a5b4fc'][k]!)
            }
            text(lab, ox, cy + 102, 15, '#e2e8f0', true)
          })
          break
        }
        case 'atom': atomModel(cx, 6, 6, [2, 4], 'Carbon — 6p · 6n · 6e⁻'); break
        case 'isotopes':
          atomModel(cx - Math.min(170, w * 0.27), 6, 6, [2, 4], 'Carbon-12 · 6 neutrons')
          atomModel(cx + Math.min(170, w * 0.27), 6, 8, [2, 4], 'Carbon-14 · 8 neutrons')
          break
        case 'shells':
          atomModel(cx - Math.min(170, w * 0.27), 11, 12, [2, 8, 1], 'Sodium 2, 8, 1')
          atomModel(cx + Math.min(170, w * 0.27), 17, 18, [2, 8, 7], 'Chlorine 2, 8, 7')
          break
        case 'table': {
          const cols = 9, rows = 5, cw = Math.min(52, w / 11), chh = 44
          const x0 = cx - (cols * cw) / 2, y0 = cy - (rows * chh) / 2 - 10
          const names = ['H', '', '', '', '', '', '', '', 'He', 'Li', 'Be', '', '', '', 'B', 'C', 'N', 'O', 'Na', 'Mg', '', '', '', 'Al', 'Si', 'P', 'S', 'K', 'Ca', '', '', '', 'Ga', 'Ge', 'As', 'Se', 'Rb', 'Sr', '', '', '', 'In', 'Sn', 'Sb', 'Te']
          for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
            const name = names[r * cols + c]
            if (!name) continue
            const x = x0 + c * cw, y = y0 + r * chh
            ctx.fillStyle = c === 0 ? 'rgba(245,158,11,0.35)' : c === 8 ? 'rgba(167,139,250,0.35)' : c >= 6 ? 'rgba(56,189,248,0.28)' : 'rgba(34,197,94,0.28)'
            ctx.strokeStyle = 'rgba(226,232,240,0.35)'
            ctx.beginPath(); ctx.roundRect(x + 2, y + 2, cw - 4, chh - 4, 6); ctx.fill(); ctx.stroke()
            text(name, x + cw / 2, y + chh / 2, 15, '#f1f5f9', true)
          }
          text('Groups ↓  ·  Periods →', cx, y0 + rows * chh + 26, 15, '#7dd3fc', true)
          text('Group 1', x0 + cw / 2, y0 - 20, 12, '#fbbf24', true)
          text('Noble gases', x0 + 8.5 * cw, y0 - 20, 12, '#c4b5fd', true)
          break
        }
        case 'family': {
          if (!family) break
          // Mini periodic table (all 118, real positions) with this family lit up,
          // plus a representative atom with its electron shells on the right.
          const cell = Math.min(25, (w * 0.6) / 18)
          const x0 = Math.max(14, cx - w * 0.47)
          const y0 = cy - cell * 4.9
          for (let z = 1; z <= 118; z++) {
            const pos = positionOf(z)
            const row = pos.row <= 7 ? pos.row - 1 : pos.row - 1.5
            const x = x0 + (pos.col - 1) * cell
            const y = y0 + row * cell
            const mine = classify(z).category === family.id
            ctx.fillStyle = mine ? family.color : 'rgba(100,116,139,0.22)'
            ctx.strokeStyle = mine ? 'rgba(255,255,255,0.75)' : 'rgba(148,163,184,0.18)'
            ctx.lineWidth = mine ? 1.4 : 1
            ctx.beginPath(); ctx.roundRect(x + 1, y + 1, cell - 2, cell - 2, 4); ctx.fill(); ctx.stroke()
            if (mine && cell >= 19) {
              text(CANONICAL_ELEMENTS[z - 1]![0], x + cell / 2, y + cell / 2, Math.min(11, cell * 0.44), '#0f172a', true)
            }
          }
          text(`${family.label} · ${family.count} elements`, x0 + cell * 9, y0 - 20, 15, family.color, true)
          const rep = family.representative
          const ax = cx + w * 0.31
          const scale = rep.shells.length > 3 ? 0.52 : 0.78
          ctx.save()
          ctx.translate(ax, cy - 14); ctx.scale(scale, scale); ctx.translate(-ax, -(cy - 14))
          atomModel(ax, rep.protons, rep.neutrons, rep.shells, '')
          ctx.restore()
          ball(ax, cy - 14, 26, family.color, rep.symbol)
          text(`${rep.name} atom`, ax, cy + 118, 15, '#e2e8f0', true)
          text(`shells ${rep.shells.join(', ')}`, ax, cy + 140, 13, '#94a3b8')
          break
        }
        case 'metals': {
          const zones: Array<[string, string, string[]]> = [
            ['METALS', '#f59e0b', ['Na', 'Mg', 'Fe', 'Cu', 'Zn', 'Al']],
            ['METALLOIDS', '#22c55e', ['B', 'Si', 'Ge', 'As', 'Sb', 'Te']],
            ['NON-METALS', '#38bdf8', ['H', 'C', 'N', 'O', 'Cl', 'S']],
          ]
          zones.forEach(([lab, color, els], k) => {
            const ox = cx + (k - 1) * Math.min(200, w * 0.31)
            text(lab, ox, cy - 108, 15, color, true)
            els.forEach((el, i) => {
              ball(ox + ((i % 3) - 1) * 52, cy - 52 + Math.floor(i / 3) * 84, 24, color, el)
            })
          })
          text('conduct · bend · shiny        staircase        dull · brittle · gases', cx, cy + 92, 13, '#94a3b8')
          break
        }
        case 'ions': {
          const dx = Math.min(150, w * 0.24)
          ball(cx - dx, cy, 42, '#a78bfa', 'Na')
          ball(cx + dx, cy, 42, '#22c55e', 'Cl')
          const p = st.playing ? (t % 2) / 2 : 0.55
          const ex = cx - dx + 42 + p * (2 * dx - 84)
          ball(ex, cy - 58 - Math.sin(p * Math.PI) * 26, 8, '#facc15')
          text('1 e⁻', ex, cy - 84 - Math.sin(p * Math.PI) * 26, 13, '#facc15', true)
          stick(cx - dx + 50, cy - 66, cx + dx - 50, cy - 66, 2, 'rgba(250,204,21,0.6)')
          text('Na⁺', cx - dx, cy + 72, 20, '#c4b5fd', true)
          text('Cl⁻', cx + dx, cy + 72, 20, '#86efac', true)
          text('sodium gives · chlorine takes', cx, cy + 112, 14, '#94a3b8')
          break
        }
        case 'bonding': {
          const dx = Math.min(185, w * 0.29)
          ball(cx - dx, cy - 10, 36, '#a78bfa', 'Na⁺')
          ball(cx - dx + 105, cy - 10, 36, '#22c55e', 'Cl⁻')
          ctx.setLineDash([6, 6]); stick(cx - dx + 36, cy - 10, cx - dx + 69, cy - 10, 3, '#facc15'); ctx.setLineDash([])
          text('IONIC', cx - dx + 52, cy + 58, 15, '#facc15', true)
          text('attraction + / −', cx - dx + 52, cy + 82, 12, '#94a3b8')
          const ox = cx + dx - 40
          const rot = st.angle
          const hx = [ox + Math.cos(rot) * 78, ox + Math.cos(rot + 1.85) * 78]
          const hy = [cy - 10 + Math.sin(rot) * 40, cy - 10 + Math.sin(rot + 1.85) * 40]
          stick(ox, cy - 10, hx[0]!, hy[0]!); stick(ox, cy - 10, hx[1]!, hy[1]!)
          ball(ox, cy - 10, 34, '#ef4444', 'O')
          ball(hx[0]!, hy[0]!, 20, '#f8fafc', 'H'); ball(hx[1]!, hy[1]!, 20, '#f8fafc', 'H')
          text('COVALENT', ox, cy + 58, 15, '#7dd3fc', true)
          text('shared pairs', ox, cy + 82, 12, '#94a3b8')
          break
        }
        case 'formula': {
          text('Ca²⁺', cx - 150, cy - 60, 30, '#fbbf24', true)
          text('+', cx - 70, cy - 60, 26)
          text('Cl⁻', cx + 10, cy - 60, 30, '#86efac', true)
          text('Cl⁻', cx + 90, cy - 60, 30, '#86efac', true)
          text('↓  swap the charges down  ↓', cx, cy + 2, 15, '#7dd3fc', true)
          text('CaCl₂', cx, cy + 58, 44, '#f1f5f9', true)
          text('+2 and 2 × (−1) = 0  ✓', cx, cy + 104, 15, '#94a3b8')
          break
        }
        case 'equation': {
          const drawMol = (x: number, y: number, center: string, color: string, around: Array<[string, string]>) => {
            around.forEach(([lab, col], i) => {
              const a = (i / around.length) * Math.PI * 2 + 0.5
              stick(x, y, x + Math.cos(a) * 44, y + Math.sin(a) * 44, 4)
              ball(x + Math.cos(a) * 52, y + Math.sin(a) * 52, 15, col, lab)
            })
            ball(x, y, 22, color, center)
          }
          drawMol(cx - Math.min(230, w * 0.36), cy - 20, 'C', '#334155', [['H', '#f8fafc'], ['H', '#f8fafc'], ['H', '#f8fafc'], ['H', '#f8fafc']])
          text('+ 2', cx - Math.min(130, w * 0.2), cy - 20, 22, '#e2e8f0', true)
          drawMol(cx - Math.min(60, w * 0.09), cy - 20, 'O', '#ef4444', [['O', '#ef4444']])
          text('→', cx + 34, cy - 20, 30, '#7dd3fc', true)
          drawMol(cx + Math.min(120, w * 0.19), cy - 20, 'C', '#334155', [['O', '#ef4444'], ['O', '#ef4444']])
          text('+ 2', cx + Math.min(195, w * 0.3), cy - 20, 22, '#e2e8f0', true)
          drawMol(cx + Math.min(265, w * 0.41), cy - 20, 'O', '#ef4444', [['H', '#f8fafc'], ['H', '#f8fafc']])
          text('CH₄ + 2O₂ → CO₂ + 2H₂O', cx, cy + 92, 20, '#f1f5f9', true)
          text('C 1=1 · H 4=4 · O 4=4', cx, cy + 122, 14, '#94a3b8')
          break
        }
        case 'ph': {
          const bw = Math.min(560, w * 0.86), x0 = cx - bw / 2
          const grad = ctx.createLinearGradient(x0, 0, x0 + bw, 0)
          grad.addColorStop(0, '#ef4444'); grad.addColorStop(0.35, '#f59e0b')
          grad.addColorStop(0.5, '#22c55e'); grad.addColorStop(0.75, '#38bdf8'); grad.addColorStop(1, '#a78bfa')
          ctx.fillStyle = grad
          ctx.beginPath(); ctx.roundRect(x0, cy - 26, bw, 52, 12); ctx.fill()
          for (let i = 0; i <= 14; i++) text(String(i), x0 + (i / 14) * bw, cy, 13, '#0f172a', true)
          text('ACID', x0 + bw * 0.18, cy - 58, 16, '#fca5a5', true)
          text('NEUTRAL 7', cx, cy - 58, 16, '#86efac', true)
          text('ALKALI', x0 + bw * 0.82, cy - 58, 16, '#c4b5fd', true)
          text('lemon ~2 · vinegar ~3 · water 7 · soap ~9 · bleach ~12', cx, cy + 62, 14, '#cbd5e1')
          break
        }
        case 'mole': {
          const dx = Math.min(165, w * 0.26)
          ball(cx - dx, cy - 16, 40, '#38bdf8', 'H₂O')
          text('18 g', cx - dx, cy + 52, 20, '#7dd3fc', true)
          text('1 mole', cx - dx, cy + 80, 14, '#94a3b8')
          ball(cx + dx, cy - 16, 40, '#f59e0b', 'CO₂')
          text('44 g', cx + dx, cy + 52, 20, '#fbbf24', true)
          text('1 mole', cx + dx, cy + 80, 14, '#94a3b8')
          text('both = 6.02 × 10²³ molecules', cx, cy + 118, 15, '#e2e8f0', true)
          break
        }
        case 'solution': {
          ctx.strokeStyle = 'rgba(125,211,252,0.6)'; ctx.lineWidth = 2
          ctx.strokeRect(cx - 150, cy - 105, 300, 210)
          ctx.fillStyle = 'rgba(56,189,248,0.16)'; ctx.fillRect(cx - 150, cy - 60, 300, 165)
          for (let i = 0; i < 42; i++) {
            const x = cx - 132 + ((i * 67) % 264) + Math.sin(t * 1.4 + i) * 5
            const y = cy - 42 + ((i * 41) % 132) + Math.cos(t * 1.1 + i * 1.3) * 5
            ball(x, y, i % 5 === 0 ? 8 : 5, i % 5 === 0 ? '#f59e0b' : '#7dd3fc')
          }
          text('solute spread evenly in solvent', cx, cy + 132, 14, '#94a3b8')
          break
        }
        case 'electro': {
          ctx.strokeStyle = 'rgba(148,163,184,0.6)'; ctx.lineWidth = 2
          ctx.strokeRect(cx - 190, cy - 70, 380, 170)
          ctx.fillStyle = 'rgba(56,189,248,0.14)'; ctx.fillRect(cx - 190, cy - 10, 380, 110)
          stick(cx - 130, cy - 118, cx - 130, cy + 70, 10, '#94a3b8')
          stick(cx + 130, cy - 118, cx + 130, cy + 70, 10, '#94a3b8')
          text('CATHODE −', cx - 130, cy - 136, 15, '#7dd3fc', true)
          text('ANODE +', cx + 130, cy - 136, 15, '#fca5a5', true)
          for (let i = 0; i < 6; i++) {
            const p = st.playing ? ((t * 0.25 + i / 6) % 1) : i / 6
            ball(cx - 30 - p * 82, cy + 8 + (i % 3) * 30, 13, '#a78bfa', '+')
            ball(cx + 30 + p * 82, cy + 8 + ((i + 1) % 3) * 30, 13, '#22c55e', '−')
          }
          text('cations → cathode · anions → anode', cx, cy + 132, 14, '#94a3b8')
          break
        }
        case 'organic': {
          const dx = Math.min(180, w * 0.28), rot = st.angle
          const mol = (ox: number, label: string) => {
            for (let i = 0; i < 4; i++) {
              const a = rot + (i / 4) * Math.PI * 2
              const x = ox + Math.cos(a) * 72, y = cy - 14 + Math.sin(a) * 46
              stick(ox, cy - 14, x, y); ball(x, y, 19, '#f8fafc', 'H')
            }
            ball(ox, cy - 14, 30, '#334155', 'C')
            text(label, ox, cy + 82, 16, '#e2e8f0', true)
          }
          mol(cx - dx, 'Methane CH₄ · alkane')
          const ox = cx + dx
          stick(ox - 52, cy - 20, ox + 52, cy - 20, 4); stick(ox - 52, cy - 8, ox + 52, cy - 8, 4)
          ;[[-52, -62], [-52, 34], [52, -62], [52, 34]].forEach(([ox2 = 0, oy = 0]) => {
            stick(ox + Math.sign(ox2) * 52, cy - 14, ox + ox2 + Math.sign(ox2) * 26, cy + oy)
            ball(ox + ox2 + Math.sign(ox2) * 34, cy + oy, 17, '#f8fafc', 'H')
          })
          ball(ox - 52, cy - 14, 28, '#334155', 'C'); ball(ox + 52, cy - 14, 28, '#334155', 'C')
          text('Ethene C₂H₄ · alkene C=C', ox, cy + 82, 16, '#e2e8f0', true)
          break
        }
      }
      ctx.restore()
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [kind, family])

  const dragRef = useRef<{ x: number; y: number } | null>(null)
  const zoomRef = useRef(zoom)
  zoomRef.current = zoom
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const onWheel = (e: WheelEvent) => {
      const z = zoomRef.current
      const next = Math.max(0.5, Math.min(2.5, z * (e.deltaY < 0 ? 1.1 : 0.9)))
      if (next === z) return // at zoom limit: let the lesson page scroll
      e.preventDefault()
      setZoom(next)
    }
    canvas.addEventListener('wheel', onWheel, { passive: false })
    return () => canvas.removeEventListener('wheel', onWheel)
  }, [])
  return (
    <figure className="overflow-hidden rounded-2xl border border-line bg-ink/60">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={caption}
        className="h-[320px] w-full cursor-grab touch-none active:cursor-grabbing sm:h-[360px]"
        onPointerDown={(e) => { dragRef.current = { x: e.clientX, y: e.clientY } }}
        onPointerMove={(e) => {
          if (!dragRef.current) return
          stateRef.current.angle += (e.clientX - dragRef.current.x) * 0.01
          stateRef.current.tilt = Math.max(0.1, Math.min(1.2, stateRef.current.tilt + (e.clientY - dragRef.current.y) * 0.005))
          dragRef.current = { x: e.clientX, y: e.clientY }
        }}
        onPointerUp={() => { dragRef.current = null }}
        onPointerLeave={() => { dragRef.current = null }}
      />
      <figcaption className="flex flex-wrap items-center gap-2 border-t border-line/70 px-3.5 py-2.5">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-pressed={playing}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-accent/60 bg-accent/15 px-3 text-sm font-bold text-accent hover:bg-accent/25"
        >
          {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          {playing ? 'Pause' : 'Play'}
        </button>
        <button type="button" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.5, z / 1.25))}
          className="min-h-11 min-w-11 rounded-lg border border-line bg-panel px-2 text-base font-bold text-text hover:border-accent">−</button>
        <span className="min-w-12 text-center text-sm font-semibold text-muted">{Math.round(zoom * 100)}%</span>
        <button type="button" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(2.5, z * 1.25))}
          className="min-h-11 min-w-11 rounded-lg border border-line bg-panel px-2 text-base font-bold text-text hover:border-accent">+</button>
        <span className="min-w-0 flex-1 text-xs leading-relaxed text-muted">{caption} Drag to rotate, wheel to zoom.</span>
      </figcaption>
    </figure>
  )
}
