import { toneStyle } from './toneStyle.ts'
import type { LegendItem, ModeView } from '../../lib/tableModes.ts'

interface Props {
  view: ModeView
  /** Category filters stay active in every mode; offer a direct clear action here so users are never trapped. */
  activeCategoryCount: number
  onClearCategories?: () => void
}

function Swatch({ item }: { item: LegendItem }) {
  const style = toneStyle({ tag: '', full: '', glyph: null, color: item.color, heat: item.heat, noData: item.noData, estimated: false })
  return (
    <span
      aria-hidden="true"
      className="legend-swatch"
      data-heat={item.heat ? 'true' : undefined}
      data-nodata={item.noData ? 'true' : undefined}
      style={{ ...style, background: item.heat ? item.heat.bg : item.color ?? undefined }}
    >
      {item.glyph}
    </span>
  )
}

/** Key for the current colour mode. Every entry has text; colour is never the only signal. */
export function ModeLegend({ view, activeCategoryCount, onClearCategories }: Props) {
  return (
    <div aria-label={`Key: ${view.label}`} role="group" className="flex flex-col gap-2">
      <ul className="flex flex-wrap gap-1.5">
        {view.legend.map((item) => (
          <li key={item.key} className="legend-item">
            <Swatch item={item} />
            <span>
              {item.label}
              {view.unit && item.heat && <span className="sr-only"> {view.unit}</span>}
            </span>
            <span className="font-mono text-[0.65rem] text-muted tabular-nums">{item.count}</span>
          </li>
        ))}
      </ul>
      {view.unit && <p className="text-xs text-muted">Unit: {view.unit}. The number on each tile is its value. Each colour step holds a range of values.</p>}
      {view.estimatedCount > 0 && (
        <p className="text-xs text-muted">
          <span className="font-semibold text-text">*</span> estimated, calculated or predicted, not measured ({view.estimatedCount} elements)
        </p>
      )}
      {activeCategoryCount > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-warn">
          <span>A category filter is on ({activeCategoryCount} selected). Switch to Element families to change it, or</span>
          {onClearCategories ? (
            <button
              type="button"
              onClick={onClearCategories}
              className="min-h-8 rounded border border-warn/60 bg-warn/10 px-2.5 py-1 font-semibold text-text hover:bg-warn/20"
            >
              Clear family filter
            </button>
          ) : (
            <span>use Reset filters.</span>
          )}
        </div>
      )}
    </div>
  )
}
