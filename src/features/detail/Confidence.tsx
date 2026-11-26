import { datasetMeta } from '../../data/index.ts'
import type { ElementRecord, PropertyKey } from '../../domain/schema.ts'
import { CONFIDENCE, CONFIDENCE_ORDER, confidenceOf, needsMarker, type ConfidenceId } from '../../lib/confidence.ts'
import { LICENCE_LABELS } from '../../lib/licence.ts'

const BORDER: Record<ConfidenceId, string> = {
  evaluated: '#3fb68b',
  compiled: '#5aa0e6',
  predicted: '#e0a23c',
  estimated: '#e08a3c',
  unverified: '#e0607a',
  unknown: '#8a97ab',
  derived: '#a98ae8',
}
// Estimated, unverified and unknown use a dashed border, predicted a dotted one: the cue is never colour alone (WCAG 1.4.1).
const DASH: Partial<Record<ConfidenceId, string>> = { predicted: 'dotted', estimated: 'dashed', unverified: 'dashed', unknown: 'dashed' }

/** One confidence label, with a glyph and a tooltip. Scientific confidence only: licensing has its own chip. */
export function ConfidenceChip({ id, className = '' }: { id: ConfidenceId; className?: string }) {
  const c = CONFIDENCE[id]
  return (
    <span
      title={c.meaning}
      data-confidence={id}
      className={`inline-flex items-center gap-1 rounded border px-1.5 py-px align-middle text-[0.7rem] font-semibold leading-snug text-text ${className}`}
      style={{ borderColor: BORDER[id], borderStyle: DASH[id] ?? 'solid' }}
    >
      <span aria-hidden="true">{c.glyph}</span>
      {c.label}
    </span>
  )
}

/** Marker next to a value that is predicted, estimated or unverified. Established values carry no marker (their source is listed below). */
export function Marker({ el, prop }: { el: ElementRecord; prop: PropertyKey }) {
  const status = el.provenance[prop].status
  if (!needsMarker(status)) return null
  return <ConfidenceChip id={confidenceOf(status).id} className="ml-2" />
}

/** Reuse terms of a source. Separate from confidence: a value can be well evaluated and still carry conditions. */
export function LicenceChip({ sourceId }: { sourceId: string }) {
  const source = datasetMeta.sources.find((s) => s.id === sourceId)
  if (!source) return null
  return (
    <span title={source.licence.note} className="inline-flex items-center rounded border border-line px-1.5 py-px text-[0.7rem] leading-snug text-text">
      {LICENCE_LABELS[source.licence.status]}
    </span>
  )
}

/** How many of this element's properties fall into each confidence class, always visible above the detailed list. */
export function ConfidenceSummary({ el }: { el: ElementRecord }) {
  const counts = new Map<ConfidenceId, number>()
  for (const p of Object.values(el.provenance)) {
    const id = confidenceOf(p.status).id
    counts.set(id, (counts.get(id) ?? 0) + 1)
  }
  return (
    <ul aria-label="Data confidence for this element" className="mt-2 flex flex-wrap gap-1.5">
      {CONFIDENCE_ORDER.filter((id) => counts.has(id)).map((id) => (
        <li key={id}>
          <ConfidenceChip id={id} />
          <span className="ml-1 text-xs text-muted">{counts.get(id)}</span>
        </li>
      ))}
    </ul>
  )
}

/** What each label means, for the footer. */
export function ConfidenceLegend() {
  return (
    <dl className="grid gap-x-4 gap-y-1.5 sm:grid-cols-[auto_1fr]">
      {CONFIDENCE_ORDER.filter((id) => id !== 'derived').map((id) => (
        <div key={id} className="contents">
          <dt><ConfidenceChip id={id} /></dt>
          <dd className="text-xs text-muted sm:self-center">{CONFIDENCE[id].meaning}</dd>
        </div>
      ))}
    </dl>
  )
}
