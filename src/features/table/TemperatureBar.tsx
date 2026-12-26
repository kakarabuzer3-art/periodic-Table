import { Flame, Snowflake, Thermometer } from 'lucide-react'
import { memo, useMemo } from 'react'
import type { ElementRecord } from '../../domain/schema.ts'
import { TEMP_PRESETS, phaseAtTemperature } from '../../lib/temperature.ts'
import { HeatDimmer } from './HeatDimmer.tsx'

interface Props {
  elements: readonly ElementRecord[]
  tempK: number
  onChangeTemp: (nextK: number) => void
  rightSlot?: React.ReactNode
  /** Precomputed phase counts (Quantum Table already computes them for its tiles). */
  phaseCounts?: { Solid: number; Liquid: number; Gas: number; Unknown: number }
}

/**
 * Heat Dimmer bar (0 K to 6000 K): scrub temperature and watch solids melt
 * and liquids boil across the periodic table in real time. The dimmer itself
 * (HeatDimmer) owns drag speed and exact setting; this bar adds presets and
 * live phase counts.
 */
export const TemperatureBar = memo(function TemperatureBar({
  elements,
  tempK,
  onChangeTemp,
  rightSlot,
  phaseCounts,
}: Props) {
  const counts = useMemo(() => {
    if (phaseCounts) return phaseCounts
    const out = { Solid: 0, Liquid: 0, Gas: 0, Unknown: 0 }
    for (const el of elements) {
      out[phaseAtTemperature(el, tempK).phase]++
    }
    return out
  }, [elements, tempK, phaseCounts])

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line/60 py-2.5">
      <div className="flex items-center gap-2">
        {tempK < 200 ? (
          <Snowflake size={15} className="text-sky-400" aria-hidden="true" />
        ) : tempK > 900 ? (
          <Flame size={15} className="text-amber-400" aria-hidden="true" />
        ) : (
          <Thermometer size={15} className="text-accent" aria-hidden="true" />
        )}
        <span className="text-xs font-semibold uppercase tracking-wider text-muted">Heat Dimmer</span>
      </div>

      <div className="min-w-0 flex-1 flex-1 sm:max-w-xl">
        <HeatDimmer
          tempK={tempK}
          onChangeTemp={onChangeTemp}
          label="Heat dimmer: simulate temperature in kelvin"
          snapPoints={[298]}
          accentClassName="accent-sky-400"
        />
      </div>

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

      <p className="text-xs text-muted tabular-nums">
        At {tempK.toLocaleString('en-US')} K: <strong className="text-text">{counts.Solid}</strong> solid &middot;{' '}
        <strong className="text-text">{counts.Liquid}</strong> liquid &middot;{' '}
        <strong className="text-text">{counts.Gas}</strong> gas &middot;{' '}
        <strong className="text-text">{counts.Unknown}</strong> unknown
      </p>
      {rightSlot && <div className="flex w-full items-center">{rightSlot}</div>}
    </div>
  )
})
