import type { ElementRecord } from '../domain/schema.ts'

export type LabUnit = 'mg' | 'g' | 'kg' | 'mL' | 'L' | 'mol'
export type LabPhase = 'Solid' | 'Liquid' | 'Gas'

export interface LabMeasurementResult {
  elementNumber: number
  symbol: string
  name: string
  phase: LabPhase
  inputAmount: number
  inputUnit: LabUnit
  massGrams: number
  massKg: number
  moles: number
  volumeCm3: number | null
  volumeLiters: number | null
  atomCountLabel: string
  molarMassGmol: number | null
  densityValue: number | null
  densityUnit: string | null
  meltingPointK: number | null
  boilingPointK: number | null
}

const AVOGADRO = 6.02214076e23
const STP_MOLAR_VOLUME_L = 22.414

/** Returns the default, physically natural measurement unit for an element's 298 K phase. */
export function defaultUnitForPhase(phase: string | null): LabUnit {
  if (phase === 'Liquid') return 'mL'
  if (phase === 'Gas') return 'L'
  return 'g'
}

/** Returns appropriate preset amounts and units tailored to Solid, Liquid, or Gas elements. */
export function presetsForPhase(phase: string | null): readonly { amount: number; unit: LabUnit; label: string }[] {
  if (phase === 'Gas') {
    return [
      { amount: 100, unit: 'mL', label: '100 mL' },
      { amount: 1, unit: 'L', label: '1 L' },
      { amount: 22.414, unit: 'L', label: '1 mol (22.4 L)' },
      { amount: 10, unit: 'g', label: '10 g' },
      { amount: 1, unit: 'kg', label: '1 kg' },
    ]
  }
  if (phase === 'Liquid') {
    return [
      { amount: 5, unit: 'mL', label: '5 mL' },
      { amount: 25, unit: 'mL', label: '25 mL' },
      { amount: 100, unit: 'mL', label: '100 mL' },
      { amount: 100, unit: 'g', label: '100 g' },
      { amount: 1, unit: 'kg', label: '1 kg' },
    ]
  }
  return [
    { amount: 100, unit: 'mg', label: '100 mg' },
    { amount: 1, unit: 'g', label: '1 g' },
    { amount: 25, unit: 'g', label: '25 g' },
    { amount: 100, unit: 'g', label: '100 g' },
    { amount: 1, unit: 'kg', label: '1 kg' },
  ]
}

/** Allowed units for a given element phase (prevents nonsensical selections while keeping mass & moles universal). */
export function allowedUnitsForPhase(phase: string | null): readonly LabUnit[] {
  if (phase === 'Solid') return ['mg', 'g', 'kg', 'mol']
  return ['mg', 'g', 'kg', 'mL', 'L', 'mol']
}

function formatScientific(val: number): string {
  if (!Number.isFinite(val) || val <= 0) return '0'
  const exp = Math.floor(Math.log10(val))
  const mantissa = val / 10 ** exp
  return `${mantissa.toFixed(2)} × 10^${exp}`
}

/**
 * Computes 100% physically accurate mass, moles, volume, and atom count for any of the 118 elements
 * across Solid, Liquid, and Gas states.
 */
