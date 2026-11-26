import type { Block } from '../domain/layout.ts'
import type { CategoryId } from '../domain/classification.ts'
import type { ElementRecord } from '../domain/schema.ts'
import { searchElements } from './search.ts'

/** Physical state at 298.15 K and 1 atm. From Z=100 the state is a prediction (see each element's provenance). */
export type StateFilter = 'Solid' | 'Liquid' | 'Gas' | 'Unknown'
export const STATE_FILTERS: readonly StateFilter[] = ['Solid', 'Liquid', 'Gas', 'Unknown']

/** The state of an element for filtering. A missing state is 'Unknown': it is never treated as Solid. */
export const stateOf = (e: { phase: 'Solid' | 'Liquid' | 'Gas' | null }): StateFilter => e.phase ?? 'Unknown'

/** Options to offer: 'Unknown' only when some element really has no state, so the menu never lists an empty choice. */
export const availableStates = (elements: readonly { phase: 'Solid' | 'Liquid' | 'Gas' | null }[]): StateFilter[] =>
  STATE_FILTERS.filter((s) => s !== 'Unknown' || elements.some((e) => e.phase === null))

export interface Filters {
  query: string
  categories: ReadonlySet<CategoryId>
  period: number | null
  group: number | null
  block: Block | null
  state: StateFilter | null
}

export const EMPTY_FILTERS: Filters = {
  query: '',
  categories: new Set(),
  period: null,
  group: null,
  block: null,
  state: null,
}

export function isFiltering(f: Filters): boolean {
  return f.query.trim() !== '' || f.categories.size > 0 || f.period !== null || f.group !== null || f.block !== null || f.state !== null
}

/** Atomic numbers of every element that satisfies ALL active filters. */
export function matchingNumbers(list: readonly ElementRecord[], f: Filters): Set<number> {
  const queryHits = f.query.trim() === '' ? null : new Set(searchElements(f.query, list).map((e) => e.number))
  const out = new Set<number>()
  for (const e of list) {
    if (queryHits && !queryHits.has(e.number)) continue
    if (f.categories.size > 0 && !f.categories.has(e.category)) continue
    if (f.period !== null && e.period !== f.period) continue
    if (f.group !== null && e.group !== f.group) continue
    if (f.block !== null && e.block !== f.block) continue
    if (f.state !== null && stateOf(e) !== f.state) continue
    out.add(e.number)
  }
  return out
}
