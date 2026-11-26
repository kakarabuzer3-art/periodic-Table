import type { ElementRecord } from '../domain/schema.ts'
import { confidenceOf } from './confidence.ts'
import type { Filters } from './filters.ts'

/**
 * The sentence that tells you what the filters matched. With a State filter on it also says how reliable the matched states are,
 * so a list of "solids" is never read as a list of measured facts when the state is community data or a prediction.
 */
export function describeFilterStatus(matched: readonly ElementRecord[], total: number, filters: Filters, filtering: boolean): string {
  if (!filtering) return `${total} elements`
  const head = `${matched.length} of ${total} elements match`
  if (filters.state === null || matched.length === 0) return head
  const n = { unverified: 0, predicted: 0, estimated: 0, other: 0 }
  for (const e of matched) {
    const c = confidenceOf(e.provenance.phase.status).id
    if (c === 'unverified' || c === 'predicted' || c === 'estimated') n[c]++
    else n.other++
  }
  const parts: string[] = []
  if (n.unverified) parts.push(`${n.unverified} unverified (community data)`)
  if (n.estimated) parts.push(`${n.estimated} estimated`)
  if (n.predicted) parts.push(`${n.predicted} predicted`)
  if (n.other) parts.push(`${n.other} from other sources`)
  return `${head}. Physical state of these: ${parts.join(', ')}. None is a verified measurement.`
}
