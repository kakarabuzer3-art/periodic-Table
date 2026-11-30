import { memo } from 'react'
import type { ElementRecord } from '../../domain/schema.ts'
import { formatMassShort, tileContext } from '../../lib/format.ts'
import type { Tone } from '../../lib/tableModes.ts'
import { toneStyle } from './toneStyle.ts'

interface Props {
  element: ElementRecord
  /** How the current colour mode paints this tile; null in the family mode. */
  tone: Tone | null
  selected: boolean
  dimmed: boolean
  tabbable: boolean
  onSelect: (z: number) => void
  onFocusTile: (z: number) => void
  onHover?: (z: number | null) => void
}

function ElementTileImpl({ element: e, tone, selected, dimmed, tabbable, onSelect, onFocusTile, onHover }: Props) {
  return (
    <button
      type="button"
      className="tile"
      data-z={e.number}
      data-cat={tone ? undefined : e.category}
      data-heat={tone?.heat ? 'true' : undefined}
      data-nodata={tone?.noData ? 'true' : undefined}
      data-dimmed={dimmed}
      data-predicted={tone ? tone.estimated : e.classificationBasis === 'predicted'}
      aria-current={selected ? 'true' : undefined}
      tabIndex={tabbable ? 0 : -1}
      style={{ gridRow: e.position.row + 1, gridColumn: e.position.col + 1, ...toneStyle(tone) }}
      onClick={() => onSelect(e.number)}
      onMouseEnter={() => onHover?.(e.number)}
      onFocus={() => {
        onFocusTile(e.number)
        onHover?.(e.number)
      }}
    >
      {/* The accessible name is built from the VISIBLE text (spans hidden by CSS are left out of it), so it always matches what is on screen.
          The hidden span adds what a narrow tile cannot show. Explicit spaces keep the visible text "26 Fe Iron 55.845" readable. */}
      <span className="tile-z">{e.number}</span>{' '}
      {tone?.glyph && <span className="tile-glyph" aria-hidden="true">{tone.glyph}</span>}
      <span className="tile-sym">{e.symbol}</span>{' '}
      <span className="tile-name">{e.name}</span>{' '}
      <span className="tile-mass">{tone ? tone.tag : formatMassShort(e)}</span>
      <span className="sr-only">, {tileContext(e, tone)}</span>
    </button>
  )
}

export const ElementTile = memo(ElementTileImpl)
