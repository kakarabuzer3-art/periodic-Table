import { datasetMeta, elements } from '../data/index.ts'
import { CATEGORIES } from '../domain/classification.ts'
import type { ElementRecord, PropertyKey } from '../domain/schema.ts'
import { APP_VERSION } from './appVersion.ts'
import { safetyFor } from './safety.ts'

export const EXPORT_VERSION = APP_VERSION

export interface ExportRow {
  [key: string]: string | number | null
}

function prov(el: ElementRecord, key: PropertyKey): string {
  const p = el.provenance[key]
  return `${p.sourceId} (${p.status})`
}

export function exportRows(list: readonly ElementRecord[] = elements): ExportRow[] {
  return list.map((el) => ({
    atomicNumber: el.number,
    symbol: el.symbol,
    name: el.name,
    category: CATEGORIES[el.category].label,
    period: el.period,
    group: el.group,
    block: el.block,
    atomicWeight: el.atomicMass.value,
    atomicWeightKind: el.atomicMass.kind,
    atomicWeightProvenance: prov(el, 'atomicMass'),
    phase298K: el.phase,
    phaseProvenance: prov(el, 'phase'),
    meltingPointK: el.meltingPointK,
    meltingPointProvenance: prov(el, 'meltingPoint'),
    boilingPointK: el.boilingPointK,
    boilingPointProvenance: prov(el, 'boilingPoint'),
    densityValue: el.density?.value ?? null,
    densityUnit: el.density?.unit ?? null,
    densityProvenance: prov(el, 'density'),
    electronegativityPauling: el.electronegativityPauling,
    electronegativityProvenance: prov(el, 'electronegativity'),
    ionizationEnergy1KJPerMol: el.ionizationEnergy1?.kJPerMol ?? null,
    ionizationEnergy1Provenance: prov(el, 'ionizationEnergy1'),
    electronAffinityKJPerMol: el.electronAffinityKJPerMol,
    electronAffinityProvenance: prov(el, 'electronAffinity'),
    discoveryYear: el.discovery.year,
    discoverers: el.discovery.discoverers,
    discoveryAncient: el.discovery.ancient ? 'yes' : 'no',
    discoveryProvenance: prov(el, 'discovery'),
    namedBy: el.namedBy,
    namedByProvenance: prov(el, 'namedBy'),
    abundanceCrustMgPerKg: el.abundanceCrustMgPerKg,
    abundanceCrustProvenance: prov(el, 'abundanceCrust'),
    abundanceSeaMgPerKg: el.abundanceSeaMgPerKg,
    abundanceSeaProvenance: prov(el, 'abundanceSea'),
    safetyLabelsGeneralGuidance: safetyFor(el).labels.map((l) => l.label).join('; '),
  }))
}

export const EXPORT_HEADERS: readonly string[] = Object.keys(exportRows(elements.slice(0, 1))[0] ?? {})

export function csvEscape(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return ''
  // Numbers stay numbers: the formula-injection guard is for text cells only,
  // or every negative value (electron affinity, discovery BCE) becomes text.
  if (typeof value === 'number') return String(value)
  const raw = String(value)
  const s = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw
  return /[",\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s
}

export function buildCsv(list: readonly ElementRecord[] = elements, exportedAt = new Date()): string {
  const rows = exportRows(list)
  const note = [
    `# Periodic Table Explorer data export v${EXPORT_VERSION}`,
    `# Exported: ${exportedAt.toISOString()}`,
    `# Dataset retrieved: ${datasetMeta.retrieved}; sources: ${datasetMeta.sources.map((s) => s.id).join(', ')}`,
    '# Provenance columns give source id and confidence status per property. Empty cell = not in dataset / not known.',
    '# Safety labels are general guidance only, not an SDS or official GHS classification.',
  ]
  return [...note, EXPORT_HEADERS.join(','), ...rows.map((r) => EXPORT_HEADERS.map((h) => csvEscape(r[h])).join(','))].join('\n') + '\n'
}

export function buildJson(list: readonly ElementRecord[] = elements, exportedAt = new Date()): string {
  return (
    JSON.stringify(
      {
        meta: {
          title: 'Periodic Table Explorer — 118 elements export',
          appVersion: EXPORT_VERSION,
          exportedAt: exportedAt.toISOString(),
          datasetRetrieved: datasetMeta.retrieved,
          generatedFrom: datasetMeta.generatedFrom,
          sources: datasetMeta.sources.map((s) => ({ id: s.id, name: s.name, url: s.url, licenceStatus: s.licence.status })),
          note: 'Provenance fields give source id and confidence status per property. null = not in dataset / not known. Safety labels are general guidance only, not an SDS or official GHS classification.',
          count: list.length,
        },
        elements: exportRows(list),
      },
      null,
      2,
    ) + '\n'
  )
}

/** Client-side download; no server involved. */
export function downloadText(filename: string, text: string, mime: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: `${mime};charset=utf-8` }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000) // Safari may cancel if revoked instantly
}

export function downloadCsv(): void {
  downloadText(`periodic-table-elements-v${APP_VERSION}.csv`, buildCsv(), 'text/csv')
}

export function downloadJson(): void {
  downloadText(`periodic-table-elements-v${APP_VERSION}.json`, buildJson(), 'application/json')
}
