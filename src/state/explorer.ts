import type { Block } from '../domain/layout.ts'
import type { CategoryId } from '../domain/classification.ts'
import { EMPTY_FILTERS, type Filters, type StateFilter } from '../lib/filters.ts'
import type { ModeId } from '../lib/tableModes.ts'

export type ViewMode = 'table' | 'list'

export interface ExplorerState {
  filters: Filters
  /** Atomic number of the selected element. */
  selected: number | null
  view: ViewMode
  /** How the table and list are coloured. */
  mode: ModeId
}

export type Action =
  | { type: 'setQuery'; query: string }
  | { type: 'toggleCategory'; category: CategoryId }
  | { type: 'clearCategories' }
  | { type: 'setPeriod'; period: number | null }
  | { type: 'setGroup'; group: number | null }
  | { type: 'setBlock'; block: Block | null }
  | { type: 'setState'; state: StateFilter | null }
  | { type: 'resetFilters' }
  | { type: 'select'; number: number | null }
  | { type: 'setView'; view: ViewMode }
  | { type: 'setMode'; mode: ModeId }

export function initialState(view: ViewMode, selected: number | null = null): ExplorerState {
  return { filters: EMPTY_FILTERS, selected, view, mode: 'family' }
}

export function reducer(state: ExplorerState, action: Action): ExplorerState {
  switch (action.type) {
    case 'setQuery':
      return { ...state, filters: { ...state.filters, query: action.query } }
    case 'toggleCategory': {
      const categories = new Set(state.filters.categories)
      if (!categories.delete(action.category)) categories.add(action.category)
      return { ...state, filters: { ...state.filters, categories } }
    }
    case 'clearCategories':
      return { ...state, filters: { ...state.filters, categories: new Set() } }
    case 'setPeriod':
      return { ...state, filters: { ...state.filters, period: action.period } }
    case 'setGroup':
      return { ...state, filters: { ...state.filters, group: action.group } }
    case 'setBlock':
      return { ...state, filters: { ...state.filters, block: action.block } }
    case 'setState':
      return { ...state, filters: { ...state.filters, state: action.state } }
    case 'resetFilters':
      return { ...state, filters: EMPTY_FILTERS }
    case 'select':
      return { ...state, selected: action.number }
    case 'setView':
      return { ...state, view: action.view }
    case 'setMode':
      return { ...state, mode: action.mode }
  }
}
