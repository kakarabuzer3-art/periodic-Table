import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { MINI_PERIODIC_TABLE, MINI_TABLE_GROUP_LABELS, type VisualKind } from './studyLessons'
import type { StudyFamily } from './studyFamilies'
import { classify } from '../../domain/classification'
import { positionOf } from '../../domain/layout'
import { CANONICAL_ELEMENTS } from '../../domain/canonical'

/**
 * Lightweight canvas 3D-style visuals for Chemistry Study lessons (v7.52.0, organic v7.53.0):
 * every lesson has its own different, topic-matched visual.
 * Motion is OFF until the student presses Play. Drag rotates the
 * atom / molecule models. Zoom buttons scale every visual.
 */

export function StudyVisual({ kind, caption, family }: { kind: VisualKind; caption: string; family?: StudyFamily }) {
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
        ctx.fillStyle = color === '#f8fafc' || color === '#cbd5e1' ? '#0f172a' : '#fff'
        ctx.font = `bold ${Math.max(10, r * 0.8)}px system-ui`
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
        case 'mixture': {
          const zones: Array<[string, string]> = [
            ['ELEMENT', 'one kind of atom'], ['COMPOUND', 'joined, fixed ratio'], ['MIXTURE', 'simply mixed'],
          ]
          zones.forEach(([lab, note], k) => {
            const ox = cx + (k - 1) * Math.min(200, w * 0.31)
            text(lab, ox, cy - 112, 16, '#f1f5f9', true)
            text(note, ox, cy + 104, 12, '#94a3b8')
            for (let i = 0; i < 6; i++) {
              const gx = ox + ((i % 3) - 1) * 56
              const gy = cy - 52 + Math.floor(i / 3) * 84 + (st.playing ? Math.sin(t * 2 + i + k) * 4 : 0)
              if (k === 0) {
                ball(gx, gy, 20, '#38bdf8', 'O')
              } else if (k === 1) {
                stick(gx, gy, gx - 24, gy + 18, 4); stick(gx, gy, gx + 24, gy + 18, 4)
                ball(gx, gy, 19, '#ef4444', 'O')
                ball(gx - 28, gy + 22, 12, '#f8fafc', 'H'); ball(gx + 28, gy + 22, 12, '#f8fafc', 'H')
              } else {
                ball(gx, gy, 17, i % 2 ? '#f59e0b' : '#22c55e', i % 2 ? 'Na' : 'Cl')
              }
            }
          })
          break
        }
        case 'separation': {
          const fx = cx - Math.min(150, w * 0.23)
          ctx.strokeStyle = 'rgba(226,232,240,0.7)'; ctx.lineWidth = 2.5
          ctx.beginPath(); ctx.moveTo(fx - 95, cy - 118); ctx.lineTo(fx + 95, cy - 118)
          ctx.lineTo(fx + 16, cy - 18); ctx.lineTo(fx + 16, cy + 52); ctx.stroke()
          ctx.beginPath(); ctx.moveTo(fx - 95, cy - 118); ctx.lineTo(fx - 16, cy - 18); ctx.lineTo(fx - 16, cy + 52); ctx.stroke()
          ctx.fillStyle = 'rgba(245,158,11,0.30)'
          ctx.beginPath(); ctx.moveTo(fx - 72, cy - 92); ctx.lineTo(fx + 72, cy - 92)
          ctx.lineTo(fx + 14, cy - 24); ctx.lineTo(fx - 14, cy - 24); ctx.closePath(); ctx.fill()
          for (let i = 0; i < 9; i++) {
            ball(fx - 52 + (i % 5) * 26, cy - 78 + Math.floor(i / 5) * 26, 9, '#d97706')
          }
          text('sand stays', fx, cy - 140, 14, '#fbbf24', true)
          text('filter paper', fx + 118, cy - 70, 12, '#94a3b8')
          const bx = cx + Math.min(170, w * 0.27)
          ctx.strokeStyle = 'rgba(125,211,252,0.7)'
          ctx.strokeRect(bx - 78, cy - 30, 156, 128)
          ctx.fillStyle = 'rgba(56,189,248,0.20)'; ctx.fillRect(bx - 78, cy + 8, 156, 90)
          for (let i = 0; i < 16; i++) {
            const x = bx - 60 + ((i * 37) % 120) + (st.playing ? Math.sin(t * 2 + i) * 4 : 0)
            const y = cy + 26 + ((i * 23) % 58)
            ball(x, y, 6, i % 3 === 0 ? '#f8fafc' : '#7dd3fc')
          }
          if (st.playing) {
            const dy = cy + 58 + ((t * 60) % 44)
            ball(fx, dy, 5, '#7dd3fc')
          }
          text('salt water passes', bx, cy + 122, 14, '#7dd3fc', true)
          text('then evaporate → salt crystals', cx, cy + 152, 13, '#94a3b8')
          break
        }
        case 'table': {
          const cols = 8, rows = MINI_PERIODIC_TABLE.length, cw = Math.min(56, w / 10.5), chh = 44
          const x0 = cx - (cols * cw) / 2, y0 = cy - (rows * chh) / 2 - 6
          for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
            const name = MINI_PERIODIC_TABLE[r]![c]
            if (!name) continue
            const x = x0 + c * cw, y = y0 + r * chh
            ctx.fillStyle = c === 0 ? 'rgba(245,158,11,0.35)' : c === 7 ? 'rgba(167,139,250,0.35)' : c === 6 ? 'rgba(74,222,128,0.30)' : c >= 4 ? 'rgba(56,189,248,0.28)' : 'rgba(34,197,94,0.28)'
            ctx.strokeStyle = 'rgba(226,232,240,0.35)'
            ctx.beginPath(); ctx.roundRect(x + 2, y + 2, cw - 4, chh - 4, 6); ctx.fill(); ctx.stroke()
            text(name, x + cw / 2, y + chh / 2, 15, '#f1f5f9', true)
          }
          MINI_TABLE_GROUP_LABELS.forEach((label, c) => {
            text(label, x0 + c * cw + cw / 2, y0 - 14, 12, '#94a3b8', true)
          })
          text('Groups → (columns)  ·  Periods ↓ (rows)', cx, y0 + rows * chh + 28, 15, '#7dd3fc', true)
          text('Group 1', x0 + cw / 2, y0 - 34, 12, '#fbbf24', true)
          text('17 halogens · 18 noble gases', x0 + 6.9 * cw, y0 - 34, 12, '#c4b5fd', true)
          text('short table: transition metals (groups 3–12) are skipped here', cx, y0 + rows * chh + 50, 12, '#94a3b8')
          break
        }
        case 'arrangement': {
          const els: Array<[string, number[]]> = [
            ['H',[1]],['He',[2]],['Li',[2,1]],['Be',[2,2]],['B',[2,3]],['C',[2,4]],
            ['N',[2,5]],['O',[2,6]],['F',[2,7]],['Ne',[2,8]],['Na',[2,8,1]],['Mg',[2,8,2]],
            ['Al',[2,8,3]],['Si',[2,8,4]],['P',[2,8,5]],['S',[2,8,6]],['Cl',[2,8,7]],['Ar',[2,8,8]],
          ]
          const cw = Math.min(86, (w * 0.92) / 6), chh = 78
          const x0 = cx - cw * 3, y0 = cy - chh * 1.5 - 14
          const shown = st.playing ? Math.min(18, 1 + Math.floor(t * 1.4)) : 18
          els.forEach(([sym, shells], i) => {
            const x = x0 + (i % 6) * cw, y = y0 + Math.floor(i / 6) * chh
            const on = i < shown
            ctx.fillStyle = on ? 'rgba(56,189,248,0.16)' : 'rgba(100,116,139,0.10)'
            ctx.strokeStyle = on ? 'rgba(125,211,252,0.55)' : 'rgba(148,163,184,0.25)'
            ctx.beginPath(); ctx.roundRect(x + 3, y + 3, cw - 6, chh - 6, 9); ctx.fill(); ctx.stroke()
            text(sym, x + cw / 2, y + 22, 17, on ? '#f1f5f9' : '#64748b', true)
            if (on) {
              let dx = x + cw / 2 - (shells.length - 1) * 12
              shells.forEach((n, si) => {
                ball(dx, y + 50, 10, si === shells.length - 1 ? '#f59e0b' : '#38bdf8', String(n))
                dx += 24
              })
            }
          })
          text('orange = outer shell · period = shells · outer electrons show the group pattern', cx, y0 + chh * 3 + 20, 13, '#94a3b8')
          text('halogens: 7 outer → group 17 · noble gases: full shell → group 18', cx, y0 + chh * 3 + 42, 13, '#fbbf24', true)
          break
        }
        case 'elementbox': {
          const bw = Math.min(230, w * 0.42), bh = 230
          const x0 = cx - bw - 30, y0 = cy - bh / 2
          ctx.fillStyle = 'rgba(245,158,11,0.20)'; ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2.5
          ctx.beginPath(); ctx.roundRect(x0, y0, bw, bh, 16); ctx.fill(); ctx.stroke()
          text('11', x0 + 34, y0 + 32, 24, '#fbbf24', true)
          text('Na', x0 + bw / 2, y0 + 108, 72, '#f8fafc', true)
          text('Sodium', x0 + bw / 2, y0 + 168, 22, '#e2e8f0', true)
          text('22.99', x0 + bw / 2, y0 + 202, 19, '#94a3b8', true)
          const lx = cx + 30
          const rows: Array<[string, string, number]> = [
            ['Atomic number 11', '11 protons · 11 electrons', 32],
            ['Symbol Na', 'from Latin natrium', 108],
            ['Name', 'sodium, group 1 metal', 168],
            ['Relative atomic mass', 'average of isotopes', 202],
          ]
          rows.forEach(([a, b, dy]) => {
            stick(x0 + bw + 6, y0 + dy, lx - 8, y0 + dy, 2, 'rgba(125,211,252,0.7)')
            ctx.textAlign = 'left'
            ctx.fillStyle = '#7dd3fc'; ctx.font = 'bold 15px system-ui'; ctx.fillText(a, lx, y0 + dy - 10)
            ctx.fillStyle = '#cbd5e1'; ctx.font = '13px system-ui'; ctx.fillText(b, lx, y0 + dy + 12)
            ctx.textAlign = 'center'
          })
          break
        }
        case 'families': {
          const fams: Array<[string, number, string]> = [
            ['Alkali metals', 6, '#f59e0b'], ['Alkaline earth', 6, '#facc15'],
            ['Transition metals', 38, '#38bdf8'], ['Post-transition', 12, '#22d3ee'],
            ['Metalloids', 6, '#22c55e'], ['Reactive nonmetals', 7, '#a3e635'],
            ['Halogens', 6, '#4ade80'], ['Noble gases', 7, '#a78bfa'],
            ['Lanthanoids', 15, '#f472b6'], ['Actinoids', 15, '#fb7185'],
          ]
          const cw = Math.min(210, w * 0.44), chh = 46
          const x0 = cx - cw - 8, y0 = cy - chh * 2.5
          fams.forEach(([label, count, color], i) => {
            const x = x0 + Math.floor(i / 5) * (cw + 16), y = y0 + (i % 5) * chh
            const pulse = st.playing ? 0.75 + 0.25 * Math.sin(t * 3 + i) : 1
            ctx.globalAlpha = pulse
            ctx.fillStyle = color
            ctx.beginPath(); ctx.roundRect(x, y + 4, cw, chh - 8, 10); ctx.fill()
            ctx.globalAlpha = 1
            ctx.textAlign = 'left'
            ctx.fillStyle = '#0f172a'; ctx.font = 'bold 14px system-ui'
            ctx.fillText(label, x + 14, y + chh / 2)
            ctx.textAlign = 'right'; ctx.font = 'bold 16px system-ui'
            ctx.fillText(String(count), x + cw - 14, y + chh / 2)
            ctx.textAlign = 'center'
          })
          text('6 + 6 + 38 + 12 + 6 + 7 + 6 + 7 + 15 + 15 = 118 elements', cx, y0 + chh * 5 + 24, 14, '#94a3b8', true)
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
        case 'covalent': {
          // v7.52.1 audit fix: a shared pair (two yellow dots) on EVERY
          // bond — 2 in water + 4 in methane = 6 bonds, 6 pairs.
          const sharedPair = (x1: number, y1: number, x2: number, y2: number) => {
            const px = (x1 + x2) / 2, py = (y1 + y2) / 2
            const len = Math.hypot(x2 - x1, y2 - y1) || 1
            const nx = (-(y2 - y1) / len) * 7, ny = ((x2 - x1) / len) * 7
            ball(px + nx, py + ny, 5.5, '#facc15'); ball(px - nx, py - ny, 5.5, '#facc15')
          }
          const dx = Math.min(185, w * 0.29), rot = st.angle
          const ox = cx - dx
          const hx = [ox + Math.cos(rot) * 80, ox + Math.cos(rot + 1.85) * 80]
          const hy = [cy - 16 + Math.sin(rot) * 42, cy - 16 + Math.sin(rot + 1.85) * 42]
          stick(ox, cy - 16, hx[0]!, hy[0]!); stick(ox, cy - 16, hx[1]!, hy[1]!)
          ball(ox, cy - 16, 36, '#ef4444', 'O')
          ball(hx[0]!, hy[0]!, 21, '#f8fafc', 'H'); ball(hx[1]!, hy[1]!, 21, '#f8fafc', 'H')
          sharedPair(ox, cy - 16, hx[0]!, hy[0]!)
          sharedPair(ox, cy - 16, hx[1]!, hy[1]!)
          text('WATER H₂O', ox, cy + 66, 16, '#7dd3fc', true)
          text('each shared pair = 1 bond', ox, cy + 90, 12, '#94a3b8')
          const mx = cx + dx
          const mh: Array<[number, number]> = []
          for (let i = 0; i < 4; i++) {
            const a = rot + (i / 4) * Math.PI * 2
            const x = mx + Math.cos(a) * 76, y = cy - 16 + Math.sin(a) * 48
            mh.push([x, y])
            stick(mx, cy - 16, x, y); ball(x, y, 20, '#f8fafc', 'H')
          }
          ball(mx, cy - 16, 32, '#334155', 'C')
          mh.forEach(([x, y]) => sharedPair(mx, cy - 16, x, y))
          text('METHANE CH₄', mx, cy + 66, 16, '#fbbf24', true)
          text('carbon shares 4 pairs', mx, cy + 90, 12, '#94a3b8')
          break
        }
        case 'reaction': {
          const dx = Math.min(210, w * 0.33)
          ball(cx - dx, cy - 10, 34, '#cbd5e1', 'Mg')
          text('magnesium', cx - dx, cy + 52, 13, '#94a3b8')
          text('+', cx - dx + 72, cy - 10, 26, '#e2e8f0', true)
          ball(cx - dx + 122, cy - 26, 24, '#ef4444', 'O'); ball(cx - dx + 158, cy + 6, 24, '#ef4444', 'O')
          stick(cx - dx + 122, cy - 26, cx - dx + 158, cy + 6, 5)
          text('oxygen O₂', cx - dx + 140, cy + 52, 13, '#94a3b8')
          text('→', cx + 8, cy - 10, 34, '#7dd3fc', true)
          const fx = cx + dx - 66
          if (st.playing) {
            for (let i = 0; i < 14; i++) {
              const a = (i / 14) * Math.PI * 2 + t * 2
              const r = 52 + Math.sin(t * 7 + i * 2.1) * 16
              ball(fx + Math.cos(a) * r, cy - 10 + Math.sin(a) * r * 0.72, 7, i % 2 ? '#facc15' : '#fb923c')
            }
          }
          ball(fx - 30, cy - 10, 30, '#f8fafc', 'Mg'); ball(fx + 34, cy - 10, 30, '#ef4444', 'O')
          stick(fx - 2, cy - 10, fx + 6, cy - 10, 5, '#facc15')
          text('magnesium oxide MgO', fx, cy + 52, 13, '#e2e8f0', true)
          text('2Mg + O₂ → 2MgO · bright flame, new white powder', cx, cy + 104, 15, '#f1f5f9', true)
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
        case 'indicators': {
          const tubes: Array<[string, string, string]> = [
            ['ACID', '#ef4444', 'litmus → red'],
            ['WATER', '#a78bfa', 'litmus stays purple'],
            ['ALKALI', '#3b82f6', 'litmus → blue'],
          ]
          tubes.forEach(([label, color, note], k) => {
            const ox = cx + (k - 1) * Math.min(185, w * 0.29)
            ctx.strokeStyle = 'rgba(226,232,240,0.65)'; ctx.lineWidth = 2.5
            ctx.beginPath(); ctx.roundRect(ox - 44, cy - 118, 88, 208, 14); ctx.stroke()
            const level = st.playing ? Math.sin(t * 2 + k * 2) * 5 : 0
            ctx.fillStyle = color; ctx.globalAlpha = 0.82
            ctx.beginPath(); ctx.roundRect(ox - 38, cy - 34 + level, 76, 118 - level, 10); ctx.fill()
            ctx.globalAlpha = 1
            ctx.fillStyle = color
            ctx.beginPath(); ctx.roundRect(ox - 9, cy - 104, 18, 128, 5); ctx.fill()
            text(label, ox, cy + 116, 16, '#f1f5f9', true)
            text(note, ox, cy + 140, 12, '#94a3b8')
          })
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
          text('NEUTRAL ~7 at 25 °C', cx, cy - 58, 16, '#86efac', true)
          text('ALKALI', x0 + bw * 0.82, cy - 58, 16, '#c4b5fd', true)
          text('lemon ~2 · vinegar ~3 · pure water ~7 · soap ~9 · bleach ~12', cx, cy + 62, 14, '#cbd5e1')
          break
        }
        case 'neutralisation': {
          const dx = Math.min(225, w * 0.35)
          ball(cx - dx, cy - 34, 30, '#facc15', 'H⁺'); ball(cx - dx + 74, cy - 34, 30, '#22c55e', 'Cl⁻')
          text('hydrochloric acid HCl', cx - dx + 37, cy + 24, 13, '#94a3b8')
          text('+', cx - dx + 128, cy - 34, 26, '#e2e8f0', true)
          ball(cx - dx + 182, cy - 34, 30, '#a78bfa', 'Na⁺'); ball(cx - dx + 256, cy - 34, 30, '#38bdf8', 'OH⁻')
          text('sodium hydroxide NaOH', cx - dx + 219, cy + 24, 13, '#94a3b8')
          text('→', cx + 84, cy - 34, 32, '#7dd3fc', true)
          const rx = cx + dx - 34
          const wob = st.playing ? Math.sin(t * 4) * 4 : 0
          ball(rx - 40, cy - 34 + wob, 30, '#38bdf8', 'H₂O')
          ball(rx + 42, cy - 34 - wob, 30, '#f8fafc', 'NaCl')
          text('water + salt', rx, cy + 24, 13, '#e2e8f0', true)
          text('H⁺ + OH⁻ → H₂O · pH moves towards neutral', cx, cy + 76, 16, '#f1f5f9', true)
          break
        }
        case 'salt': {
          const n = 5, gap = Math.min(56, w * 0.11)
          const x0 = cx - gap * 2, y0 = cy - gap * 2 + 6
          for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
            const x = x0 + c * gap + Math.sin(st.angle) * (r - 2) * 7
            const y = y0 + r * gap * 0.86
            if (c < n - 1) stick(x, y, x0 + (c + 1) * gap + Math.sin(st.angle) * (r - 2) * 7, y, 3, 'rgba(148,163,184,0.55)')
            if (r < n - 1) stick(x, y, x0 + c * gap + Math.sin(st.angle) * (r - 1) * 7, y + gap * 0.86, 3, 'rgba(148,163,184,0.55)')
          }
          for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
            const x = x0 + c * gap + Math.sin(st.angle) * (r - 2) * 7
            const y = y0 + r * gap * 0.86
            const na = (r + c) % 2 === 0
            const bob = st.playing ? Math.sin(t * 3 + r + c) * 2 : 0
            ball(x, y + bob, na ? 19 : 23, na ? '#a78bfa' : '#22c55e', na ? 'Na⁺' : 'Cl⁻')
          }
          text('regular lattice · opposite charges attract in every direction', cx, y0 + n * gap * 0.86 + 26, 14, '#94a3b8', true)
          break
        }
        case 'formulaid': {
          const cols: Array<[string, string, string[]]> = [
            ['ACID', '#ef4444', ['HCl', 'HNO₃', 'H₂SO₄', 'CH₃COOH']],
            ['BASE', '#38bdf8', ['NaOH', 'KOH', 'Ca(OH)₂', 'CaO']],
            ['CAREFUL!', '#f59e0b', ['NH₃ base', 'H₂O neutral', 'NaCl neutral', 'CH₄ not acid']],
          ]
          const notes = ['H first · or –COOH end', 'metal + OH · metal oxide', 'formula is a clue — test it']
          cols.forEach(([label, color, formulas], k) => {
            const ox = cx + (k - 1) * Math.min(205, w * 0.32)
            text(label, ox, cy - 128, 17, color, true)
            formulas.forEach((f, i) => {
              const y = cy - 88 + i * 52
              const pulse = st.playing ? 0.85 + 0.15 * Math.sin(t * 3 + i + k * 2) : 1
              ctx.globalAlpha = pulse
              ctx.fillStyle = 'rgba(30,41,59,0.9)'; ctx.strokeStyle = color; ctx.lineWidth = 1.6
              ctx.beginPath(); ctx.roundRect(ox - 82, y - 20, 164, 40, 10); ctx.fill(); ctx.stroke()
              ctx.globalAlpha = 1
              text(f, ox, y, 17, '#f1f5f9', true)
            })
            text(notes[k]!, ox, cy + 136, 12, '#94a3b8')
          })
          break
        }
        case 'methane': {
          // True tetrahedron: 4 H at (1,1,1) (1,-1,-1) (-1,1,-1) (-1,-1,1),
          // rotated by drag angle (+ spin on Play), depth-sorted so the
          // molecule reads as real 3D. Bond angle 109.5°.
          const spin = st.angle + 0.85 + (st.playing ? t * 0.9 : 0)
          const tiltA = st.tilt - 0.45 + 0.62
          const verts: Array<[number, number, number]> = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]]
          const R = Math.min(94, w * 0.16)
          const pts = verts.map(([x, y, z]) => {
            const x1 = x * Math.cos(spin) + z * Math.sin(spin)
            const z1 = -x * Math.sin(spin) + z * Math.cos(spin)
            const y2 = y * Math.cos(tiltA) - z1 * Math.sin(tiltA)
            const z2 = y * Math.sin(tiltA) + z1 * Math.cos(tiltA)
            return { x: cx + x1 * R * 0.82, y: cy - 18 + y2 * R * 0.82, z: z2 }
          })
          const order = pts.map((p, i) => ({ p, i })).sort((a, b) => a.p.z - b.p.z)
          order.forEach(({ p }) => stick(cx, cy - 18, p.x, p.y, 6, p.z < 0 ? '#64748b' : '#cbd5e1'))
          order.forEach(({ p }) => ball(p.x, p.y, p.z < 0 ? 21 : 27, '#f8fafc', 'H'))
          ball(cx, cy - 18, 34, '#334155', 'C')
          text('METHANE CH₄', cx, cy + 118, 19, '#fbbf24', true)
          text('tetrahedron · every H–C–H angle = 109.5°', cx, cy + 144, 13, '#94a3b8')
          break
        }
        case 'methyl': {
          // Methyl –CH3: carbon, 3 H, and one dashed free bond reaching
          // to a ghost partner. Rotates with drag / Play.
          const spin = st.angle + (st.playing ? t * 0.9 : 0)
          const R = Math.min(112, w * 0.19)
          const hs = [0, 1, 2].map((i) => {
            const a = spin + (i / 3) * Math.PI * 2
            return { x: cx - 40 + Math.cos(a) * R, y: cy - 18 + Math.sin(a) * R * 0.62, z: Math.sin(a) }
          })
          hs.forEach((p) => stick(cx - 40, cy - 18, p.x, p.y, 6, p.z < 0 ? '#64748b' : '#cbd5e1'))
          // dashed free bond to the right
          const fx = cx - 40 + R + 62
          ctx.setLineDash([8, 7])
          stick(cx - 40 + 34, cy - 18, fx - 30, cy - 18, 5, '#facc15')
          ctx.setLineDash([])
          const pulse = st.playing ? 26 + Math.sin(t * 4) * 4 : 26
          ctx.strokeStyle = 'rgba(250,204,21,0.85)'; ctx.lineWidth = 2.5
          ctx.beginPath(); ctx.arc(fx, cy - 18, pulse, 0, Math.PI * 2); ctx.stroke()
          text('?', fx, cy - 18, 22, '#facc15', true)
          text('partner', fx, cy + 34, 12, '#94a3b8')
          hs.forEach((p) => ball(p.x, p.y, p.z < 0 ? 21 : 27, '#f8fafc', 'H'))
          ball(cx - 40, cy - 18, 34, '#334155', 'C')
          text('METHYL –CH₃', cx, cy + 118, 19, '#fbbf24', true)
          text('methane minus 1 H · one free bond (dashed)', cx, cy + 144, 13, '#94a3b8')
          break
        }
        case 'alkyl': {
          // Alkyl series: chains grow by one carbon, free bond at the end.
          const rows: Array<[string, string, number]> = [
            ['methyl', '–CH₃', 1], ['ethyl', '–C₂H₅', 2], ['propyl', '–C₃H₇', 3], ['butyl', '–C₄H₉', 4],
          ]
          const gap = Math.min(74, w * 0.12)
          rows.forEach(([name, formula, n], r) => {
            const y = cy - 108 + r * 62
            const x0 = cx - Math.min(215, w * 0.34)
            ctx.textAlign = 'left'
            ctx.fillStyle = '#f1f5f9'; ctx.font = 'bold 15px system-ui'
            ctx.fillText(name, x0, y - 2)
            ctx.fillStyle = '#94a3b8'; ctx.font = '13px system-ui'
            ctx.fillText(formula, x0, y + 18)
            ctx.textAlign = 'center'
            const cx0 = x0 + Math.min(150, w * 0.24)
            for (let i = 0; i < n; i++) {
              const x = cx0 + i * gap
              const yy = y + (i % 2 === 0 ? -10 : 10)
              if (i > 0) stick(cx0 + (i - 1) * gap, y + ((i - 1) % 2 === 0 ? -10 : 10), x, yy, 5)
              const bob = st.playing ? Math.sin(t * 3 + i + r) * 2.5 : 0
              ball(x, yy + bob, 21, '#334155', 'C')
              ball(x, yy - 26 + bob, 10, '#f8fafc', 'H')
              ball(x, yy + 26 + bob, 10, '#f8fafc', 'H')
            }
            const endX = cx0 + (n - 1) * gap
            const endY = y + ((n - 1) % 2 === 0 ? -10 : 10)
            ctx.setLineDash([7, 6])
            stick(endX + 22, endY, endX + 58, endY, 5, '#facc15')
            ctx.setLineDash([])
            ball(endX + 70, endY, 6, '#facc15')
          })
          text('alkyl = alkane − 1 H · CₙH₂ₙ₊₁– · –ane becomes –yl', cx, cy + 152, 14, '#94a3b8', true)
          break
        }
        case 'alkane': {
          // Alkane series: 4 molecules, carbon chain grows by one.
          const mols: Array<[string, string, number]> = [
            ['methane', 'CH₄', 1], ['ethane', 'C₂H₆', 2], ['propane', 'C₃H₈', 3], ['butane', 'C₄H₁₀', 4],
          ]
          mols.forEach(([name, formula, n], k) => {
            const ox = cx + (k - 1.5) * Math.min(168, w * 0.26)
            const gap = 44
            const y0 = cy - ((n - 1) * gap) / 2 - 26
            for (let i = 0; i < n; i++) {
              const x = ox + (i % 2 === 0 ? -16 : 16)
              const y = y0 + i * gap
              if (i > 0) stick(ox + ((i - 1) % 2 === 0 ? -16 : 16), y0 + (i - 1) * gap, x, y, 6)
              const sway = st.playing ? Math.sin(t * 2.4 + i + k * 1.7) * 3 : 0
              ball(x - 38 + sway, y, 13, '#f8fafc', 'H')
              ball(x + 38 + sway, y, 13, '#f8fafc', 'H')
              stick(x, y, x - 30 + sway, y, 4); stick(x, y, x + 30 + sway, y, 4)
              ball(x, y, 22, '#334155', 'C')
            }
            if (n === 1) {
              ball(ox, y0 - 46, 13, '#f8fafc', 'H'); ball(ox, y0 + 46, 13, '#f8fafc', 'H')
            }
            text(name, ox, cy + 104, 15, '#f1f5f9', true)
            text(formula, ox, cy + 128, 14, '#fbbf24', true)
          })
          text('alkanes CₙH₂ₙ₊₂ · gas → liquid → wax as the chain grows', cx, cy + 156, 13, '#94a3b8')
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
