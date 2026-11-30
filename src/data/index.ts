import type { Dataset, ElementRecord } from '../domain/schema.ts'
import raw from './elements.json'

/**
 * Dataset is strictly validated with DatasetSchema at build time (`npm run data:build`)
 * and in `dataset.test.ts`. Using a lightweight structural guard here keeps Zod (~92 KB)
 * completely out of the eager initial page bundle for faster Chrome startup.
 */
function assertDatasetShape(value: unknown): Dataset {
  if (typeof value !== 'object' || value === null) {
    throw new Error('Element dataset failed validation: root payload is not an object')
  }
  const candidate = value as Partial<Dataset>
  if (!Array.isArray(candidate.elements) || candidate.elements.length !== 118) {
    throw new Error('Element dataset failed validation: expected 118 elements')
  }
  const first = candidate.elements[0]
  const last = candidate.elements[117]
  if (first?.number !== 1 || first.symbol !== 'H' || last?.number !== 118 || last.symbol !== 'Og') {
    throw new Error('Element dataset failed validation: canonical element boundaries mismatch')
  }
  if (!candidate.meta || typeof candidate.meta.retrieved !== 'string' || !Array.isArray(candidate.meta.sources)) {
    throw new Error('Element dataset failed validation: missing metadata')
  }
  return candidate as Dataset
}

const dataset: Dataset = assertDatasetShape(raw)

export const elements: readonly ElementRecord[] = dataset.elements
export const datasetMeta = dataset.meta

const bySymbol = new Map(elements.map((e) => [e.symbol.toLowerCase(), e]))
const bySlug = new Map(elements.map((e) => [e.name.toLowerCase(), e]))

export function getElementBySymbol(symbol: string): ElementRecord | undefined {
  return bySymbol.get(symbol.toLowerCase())
}

export function getElementBySlug(slug: string): ElementRecord | undefined {
  return bySlug.get(slug.toLowerCase())
}

export type { ElementRecord }
