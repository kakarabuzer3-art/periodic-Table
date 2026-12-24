import type { ElementRecord } from '../domain/schema.ts'
import { phaseAtTemperature, STANDARD_TEMP_K, type SimulatedPhase } from './temperature.ts'

export type LabPhase = SimulatedPhase
export type LabUnit = 'mg' | 'g' | 'kg' | 't' | 'mL' | 'cm3' | 'L' | 'm3' | 'mol'

export const LAB_UNIT_LABELS: Record<LabUnit, string> = {
  mg: 'mg',
  g: 'g',
  kg: 'kg',
  t: 'tonne',
  mL: 'mL',
  cm3: 'cm³',
  L: 'L',
  m3: 'm³',
  mol: 'mol',
}

const MASS_UNITS: readonly LabUnit[] = ['mg', 'g', 'kg', 't']
const VOLUME_UNITS: readonly LabUnit[] = ['mL', 'cm3', 'L', 'm3']

export function isMassUnit(unit: LabUnit): boolean {
  return MASS_UNITS.includes(unit)
}
export function isVolumeUnit(unit: LabUnit): boolean {
  return VOLUME_UNITS.includes(unit)
}

/**
 * Elements whose gas particle is a two-atom molecule. Measuring O2 gas with
 * the atomic mass of O (15.999) gives half the real mass; the particle is
 * O2 (31.998 g/mol). Br2/I2 vapour is diatomic too.
 */
export const DIATOMIC_GAS_SYMBOLS: ReadonlySet<string> = new Set([
  'H', 'N', 'O', 'F', 'Cl', 'Br', 'I',
])

export interface LabMeasurementOptions {
  temperatureK?: number
  pressureAtm?: number
}

export interface LabMeasurement {
  element: ElementRecord
  phase: SimulatedPhase
  roomPhase: SimulatedPhase
  phaseEstimated: boolean
  sublimes: boolean
  sublimationPointK: number | null
  boilingPointAtPressureK: number | null
  boilingEstimated: boolean
  temperatureK: number
  pressureAtm: number
  pressureValid: boolean
  amount: number
  unit: LabUnit
  /** False when amount/pressure is outside the honest input range. Copy must be blocked. */
  valid: boolean
  validationError: string | null
  /** Gas particle, e.g. "O₂" for oxygen gas; the plain symbol otherwise. */
  particleFormula: string
  atomsPerParticle: number
  /** g per mole of particles (O2 = 31.998), the mass a gas measure uses. */
  particleMolarMass: number
  massGrams: number
  massKnown: boolean
  /** True when mass/volume came from a reference density at a different phase/temperature. */
  densityApprox: boolean
  /** Moles of atoms. */
  moles: number
  /** Moles of particles (molecules for diatomic gas, atoms otherwise). */
  molesParticles: number
  volumeLiters: number | null
  volumeKnown: boolean
  molarVolumeLiters: number | null
  phaseDensityGPerL: number | null
  atomCountLabel: string
  atomCount: number
  method: string
  measureHow: string
  hazardNote: string | null
  // Compatibility aliases used by the Quantum modal / older payload readers.
  sublimesNote: boolean
  volumeCm3: number | null
  massKg: number
  molarMassGmol: number
  meltingPointK: number | null
  boilingPointK: number | null
}

const AVOGADRO = 6.02214076e23
const GAS_CONSTANT_L_ATM = 0.082057
export const MAX_AMOUNT = 1e9
export const MIN_PRESSURE_ATM = 0.001
export const MAX_PRESSURE_ATM = 100

const MASS_TO_GRAMS: Partial<Record<LabUnit, number>> = { mg: 0.001, g: 1, kg: 1000, t: 1_000_000 }
const VOLUME_TO_LITERS: Partial<Record<LabUnit, number>> = { mL: 0.001, cm3: 0.001, L: 1, m3: 1000 }

/**
 * Same unit set in every known phase, so nothing is missing in one phase and
 * present in another; the default unit and presets carry the phase guidance.
 * Unknown phase offers mass/moles only — a volume of an unknown phase cannot
 * be turned into a mass honestly.
 */
export function allowedUnitsForPhase(phase: SimulatedPhase): LabUnit[] {
  if (phase === 'Unknown') return ['mg', 'g', 'kg', 't', 'mol']
  return ['mg', 'g', 'kg', 't', 'mL', 'cm3', 'L', 'm3', 'mol']
}