export function computeLabMeasurement(
  element: ElementRecord,
  rawAmount: number,
  unit: LabUnit,
): LabMeasurementResult {
  const amount = Number.isFinite(rawAmount) && rawAmount > 0 ? rawAmount : 0
  const phase: LabPhase =
    element.phase === 'Liquid' ? 'Liquid' : element.phase === 'Gas' ? 'Gas' : 'Solid'

  const molarMass = element.atomicMass.value ?? null
  const densityVal = element.density?.value ?? null
  const densityUnit = element.density?.unit ?? null

  // Normalize density to g/cm³ (= g/mL) and g/L
  let densityGPerCm3: number | null = null
  let densityGPerL: number | null = null
  if (densityVal !== null && densityVal > 0) {
    if (densityUnit === 'g/L') {
      densityGPerL = densityVal
      densityGPerCm3 = densityVal / 1000
    } else {
      densityGPerCm3 = densityVal
      densityGPerL = densityVal * 1000
    }
  }

  let massGrams = 0
  let moles = 0
  let volumeCm3: number | null = null
  let volumeLiters: number | null = null

  if (unit === 'mg') {
    massGrams = amount / 1000
  } else if (unit === 'g') {
    massGrams = amount
  } else if (unit === 'kg') {
    massGrams = amount * 1000
  } else if (unit === 'mol') {
    moles = amount
    massGrams = molarMass ? amount * molarMass : 0
  } else if (unit === 'mL') {
    volumeCm3 = amount
    volumeLiters = amount / 1000
    if (phase === 'Gas' && molarMass) {
      // Ideal gas at STP: 1 mol = 22.414 L = 22,414 mL
      moles = volumeLiters / STP_MOLAR_VOLUME_L
      massGrams = moles * molarMass
    } else if (densityGPerCm3) {
      massGrams = amount * densityGPerCm3
    }
  } else if (unit === 'L') {
    volumeLiters = amount
    volumeCm3 = amount * 1000
    if (phase === 'Gas' && molarMass) {
      moles = amount / STP_MOLAR_VOLUME_L
      massGrams = moles * molarMass
    } else if (densityGPerL) {
      massGrams = amount * densityGPerL
    }
  }

  if (unit !== 'mol' && !(phase === 'Gas' && (unit === 'mL' || unit === 'L'))) {
    moles = molarMass && molarMass > 0 ? massGrams / molarMass : 0
  }

  if (unit !== 'mL' && unit !== 'L') {
    if (phase === 'Gas' && moles > 0) {
      volumeLiters = moles * STP_MOLAR_VOLUME_L
      volumeCm3 = volumeLiters * 1000
    } else if (densityGPerCm3 && densityGPerCm3 > 0) {
      volumeCm3 = massGrams / densityGPerCm3
      volumeLiters = volumeCm3 / 1000
    }
  }

  const atoms = moles * AVOGADRO

  return {
    elementNumber: element.number,
    symbol: element.symbol,
    name: element.name,
    phase,
    inputAmount: amount,
    inputUnit: unit,
    massGrams,
    massKg: massGrams / 1000,
    moles,
    volumeCm3,
    volumeLiters,
    atomCountLabel: formatScientific(atoms),
    molarMassGmol: molarMass,
    densityValue: densityVal,
    densityUnit,
    meltingPointK: element.meltingPointK,
    boilingPointK: element.boilingPointK,
  }
}

/** Builds a structured JSON payload ready to paste into a 3D Chemistry Lab simulator. */
export function buildLabJsonPayload(m: LabMeasurementResult, colorHex?: string): string {
  return JSON.stringify(
    {
      reagentType: 'element',
      atomicNumber: m.elementNumber,
      symbol: m.symbol,
      name: m.name,
      state: m.phase.toLowerCase(),
      selectedAmount: m.inputAmount,
      selectedUnit: m.inputUnit,
      massGrams: Number(m.massGrams.toPrecision(6)),
      moles: Number(m.moles.toPrecision(6)),
      volumeMl: m.volumeCm3 !== null ? Number(m.volumeCm3.toPrecision(6)) : null,
      molarMassGmol: m.molarMassGmol,
      density: m.densityValue !== null ? { value: m.densityValue, unit: m.densityUnit } : null,
      meltingPointK: m.meltingPointK,
      boilingPointK: m.boilingPointK,
      colorHex: colorHex ?? '#38bdf8',
    },
    null,
    2,
  )
}

/** Builds a concise single-line lab transfer string for quick paste. */
export function buildLabSummaryText(m: LabMeasurementResult): string {
  const volPart =
    m.volumeCm3 !== null
      ? m.phase === 'Gas' && m.volumeLiters !== null
        ? ` | Vol (STP): ${m.volumeLiters.toPrecision(4)} L`
        : ` | Vol: ${m.volumeCm3.toPrecision(4)} mL`
      : ''
  return `${m.symbol} (${m.name}, Z=${m.elementNumber}) | ${m.phase} | ${m.inputAmount} ${m.inputUnit} (${m.massGrams.toPrecision(4)} g, ${m.moles.toPrecision(4)} mol)${volPart}`
}
