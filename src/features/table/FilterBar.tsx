import { RotateCcw } from 'lucide-react'
import { useId } from 'react'
import type { Block } from '../../domain/layout.ts'
import type { Filters, StateFilter } from '../../lib/filters.ts'

interface Props {
  filters: Filters
  filtering: boolean
  /** The sentence describing what matched (see describeFilterStatus). */
  statusText: string
  /** State choices to offer; 'Unknown' appears only when some element lacks a state. */
  stateOptions: readonly StateFilter[]
  onPeriod: (p: number | null) => void
  onGroup: (g: number | null) => void
  onBlock: (b: Block | null) => void
  onState: (s: StateFilter | null) => void
  onReset: () => void
  rightSlot?: React.ReactNode
}

const selectClass =
  'h-10 rounded-lg border border-line bg-panel px-2.5 text-sm text-text hover:bg-panel-2'

function Field({ label, id, children }: { label: string; id: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <label htmlFor={id} className="text-sm text-muted">{label}</label>
      {children}
    </div>
  )
}

export function FilterBar({ filters, filtering, statusText, stateOptions, onPeriod, onGroup, onBlock, onState, onReset, rightSlot }: Props) {
  const uid = useId()
  const toNum = (v: string) => (v === '' ? null : Number(v))
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2" role="group" aria-label="Table filters">
      <Field label="Period" id={`${uid}-p`}>
        <select id={`${uid}-p`} className={selectClass} value={filters.period ?? ''} onChange={(e) => onPeriod(toNum(e.target.value))}>
          <option value="">All</option>
          {[1, 2, 3, 4, 5, 6, 7].map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
      </Field>
      <Field label="Group" id={`${uid}-g`}>
        <select id={`${uid}-g`} className={selectClass} value={filters.group ?? ''} onChange={(e) => onGroup(toNum(e.target.value))}>
          <option value="">All</option>
          {Array.from({ length: 18 }, (_, i) => i + 1).map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
      </Field>
      <Field label="Block" id={`${uid}-b`}>
        <select id={`${uid}-b`} className={selectClass} value={filters.block ?? ''} onChange={(e) => onBlock((e.target.value || null) as Block | null)}>
          <option value="">All</option>
          {(['s', 'p', 'd', 'f'] as const).map((b) => <option key={b} value={b}>{b}-block</option>)}
        </select>
      </Field>
      <Field label="State" id={`${uid}-s`}>
        <select
          id={`${uid}-s`}
          className={selectClass}
          title="Physical state at 298.15 K (25 °C) and 1 atm. The states are unverified community data; for elements 100 and above they are predictions."
          value={filters.state ?? ''}
          onChange={(e) => onState((e.target.value || null) as StateFilter | null)}
        >
          <option value="">All</option>
          {stateOptions.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </Field>
      <button
        type="button"
        onClick={onReset}
        disabled={!filtering}
        className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-panel px-3 text-sm hover:bg-panel-2 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <RotateCcw size={15} aria-hidden="true" />
        Reset filters
      </button>
      {rightSlot && <div className="ml-auto flex flex-wrap items-center gap-2">{rightSlot}</div>}
      <p role="status" aria-live="polite" className="basis-full text-sm text-muted">{statusText}</p>
    </div>
  )
}
