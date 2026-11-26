import { electronsPerShell, parseElectronConfiguration, type Subshell } from '../../domain/electronConfiguration.ts'
import type { ElementRecord } from '../../domain/schema.ts'

/**
 * Everything a future 3D atom viewer needs, computed from validated data. Pure functions: no React, no three.js.
 * The viewer (Phase 3, lazy-loaded) only draws this model; it never decides any chemistry itself.
 *
 *  protons   = Z
 *  neutrons  = A - Z        (A is the mass number of ONE chosen isotope, never an average atomic weight)
 *  electrons = Z - charge   (charge is positive for a cation, negative for an anion)
 */
export interface AtomModel {
  symbol: string
  atomicNumber: number
  nucleus: { protons: number; neutrons: number; massNumber: number }
  charge: number
  electrons: number
  /** Educational shell model: electrons per principal shell. A simplification, not literal orbits. */
  shells: readonly number[]
  /**
   * Subshell occupancy (s, p, d, f) of the NEUTRAL atom's ground-state configuration, from the dataset.
   * Null for ions: the Phase-1 data does not derive ion configurations, and removing electrons in aufbau order is wrong for many ions.
   */
  subshells: readonly Subshell[] | null
  /** False for elements whose configuration the source marks as not yet confirmed (Db to Og). */
  configurationConfirmed: boolean
  /** Always true here: the shell picture is an approximation and must be labelled so wherever it is drawn. */
  shellModelIsApproximation: true
}

export function buildAtomModel(el: ElementRecord, massNumber: number, charge = 0): AtomModel {
  if (!Number.isInteger(massNumber) || massNumber < el.number) {
    throw new RangeError(`Mass number ${massNumber} is impossible for ${el.name} (Z = ${el.number}): it cannot be below the atomic number`)
  }
  if (!Number.isInteger(charge)) throw new RangeError('Charge must be a whole number')
  const electrons = el.number - charge
  if (electrons < 0) throw new RangeError(`A charge of ${charge} would leave ${el.name} with ${electrons} electrons`)

  const neutral = parseElectronConfiguration(el.electronConfiguration)
  const shells = charge === 0 ? electronsPerShell(neutral) : approximateShells(el, electrons)
  return {
    symbol: el.symbol,
    atomicNumber: el.number,
    nucleus: { protons: el.number, neutrons: massNumber - el.number, massNumber },
    charge,
    electrons,
    shells,
    subshells: charge === 0 ? neutral : null,
    configurationConfirmed: el.electronConfigurationConfirmed,
    shellModelIsApproximation: true,
  }
}

/**
 * Ion shells for the educational picture only: electrons are removed from the outermost shell inwards, which is how the shell
 * picture works. It says nothing about which SUBSHELL an ion loses electrons from.
 */
function approximateShells(el: ElementRecord, electrons: number): number[] {
  const out = [...el.shells]
  let remove = el.number - electrons
  for (let i = out.length - 1; i >= 0 && remove > 0; i--) {
    const take = Math.min(out[i]!, remove)
    out[i]! -= take
    remove -= take
  }
  while (out.length > 1 && out[out.length - 1] === 0) out.pop()
  // Anions: add to the outermost shell up to 2n^2 and then open a new one.
  let add = electrons - el.number
  while (add > 0) {
    const n = out.length
    const room = 2 * n * n - out[n - 1]!
    if (room > 0) {
      const put = Math.min(room, add)
      out[n - 1]! += put
      add -= put
    } else out.push(0)
  }
  return out
}
