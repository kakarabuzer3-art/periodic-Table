import { describe, expect, it } from 'vitest'
import { getElementBySymbol } from '../data/index.ts'
import { phaseAtTemperature } from './temperature.ts'

const E = (sym: string) => getElementBySymbol(sym)!

describe('phaseAtTemperature', () => {
  it('matches room-temperature baseline phase at 298 K', () => {
    expect(phaseAtTemperature(E('Fe'), 298).phase).toBe('Solid')
    expect(phaseAtTemperature(E('Hg'), 298).phase).toBe('Liquid')
    expect(phaseAtTemperature(E('Br'), 298).phase).toBe('Liquid')
    expect(phaseAtTemperature(E('O'), 298).phase).toBe('Gas')
  })

  it('transitions elements accurately across extreme temperatures', () => {
    // At 4 K: Oxygen freezes solid, Helium stays gas (bp 4.22 K -> liquid at 4 K!)
    expect(phaseAtTemperature(E('O'), 4).phase).toBe('Solid')
    expect(phaseAtTemperature(E('He'), 4).phase).toBe('Liquid')

    // At 310 K (human hand): Gallium (mp 302.91 K) melts to Liquid!
    expect(phaseAtTemperature(E('Ga'), 310).phase).toBe('Liquid')

    // At 1000 K: Aluminium (mp 933.47 K, bp 2792 K) is Liquid; Sodium (bp 1156 K) is Liquid; Mercury (bp 630 K) is Gas
    expect(phaseAtTemperature(E('Al'), 1000).phase).toBe('Liquid')
    expect(phaseAtTemperature(E('Hg'), 1000).phase).toBe('Gas')
    expect(phaseAtTemperature(E('Fe'), 1000).phase).toBe('Solid')

    // At 3700 K: Tungsten (mp 3695 K, bp 5828 K) is Liquid
    expect(phaseAtTemperature(E('W'), 3700).phase).toBe('Liquid')

    // At 6000 K: Tungsten boils to Gas (bp 5828 K)
    expect(phaseAtTemperature(E('W'), 6000).phase).toBe('Gas')
  })

  it('flags superheavy elements without measured melting/boiling points honestly as Unknown away from 298 K', () => {
    const db = phaseAtTemperature(E('Db'), 1000)
    expect(db.phase).toBe('Unknown')
    expect(db.estimated).toBe(true)
  })
})