export function defaultUnitForPhase(phase: SimulatedPhase): LabUnit {
  if (phase === 'Liquid') return 'mL'
  if (phase === 'Gas') return 'L'
  return 'g'
}

export function defaultAmountForPhase(phase: SimulatedPhase): number {
  if (phase === 'Liquid') return 100
  if (phase === 'Gas') return 1
  return 10
}

export function presetsForPhase(
  phase: SimulatedPhase,
  element?: ElementRecord,
): { amount: number; unit: LabUnit; label: string }[] {
  const restricted = element !== undefined && (element.noStableIsotope || element.propertiesTheoretical)
  if (restricted) {
    // No tonne presets for radioactive / synthetic elements nobody can weigh out.
    return [
      { amount: 1, unit: 'mg', label: '1 mg' },
      { amount: 100, unit: 'mg', label: '100 mg' },
      { amount: 1, unit: 'g', label: '1 g' },
    ]
  }
  switch (phase) {
    case 'Liquid':
      return [
        { amount: 5, unit: 'mL', label: '5 mL' },
        { amount: 25, unit: 'mL', label: '25 mL' },
        { amount: 100, unit: 'mL', label: '100 mL' },
        { amount: 1, unit: 'L', label: '1 L' },
        { amount: 100, unit: 'g', label: '100 g' },
        { amount: 1, unit: 'kg', label: '1 kg' },
      ]
    case 'Gas':
      return [
        { amount: 100, unit: 'mL', label: '100 mL' },
        { amount: 1, unit: 'L', label: '1 L' },
        { amount: 10, unit: 'L', label: '10 L' },
        { amount: 1, unit: 'mol', label: '1 mol' },
        { amount: 10, unit: 'g', label: '10 g' },
        { amount: 1, unit: 'kg', label: '1 kg' },
      ]
    case 'Unknown':
      return [
        { amount: 100, unit: 'mg', label: '100 mg' },
        { amount: 1, unit: 'g', label: '1 g' },
        { amount: 10, unit: 'g', label: '10 g' },
        { amount: 1, unit: 'mol', label: '1 mol' },
      ]
    default:
      return [
        { amount: 100, unit: 'mg', label: '100 mg' },
        { amount: 1, unit: 'g', label: '1 g' },
        { amount: 10, unit: 'g', label: '10 g' },
        { amount: 100, unit: 'g', label: '100 g' },
        { amount: 1, unit: 'kg', label: '1 kg' },
        { amount: 1, unit: 't', label: '1 tonne' },
      ]
  }
}

const TOXIC_SYMBOLS = new Set(['Be', 'F', 'Cl', 'Br', 'As', 'Cd', 'Hg', 'Tl', 'Pb', 'Os'])
const REACTIVE_SYMBOLS = new Set(['Li', 'Na', 'K', 'Rb', 'Cs', 'Fr', 'Ca', 'Sr', 'Ba'])

export function hazardNoteFor(element: ElementRecord, phase: SimulatedPhase): string | null {
  const notes: string[] = []
  if (element.noStableIsotope) notes.push('radioactive — every isotope decays; trained people and regulatory controls only')
  if (TOXIC_SYMBOLS.has(element.symbol)) notes.push('toxic — do not breathe, touch or ingest')
  if (REACTIVE_SYMBOLS.has(element.symbol)) {
    notes.push(['Na', 'K', 'Rb', 'Cs'].includes(element.symbol)
      ? 'reacts violently with water/air'
      : element.symbol === 'Fr'
        ? 'radioactive; bulk behaviour with water/air is not known'
        : 'reacts with water and releases flammable hydrogen')
  }
  if (phase === 'Gas' && element.symbol !== 'O') notes.push('gas can displace air and suffocate in a closed space')
  if (notes.length === 0) return null
  return `Safety: ${element.name} is ${notes.join('; ')}. This is a measurement model, not a handling instruction.`
}

function referenceDensityGPerL(element: ElementRecord): number | null {
  if (!element.density) return null
  return element.density.unit === 'g/cm3' ? element.density.value * 1000 : element.density.value
}

