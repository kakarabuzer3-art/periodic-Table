import { Download, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { elements, getElementBySymbol } from '../../data/index.ts'
import { COMPARE_MAX, COMPARE_MIN, compareRows, highlightIndices, toggleCompare } from '../../lib/compare.ts'
import { downloadCsv, downloadJson } from '../../lib/dataExport.ts'
import { searchElements } from '../../lib/search.ts'
import { SAFETY_DISCLAIMER } from '../../lib/safety.ts'

/**
 * Compare + Export (roadmap Step 5).
 * Compare 2-4 elements side by side (max/min highlighted), and download the
 * full 118-element dataset as CSV/JSON with provenance columns. Client-side only.
 */
export function CompareExportModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [selected, setSelected] = useState<string[]>(['Fe', 'Cu'])
  const [query, setQuery] = useState('')

  const dialogRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    if (!isOpen) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    const root = dialogRef.current
    const focusables = () =>
      root
        ? [...root.querySelectorAll<HTMLElement>('button:not([disabled]), input, select, [tabindex]:not([tabindex="-1"])')].filter(
            (el) => el.offsetParent !== null,
          )
        : []
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    focusables()[0]?.focus()
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        onClose()
        return
      }
      if (ev.key !== 'Tab') return
      const items = focusables()
      if (items.length === 0) return
      const first = items[0]!
      const last = items[items.length - 1]!
      const active = document.activeElement
      if (ev.shiftKey && (active === first || !root?.contains(active))) {
        ev.preventDefault()
        last.focus()
      } else if (!ev.shiftKey && (active === last || !root?.contains(active))) {
        ev.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      previouslyFocused?.focus?.()
    }
  }, [isOpen, onClose])

  const chosen = useMemo(
    () => selected.map((s) => getElementBySymbol(s)).filter((e): e is NonNullable<typeof e> => Boolean(e)),
    [selected],
  )
  const rows = useMemo(() => compareRows(chosen), [chosen])
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return searchElements(query, elements).slice(0, 8)
  }, [query])

  if (!isOpen) return null

  return (
    <div ref={dialogRef} className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto overscroll-contain bg-black/70 p-3 sm:p-6" role="dialog" aria-modal="true" aria-label="Compare elements and export data">
      <div className="w-full max-w-4xl rounded-2xl border border-line bg-panel p-4 shadow-2xl sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-text">Compare &amp; Export</h2>
            <p className="mt-1 text-sm text-muted">
              Pick {COMPARE_MIN}–{COMPARE_MAX} elements to compare side by side. Highest value in a row is marked
              <span className="font-semibold text-emerald-300"> ▲ highest</span>, lowest
              <span className="font-semibold text-sky-300"> ▼ lowest</span>. Empty = not in dataset / not known.
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close compare and export" className="inline-flex h-10 w-10 flex-none items-center justify-center rounded-lg border border-line text-text hover:bg-panel-2">
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {selected.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSelected((prev) => toggleCompare(prev, s))}
              aria-label={`Remove ${s} from compare`}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-accent/60 bg-accent/15 px-3 text-sm font-bold text-text"
            >
              {s} <X size={14} aria-hidden="true" />
            </button>
          ))}
          <input
            value={query}
            onChange={(ev) => setQuery(ev.target.value)}
            placeholder="Add element: type name or symbol, e.g. Gold or Au"
            aria-label="Search element to add to compare"
            className="min-h-10 min-w-56 flex-1 rounded-lg border border-line bg-panel-2 px-3 text-sm text-text focus:border-accent focus:outline-none"
          />
        </div>
        {matches.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {matches.map((e) => (
              <button
                key={e.symbol}
                type="button"
                disabled={selected.includes(e.symbol) || selected.length >= COMPARE_MAX}
                onClick={() => {
                  setSelected((prev) => toggleCompare(prev, e.symbol))
                  setQuery('')
                }}
                className="min-h-9 rounded-lg border border-line bg-ink/40 px-2.5 text-xs font-semibold text-text hover:border-accent disabled:opacity-40"
              >
                {e.symbol} · {e.name}
              </button>
            ))}
          </div>
        )}
        {selected.length >= COMPARE_MAX && <p className="mt-2 text-xs text-muted">Maximum {COMPARE_MAX} elements. Remove one to add another.</p>}

        {chosen.length < COMPARE_MIN ? (
          <p className="mt-4 rounded-lg border border-warn/40 bg-warn/10 p-3 text-sm text-text">Add at least {COMPARE_MIN} elements to see the comparison table.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-sm">
              <thead>
                <tr>
                  <th className="border-b border-line p-2 text-left text-muted">Property</th>
                  {chosen.map((e) => (
                    <th key={e.symbol} className="border-b border-line p-2 text-left text-text">
                      {e.symbol} · {e.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const hi = highlightIndices(row.numeric)
                  return (
                    <tr key={row.label}>
                      <th className="border-b border-line/60 p-2 text-left font-medium text-muted">
                        {row.label}
                        {row.unit ? <span className="block text-[0.68rem] font-normal">({row.unit})</span> : null}
                      </th>
                      {row.values.map((v, i) => (
                        <td key={i} className="border-b border-line/60 p-2 text-text">
                          {v ?? <span className="italic text-muted">Not known</span>}
                          {hi.max.includes(i) && <span className="ml-1.5 text-xs font-bold text-emerald-300">▲ highest</span>}
                          {hi.min.includes(i) && <span className="ml-1.5 text-xs font-bold text-sky-300">▼ lowest</span>}
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        <section aria-label="Export data" className="mt-6 rounded-xl border border-line bg-ink/40 p-4">
          <h3 className="text-sm font-bold text-text">Export all 118 elements</h3>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            CSV or JSON with key properties plus a provenance column per property (source + confidence status), so a
            student or researcher can cite where each value came from. Download happens in your browser — no server.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={downloadCsv} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-accent/70 bg-accent/15 px-3.5 text-xs font-bold text-accent hover:bg-accent/25">
              <Download size={15} aria-hidden="true" /> Download CSV
            </button>
            <button type="button" onClick={downloadJson} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-accent/70 bg-accent/15 px-3.5 text-xs font-bold text-accent hover:bg-accent/25">
              <Download size={15} aria-hidden="true" /> Download JSON
            </button>
          </div>
          <p className="mt-3 text-[0.7rem] leading-relaxed text-muted">{SAFETY_DISCLAIMER}</p>
        </section>
      </div>
    </div>
  )
}
