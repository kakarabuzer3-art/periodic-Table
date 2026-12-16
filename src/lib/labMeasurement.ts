import type { ElementRecord } from '../domain/schema.ts'
import { phaseAtTemperature, STANDARD_TEMP_K } from './temperature.ts'

export type LabUnit = 'mg' | 'g' | 'kg' | 't' | 'mL' | 'L' | 'm3' | 'mol'
export type LabPhase = 'Solid' | 'Liquid' | 'Gas' | 'Unknown'

export interface LabMeasurementOptions {
  /** Temperature the element is measured at, kelvin. Default room temperature 298.15 K. */
  temperatureK?: number
  /** Pressure for a gas, atmospheres. Default 1 atm. */
  pressureAtm?: number
}

export interface LabMeasurementResult {
  elementNumber: number
  symbol: string
  name: string
  /** Phase at the selected temperature (not just the 298 K room phase). */
  phase: LabPhase
  /** Phase at room temperature, for comparison in the UI and payload. */
  roomPhase: LabPhase
  phaseEstimated: boolean
  sublimesNote: boolean
  temperatureK: number
  temperatureC: number
  pressureAtm: number
  inputAmount: number
  inputUnit: LabUnit
  massGrams: number
  massKg: number
  /** False when mass cannot be derived honestly (e.g. volume of a condensed gas, no liquid density in dataset). */
  massKnown: boolean
  moles: number
  volumeCm3: number | null
  volumeLiters: number | null
  atomCountLabel: string
  molarMassGmol: number | null
  densityValue: number | null
  densityUnit: string | null
  /** Density that applies to the measured phase: reference density for solid/liquid, ideal-gas density for gas. */
  phaseDensityGPerL: number | null
  /** Gas only: litres one mole occupies at the selected temperature and pressure. */
  molarVolumeLiters: number | null
  meltingPointK: number | null
  boilingPointK: number | null
  /** Plain-English "how this phase is measured in a real lab" line. */
  measureHow: string
  /** Short name of the maths used, shown so the number is never magic. */
  method: string
}

const AVOGADRO = 6.02214076e23
/** Ideal-gas constant, L·atm/(mol·K). */
const GAS_CONSTANT_L_ATM = 0.082057

/** Default, physically natural measurement unit for a phase: solid by mass, liquid by volume, gas by volume. */
export function defaultUnitForPhase(phase: string | null): LabUnit {
  if (phase === 'Liquid') return 'mL'
  if (phase === 'Gas') return 'L'
  return 'g'
}

export function defaultAmountForPhase(phase: string | null): number {
  return phase === 'Gas' ? 1 : 10
}

/** Quick preset amounts, different for each phase because each phase is measured differently. */
export function presetsForPhase(phase: string | null): readonly { amount: number; unit: LabUnit; label: string }[] {
  if (phase === 'Gas') {
    return [
      { amount: 100, unit: 'mL', label: '100 mL' },
      { amount: 1, unit: 'L', label: '1 L' },
      { amount: 10, unit: 'L', label: '10 L' },
      { amount: 1, unit: 'mol', label: '1 mol' },
      { amount: 10, unit: 'g', label: '10 g' },
      { amount: 1, unit: 'kg', label: '1 kg' },
    ]
  }
  if (phase === 'Liquid') {
    return [
      { amount: 5, unit: 'mL', label: '5 mL' },
      { amount: 25, unit: 'mL', label: '25 mL' },
      { amount: 100, unit: 'mL', label: '100 mL' },
      { amount: 1, unit: 'L', label: '1 L' },
      { amount: 100, unit: 'g', label: '100 g' },
      { amount: 1, unit: 'kg', label: '1 kg' },
    ]
  }
  return [
    { amount: 100, unit: 'mg', label: '100 mg' },
    { amount: 1, unit: 'g', label: '1 g' },
    { amount: 10, unit: 'g', label: '10 g' },
    { amount: 100, unit: 'g', label: '100 g' },
    { amount: 1, unit: 'kg', label: '1 kg' },
    { amount: 1, unit: 't', label: '1 t' },
  ]
}

/**
 * Units offered for a phase. Solid is weighed (mg/g/kg/t) — a solid has no fixed
 * measuring-cylinder volume. Liquid is poured (mL/L) and can also be weighed.
 * Gas fills its container, so volume only means something with temperature +
 * pressure; mass and moles stay available for all three.
 */
export function allowedUnitsForPhase(phase: string | null): readonly LabUnit[] {
  if (phase === 'Solid') return ['mg', 'g', 'kg', 't', 'mol']
  if (phase === 'Liquid') return ['mL', 'L', 'm3', 'mg', 'g', 'kg', 't', 'mol']
  if (phase === 'Gas') return ['mL', 'L', 'm3', 'mg', 'g', 'kg', 'mol']
  return ['mg', 'g', 'kg', 't', 'mL', 'L', 'mol']
}

