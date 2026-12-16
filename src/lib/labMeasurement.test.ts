import { describe, expect, it } from 'vitest'
import { elements, getElementBySymbol } from '../data/index.ts'
import {
  allowedUnitsForPhase,
  amountForPhaseChange,
  buildLabJsonPayload,
  buildLabSummaryText,
  computeLabMeasurement,
  convertAmount,
  defaultUnitForPhase,
  presetsForPhase,
} from './labMeasurement.ts'

const E = (sym: string) => getElementBySymbol(sym)!

describe('labMeasurement (Solid, Liquid, Gas stoichiometry)', () => {
  it('computes accurate mass, moles, and volume for Solid Gold (Z=79)', () => {
    const gold = elements.find((e) => e.number === 79)!
    expect(defaultUnitForPhase('Solid')).toBe('g')
    const m = computeLabMeasurement(gold, 1, 'kg')
    expect(m.phase).toBe('Solid')
    expect(m.massGrams).toBe(1000)
    expect(m.moles).toBeCloseTo(1000 / 196.96657, 2)
    expect(m.volumeCm3).toBeCloseTo(1000 / 19.3, 1)
    const json = JSON.parse(buildLabJsonPayload(m))
    expect(json.symbol).toBe('Au')
    expect(json.massGrams).toBe(1000)
  })

  it('computes accurate mass and moles from mL for Liquid Mercury (Z=80)', () => {
    const hg = elements.find((e) => e.number === 80)!
    expect(defaultUnitForPhase('Liquid')).toBe('mL')
    const m = computeLabMeasurement(hg, 10, 'mL')
    expect(m.phase).toBe('Liquid')
    expect(m.volumeCm3).toBe(10)
    expect(m.massGrams).toBeGreaterThan(130)
    expect(buildLabSummaryText(m)).toContain('Hg (Mercury, Z=80)')
    expect(m.hazardNote).toContain('toxic')
  })

  it('diatomic gas O2 weighs 31.998 g per mole of particles, not 15.999', () => {
    const o = E('O')
    expect(defaultUnitForPhase('Gas')).toBe('L')
    const stp = computeLabMeasurement(o, 22.414, 'L', { temperatureK: 273.15 })
    expect(stp.particleFormula).toBe('O₂')
    expect(stp.molesParticles).toBeCloseTo(1, 3)
    expect(stp.moles).toBeCloseTo(2, 3) // moles of atoms
    expect(stp.massGrams).toBeCloseTo(31.998, 1)
    const room = computeLabMeasurement(o, 1, 'mol', { temperatureK: 298.15 })
    expect(room.volumeLiters).toBeCloseTo(24.465, 2)
    expect(room.massGrams).toBeCloseTo(31.998, 2)
    const squeezed = computeLabMeasurement(o, 1, 'mol', { temperatureK: 298.15, pressureAtm: 2 })
    expect(squeezed.volumeLiters).toBeCloseTo((room.volumeLiters ?? 0) / 2, 6)
    // Chlorine gas is Cl2: 22.414 L at STP is about 70.9 g.
    expect(computeLabMeasurement(E('Cl'), 22.414, 'L', { temperatureK: 273.15 }).massGrams).toBeCloseTo(70.9, 0)
    // Radon is monatomic: particle stays Rn.
    expect(computeLabMeasurement(E('Rn'), 1, 'L', { temperatureK: 1429 }).particleFormula).toBe('Rn')
  })
})