function formatAtoms(atoms: number): string {
  if (!Number.isFinite(atoms) || atoms <= 0) return '0'
  if (atoms < 1000) return atoms.toPrecision(3)
  const exp = Math.floor(Math.log10(atoms))
  const mantissa = atoms / 10 ** exp
  return `${mantissa.toFixed(2)} × 10^${exp}`
}

function trimNumber(n: number): string {
  return Number(n.toPrecision(6)).toString()
}

export function computeLabMeasurement(
  element: ElementRecord,
  amount: number,
  unit: LabUnit,
  options: LabMeasurementOptions = {},
): LabMeasurement {
  const temperatureK =
    Number.isFinite(options.temperatureK) && (options.temperatureK ?? -1) >= 0
      ? (options.temperatureK as number)
      : STANDARD_TEMP_K
  const rawPressure = options.pressureAtm ?? 1
  const pressureValid =
    Number.isFinite(rawPressure) && rawPressure >= MIN_PRESSURE_ATM && rawPressure <= MAX_PRESSURE_ATM
  const pressureAtm = pressureValid ? rawPressure : 1

  const reading = phaseAtTemperature(element, temperatureK, pressureAtm)
  const phase = reading.phase
  const roomPhase = phaseAtTemperature(element, STANDARD_TEMP_K).phase

  // Diatomic elements are two-atom molecules in every phase (liquid Br2,
  // solid I2, liquid O2), not only as gas.
  const diatomic = DIATOMIC_GAS_SYMBOLS.has(element.symbol)
  const atomsPerParticle = diatomic ? 2 : 1
  const particleFormula = diatomic ? `${element.symbol}₂` : element.symbol
  const atomicMass = element.atomicMass.value
  const particleMolarMass = atomicMass * atomsPerParticle

  const amountValid = Number.isFinite(amount) && amount > 0 && amount <= MAX_AMOUNT
  const safeAmount = amountValid ? amount : 0

  const refDensity = referenceDensityGPerL(element)
  // A gas-density reference (g/L) cannot weigh a liquid/solid, and a condensed
  // density cannot weigh a gas. Condensed density reused after melting/freezing
  // is approximate because density changes with temperature.
  const densityMatchesPhase =
    refDensity !== null &&
    ((phase === 'Gas' && element.density?.unit === 'g/L') ||
      ((phase === 'Solid' || phase === 'Liquid') && element.density?.unit === 'g/cm3'))
  const densityApprox =
    densityMatchesPhase && phase !== 'Gas' && phase !== roomPhase

  const molarVolumeLiters =
    phase === 'Gas' ? (GAS_CONSTANT_L_ATM * Math.max(temperatureK, 0.01)) / pressureAtm : null

  let massGrams = 0
  let massKnown = true
  let volumeLiters: number | null = null
  let volumeKnown = true
  let molesParticles = 0

  if (isMassUnit(unit)) {
    massGrams = safeAmount * (MASS_TO_GRAMS[unit] ?? 1)
    molesParticles = massGrams / particleMolarMass
    if (phase === 'Gas' && molarVolumeLiters !== null) {
      volumeLiters = molesParticles * molarVolumeLiters
    } else if (densityMatchesPhase && refDensity) {
      volumeLiters = massGrams / refDensity
    } else {
      volumeKnown = false
    }
  } else if (unit === 'mol') {
    molesParticles = safeAmount
    massGrams = molesParticles * particleMolarMass
    if (phase === 'Gas' && molarVolumeLiters !== null) {
      volumeLiters = molesParticles * molarVolumeLiters
    } else if (densityMatchesPhase && refDensity) {
      volumeLiters = massGrams / refDensity
    } else {
      volumeKnown = false
    }
  } else {
    volumeLiters = safeAmount * (VOLUME_TO_LITERS[unit] ?? 1)
    if (phase === 'Gas' && molarVolumeLiters !== null && molarVolumeLiters > 0) {
      molesParticles = volumeLiters / molarVolumeLiters
      massGrams = molesParticles * particleMolarMass
    } else if (densityMatchesPhase && refDensity) {
      massGrams = volumeLiters * refDensity
      molesParticles = massGrams / particleMolarMass
    } else {
      massKnown = false
      massGrams = 0
      molesParticles = 0
    }
  }

  const moles = molesParticles * atomsPerParticle
  const atomCount = moles * AVOGADRO
  const phaseDensityGPerL =
    phase === 'Gas' && molarVolumeLiters
      ? particleMolarMass / molarVolumeLiters
      : densityMatchesPhase
        ? refDensity
        : null

  let validationError: string | null = null
  if (!amountValid) {
    validationError =
      amount <= 0 || !Number.isFinite(amount)
        ? 'Amount must be greater than 0.'
        : `Amount is too large — keep it at or below ${MAX_AMOUNT.toLocaleString('en-US')} ${LAB_UNIT_LABELS[unit]}.`
  } else if (!pressureValid) {
    validationError = `Pressure must be between ${MIN_PRESSURE_ATM} and ${MAX_PRESSURE_ATM} atm.`
  } else if (!Number.isFinite(massGrams) || !Number.isFinite(moles)) {
    validationError = 'That amount is too large to measure honestly.'
  }

  let method: string
  if (phase === 'Gas') {
    method = `Ideal gas V = nRT/P at ${Math.round(temperatureK)} K, ${trimNumber(pressureAtm)} atm${diatomic ? ` · particle ${particleFormula}` : ''}`
  } else if (!massKnown || !volumeKnown) {
    method = 'Molar mass only — no honest density for this phase in dataset'
  } else if (densityApprox) {
    method = 'Reference density ρ (approx. — density changes with temperature)'
  } else {
    method = 'Reference density ρ from dataset'
  }

  const measureHow =
    phase === 'Solid'
      ? 'Solid: weigh it on a balance in mg / g / kg / tonne.'
      : phase === 'Liquid'
        ? 'Liquid: pour it into a measuring cylinder and read mL / L, or weigh it in g / kg.'
        : phase === 'Gas'
          ? `Gas: measure its volume in litres at this temperature and pressure${diatomic ? `; the particle is ${particleFormula}, so 1 mol weighs ${trimNumber(particleMolarMass)} g` : ''}.`
          : 'Phase unknown at this heat: only mass and moles are honest — no volume conversion.'

  return {
    element,
    phase,
    roomPhase,
    phaseEstimated: reading.estimated,
    sublimes: reading.sublimesNote,
    sublimationPointK: reading.sublimationPointK,
    boilingPointAtPressureK: reading.boilingPointAtPressureK,
    boilingEstimated: reading.boilingEstimated,
    temperatureK,
    pressureAtm,
    pressureValid,
    amount: safeAmount,
    unit,
    valid: validationError === null,
    validationError,
    particleFormula,
    atomsPerParticle,
    particleMolarMass,
    massGrams,
    massKnown,
    densityApprox,
    moles,
    molesParticles,
    volumeLiters,
    volumeKnown,
    molarVolumeLiters,
    phaseDensityGPerL,
    atomCountLabel: formatAtoms(atomCount),
    atomCount,
    method,
    measureHow,
    hazardNote: hazardNoteFor(element, phase),
    sublimesNote: reading.sublimesNote,
    volumeCm3: volumeKnown && volumeLiters !== null ? volumeLiters * 1000 : null,
    massKg: massGrams / 1000,
    molarMassGmol: atomicMass,
    meltingPointK: element.meltingPointK,
    boilingPointK: element.boilingPointK,
  }
}

