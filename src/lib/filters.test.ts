import { describe, expect, it } from 'vitest'
import { elements } from '../data/index.ts'
import { CATEGORY_IDS } from '../domain/classification.ts'
import { EMPTY_FILTERS, availableStates, isFiltering, matchingNumbers, type Filters } from './filters.ts'

const match = (f: Partial<Filters>) => matchingNumbers(elements, { ...EMPTY_FILTERS, ...f })
const symbols = (s: Set<number>) => [...s].map((n) => elements[n - 1]!.symbol)

describe('filters verified against known periodic-table facts', () => {
  it('starts empty and matches everything', () => {
    expect(isFiltering(EMPTY_FILTERS)).toBe(false)
    expect(match({}).size).toBe(118)
  })

  it('period: lengths 2, 8, 8, 18, 18, 32, 32', () => {
    expect([1, 2, 3, 4, 5, 6, 7].map((p) => match({ period: p }).size)).toEqual([2, 8, 8, 18, 18, 32, 32])
    expect(symbols(match({ period: 2 }))).toEqual(['Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne'])
  })

  it('group: 1 to 18; the 28 f-block elements (La to Yb, Ac to No) are in no group, Lu and Lr are in group 3', () => {
    const sizes = Array.from({ length: 18 }, (_, i) => match({ group: i + 1 }).size)
    expect(sizes).toEqual([7, 6, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 6, 6, 6, 6, 6, 7])
    expect(sizes.reduce((a, b) => a + b, 0)).toBe(118 - 28)
    expect(symbols(match({ group: 18 }))).toEqual(['He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn', 'Og'])
    expect(symbols(match({ group: 1 }))).toEqual(['H', 'Li', 'Na', 'K', 'Rb', 'Cs', 'Fr'])
    expect(symbols(match({ group: 3 }))).toEqual(['Sc', 'Y', 'Lu', 'Lr'])
    expect(match({ group: 17 }).has(9)).toBe(true) // fluorine
    expect(match({ group: 3 }).has(57)).toBe(false) // lanthanum
  })

  it('block: s 14, p 36, d 40, f 28 (helium is s-block)', () => {
    expect(['s', 'p', 'd', 'f'].map((b) => match({ block: b as 's' }).size)).toEqual([14, 36, 40, 28])
    expect(match({ block: 's' }).has(2)).toBe(true)
  })

  it('family: every element is in exactly one of the 10 families', () => {
    expect(CATEGORY_IDS).toHaveLength(10)
    const all = new Map<number, number>()
    for (const c of CATEGORY_IDS) for (const n of match({ categories: new Set([c]) })) all.set(n, (all.get(n) ?? 0) + 1)
    expect(all.size).toBe(118)
    expect([...all.values()].every((x) => x === 1)).toBe(true)
    expect(symbols(match({ categories: new Set(['noble-gas']) }))).toEqual(['He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn', 'Og'])
    expect(match({ categories: new Set(['noble-gas', 'halogen']) }).size).toBe(7 + 6)
  })

  it('physical state at 298.15 K: gases, liquids and solids partition the 118 elements', () => {
    expect(availableStates(elements)).toEqual(['Solid', 'Liquid', 'Gas']) // no element lacks a state, so there is no empty "Unknown" choice
    const gas = symbols(match({ state: 'Gas' }))
    expect(gas).toEqual(['H', 'He', 'N', 'O', 'F', 'Ne', 'Cl', 'Ar', 'Kr', 'Xe', 'Rn'])
    expect(symbols(match({ state: 'Liquid' }))).toEqual(['Br', 'Hg', 'Cn']) // Cn is a prediction
    const sizes = availableStates(elements).map((s) => match({ state: s }).size)
    expect(sizes.reduce((a, b) => a + b, 0)).toBe(118)
    expect(isFiltering({ ...EMPTY_FILTERS, state: 'Gas' })).toBe(true)
  })

  it('combines filters with AND', () => {
    expect(symbols(match({ state: 'Gas', group: 18 }))).toEqual(['He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn'])
    expect(symbols(match({ state: 'Liquid', block: 'p' }))).toEqual(['Br'])
    expect(match({ state: 'Liquid', group: 1 }).size).toBe(0)
    expect(symbols(match({ period: 4, state: 'Solid', block: 'd' }))).toHaveLength(10)
    expect(symbols(match({ query: 'oxygen', state: 'Gas' }))).toEqual(['O'])
    expect(match({ query: 'oxygen', state: 'Solid' }).size).toBe(0)
  })
})
