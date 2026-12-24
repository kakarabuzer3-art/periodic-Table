import { useEffect, useRef, useState } from 'react'
import { kelvinToCelsiusRounded, MAX_TEMP_K, MIN_TEMP_K } from '../../lib/temperature.ts'

/**
 * Heat Dimmer — the temperature slider, rebuilt for speed and exact setting.
 *
 * Why the old slider felt slow and hard to set:
 * 1. Every drag tick re-rendered the whole table/modal and rewrote the URL.
 * 2. The thumb position was derived back from the rounded temperature, so it
 *    fought the pointer (log-scale round-trip jitter).
 * 3. The number box committed on every keystroke: clearing it jumped to 0 K,
 *    typing 2000 passed through 2 K, 20 K, 200 K and flipped phases.
 *
 * This dimmer keeps the thumb in local state while dragging (instant),
 * commits to the parent at most once per animation frame and only when the
 * integer kelvin value actually changes, snaps to real melt/boil points,
 * and the number box commits on Enter/blur only.
 */

const SLIDER_STEPS = 10000

/**
 * Piecewise scale (Abuzer, 2026-12-19): the old log scale gave the left side
 * more than half the track (0-100 K) and squeezed 4000-6000 K into ~5%, so
 * high temperatures could not be set by dragging. These segments give every
 * range usable width: 0-100 K still ~1 px per kelvin on a normal track,
 * while 4000-6000 K gets 11% instead of 5%.
 */
export const HEAT_SCALE_POINTS: readonly (readonly [number, number])[] = [
  [0, 0],
  [100, 0.18],
  [300, 0.36],
  [1000, 0.58],
  [2000, 0.74],
  [4000, 0.89],
  [6000, 1],
]

export function tempToSliderPos(tempK: number): number {
  const t = Math.min(MAX_TEMP_K, Math.max(MIN_TEMP_K, tempK))
  for (let i = 1; i < HEAT_SCALE_POINTS.length; i++) {
    const [t1, f1] = HEAT_SCALE_POINTS[i]!
    if (t <= t1) {
      const [t0, f0] = HEAT_SCALE_POINTS[i - 1]!
      return Math.round(SLIDER_STEPS * (f0 + ((t - t0) / (t1 - t0)) * (f1 - f0)))
    }
  }
  return SLIDER_STEPS
}

export function sliderPosToTemp(pos: number): number {
  const f = Math.min(1, Math.max(0, pos / SLIDER_STEPS))
  for (let i = 1; i < HEAT_SCALE_POINTS.length; i++) {
    const [t1, f1] = HEAT_SCALE_POINTS[i]!
    if (f <= f1) {
      const [t0, f0] = HEAT_SCALE_POINTS[i - 1]!
      const t = Math.round(t0 + ((f - f0) / (f1 - f0)) * (t1 - t0))
      return Math.min(MAX_TEMP_K, Math.max(MIN_TEMP_K, t))
    }
  }
  return MAX_TEMP_K
}

interface Props {
  tempK: number
  onChangeTemp: (nextK: number) => void
  label: string
  /** Real temperatures to snap to while dragging (melt / boil / sublime / room). */
  snapPoints?: readonly number[]
  showFineButtons?: boolean
  accentClassName?: string
}

