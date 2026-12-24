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

/**
 * Sublimation points at 1 atm for the two elements whose dataset
 * "melting point" is a high-pressure triple point, not a 1 atm melt:
 * arsenic sublimes rapidly at 887 K (triple point 1,090 K, ~36 atm);
 * graphite sublimes at about 3,900 K (triple point far above 1 atm).
 * Values are approximate and labelled as such in the UI.
 */
export const SUBLIMATION_POINT_K: Readonly<Record<number, number>> = {
  6: 3900, // Carbon (graphite), approx.
  33: 887, // Arsenic
}

export interface SimulatedPhaseReading {
  phase: SimulatedPhase
  /** True when the underlying melting/boiling/phase data is predicted or estimated. */
  estimated: boolean
  /** True for Carbon/Arsenic: solid turns straight to gas at 1 atm. */
  sublimesNote: boolean
  /** Sublimation point at 1 atm for C/As, else null. */
  sublimationPointK: number | null
  /** Boiling point adjusted to the selected pressure (Trouton estimate), else the 1 atm value. */
  boilingPointAtPressureK: number | null
  /** True when boilingPointAtPressureK is a pressure estimate, not measured data. */
  boilingEstimated: boolean
}

const GAS_CONSTANT_J = 8.314462618

/**
 * Estimate the boiling point at another pressure with Clausius–Clapeyron and
 * Trouton's rule (ΔHvap ≈ 88 J/mol·K × Tb). This is an estimate for teaching,
 * not measured data; it ignores the critical point, so very high pressures
 * are flagged estimated and the UI warns instead of pretending precision.
 */
export function boilingPointAtPressure(boilingPointK: number, pressureAtm: number): number {
  if (!(pressureAtm > 0) || Math.abs(pressureAtm - 1) < 1e-9) return boilingPointK
  const deltaHvap = 88 * boilingPointK
  const invT = 1 / boilingPointK - (GAS_CONSTANT_J * Math.log(pressureAtm)) / deltaHvap
  if (!(invT > 0)) return boilingPointK
  return 1 / invT
}

/**
 * Physical state at a temperature and pressure.
 * - One continuous rule at every temperature (no room-temperature fallback,
 *   which made francium flip Liquid→Solid→Liquid around 298 K).
 * - Carbon/arsenic sublime at their 1 atm sublimation point.
 * - Boiling point moves with pressure (Trouton estimate, labelled).
 * - Missing melting/boiling data stays honestly Unknown at every
 *   temperature instead of "Solid at room, Unknown 1 K later".
 */
export function phaseAtTemperature(
  el: ElementRecord,
  tempK: number,
  pressureAtm = 1,
): SimulatedPhaseReading {
  const estimated =
    el.propertiesTheoretical ||
    isUnmeasured(el, 'phase') ||
    isUnmeasured(el, 'meltingPoint') ||
    isUnmeasured(el, 'boilingPoint')
  const sublimationPointK = SUBLIMATION_POINT_K[el.number] ?? null
  const mp = el.meltingPointK
  const bp = el.boilingPointK
  const bpAtP = bp !== null ? boilingPointAtPressure(bp, pressureAtm) : null
  const base = {
    estimated,
    sublimesNote: sublimationPointK !== null,
    sublimationPointK,
    boilingPointAtPressureK: bpAtP,
    boilingEstimated: bp !== null && Math.abs(pressureAtP(pressureAtm) - 1) > 1e-9,
  }

  if (sublimationPointK !== null && pressureAtm <= 1.5) {
    return { ...base, phase: tempK >= sublimationPointK ? 'Gas' : 'Solid' }
  }
  // Helium never solidifies at 1 atm, even at 0 K (needs ~25 atm):
  // below its boiling point it is liquid (superfluid below ~2.17 K).
  if (el.number === 2 && pressureAtm < 25) {
    return { ...base, phase: bpAtP !== null && tempK >= bpAtP ? 'Gas' : 'Liquid' }
  }
  // Very low pressure: boiling point can drop below melting point, so
  // above it the element is gas (sublimation), not solid.
  if (bpAtP !== null && mp !== null && bpAtP < mp && tempK >= bpAtP) return { ...base, phase: 'Gas' }
  if (mp !== null && tempK < mp) return { ...base, phase: 'Solid' }
  if (bpAtP !== null && tempK >= bpAtP) return { ...base, phase: 'Gas' }
  if (mp !== null && bpAtP !== null && tempK >= mp && tempK < bpAtP) {
    return { ...base, phase: 'Liquid' }
  }
  // Melting point known, boiling unknown (Fm–Lr): above melting is Unknown.
  // Boiling known, melting unknown (Og): below boiling is Unknown.
  // Neither known (Db–Rg): Unknown everywhere, honestly.
  return { ...base, phase: 'Unknown', estimated: true }
}

function pressureAtP(p: number): number {
  return Number.isFinite(p) && p > 0 ? p : 1
}

export function kelvinToCelsiusRounded(k: number): number {
  return Math.round(k - 273.15)
}
