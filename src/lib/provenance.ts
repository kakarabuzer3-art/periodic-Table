import type { ElementRecord, FieldStatus, PropertyKey } from '../domain/schema.ts'

export const PROPERTY_LABELS: Readonly<Record<PropertyKey, string>> = {
  atomicMass: 'Atomic weight',
  classification: 'Chemical family',
  phase: 'Physical state',
  appearance: 'Appearance',
  density: 'Density',
  meltingPoint: 'Melting point',
  boilingPoint: 'Boiling point',
  molarHeatCapacity: 'Molar heat capacity',
  thermalConductivity: 'Thermal conductivity',
  electronegativity: 'Electronegativity',
  electronAffinity: 'Electron affinity',
  ionizationEnergy1: 'First ionization energy',
  electronConfiguration: 'Electron configuration',
  oxidationStates: 'Oxidation states',
  discovery: 'Discovery',
  namedBy: 'Named by',
  nameOrigin: 'Name origin',
  uses: 'Uses',
  occurrence: 'Where it is found',
  abundanceCrust: 'Abundance in the crust',
  abundanceSea: 'Abundance in seawater',
}

export const STATUS_LABELS: Readonly<Record<FieldStatus, string>> = {
  'critically-evaluated': 'Critically evaluated',
  'experimentally-established': 'Experimentally established',
  'compiled-secondary': 'Compiled from a secondary source',
  predicted: 'Predicted (theoretical, not measured)',
  estimated: 'Estimated (no direct measurement)',
  unverified: 'Unverified (community dataset: no citation, no licence)',
  unknown: 'Unknown',
  'not-applicable': 'Not applicable',
  derived: 'Derived by this app from validated data',
}

/** True when THIS element's value for the property is an estimate or a theoretical prediction. */
export const isPredicted = (e: ElementRecord, prop: PropertyKey): boolean => e.provenance[prop].status === 'predicted'

/** True when the value was NOT directly measured: either predicted (theory) or estimated (indirect). Drives asterisks and badges. */
export const isUnmeasured = (e: ElementRecord, prop: PropertyKey): boolean => {
  const s = e.provenance[prop].status
  return s === 'predicted' || s === 'estimated'
}

/** The badge word for a value that is not directly measured, or null for an established value. */
export const unmeasuredLabel = (e: ElementRecord, prop: PropertyKey): 'Predicted' | 'Estimated' | null => {
  const s = e.provenance[prop].status
  return s === 'predicted' ? 'Predicted' : s === 'estimated' ? 'Estimated' : null
}