/**
 * Convert the current sample to another unit without changing the sample:
 * 10 g switched to kg becomes 0.01 kg, not 10 kg. Null when the conversion
 * needs a density/volume that is honestly unknown.
 */
export function convertAmount(m: LabMeasurement, toUnit: LabUnit): number | null {
  if (toUnit === m.unit) return m.amount
  if (isMassUnit(toUnit)) {
    if (!m.massKnown) return null
    return m.massGrams / (MASS_TO_GRAMS[toUnit] ?? 1)
  }
  if (toUnit === 'mol') {
    if (!m.massKnown && m.molesParticles <= 0) return null
    return m.molesParticles
  }
  if (!m.volumeKnown || m.volumeLiters === null) return null
  return m.volumeLiters / (VOLUME_TO_LITERS[toUnit] ?? 1)
}

/**
 * When heat crosses a phase boundary, keep the SAME sample: express its mass
 * (or moles, if mass is unknown) in the new phase's default unit instead of
 * resetting to a default amount that silently changes the mass.
 */
export function amountForPhaseChange(
  current: LabMeasurement,
  nextTemperatureK: number,
  pressureAtm: number,
): { amount: number; unit: LabUnit } {
  const nextPhase = phaseAtTemperature(current.element, nextTemperatureK, pressureAtm).phase
  const unit = defaultUnitForPhase(nextPhase)
  if (current.massKnown && current.massGrams > 0) {
    const probe = computeLabMeasurement(current.element, current.massGrams, 'g', {
      temperatureK: nextTemperatureK,
      pressureAtm,
    })
    const converted = convertAmount(probe, unit)
    if (converted !== null && Number.isFinite(converted) && converted > 0) {
      return { amount: Number(converted.toPrecision(6)), unit }
    }
  }
  if (current.molesParticles > 0) {
    const probe = computeLabMeasurement(current.element, current.molesParticles, 'mol', {
      temperatureK: nextTemperatureK,
      pressureAtm,
    })
    const converted = convertAmount(probe, unit)
    if (converted !== null && Number.isFinite(converted) && converted > 0) {
      return { amount: Number(converted.toPrecision(6)), unit }
    }
  }
  return { amount: defaultAmountForPhase(nextPhase), unit }
}

