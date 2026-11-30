import type { ElementRecord } from '../domain/schema.ts'
import { isUnmeasured } from './provenance.ts'

export type SimulatedPhase = 'Solid' | 'Liquid' | 'Gas' | 'Unknown'

export const STANDARD_TEMP_K = 298.15
export const MIN_TEMP_K = 0
export const MAX_TEMP_K = 6000

export const TEMP_PRESETS: readonly { k: number; label: string; context: string }[] = [
  { k: 4, label: '4 K', context: 'Liquid helium' },
  { k: 77, label: '77 K', context: 'Liquid N₂' },
  { k: 298, label: '298 K', context: 'Room (25 °C)' },
  { k: 1000, label: '1,000 K', context: 'Red-hot kiln' },
  { k: 3700, label: '3,700 K', context: 'Carbon arc' },
  { k: 6000, label: '6,000 K', context: 'Solar surface' },
]

export interface SimulatedPhaseReading {
  phase: SimulatedPhase
  /** True when the element's underlying melting/boiling/phase data is predicted or estimated (e.g. Fr, At, Z >= 100). */
  estimated: boolean
  /** True for elements like Carbon and Arsenic that sublime around atmospheric pressure without a normal boiling point. */
  sublimesNote: boolean
}

/**
 * Computes physical state at an arbitrary temperature `tempK` (kelvin) at ~1 atm.
 * At room temperature (~298 K), falls back cleanly to the element's baseline phase record when consistent;
 * away from room temperature, compares `tempK` strictly against `meltingPointK` and `boilingPointK` without inventing missing boundaries.
 */
export function phaseAtTemperature(el: ElementRecord, tempK: number): SimulatedPhaseReading {
  const isRoomTemp = Math.abs(tempK - 298) < 0.5
  if (isRoomTemp) {
    return {
      phase: el.phase ?? 'Unknown',
      estimated: isUnmeasured(el, 'phase'),
      sublimesNote: el.number === 6 || el.number === 33,
    }
  }

  const estimated =
    el.propertiesTheoretical ||
    isUnmeasured(el, 'meltingPoint') ||
    isUnmeasured(el, 'boilingPoint')

  const mp = el.meltingPointK
  const bp = el.boilingPointK

  if (mp !== null && tempK < mp) {
    return { phase: 'Solid', estimated, sublimesNote: false }
  }
  if (bp !== null && tempK >= bp) {
    return { phase: 'Gas', estimated, sublimesNote: false }
  }
  if (mp !== null && bp !== null && tempK >= mp && tempK < bp) {
    return { phase: 'Liquid', estimated, sublimesNote: false }
  }
  // Elements with melting/triple-point temperature but missing boiling point (e.g., C, As, Fm..Lr)
  if (mp !== null && bp === null && tempK >= mp) {
    if (el.number === 6 || el.number === 33) {
      return { phase: 'Gas', estimated, sublimesNote: true }
    }
    return { phase: 'Unknown', estimated: true, sublimesNote: false }
  }
  // Elements with boiling point only (e.g., Og estimated bp=350 K, mp=null)
  if (mp === null && bp !== null && tempK >= bp) {
    return { phase: 'Gas', estimated, sublimesNote: false }
  }
  return { phase: 'Unknown', estimated, sublimesNote: false }
}

export function kelvinToCelsiusRounded(k: number): number {
  return Math.round(k - 273.15)
}
