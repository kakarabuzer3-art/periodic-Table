import { MODES, type ModeId, type ModeView } from '../../lib/tableModes.ts'

interface SelectProps {
  view: ModeView
  onChange: (id: ModeId) => void
}

/** The colour-mode menu: one control inside the toolbar. */
export function ModeSelect({ view, onChange }: SelectProps) {
  return (
    <div className="flex min-w-0 max-w-full flex-wrap items-center gap-x-2 gap-y-1">
      <label htmlFor="table-mode" className="text-sm text-muted">Colour the table by</label>
      <select
        id="table-mode"
        value={view.id}
        aria-describedby="mode-blurb"
        onChange={(e) => onChange(e.target.value as ModeId)}
        className="h-10 w-full min-w-0 max-w-full rounded-lg border border-line bg-panel px-2.5 text-sm text-text hover:bg-panel-2 sm:w-auto"
      >
        <optgroup label="Group the elements">
          {MODES.filter((m) => m.group === 'group').map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
        </optgroup>
        <optgroup label="Compare a measurement">
          {MODES.filter((m) => m.group === 'measure').map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
        </optgroup>
      </select>
    </div>
  )
}

/** Says, in plain English, what the current colouring means, so a colour is never read without its caveats. */
export function ModeNotes({ view }: { view: ModeView }) {
  return (
    <div>
      <p id="mode-blurb" className="max-w-4xl text-sm leading-relaxed text-muted">{view.blurb}</p>
      {view.caveats.length > 0 && (
        <details className="mt-1.5 text-sm">
          <summary className="inline-flex min-h-8 cursor-pointer items-center text-text underline decoration-dotted underline-offset-4">
            Good to know ({view.caveats.length})
          </summary>
          <ul className="mt-1.5 list-disc space-y-1.5 pl-5 text-muted">
            {view.caveats.map((c) => <li key={c}>{c}</li>)}
          </ul>
        </details>
      )}
    </div>
  )
}
