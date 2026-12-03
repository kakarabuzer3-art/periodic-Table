import { useEffect, useRef } from 'react'
import type { AnimationModel } from '../../lib/reactionLab.ts'

interface Props {
  model: AnimationModel
  playing: boolean
  /** 0.5 = slow, 1 = normal, 2 = fast. */
  speed: number
  reducedMotion: boolean
  /** Accessible text description of what the canvas shows. */
  label: string
}

const W = 640
const H = 280
const DONOR_X = 170
const ACCEPTOR_X = 470
const CY = 140

/**
 * Live bonding animation — Canvas 2D, no Three.js, no React state per frame.
 *
 * Performance rules (this is why v3 is fast, not slow):
 * - All animation state lives in refs. requestAnimationFrame draws
 *   straight to the canvas; React never re-renders on a frame.
 * - One rAF loop, cancelled on unmount / when the model changes.
 * - When paused, or when prefers-reduced-motion is on, we draw one
 *   static final frame and stop — no loop at all.
 * - Only transform-like drawing (positions, opacity) changes per frame;
 *   there is no layout, no DOM, and no 118-tile re-render.
 */
export function BondCanvas({ model, playing, speed, reducedMotion, label }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const modelRef = useRef(model)
  const playingRef = useRef(playing)
  const speedRef = useRef(speed)
  const reducedRef = useRef(reducedMotion)
  modelRef.current = model
  playingRef.current = playing
  speedRef.current = speed
  reducedRef.current = reducedMotion

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = W * dpr
    canvas.height = H * dpr
    ctx.scale(dpr, dpr)

    let raf = 0
    let start: number | null = null
    let stopped = false

    const drawAtom = (x: number, symbol: string, valence: number, color: string, charge: string, showCharge: boolean) => {
      // Nucleus
      ctx.beginPath()
      ctx.arc(x, CY, 46, 0, Math.PI * 2)
      ctx.fillStyle = '#0e1626'
      ctx.fill()
      ctx.lineWidth = 2
      ctx.strokeStyle = color
      ctx.stroke()
      // Outer shell
      ctx.beginPath()
      ctx.arc(x, CY, 62, 0, Math.PI * 2)
      ctx.setLineDash([4, 6])
      ctx.strokeStyle = 'rgba(158, 176, 201, 0.55)'
      ctx.lineWidth = 1.5
      ctx.stroke()
      ctx.setLineDash([])
      // Valence dots on the shell
      for (let i = 0; i < valence; i++) {
        const a = (i / Math.max(1, valence)) * Math.PI * 2 - Math.PI / 2
        const dx = x + Math.cos(a) * 62
        const dy = CY + Math.sin(a) * 62
        ctx.beginPath()
        ctx.arc(dx, dy, 5, 0, Math.PI * 2)
        ctx.fillStyle = '#38bdf8'
        ctx.fill()
      }
      // Symbol + charge
      ctx.fillStyle = '#eef3fb'
      ctx.font = '800 26px ui-sans-serif, system-ui, sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(symbol, x, CY - 4)
      if (showCharge && charge) {
        ctx.fillStyle = color
        ctx.font = '800 15px ui-sans-serif, system-ui, sans-serif'
        ctx.fillText(charge, x + 34, CY - 26)
      }
    }

    const draw = (t: number) => {
      const m = modelRef.current
      ctx.clearRect(0, 0, W, H)
      if (!m.donor || !m.acceptor) {
        ctx.fillStyle = '#9eb0c9'
        ctx.font = '500 15px ui-sans-serif, system-ui, sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText(m.caption, W / 2, CY)
        return
      }
      const done = m.kind === 'ionic' ? t >= 1 : t >= 0.5
      drawAtom(DONOR_X, m.donor.symbol, m.donor.valence, m.donor.color, m.donor.chargeAfter, m.kind === 'ionic' && done)
      drawAtom(ACCEPTOR_X, m.acceptor.symbol, m.acceptor.valence, m.acceptor.color, m.acceptor.chargeAfter, m.kind === 'ionic' && done)

      if (m.kind === 'ionic') {
        // One electron flies donor -> acceptor along a gentle arc.
        const p = Math.min(1, t)
        const x = DONOR_X + (ACCEPTOR_X - DONOR_X) * p
        const y = CY - Math.sin(p * Math.PI) * 52
        ctx.beginPath()
        ctx.arc(x, y, 8, 0, Math.PI * 2)
        ctx.fillStyle = '#38bdf8'
        ctx.fill()
        ctx.lineWidth = 2
        ctx.strokeStyle = '#eef3fb'
        ctx.stroke()
        ctx.fillStyle = '#eef3fb'
        ctx.font = '800 11px ui-sans-serif, system-ui, sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText('e−', x, y)
        if (done) {
          ctx.fillStyle = '#fbbf24'
          ctx.font = '700 13px ui-sans-serif, system-ui, sans-serif'
          ctx.fillText('opposite charges attract', W / 2, H - 18)
        }
      } else if (m.kind === 'covalent') {
        // One shared pair pulses in the middle, orbiting slowly.
        const pulse = 1 + 0.18 * Math.sin(t * Math.PI * 4)
        for (const off of [-11, 11]) {
          ctx.beginPath()
          ctx.arc(W / 2 + off, CY + Math.sin(t * Math.PI * 2) * 4, 7 * pulse, 0, Math.PI * 2)
          ctx.fillStyle = '#38bdf8'
          ctx.fill()
          ctx.lineWidth = 2
          ctx.strokeStyle = '#eef3fb'
          ctx.stroke()
        }
        ctx.fillStyle = '#9eb0c9'
        ctx.font = '500 13px ui-sans-serif, system-ui, sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText('shared pair — nobody owns it alone', W / 2, H - 18)
      } else if (m.kind === 'metallic') {
        // Sea dots drift left to right and wrap around.
        for (let i = 0; i < 8; i++) {
          const x = ((DONOR_X + 40 + i * 52 + t * 60) % (ACCEPTOR_X - DONOR_X - 40)) + DONOR_X + 20
          const y = CY - 28 + ((i * 23) % 56)
          ctx.beginPath()
          ctx.arc(x, y, 5, 0, Math.PI * 2)
          ctx.fillStyle = 'rgba(56, 189, 248, 0.85)'
          ctx.fill()
        }
        ctx.fillStyle = '#9eb0c9'
        ctx.font = '500 13px ui-sans-serif, system-ui, sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText('electron sea — shared by all metal atoms', W / 2, H - 18)
      } else {
        // inert / multi / single: still frame, no movement.
        ctx.fillStyle = '#9eb0c9'
        ctx.font = '500 13px ui-sans-serif, system-ui, sans-serif'
        ctx.textAlign = 'center'
        ctx.fillText('no electron movement here', W / 2, H - 18)
      }
    }

    const frame = (ts: number) => {
      if (stopped) return
      if (start === null) start = ts
      // One full transfer takes ~2.4 s at speed 1; loop it.
      const elapsed = ((ts - start) / 2400) * speedRef.current
      const t = elapsed % 1
      draw(t)
      if (playingRef.current && !reducedRef.current) {
        raf = requestAnimationFrame(frame)
      }
    }

    if (playing && !reducedMotion) {
      raf = requestAnimationFrame(frame)
    } else {
      // Static final frame: ionic finished, covalent pair in the middle.
      draw(1)
    }
    return () => {
      stopped = true
      cancelAnimationFrame(raf)
    }
  }, [model, playing, speed, reducedMotion])

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={label}
      className="h-auto w-full rounded-xl border border-line bg-ink"
      style={{ aspectRatio: `${W} / ${H}` }}
    />
  )
}
