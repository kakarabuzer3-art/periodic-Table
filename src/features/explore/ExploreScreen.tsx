import { LayoutGrid, List, Search, X } from 'lucide-react'
import { startTransition, useCallback, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react'
import { elements, getElementBySlug, getElementBySymbol } from '../../data/index.ts'
import { CATEGORY_IDS, type CategoryId } from '../../domain/classification.ts'
import { useElementNavigation } from '../../hooks/useElementNavigation.ts'
import { useMediaQuery } from '../../hooks/useMediaQuery.ts'
import { describeFilterStatus } from '../../lib/filterStatus.ts'
import { availableStates, isFiltering, matchingNumbers } from '../../lib/filters.ts'
import { searchElements } from '../../lib/search.ts'
import { buildModeView, stabilizeTones, type Tone } from '../../lib/tableModes.ts'
import { initialState, reducer } from '../../state/explorer.ts'
import { parseElementHash } from '../../state/navigation.ts'
import { DetailContainer } from '../detail/DetailContainer.tsx'
import { ElementList } from '../table/ElementList.tsx'
import { FilterBar } from '../table/FilterBar.tsx'
import { Legend } from '../table/Legend.tsx'
import { ModeLegend } from '../table/ModeLegend.tsx'
import { ModeNotes, ModeSelect } from '../table/ModePicker.tsx'
import { PeriodicTable } from '../table/PeriodicTable.tsx'
import { TemperatureBar } from '../table/TemperatureBar.tsx'

function selectedFromLocation(): number | null {
  const symbol = parseElementHash(window.location.hash)
  if (symbol) return getElementBySymbol(symbol)?.number ?? null
  const match = /^\/elements\/([a-z-]+)\/?$/i.exec(window.location.pathname)
  return (match?.[1] && getElementBySlug(match[1])?.number) || null
}

interface ExploreScreenProps {
  filterRightSlot?: ReactNode
  tempRightSlot?: ReactNode
  /** Main-table temperature, so Quantum can open at the same heat (v7.51.0). */
  onTempChange?: (tempK: number) => void
}

export function ExploreScreen({ filterRightSlot, tempRightSlot, onTempChange }: ExploreScreenProps = {}) {
  const wide = useMediaQuery('(min-width: 1280px)')
  const small = useMediaQuery('(max-width: 767px)')
  const [state, dispatch] = useReducer(reducer, undefined, () =>
    initialState(window.matchMedia('(max-width: 767px)').matches ? 'list' : 'table', selectedFromLocation()),
  )
  const { filters, selected, view, mode } = state
  const [hoveredZ, setHoveredZ] = useState<number | null>(null)
  const [tempK, setTempK] = useState<number>(298)
  const prevModeBeforeTempRef = useRef<typeof mode | null>(null)

  const modeView = useMemo(() => buildModeView(mode, elements, tempK), [mode, tempK])
  // Stable tone identity: unchanged tiles keep their old Tone object, so the
  // memoised tiles do not re-render while the dimmer scrubs (v7.45.0).
  const prevTonesRef = useRef<(Tone | null)[] | null>(null)
  const tones = useMemo(() => {
    const next = stabilizeTones(prevTonesRef.current, elements.map((e) => modeView.tone(e)))
    prevTonesRef.current = next
    return next
  }, [modeView])
  const searchRef = useRef<HTMLInputElement>(null)

  const handleTempChange = useCallback(
    (nextK: number) => {
      // Transition: the thumb/number (urgent, local) never wait for the
      // 118-tile table repaint (interruptible) — that wait was the hang.
      startTransition(() => setTempK(nextK))
      onTempChange?.(nextK)
      const isRoom = Math.abs(nextK - 298) < 0.5
      if (!isRoom && mode !== 'state') {
        prevModeBeforeTempRef.current = mode
        dispatch({ type: 'setMode', mode: 'state' })
      } else if (isRoom && prevModeBeforeTempRef.current) {
        const restore = prevModeBeforeTempRef.current
        prevModeBeforeTempRef.current = null
        dispatch({ type: 'setMode', mode: restore })
      }
    },
    [mode, onTempChange],
  )

  // Ctrl+K / Cmd+K focuses the element search box from anywhere on the table screen.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k') {
        if (document.querySelector('[aria-modal="true"], dialog[open]')) return // modal owns the keyboard
        e.preventDefault()
        searchRef.current?.focus()
        searchRef.current?.select()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  // Selection is browser history: see useElementNavigation (push on open, popstate, Escape, focus restoration).
  const { open, back } = useElementNavigation({ selected, onChange: (z) => dispatch({ type: 'select', number: z }) })

  const filtering = isFiltering(filters)
  const matches = useMemo(() => matchingNumbers(elements, filters), [filters])
  const categoryCounts = useMemo(() => {
    const c = Object.fromEntries(CATEGORY_IDS.map((id) => [id, 0])) as Record<CategoryId, number>
    for (const e of elements) c[e.category]++
    return c
  }, [])
  const visible = useMemo(() => {
    const list = elements.filter((e) => matches.has(e.number))
    // When searching, the list view shows best matches first.
    if (filters.query.trim()) {
      const order = new Map(searchElements(filters.query, elements).map((e, i) => [e.number, i]))
      list.sort((a, b) => (order.get(a.number) ?? 0) - (order.get(b.number) ?? 0))
    }
    return list
  }, [matches, filters.query])

  const select = useCallback((z: number) => open(z), [open])
  const toggleCategory = useCallback((category: CategoryId) => dispatch({ type: 'toggleCategory', category }), [])
  const clearCategories = useCallback(() => dispatch({ type: 'clearCategories' }), [])
  const selectedElement = selected ? (elements[selected - 1] ?? null) : null
  const hoveredElement = hoveredZ ? (elements[hoveredZ - 1] ?? null) : null
  const stateOptions = useMemo(() => availableStates(elements), [])
  const statusText = describeFilterStatus(visible, elements.length, filters, filtering)

  return (
    <section aria-labelledby="explore-h">
      <h2 id="explore-h" className="sr-only">Periodic table of the elements</h2>

      {/* One toolbar: every control for the table lives here and nowhere else. */}
      <div role="search" aria-label="Table controls" className="observatory-card mb-4 space-y-3 rounded-xl border border-line bg-panel p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <div className="relative min-w-0 flex-1 basis-56 sm:max-w-sm">
            <label htmlFor="search" className="sr-only">Search elements by name, symbol or atomic number</label>
            <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              id="search"
              ref={searchRef}
              type="search"
              autoComplete="off"
              spellCheck={false}
              placeholder="Name, symbol, number"
              value={filters.query}
              onChange={(e) => dispatch({ type: 'setQuery', query: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  // `visible` is already filtered and ordered by search rank, so Enter never opens a hidden element.
                  const top = visible[0]
                  if (top) open(top.number, searchRef.current)
                } else if (e.key === 'Escape' && filters.query) {
                  e.preventDefault() // clears the text; a second Escape then closes the inspector
                  dispatch({ type: 'setQuery', query: '' })
                }
              }}
              className="h-10 w-full rounded-lg border border-line bg-panel pl-9 pr-10 text-sm placeholder:text-muted hover:bg-panel-2"
            />
            {filters.query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => { dispatch({ type: 'setQuery', query: '' }); searchRef.current?.focus() }}
                className="absolute right-0.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-md text-muted hover:text-text"
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>
          <div role="group" aria-label="View" className="flex overflow-hidden rounded-lg border border-line">
            {([['table', 'Table', LayoutGrid], ['list', 'List', List]] as const).map(([v, label, Icon]) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => dispatch({ type: 'setView', view: v })}
                className="inline-flex h-10 items-center gap-2 bg-panel px-3 text-sm hover:bg-panel-2 aria-pressed:bg-panel-2 aria-pressed:font-semibold"
              >
                <Icon size={16} aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>
          <ModeSelect
            view={modeView}
            onChange={(id) => {
              prevModeBeforeTempRef.current = null
              dispatch({ type: 'setMode', mode: id })
            }}
          />
        </div>

        <FilterBar
          filters={filters}
          filtering={filtering}
          statusText={statusText}
          stateOptions={stateOptions}
          onPeriod={(period) => dispatch({ type: 'setPeriod', period })}
          onGroup={(group) => dispatch({ type: 'setGroup', group })}
          onBlock={(block) => dispatch({ type: 'setBlock', block })}
          onState={(state) => dispatch({ type: 'setState', state })}
          onReset={() => dispatch({ type: 'resetFilters' })}
          rightSlot={filterRightSlot}
        />
        <TemperatureBar elements={elements} tempK={tempK} onChangeTemp={handleTempChange} rightSlot={tempRightSlot} />
        <ModeNotes view={modeView} />
      </div>

      <div className={wide ? 'grid grid-cols-[minmax(0,1fr)_26rem] items-start gap-5' : ''}>
        <div className="min-w-0">
          {view === 'table' ? (
            <>
              {small && <p className="mb-2 text-xs text-muted">Scroll sideways to see the whole table, or switch to List view.</p>}
              <PeriodicTable
                elements={elements}
                matches={matches}
                viewKind={modeView.kind}
                view={modeView}
                tones={tones}
                filtering={filtering}
                selected={selected}
                activeCategories={filters.categories}
                categoryCounts={categoryCounts}
                onSelect={select}
                onToggleCategory={toggleCategory}
                onClearCategories={clearCategories}
                onHover={setHoveredZ}
              />
            </>
          ) : (
            <>
              <div className="mb-4">
                {modeView.kind === 'family' ? (
                  <Legend active={filters.categories} counts={categoryCounts} onToggle={toggleCategory} />
                ) : (
                  <ModeLegend
                    view={modeView}
                    activeCategoryCount={filters.categories.size}
                    onClearCategories={clearCategories}
                  />
                )}
              </div>
              <ElementList elements={visible} selected={selected} tones={tones} onSelect={select} />
            </>
          )}
        </div>
        <DetailContainer
          element={selectedElement}
          hoveredElement={hoveredElement}
          onSelectElement={select}
          docked={wide}
          onBack={back}
        />
      </div>
    </section>
  )
}
