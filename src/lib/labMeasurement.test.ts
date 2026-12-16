import { describe, expect, it } from 'vitest'
import { elements, getElementBySymbol } from '../data/index.ts'
import {
  allowedUnitsForPhase,
  buildLabJsonPayload,
  buildLabSummaryText,
  computeLabMeasurement,
  defaultUnitForPhase,
  presetsForPhase,
} from './labMeasurement.ts'

const E = (sym: string) => getElementBySymbol(sym)!

describe('labMeasurement (Solid, Liquid, Gas stoichiometry)', () => {
  it('computes accurate mass, moles, and volume for Solid Gold (Z=79)', () => {
    const gold = elements.find((e) => e.number === 79)!
    expect(defaultUnitForPhase(gold.phase)).toBe('g')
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
    expect(defaultUnitForPhase(hg.phase)).toBe('mL')
    const m = computeLabMeasurement(hg, 10, 'mL')
    expect(m.phase).toBe('Liquid')
    expect(m.volumeCm3).toBe(10)
    expect(m.massGrams).toBeGreaterThan(130)
    expect(buildLabSummaryText(m)).toContain('Hg (Mercury, Z=80)')
  })

  it('gas volume uses the ideal-gas law at the selected temperature, not fixed STP', () => {
    const o = E('O')
    expect(defaultUnitForPhase(o.phase)).toBe('L')
    // At STP (273.15 K, 1 atm) one mole is 22.414 L.
    const stp = computeLabMeasurement(o, 22.414, 'L', { temperatureK: 273.15 })
    expect(stp.moles).toBeCloseTo(1, 3)
    expect(stp.massGrams).toBeCloseTo(15.999, 1)
    // At room temperature the same mole takes more room: about 24.47 L.
    const room = computeLabMeasurement(o, 1, 'mol', { temperatureK: 298.15 })
    expect(room.volumeLiters).toBeCloseTo(24.465, 2)
    // Double the pressure, half the volume.
    const squeezed = computeLabMeasurement(o, 1, 'mol', { temperatureK: 298.15, pressureAtm: 2 })
    expect(squeezed.volumeLiters).toBeCloseTo((room.volumeLiters ?? 0) / 2, 6)
  })
})

describe('labMeasurement phase follows temperature (Quantum Table heat)', () => {
  it('iron: solid at room, liquid when melted, gas when boiled — units switch with phase', () => {
    const fe = E('Fe') // mp 1811 K, bp 3134 K
    const solid = computeLabMeasurement(fe, 10, 'g', { temperatureK: 298 })
    expect(solid.phase).toBe('Solid')
    expect(allowedUnitsForPhase(solid.phase)).toContain('kg')
    expect(allowedUnitsForPhase(solid.phase)).not.toContain('L')

    const liquid = computeLabMeasurement(fe, 100, 'mL', { temperatureK: 2000 })
    expect(liquid.phase).toBe('Liquid')
    expect(liquid.roomPhase).toBe('Solid')
    expect(defaultUnitForPhase(liquid.phase)).toBe('mL')
    expect(liquid.massGrams).toBeCloseTo(100 * 7.87, 1) // reference density, labelled approx.
    expect(liquid.method).toContain('approx')

    const gas = computeLabMeasurement(fe, 1, 'mol', { temperatureK: 4000 })
    expect(gas.phase).toBe('Gas')
    expect(defaultUnitForPhase(gas.phase)).toBe('L')
    expect(gas.volumeLiters).toBeCloseTo(0.082057 * 4000, 3)
  })

  it('mercury boils to gas and oxygen condenses to liquid when cooled', () => {
    expect(computeLabMeasurement(E('Hg'), 1, 'L', { temperatureK: 1000 }).phase).toBe('Gas')
    const liquidOxygen = computeLabMeasurement(E('O'), 100, 'mL', { temperatureK: 80 })
    expect(liquidOxygen.phase).toBe('Liquid')
    // Dataset density for oxygen is the GAS density (g/L): a litre of liquid
    // oxygen must not get an invented mass.
    expect(liquidOxygen.massKnown).toBe(false)
    expect(JSON.parse(buildLabJsonPayload(liquidOxygen)).massGrams).toBeNull()
    expect(computeLabMeasurement(E('O'), 10, 'g', { temperatureK: 40 }).phase).toBe('Solid')
  })

  it('arsenic (screenshot element) is solid at room and sublimes to gas when heated', () => {
    const as = computeLabMeasurement(E('As'), 10, 'g', { temperatureK: 298 })
    expect(as.phase).toBe('Solid')
    expect(as.moles).toBeCloseTo(0.1335, 3)
    expect(as.volumeCm3).toBeCloseTo(1.739, 2)
    const hot = computeLabMeasurement(E('As'), 1, 'L', { temperatureK: 1500 })
    expect(hot.phase).toBe('Gas')
    expect(hot.sublimesNote).toBe(true)
  })

  it('superheavy element with no melting/boiling data stays honestly Unknown when heated', () => {
    const db = computeLabMeasurement(E('Db'), 10, 'g', { temperatureK: 1000 })
    expect(db.phase).toBe('Unknown')
    expect(db.phaseEstimated).toBe(true)
    expect(db.massGrams).toBe(10) // mass/moles still work
    expect(db.measureHow).toContain('Unknown')
  })

  it('payload carries temperature, pressure and phase-at-temperature for the Chemistry Lab drop', () => {
    const m = computeLabMeasurement(E('Na'), 25, 'mL', { temperatureK: 500, pressureAtm: 1 })
    expect(m.phase).toBe('Liquid') // sodium mp 370.94 K
    const json = JSON.parse(buildLabJsonPayload(m))
    expect(json.schemaVersion).toBe(2)
    expect(json.state).toBe('liquid')
    expect(json.roomState).toBe('solid')
    expect(json.temperatureK).toBe(500)
    expect(json.dropAs).toBe('liquid reagent')
    expect(buildLabSummaryText(m)).toContain('Liquid at 500 K')
  })

  it('presets differ per phase: tonnes for solid, litres for liquid and gas', () => {
    expect(presetsForPhase('Solid').map((p) => p.label)).toContain('1 t')
    expect(presetsForPhase('Liquid').map((p) => p.label)).toContain('1 L')
    expect(presetsForPhase('Gas').map((p) => p.label)).toContain('1 mol')
  })
})