export function buildLabSummaryText(m: LabMeasurement): string {
  const el = m.element
  const lines = [
    `${el.symbol} (${el.name}, Z=${el.number}) — ${m.particleFormula} ${m.phase}${m.phaseEstimated ? ' (estimated)' : ''} at ${Math.round(m.temperatureK)} K (${Math.round(m.temperatureK - 273.15)} °C), ${trimNumber(m.pressureAtm)} atm`,
    `Selected: ${trimNumber(m.amount)} ${LAB_UNIT_LABELS[m.unit]}`,
    m.massKnown ? `Mass: ${trimNumber(m.massGrams)} g` : 'Mass: unknown for this phase',
    `Moles of atoms: ${trimNumber(m.moles)} mol · Atoms: ${m.atomCountLabel}`,
  ]
  if (m.atomsPerParticle > 1) {
    lines.push(`Moles of ${m.particleFormula} particles: ${trimNumber(m.molesParticles)} mol`)
  }
  if (m.volumeKnown && m.volumeLiters !== null) {
    lines.push(`Volume: ${trimNumber(m.volumeLiters)} L${m.densityApprox ? ' (approx.)' : ''}`)
  }
  lines.push(`Method: ${m.method}`)
  if (m.hazardNote) lines.push(m.hazardNote)
  return lines.join('\n')
}

export function buildLabJsonPayload(m: LabMeasurement, colorHex?: string): string {
  const el = m.element
  return JSON.stringify(
    {
      schemaVersion: 3,
      element: el.name,
      symbol: el.symbol,
      atomicNumber: el.number,
      particleFormula: m.particleFormula,
      atomsPerParticle: m.atomsPerParticle,
      state: m.phase.toLowerCase(),
      roomState: m.roomPhase.toLowerCase(),
      colorHex: colorHex ?? null,
      phaseEstimated: m.phaseEstimated,
      sublimes: m.sublimes,
      temperatureK: m.temperatureK,
      temperatureC: m.temperatureK - 273.15,
      pressureAtm: m.pressureAtm,
      selectedAmount: m.amount,
      selectedUnit: m.unit,
      valid: m.valid,
      massGrams: m.massKnown ? m.massGrams : null,
      massKg: m.massKnown ? m.massGrams / 1000 : null,
      massApprox: m.densityApprox,
      moles: m.moles,
      molesParticles: m.molesParticles,
      atomCount: m.atomCount,
      volumeLiters: m.volumeKnown ? m.volumeLiters : null,
      volumeMl: m.volumeKnown && m.volumeLiters !== null ? m.volumeLiters * 1000 : null,
      molarVolumeLiters: m.molarVolumeLiters,
      phaseDensityGPerL: m.phaseDensityGPerL,
      densityApprox: m.densityApprox,
      molarMass: el.atomicMass.value,
      particleMolarMass: m.particleMolarMass,
      meltingPointK: el.meltingPointK,
      boilingPointK: el.boilingPointK,
      boilingPointAtPressureK: m.boilingPointAtPressureK,
      sublimationPointK: m.sublimationPointK,
      method: m.method,
      hazardNote: m.hazardNote,
      dropAs: `${m.phase.toLowerCase()} reagent`,
    },
    null,
    2,
  )
}
