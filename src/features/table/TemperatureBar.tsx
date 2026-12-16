import { Flame, Snowflake, Thermometer } from 'lucide-react'
import { useId, useMemo } from 'react'
import type { ElementRecord } from '../../domain/schema.ts'
import {
  MAX_TEMP_K,
  MIN_TEMP_K,
  TEMP_PRESETS,
  kelvinToCelsiusRounded,
  phaseAtTemperature,
} from '../../lib/temperature.ts'

interface Props {
  elements: readonly ElementRecord[]
  tempK: number
  onChangeTemp: (nextK: number) => void
  rightSlot?: React.ReactNode
}

/**
 * Interactive temperature simulator (0 K to 6000 K).
 * Lets learners scrub temperature and watch solids melt and liquids boil across the periodic table in real time.
 */
export function TemperatureBar({ elements, tempK, onChangeTemp, rightSlot }: Props) {
  const sliderId = useId()

  const counts = useMemo(() => {
    const out = { Solid: 0, Liquid: 0, Gas: 0, Unknown: 0 }
    for (const el of elements) {
      out[phaseAtTemperature(el, tempK).phase]++
    }
    return out
  }, [elements, tempK])

  const tempC = kelvinToCelsiusRounded(tempK)
  // Log-scale slider: a linear 0-6000 K slider gives radon (liquid only
  // 202-211 K) a 1-2 px liquid band. Log spacing makes low temperatures
  // fine and high temperatures still reachable; the number box is exact.
  const sliderPos = Math.round((10000 * Math.log(tempK + 1)) / Math.log(MAX_TEMP_K + 1))
  const tempFromSlider = (pos: number) =>
    Math.min(MAX_TEMP_K, Math.max(MIN_TEMP_K, Math.round(Math.exp((pos / 10000) * Math.log(MAX_TEMP_K + 1)) - 1)))

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line/60 pt-2.5">
      <div className="flex items-center gap-2">
        {tempK < 200 ? (
          <Snowflake size={15} className="text-sky-400" aria-hidden="true" />
        ) : tempK > 900 ? (
          <Flame size={15} className="text-amber-400" aria-hidden="true" />
        ) : (
          <Thermometer size={15} className="text-accent" aria-hidden="true" />
        )}
        <label htmlFor={sliderId} className="text-xs font-semibold uppercase tracking-wider text-muted">
          Simulate temperature
        </label>
        <span className="inline-flex items-center gap-1 rounded border border-line bg-ink/60 px-2 py-0.5 font-mono text-xs font-semibold text-text tabular-nums">
          <input
            type="number"
            min={MIN_TEMP_K}
            max={MAX_TEMP_K}
            step={1}
            value={tempK}
            aria-label="Temperature in kelvin"
            onChange={(e) => {
              const v = Number(e.target.value)
              if (Number.isFinite(v)) onChangeTemp(Math.min(MAX_TEMP_K, Math.max(MIN_TEMP_K, Math.round(v))))
            }}
            className="w-16 bg-transparent text-right font-mono text-xs font-bold focus:outline-none"
          />
          K ({tempC >= 0 ? `+${tempC.toLocaleString('en-US')}` : tempC.toLocaleString('en-US')} &deg;C)
        </span>
      </div>

      <input
        id={sliderId}
        type="range"
        min={0}
        max={10000}
        step={1}
        value={sliderPos}
        onChange={(e) => onChangeTemp(tempFromSlider(Number(e.target.value)))}
        aria-valuetext={`${tempK} kelvin (${tempC} degrees Celsius)`}
        className="h-10 w-full max-w-[14rem] cursor-pointer accent-sky-400 sm:w-52"
      />

      <div role="group" aria-label="Temperature presets" className="flex flex-wrap gap-1.5">
        {TEMP_PRESETS.map((preset) => {
          const active = tempK === preset.k
          return (
            <button
              key={preset.k}
              type="button"
              aria-pressed={active}
              title={preset.context}
              onClick={() => onChangeTemp(preset.k)}
              className={`min-h-10 rounded-lg border px-2.5 font-mono text-xs transition ${
                active
                  ? 'border-accent bg-panel-2 font-semibold text-text'
                  : 'border-line bg-panel text-muted hover:border-text hover:text-text'
              }`}
            >
              {preset.label}
            </button>
          )
        })}
      </div>

      {(
        <p className="text-xs text-muted tabular-nums">
          At {tempK.toLocaleString('en-US')} K: <strong className="text-text">{counts.Solid}</strong> solid &middot;{' '}
          <strong className="text-text">{counts.Liquid}</strong> liquid &middot;{' '}
          <strong className="text-text">{counts.Gas}</strong> gas &middot;{' '}
          <strong className="text-text">{counts.Unknown}</strong> unknown
        </p>
      )}
      {rightSlot && <div className="ml-auto flex items-center">{rightSlot}</div>}
    </div>
  )
}
