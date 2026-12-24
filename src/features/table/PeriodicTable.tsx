import { memo, useCallback, useEffect, useState, type KeyboardEvent } from 'react'
import type { CategoryId } from '../../domain/classification.ts'
import type { ElementRecord } from '../../domain/schema.ts'
import { neighbor, type Direction } from '../../lib/gridNav.ts'
import { ElementTile } from './ElementTile.tsx'
import type { ModeView, Tone } from '../../lib/tableModes.ts'
import { Legend } from './Legend.tsx'
import { ModeLegend } from './ModeLegend.tsx'

interface Props {
  elements: readonly ElementRecord[]
  matches: ReadonlySet<number>
  view: ModeView
  viewKind: ModeView['kind']
  /** One tone per element, index = atomic number - 1; null entries in the family mode. */
  tones: readonly (Tone | null)[]
  filtering: boolean
  selected: number | null
  activeCategories: ReadonlySet<CategoryId>
  categoryCounts: Readonly<Record<CategoryId, number>>
  onSelect: (z: number) => void
  onToggleCategory: (c: CategoryId) => void
  onClearCategories?: () => void
  onHover?: (z: number | null) => void
}

const KEY_TO_DIR: Record<string, Direction> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
}

const GROUPS = Array.from({ length: 18 }, (_, i) => i + 1)
const PERIODS = [1, 2, 3, 4, 5, 6, 7]

// Memoised with a custom compare: while scrubbing, `view` is a new object
// every commit but only its kind matters here; tones are identity-stable.
export const PeriodicTable = memo(function PeriodicTable(props: Props) {
  const { elements, matches, filtering, selected, onSelect } = props
  // Roving tabindex: exactly one tile is in the tab order, so Tab skips the other 117.
  const [focusZ, setFocusZ] = useState<number>(selected ?? 1)
  // Roving tabindex must follow external selection (search, deep link, filter),
  // otherwise Tab lands on a stale tile that is not the selected element.
  useEffect(() => {
    if (selected !== null) setFocusZ(selected)
  }, [selected])
  const handleFocus = useCallback((z: number) => setFocusZ(z), [])

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // Never hijack browser/OS shortcuts: Alt/Ctrl/Meta/Shift + arrows keep their meaning.
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const dir = KEY_TO_DIR[event.key]
    const z = Number((event.target as HTMLElement).closest<HTMLElement>('[data-z]')?.dataset.z)
    if (!dir || !Number.isInteger(z)) return
    const current = elements[z - 1]
    const target = current && neighbor(elements, current, dir)
    if (!target) return
    event.preventDefault()
    event.currentTarget.querySelector<HTMLElement>(`[data-z="${target.number}"]`)?.focus()
  }

  return (
    <div className="overflow-x-auto pb-2" tabIndex={-1}>
      {/* The group is a keyboard-navigable composite: arrow keys move between tiles. */}
      <div
        className="pt"
        role="group"
        aria-label="Periodic table of the elements. Use the arrow keys to move between elements."
        onKeyDown={onKeyDown}
        onMouseLeave={() => props.onHover?.(null)}
      >
        {GROUPS.map((g) => (
          <span key={`g${g}`} className="pt-label" aria-hidden="true" style={{ gridRow: 1, gridColumn: g + 1 }}>{g}</span>
        ))}
        {PERIODS.map((p) => (
          <span key={`p${p}`} className="pt-label" aria-hidden="true" style={{ gridRow: p + 1, gridColumn: 1 }}>{p}</span>
        ))}

        <div style={{ gridRow: '2 / 5', gridColumn: '4 / 14' }} className="self-start">
          {props.viewKind === 'family' ? (
            <Legend active={props.activeCategories} counts={props.categoryCounts} onToggle={props.onToggleCategory} />
          ) : (
            <ModeLegend
              view={props.view}
              activeCategoryCount={props.activeCategories.size}
              onClearCategories={props.onClearCategories}
            />
          )}
        </div>

        <span className="marker" data-cat="lanthanoid" aria-hidden="true" style={{ gridRow: 7, gridColumn: 4 }}>57&ndash;71</span>
        <span className="marker" data-cat="actinoid" aria-hidden="true" style={{ gridRow: 8, gridColumn: 4 }}>89&ndash;103</span>

        {elements.map((e) => (
          <ElementTile
            key={e.number}
            element={e}
            tone={props.tones[e.number - 1] ?? null}
            selected={selected === e.number}
            dimmed={filtering && !matches.has(e.number)}
            tabbable={focusZ === e.number}
            onSelect={onSelect}
            onFocusTile={handleFocus}
            onHover={props.onHover}
          />
        ))}
      </div>
    </div>
  )
}, (a, b) =>
  a.elements === b.elements && a.matches === b.matches && a.viewKind === b.viewKind &&
  a.tones === b.tones && a.filtering === b.filtering && a.selected === b.selected &&
  a.activeCategories === b.activeCategories && a.categoryCounts === b.categoryCounts &&
  a.onSelect === b.onSelect && a.onToggleCategory === b.onToggleCategory &&
  a.onClearCategories === b.onClearCategories && a.onHover === b.onHover &&
  // Legend inside needs fresh counts/labels when they actually change.
  JSON.stringify(a.view.legend) === JSON.stringify(b.view.legend) && a.view.label === b.view.label)
