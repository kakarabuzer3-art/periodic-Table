import { describe, expect, it } from 'vitest'
import { elements } from '../data/index.ts'
import { describeFilterStatus } from './filterStatus.ts'
import { EMPTY_FILTERS, availableStates, matchingNumbers, stateOf, type Filters } from './filters.ts'
import { CONFIDENCE_ORDER, confidenceOf, needsMarker } from './confidence.ts'
import { LICENCE_LABELS } from './licence.ts'
import { buildModeView } from './tableModes.ts'

const run = (f: Partial<Filters>) => {
  const filters = { ...EMPTY_FILTERS, ...f }
  const set = matchingNumbers(elements, filters)
  const matched = elements.filter((e) => set.has(e.number))
  return describeFilterStatus(matched, 118, filters, true)
}

describe('filter status line', () => {
  it('says nothing about reliability when no State filter is on', () => {
    expect(run({ group: 18 })).toBe('7 of 118 elements match')
    expect(describeFilterStatus([], 118, EMPTY_FILTERS, false)).toBe('118 elements')
  })

  it('never presents matched states as verified measurements', () => {
    const gas = run({ state: 'Gas' })
    expect(gas).toMatch(/^11 of 118 elements match\./)
    expect(gas).toMatch(/11 unverified \(community data\)/)
    expect(gas).toMatch(/None is a verified measurement/)
    expect(gas).not.toMatch(/established|measured fact/)
  })

  it('counts predicted and estimated states separately from unverified ones', () => {
    const liquid = run({ state: 'Liquid' })
    expect(liquid).toMatch(/2 unverified \(community data\), 1 predicted/) // Br, Hg; Cn is a prediction
    const solid = run({ state: 'Solid' })
    expect(solid).toMatch(/2 estimated/) // francium and astatine
    expect(solid).toMatch(/18 predicted/) // Z >= 100, except copernicium (liquid)
  })

  it('stays quiet when the filters match nothing', () => {
    expect(run({ state: 'Liquid', group: 1 })).toBe('0 of 118 elements match')
  })
})

describe('unknown physical state', () => {
  const fake = { ...elements[25]!, phase: null }

  it('is never treated as Solid', () => {
    expect(stateOf(fake)).toBe('Unknown')
    expect(stateOf({ phase: 'Solid' })).toBe('Solid')
    const view = buildModeView('state', [fake])
    expect(view.tone(fake)?.tag).toMatch(/Unknown/)
    expect(view.tone(fake)?.tag).not.toMatch(/Solid/)
  })

  it('offers an Unknown filter option only when some element has no state', () => {
    expect(availableStates(elements)).toEqual(['Solid', 'Liquid', 'Gas'])
    expect(availableStates([...elements, fake])).toEqual(['Solid', 'Liquid', 'Gas', 'Unknown'])
  })

  it('matches only elements without a state when filtering for Unknown', () => {
    const set = matchingNumbers([fake, elements[0]!], { ...EMPTY_FILTERS, state: 'Unknown' })
    expect([...set]).toEqual([26])
  })
})

describe('confidence labels', () => {
  it('maps every stored status onto a visible, distinct confidence', () => {
    const ids = new Set(['critically-evaluated', 'compiled-secondary', 'predicted', 'estimated', 'unverified', 'unknown'].map((s) => confidenceOf(s as 'unknown').label))
    expect(ids.size).toBe(6)
    expect(CONFIDENCE_ORDER).toHaveLength(7)
    expect(confidenceOf('experimentally-established').id).toBe('evaluated')
    expect(confidenceOf('not-applicable').id).toBe('unknown')
  })
  it('puts a marker on predicted, estimated and unverified values only', () => {
    expect(['critically-evaluated', 'compiled-secondary', 'derived', 'unknown'].some((s) => needsMarker(s as 'unknown'))).toBe(false)
    expect(['predicted', 'estimated', 'unverified'].every((s) => needsMarker(s as 'unknown'))).toBe(true)
  })
  it('keeps licensing wording separate from confidence wording', () => {
    const conf = new Set(CONFIDENCE_ORDER.map((id) => id))
    for (const label of Object.values(LICENCE_LABELS)) expect(conf.has(label as never)).toBe(false)
    expect(LICENCE_LABELS['attribution-required']).toMatch(/acknowledgement/)
  })
})