describe('labMeasurement phase follows temperature (Quantum Table heat)', () => {
  it('iron: solid at room, liquid when melted, gas when boiled', () => {
    const fe = E('Fe')
    const solid = computeLabMeasurement(fe, 10, 'g', { temperatureK: 298 })
    expect(solid.phase).toBe('Solid')
    expect(allowedUnitsForPhase('Solid')).toContain('cm3')
    expect(allowedUnitsForPhase('Gas')).toContain('t')
    expect(allowedUnitsForPhase('Unknown')).not.toContain('mL')

    const liquid = computeLabMeasurement(fe, 100, 'mL', { temperatureK: 2000 })
    expect(liquid.phase).toBe('Liquid')
    expect(liquid.roomPhase).toBe('Solid')
    expect(liquid.densityApprox).toBe(true)
    expect(liquid.method).toContain('approx')

    const gas = computeLabMeasurement(fe, 1, 'mol', { temperatureK: 4000 })
    expect(gas.phase).toBe('Gas')
    expect(gas.volumeLiters).toBeCloseTo(0.082057 * 4000, 3)
  })

  it('phase change keeps the same sample mass (10 g Fe stays 10 g)', () => {
    const fe = E('Fe')
    const solid = computeLabMeasurement(fe, 10, 'g', { temperatureK: 298 })
    const liquidAmount = amountForPhaseChange(solid, 2000, 1)
    expect(liquidAmount.unit).toBe('mL')
    const liquid = computeLabMeasurement(fe, liquidAmount.amount, liquidAmount.unit, { temperatureK: 2000 })
    expect(liquid.massGrams).toBeCloseTo(10, 3)
    const gasAmount = amountForPhaseChange(liquid, 4000, 1)
    expect(gasAmount.unit).toBe('L')
    const gas = computeLabMeasurement(fe, gasAmount.amount, gasAmount.unit, { temperatureK: 4000 })
    expect(gas.massGrams).toBeCloseTo(10, 3)
  })

  it('manual unit switch converts the amount (10 g -> 0.01 kg)', () => {
    const m = computeLabMeasurement(E('Fe'), 10, 'g')
    expect(convertAmount(m, 'kg')).toBeCloseTo(0.01, 9)
    expect(convertAmount(m, 'mg')).toBeCloseTo(10000, 6)
    expect(convertAmount(m, 'mL')).toBeCloseTo(10 / 7.87, 4)
  })

  it('mercury boils to gas and oxygen condenses to liquid when cooled', () => {
    expect(computeLabMeasurement(E('Hg'), 1, 'L', { temperatureK: 1000 }).phase).toBe('Gas')
    const liquidOxygen = computeLabMeasurement(E('O'), 100, 'mL', { temperatureK: 80 })
    expect(liquidOxygen.phase).toBe('Liquid')
    expect(liquidOxygen.massKnown).toBe(false)
    expect(JSON.parse(buildLabJsonPayload(liquidOxygen)).massGrams).toBeNull()
    expect(computeLabMeasurement(E('O'), 10, 'g', { temperatureK: 40 }).phase).toBe('Solid')
  })

  it('arsenic sublimes at 887 K, carbon at about 3900 K', () => {
    const as = computeLabMeasurement(E('As'), 10, 'g', { temperatureK: 298 })
    expect(as.phase).toBe('Solid')
    expect(as.moles).toBeCloseTo(0.1335, 3)
    expect(as.volumeCm3).toBeCloseTo(1.739, 2)
    expect(computeLabMeasurement(E('As'), 1, 'L', { temperatureK: 900 }).phase).toBe('Gas')
    expect(computeLabMeasurement(E('C'), 1, 'L', { temperatureK: 4000 }).phase).toBe('Gas')
    const hot = computeLabMeasurement(E('As'), 1, 'L', { temperatureK: 1500 })
    expect(hot.sublimesNote).toBe(true)
    expect(hot.hazardNote).toContain('toxic')
  })

  it('superheavy element stays honestly Unknown, with no volume conversion', () => {
    const db = computeLabMeasurement(E('Db'), 10, 'g', { temperatureK: 1000 })
    expect(db.phase).toBe('Unknown')
    expect(db.phaseEstimated).toBe(true)
    expect(db.massGrams).toBe(10)
    expect(db.volumeKnown).toBe(false)
    const byVolume = computeLabMeasurement(E('Db'), 100, 'mL', { temperatureK: 1000 })
    expect(byVolume.massKnown).toBe(false)
  })

  it('invalid amount or pressure is flagged, not silently calculated', () => {
    expect(computeLabMeasurement(E('Fe'), 0, 'g').valid).toBe(false)
    expect(computeLabMeasurement(E('Fe'), -5, 'g').valid).toBe(false)
    expect(computeLabMeasurement(E('Fe'), 1e308, 'kg').valid).toBe(false)
    const badPressure = computeLabMeasurement(E('Rn'), 1, 'L', { temperatureK: 1429, pressureAtm: 0 })
    expect(badPressure.valid).toBe(false)
    expect(badPressure.validationError).toContain('Pressure')
    expect(computeLabMeasurement(E('Rn'), 1, 'L', { temperatureK: 1429, pressureAtm: 21 }).valid).toBe(true)
  })

  it('pressure moves the boiling point: mercury at 700 K and 10 atm is liquid', () => {
    expect(computeLabMeasurement(E('Hg'), 1, 'L', { temperatureK: 700, pressureAtm: 1 }).phase).toBe('Gas')
    const squeezed = computeLabMeasurement(E('Hg'), 10, 'mL', { temperatureK: 700, pressureAtm: 10 })
    expect(squeezed.phase).toBe('Liquid')
    expect(squeezed.boilingEstimated).toBe(true)
  })

  it('payload v3 carries atoms, hazard, particle and phase-at-temperature', () => {
    const m = computeLabMeasurement(E('Na'), 25, 'mL', { temperatureK: 500, pressureAtm: 1 })
    expect(m.phase).toBe('Liquid')
    const json = JSON.parse(buildLabJsonPayload(m, '#ffffff'))
    expect(json.schemaVersion).toBe(3)
    expect(json.state).toBe('liquid')
    expect(json.roomState).toBe('solid')
    expect(json.temperatureK).toBe(500)
    expect(json.dropAs).toBe('liquid reagent')
    expect(json.atomCount).toBeGreaterThan(0)
    expect(json.hazardNote).toContain('reacts violently')
    expect(json.colorHex).toBe('#ffffff')
    expect(buildLabSummaryText(m)).toContain('Liquid at 500 K')
  })

  it('presets differ per phase and stay small for radioactive elements', () => {
    expect(presetsForPhase('Solid').map((p) => p.label)).toContain('1 tonne')
    expect(presetsForPhase('Liquid').map((p) => p.label)).toContain('1 L')
    expect(presetsForPhase('Gas').map((p) => p.label)).toContain('1 mol')
    expect(presetsForPhase('Solid', E('Rn')).map((p) => p.label)).not.toContain('1 tonne')
  })
})