export function measureHowForPhase(phase: LabPhase): string {
  if (phase === 'Solid') return 'Solid is weighed on a balance — milligrams, grams, kilograms or tonnes. Volume comes from density.'
  if (phase === 'Liquid') return 'Liquid is poured and read in a measuring cylinder — millilitres or litres. Mass comes from density.'
  if (phase === 'Gas') return 'Gas fills its container — litres at this temperature and pressure (ideal gas, V = nRT/P).'
  return 'Melting/boiling data is missing for this element, so the phase at this temperature is honestly Unknown. Mass and moles still work.'
}

function formatScientific(val: number): string {
  if (!Number.isFinite(val) || val <= 0) return '0'
  const exp = Math.floor(Math.log10(val))
  const mantissa = val / 10 ** exp
  return `${mantissa.toFixed(2)} × 10^${exp}`
}

/**
 * Phase-aware lab measurement. The phase is worked out at the selected
 * temperature (heat the Quantum Table and a solid melts, then boils), and the
 * maths follows the phase: solid/liquid volume from reference density, gas
 * volume from the ideal-gas law at the selected temperature and pressure.
 * Where the dataset has no honest density for the phase (e.g. oxygen cooled
 * to a liquid), mass/volume are reported as unknown instead of invented.
 */
export function computeLabMeasurement(
  element: ElementRecord,
  rawAmount: number,
  unit: LabUnit,
  options: LabMeasurementOptions = {},
): LabMeasurementResult {
  const amount = Number.isFinite(rawAmount) && rawAmount > 0 ? rawAmount : 0
  const temperatureK =
    Number.isFinite(options.temperatureK) && (options.temperatureK ?? 0) > 0
      ? (options.temperatureK as number)
      : STANDARD_TEMP_K
  const pressureAtm =
    Number.isFinite(options.pressureAtm) && (options.pressureAtm ?? 0) > 0
      ? (options.pressureAtm as number)
      : 1

  const reading = phaseAtTemperature(element, temperatureK)
  const phase: LabPhase = reading.phase
  const roomPhase: LabPhase =
    element.phase === 'Liquid' ? 'Liquid' : element.phase === 'Gas' ? 'Gas' : element.phase === 'Solid' ? 'Solid' : 'Unknown'

  const molarMass = element.atomicMass.value ?? null
  const densityVal = element.density?.value ?? null
  const densityUnit = element.density?.unit ?? null

  // Reference density in g/cm3 is only honest for a condensed (solid/liquid)
  // phase. A gas density in g/L must never be used as a liquid density.
  const condensedDensityGPerCm3 =
    densityVal !== null && densityVal > 0 && densityUnit !== 'g/L' ? densityVal : null

  const molarVolumeLiters = phase === 'Gas' ? (GAS_CONSTANT_L_ATM * temperatureK) / pressureAtm : null
  const phaseDensityGPerL =
    phase === 'Gas'
      ? molarMass && molarVolumeLiters
        ? molarMass / molarVolumeLiters
        : null
      : condensedDensityGPerCm3
        ? condensedDensityGPerCm3 * 1000
        : null

  let massGrams = 0
  let massKnown = true
  let moles = 0
  let volumeCm3: number | null = null
  let volumeLiters: number | null = null

  const volumeInputLiters =
    unit === 'mL' ? amount / 1000 : unit === 'L' ? amount : unit === 'm3' ? amount * 1000 : null

  if (unit === 'mg') massGrams = amount / 1000
  else if (unit === 'g') massGrams = amount
  else if (unit === 'kg') massGrams = amount * 1000
  else if (unit === 't') massGrams = amount * 1_000_000
  else if (unit === 'mol') {
    moles = amount
    massGrams = molarMass ? amount * molarMass : 0
    massKnown = molarMass !== null
  } else if (volumeInputLiters !== null) {
    volumeLiters = volumeInputLiters
    volumeCm3 = volumeInputLiters * 1000
    if (phase === 'Gas' && molarMass && molarVolumeLiters) {
      moles = volumeLiters / molarVolumeLiters
      massGrams = moles * molarMass
    } else if (condensedDensityGPerCm3) {
      massGrams = volumeCm3 * condensedDensityGPerCm3
    } else {
      // e.g. liquid oxygen: dataset density is the gas density, so a litre of
      // the liquid has no honest mass here. Say so instead of inventing one.
      massKnown = false
    }
  }

  if (unit !== 'mol' && !(phase === 'Gas' && volumeInputLiters !== null)) {
    moles = massKnown && molarMass && molarMass > 0 ? massGrams / molarMass : 0
  }

  if (volumeInputLiters === null) {
    if (phase === 'Gas' && moles > 0 && molarVolumeLiters) {
      volumeLiters = moles * molarVolumeLiters
      volumeCm3 = volumeLiters * 1000
    } else if (condensedDensityGPerCm3 && massKnown) {
      volumeCm3 = massGrams / condensedDensityGPerCm3
      volumeLiters = volumeCm3 / 1000
    }
  }

  const method =
    phase === 'Gas'
      ? `Ideal gas V = nRT/P at ${Math.round(temperatureK)} K, ${pressureAtm} atm`
      : condensedDensityGPerCm3
        ? phase === roomPhase
          ? 'Reference density ρ from dataset'
          : 'Reference density ρ (approx. — density changes with temperature)'
        : 'Molar mass only — no honest density for this phase in dataset'

  return {
    elementNumber: element.number,
    symbol: element.symbol,
    name: element.name,
    phase,
    roomPhase,
    phaseEstimated: reading.estimated,
    sublimesNote: reading.sublimesNote,
    temperatureK,
    temperatureC: temperatureK - 273.15,
    pressureAtm,
    inputAmount: amount,
    inputUnit: unit,
    massGrams,
    massKg: massGrams / 1000,
    massKnown,
    moles,
    volumeCm3,
    volumeLiters,
    atomCountLabel: formatScientific(moles * AVOGADRO),
    molarMassGmol: molarMass,
    densityValue: densityVal,
    densityUnit,
    phaseDensityGPerL,
    molarVolumeLiters,
    meltingPointK: element.meltingPointK,
    boilingPointK: element.boilingPointK,
    measureHow: measureHowForPhase(phase),
    method,
  }
}

