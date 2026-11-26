import type { FieldStatus } from '../domain/schema.ts'

/**
 * How far to trust a value. This is about SCIENTIFIC CONFIDENCE only. Reuse rights are a separate concept (see licence.ts):
 * a value can be critically evaluated and still carry attribution conditions, or be unverified and unlicensed.
 */
export type ConfidenceId = 'evaluated' | 'compiled' | 'predicted' | 'estimated' | 'unverified' | 'unknown' | 'derived'

export interface Confidence {
  id: ConfidenceId
  label: string
  /** One plain sentence for a tooltip or legend. */
  meaning: string
  /** A glyph so that the meaning never depends on colour alone. */
  glyph: string
}

export const CONFIDENCE: Readonly<Record<ConfidenceId, Confidence>> = {
  evaluated: { id: 'evaluated', label: 'Critically evaluated', glyph: '\u2713', meaning: 'Reviewed and published by an expert body (for example CIAAW, NIST or NUBASE).' },
  compiled: { id: 'compiled', label: 'Compiled from a secondary source', glyph: '\u2248', meaning: 'Copied from a handbook or database that cites its own sources; not independently checked here.' },
  predicted: { id: 'predicted', label: 'Predicted', glyph: '\u25B3', meaning: 'Calculated from theory. Nobody has measured it.' },
  estimated: { id: 'estimated', label: 'Estimated', glyph: '~', meaning: 'Judged from limited or indirect data. Not a direct measurement.' },
  unverified: { id: 'unverified', label: 'Unverified', glyph: '?', meaning: 'From a community dataset that cites no source. Not checked against an original.' },
  unknown: { id: 'unknown', label: 'Unknown', glyph: '\u2013', meaning: 'No value in any source used. Nothing has been guessed.' },
  derived: { id: 'derived', label: 'Derived by this app', glyph: '\u0192', meaning: 'Computed by this app from validated data using tested rules.' },
}

export const CONFIDENCE_ORDER: readonly ConfidenceId[] = ['evaluated', 'compiled', 'predicted', 'estimated', 'unverified', 'unknown', 'derived']

export function confidenceOf(status: FieldStatus): Confidence {
  switch (status) {
    case 'critically-evaluated':
    case 'experimentally-established':
      return CONFIDENCE.evaluated
    case 'compiled-secondary':
      return CONFIDENCE.compiled
    case 'predicted':
      return CONFIDENCE.predicted
    case 'estimated':
      return CONFIDENCE.estimated
    case 'unverified':
      return CONFIDENCE.unverified
    case 'derived':
      return CONFIDENCE.derived
    case 'unknown':
    case 'not-applicable':
      return CONFIDENCE.unknown
  }
}

/** True for values that must carry a visible marker next to the number: not established, not simply missing. */
export const needsMarker = (status: FieldStatus): boolean => status === 'predicted' || status === 'estimated' || status === 'unverified'