export function HeatDimmer({
  tempK,
  onChangeTemp,
  label,
  snapPoints = [],
  showFineButtons = false,
  accentClassName = 'accent-amber-400',
}: Props) {
  const [dragPos, setDragPos] = useState<number | null>(null)
  const [text, setText] = useState<string | null>(null)
  const rafRef = useRef<number | null>(null)
  const pendingRef = useRef<number | null>(null)
  const lastCommitAtRef = useRef(0)
  const lastCommittedRef = useRef(tempK)

  useEffect(() => {
    lastCommittedRef.current = tempK
  }, [tempK])

  useEffect(
    () => () => {
      if (rafRef.current !== null) window.clearTimeout(rafRef.current)
      delete document.documentElement.dataset.scrubbing
    },
    [],
  )

  const commit = (nextK: number) => {
    const clamped = Math.min(MAX_TEMP_K, Math.max(MIN_TEMP_K, Math.round(nextK)))
    if (clamped === lastCommittedRef.current) return
    lastCommittedRef.current = clamped
    onChangeTemp(clamped)
  }

  // Scrub commits are throttled to ~12/sec (v7.45.0): committing every frame
  // re-rendered all 118 tiles and the thumb felt like it was hanging. The
  // thumb and number stay local/instant; the table follows in smooth steps
  // and the exact final value commits on release (flush below).
  const commitThrottled = (nextK: number) => {
    pendingRef.current = nextK
    if (rafRef.current !== null) return
    const wait = Math.max(0, 80 - (performance.now() - lastCommitAtRef.current))
    rafRef.current = window.setTimeout(() => {
      rafRef.current = null
      lastCommitAtRef.current = performance.now()
      if (pendingRef.current !== null) commit(pendingRef.current)
      pendingRef.current = null
    }, wait)
  }

  const flush = () => {
    if (rafRef.current !== null) window.clearTimeout(rafRef.current)
    rafRef.current = null
    if (pendingRef.current !== null) commit(pendingRef.current)
    pendingRef.current = null
    lastCommitAtRef.current = performance.now()
    delete document.documentElement.dataset.scrubbing
    setDragPos(null)
  }

  const snap = (temp: number): number => {
    for (const point of snapPoints) {
      if (Math.abs(temp - point) <= 3) return Math.round(point)
    }
    return temp
  }

  const shownTemp = dragPos !== null ? snap(sliderPosToTemp(dragPos)) : tempK
  const shownPos = dragPos ?? tempToSliderPos(tempK)

  const commitText = () => {
    if (text === null) return
    const value = Number(text)
    if (text.trim() !== '' && Number.isFinite(value)) commit(value)
    setText(null)
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <div className="min-w-52 flex-1 px-1">
      <input
        type="range"
        min={0}
        max={SLIDER_STEPS}
        step={1}
        value={shownPos}
        onChange={(ev) => {
          const pos = Number(ev.target.value)
          document.documentElement.dataset.scrubbing = 'true'
          setDragPos(pos)
          commitThrottled(snap(sliderPosToTemp(pos)))
        }}
        onPointerUp={flush}
        onPointerCancel={flush}
        onBlur={flush}
        onKeyUp={flush}
        aria-label={label}
        aria-valuetext={`${shownTemp} kelvin (${kelvinToCelsiusRounded(shownTemp)} degrees Celsius)`}
        className={`block h-8 w-full cursor-pointer ${accentClassName}`}
      />
      {/* Tick labels sit inside the thumb travel (px-1 above) and the end
          labels align to the edges instead of overflowing under the number
          box (Abuzer screenshot: 6000 crowded the box, 0 hung off the left). */}
      <div className="relative mx-2 mt-0.5 h-4 font-mono text-[0.62rem] leading-none text-muted" aria-hidden="true">
        {HEAT_SCALE_POINTS.filter(([t]) => t !== 4000).map(([t, f], i, shown) => (
          <span
            key={t}
            className={`absolute top-0 ${i === 0 ? '' : i === shown.length - 1 ? '-translate-x-full' : '-translate-x-1/2'}`}
            style={{ left: `${f * 100}%` }}
          >
            {t}
          </span>
        ))}
      </div>
      </div>
      <label className="flex flex-none items-center gap-1 font-mono text-xs font-bold text-text">
        <input
          type="number"
          min={MIN_TEMP_K}
          max={MAX_TEMP_K}
          step={1}
          value={text ?? String(shownTemp)}
          aria-label="Exact temperature in kelvin (type, then press Enter)"
          onChange={(ev) => setText(ev.target.value)}
          onBlur={commitText}
          onKeyDown={(ev) => {
            if (ev.key === 'Enter') {
              ev.preventDefault()
              commitText()
              ;(ev.target as HTMLInputElement).blur()
            } else if (ev.key === 'Escape') {
              ev.preventDefault()
              ev.stopPropagation()
              setText(null)
              ;(ev.target as HTMLInputElement).blur()
            }
          }}
          className="h-9 w-20 rounded-lg border border-line bg-panel px-2 text-right font-mono text-sm font-bold focus:border-accent focus:outline-none"
        />
        K
        <span className="font-normal text-muted">({kelvinToCelsiusRounded(shownTemp)} °C)</span>
      </label>
      {showFineButtons && (
        <div className="flex flex-none flex-wrap gap-1" role="group" aria-label="Fine temperature adjust">
          {[-100, -10, -1, 1, 10, 100].map((delta) => (
            <button
              key={delta}
              type="button"
              onClick={() => commit(tempK + delta)}
              aria-label={`Temperature ${delta > 0 ? 'plus' : 'minus'} ${Math.abs(delta)} kelvin`}
              className="min-h-8 rounded-md border border-line px-1.5 font-mono text-[0.68rem] font-semibold text-muted hover:border-accent hover:text-accent"
            >
              {delta > 0 ? `+${delta}` : delta}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