/**
 * Structured JSON payload ready to paste/drop into the 3D Chemistry Lab.
 * Backward compatible with v1 fields, plus temperature, pressure and the
 * phase at that temperature so the Lab receives the element as measured.
 */
export function buildLabJsonPayload(m: LabMeasurementResult, colorHex?: string): string {
  return JSON.stringify(
    {
      schemaVersion: 2,
      reagentType: 'element',
      atomicNumber: m.elementNumber,
      symbol: m.symbol,
      name: m.name,
      state: m.phase.toLowerCase(),
      roomState: m.roomPhase.toLowerCase(),
      phaseEstimated: m.phaseEstimated,
      sublimes: m.sublimesNote,
      temperatureK: Number(m.temperatureK.toPrecision(6)),
      temperatureC: Number(m.temperatureC.toPrecision(6)),
      pressureAtm: m.pressureAtm,
      selectedAmount: m.inputAmount,
      selectedUnit: m.inputUnit,
      massGrams: m.massKnown ? Number(m.massGrams.toPrecision(6)) : null,
      moles: Number(m.moles.toPrecision(6)),
      volumeMl: m.volumeCm3 !== null ? Number(m.volumeCm3.toPrecision(6)) : null,
      volumeLiters: m.volumeLiters !== null ? Number(m.volumeLiters.toPrecision(6)) : null,
      molarVolumeLiters: m.molarVolumeLiters !== null ? Number(m.molarVolumeLiters.toPrecision(6)) : null,
      molarMassGmol: m.molarMassGmol,
      density: m.densityValue !== null ? { value: m.densityValue, unit: m.densityUnit } : null,
      phaseDensityGPerL:
        m.phaseDensityGPerL !== null ? Number(m.phaseDensityGPerL.toPrecision(6)) : null,
      meltingPointK: m.meltingPointK,
      boilingPointK: m.boilingPointK,
      method: m.method,
      dropAs: `${m.phase.toLowerCase()} reagent`,
      colorHex: colorHex ?? '#38bdf8',
    },
    null,
    2,
  )
}

/** Concise single-line lab transfer string for quick paste. */
export function buildLabSummaryText(m: LabMeasurementResult): string {
  const volPart =
    m.volumeLiters !== null
      ? m.phase === 'Gas' || m.volumeLiters >= 1
        ? ` | Vol: ${m.volumeLiters.toPrecision(4)} L`
        : ` | Vol: ${(m.volumeCm3 ?? 0).toPrecision(4)} mL`
      : ''
  const massPart = m.massKnown ? `${m.massGrams.toPrecision(4)} g, ` : 'mass unknown, '
  return `${m.symbol} (${m.name}, Z=${m.elementNumber}) | ${m.phase} at ${Math.round(m.temperatureK)} K | ${m.inputAmount} ${m.inputUnit} (${massPart}${m.moles.toPrecision(4)} mol)${volPart}`
}
