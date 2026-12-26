import { CATEGORIES } from '../../domain/classification.ts'
import type { ElementRecord } from '../../domain/schema.ts'
import { formatMassShort } from '../../lib/format.ts'
import type { Tone } from '../../lib/tableModes.ts'
import { toneStyle } from './toneStyle.ts'

interface Props {
  elements: readonly ElementRecord[]
  selected: number | null
  /** One tone per element (index = atomic number - 1) when a colour mode other than families is active. */
  tones?: readonly (Tone | null)[]
  onSelect: (z: number) => void
}

/** Linear, filterable alternative to the grid. Easier on small screens and for screen readers. */
export function ElementList({ elements, selected, tones, onSelect }: Props) {
  if (elements.length === 0) {
    return (
      <p role="status" className="rounded-lg border border-line bg-panel p-6 text-center text-muted">
        No elements match the current search and filters.
      </p>
    )
  }
  return (
    <ul className="grid grid-cols-[minmax(0,1fr)] gap-1.5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Elements">
      {elements.map((e) => {
        const tone = tones?.[e.number - 1] ?? null
        return (
          <li key={e.number} className="min-w-0">
            <button
              type="button"
              data-z={e.number}
              data-cat={tone ? undefined : e.category}
              aria-current={selected === e.number ? 'true' : undefined}
              onClick={() => onSelect(e.number)}
              className="flex w-full items-center gap-3 rounded-lg border border-line bg-panel px-3 py-2 text-left hover:bg-panel-2 aria-[current=true]:border-accent"
              style={toneStyle(tone)}
            >
              <span
                className="list-sym grid h-11 w-11 flex-none place-items-center rounded-md border-t-[3px] text-lg font-bold"
                data-heat={tone?.heat ? 'true' : undefined}
                data-nodata={tone?.noData ? 'true' : undefined}
                aria-hidden="true"
              >
                {e.symbol}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{e.name}</span>
                <span className="block truncate text-xs text-muted">
                  {e.number} &middot; {CATEGORIES[e.category].label}
                  {e.classificationBasis === 'predicted' ? ' (predicted)' : ''}
                </span>
                {tone && <span className="block truncate text-xs text-text">{tone.full}</span>}
              </span>
              <span className="flex-none font-mono text-xs text-muted">
                {tone?.glyph && <span aria-hidden="true" className="mr-1 text-text">{tone.glyph}</span>}
                {tone ? tone.tag : formatMassShort(e)}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
