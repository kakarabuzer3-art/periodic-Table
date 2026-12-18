import { z } from 'zod'
import { CANONICAL_ELEMENTS, ELEMENT_COUNT } from './canonical.ts'
import { CATEGORY_IDS } from './classification.ts'
import { positionOf, blockOf, groupOf, periodOf } from './layout.ts'

export const FIELD_STATUSES = [
  'critically-evaluated',
  'experimentally-established',
  'compiled-secondary',
  /** Computed or theoretically calculated; nobody has measured it. */
  'predicted',
  /** Judged from limited or indirect data (for example a never-isolated element); not a direct measurement. */
  'estimated',
  /** Taken from the community dataset, which cites no source and has no licence. Not checked against an original. */
  'unverified',
  'unknown',
  'not-applicable',
  /** Computed by this app from validated data and its own tested rules. */
  'derived',
] as const
export type FieldStatus = (typeof FIELD_STATUSES)[number]

/** Every property that carries its own provenance record on each element. */
export const PROPERTY_KEYS = [
  'atomicMass',
  'classification',
  'phase',
  'appearance',
  'density',
  'meltingPoint',
  'boilingPoint',
  'molarHeatCapacity',
  'thermalConductivity',
  'electronegativity',
  'electronAffinity',
  'ionizationEnergy1',
  'electronConfiguration',
  'oxidationStates',
  'discovery',
  'namedBy',
  'nameOrigin',
  'uses',
  'occurrence',
  'abundanceCrust',
  'abundanceSea',
] as const
export type PropertyKey = (typeof PROPERTY_KEYS)[number]

export const ProvenanceEntrySchema = z.strictObject({
  sourceId: z.string().min(1),
  status: z.enum(FIELD_STATUSES),
  /** What is special about THIS element's value (an estimate, an interval, a fallback source, ...). */
  note: z.string().optional(),
})
export type ProvenanceEntry = z.infer<typeof ProvenanceEntrySchema>

export const AtomicMassSchema = z.discriminatedUnion('kind', [
  /** CIAAW standard atomic weight with a standard uncertainty: value +/- uncertainty (u). */
  z.strictObject({ kind: z.literal('standard'), value: z.number().positive(), uncertainty: z.number().positive() }),
  /** CIAAW publishes an interval [lower, upper]; `value` is the CIAAW conventional (abridged) value for that element. */
  z.strictObject({ kind: z.literal('interval'), value: z.number().positive(), lower: z.number().positive(), upper: z.number().positive() }),
  /** No standard atomic weight: the mass number of a long-lived isotope, shown in brackets. */
  z.strictObject({ kind: z.literal('massNumber'), value: z.number().int().positive() }),
])
export type AtomicMass = z.infer<typeof AtomicMassSchema>

const nullableNumber = z.number().finite().nullable()

export const ElementSchema = z
  .strictObject({
    number: z.number().int().min(1).max(ELEMENT_COUNT),
    symbol: z.string().regex(/^[A-Z][a-z]?$/),
    name: z.string().min(3),

    period: z.number().int().min(1).max(7),
    group: z.number().int().min(1).max(18).nullable(),
    block: z.enum(['s', 'p', 'd', 'f']),
    position: z.strictObject({
      row: z.number().int().min(1).max(10),
      col: z.number().int().min(1).max(18),
      section: z.enum(['main', 'lanthanoid', 'actinoid']),
    }),

    category: z.enum(CATEGORY_IDS),
    classificationBasis: z.enum(['established', 'predicted']),
    classificationNote: z.string().optional(),

    atomicMass: AtomicMassSchema,

    /** Physical state at 298.15 K and 1 atm; checked against melting/boiling points in the tests. */
    phase: z.enum(['Solid', 'Liquid', 'Gas']).nullable(),
    appearance: z.string().nullable(),
    density: z.strictObject({ value: z.number().positive(), unit: z.enum(['g/cm3', 'g/L']) }).nullable(),
    meltingPointK: nullableNumber,
    boilingPointK: nullableNumber,
    molarHeatJPerMolK: nullableNumber,

    electronegativityPauling: nullableNumber,
    electronAffinityKJPerMol: nullableNumber,

    shells: z.array(z.number().int().positive()).min(1).max(7),
    electronConfiguration: z.string().min(2),
    electronConfigurationShort: z.string().min(2),
    /** False when the source marks the configuration as not yet confirmed. */
    electronConfigurationConfirmed: z.boolean(),

    namedBy: z.string().nullable(),
    discovery: z.strictObject({
      year: z.number().int().nullable(),
      discoverers: z.string().nullable(),
      location: z.string().nullable(),
      /** Known since antiquity: no individual discoverer or year. */
      ancient: z.boolean(),
    }),
    nameOrigin: z.string().nullable(),
    /** Main applications as compiled by the secondary source; original source not stated. */
    uses: z.string().nullable(),
    /** Where the element is found / how it is obtained, as compiled by the secondary source. */
    occurrence: z.string().nullable(),
    abundanceCrustMgPerKg: z.number().nonnegative().nullable(),
    abundanceSeaMgPerKg: z.number().nonnegative().nullable(),
    thermalConductivityWPerMK: nullableNumber,
    oxidationStates: z.strictObject({ common: z.array(z.number().int()), other: z.array(z.number().int()) }),
    /** First ionisation energy from NIST ASD (via the mendeleev package). */
    ionizationEnergy1: z
      .strictObject({
        eV: z.number().positive(),
        kJPerMol: z.number().positive(),
        uncertaintyEV: z.number().nonnegative().nullable(),
        basis: z.enum(['measured', 'semi-empirical', 'theoretical']),
      })
      .nullable(),
    /** Successive ionisation energies (IE1..IE12 where available) from NIST ASD via mendeleev. */
    ionizationEnergies: z.array(
      z.strictObject({
        stage: z.number().int().positive(),
        eV: z.number().positive(),
        kJPerMol: z.number().positive(),
        basis: z.enum(['measured', 'semi-empirical', 'theoretical']),
      }),
    ),
    noStableIsotope: z.boolean(),
    /** True from Z=100 up: numeric property values are estimates or predictions. */
    propertiesTheoretical: z.boolean(),

    /** Where each property of THIS element comes from, and how far to trust it. */
    provenance: z.strictObject(Object.fromEntries(PROPERTY_KEYS.map((k) => [k, ProvenanceEntrySchema])) as Record<PropertyKey, typeof ProvenanceEntrySchema>),
  })
  .superRefine((el, ctx) => {
    const issue = (message: string) => ctx.addIssue({ code: 'custom', message: `${el.symbol}: ${message}` })
    const canon = CANONICAL_ELEMENTS[el.number - 1]
    if (!canon || canon[0] !== el.symbol) issue('symbol does not match canonical list')
    if (canon && canon[1] !== el.name) issue('name does not match canonical list')
    if (el.period !== periodOf(el.number)) issue('period mismatch')
    if (el.group !== groupOf(el.number)) issue('group mismatch')
    if (el.block !== blockOf(el.number)) issue('block mismatch')
    const pos = positionOf(el.number)
    if (pos.row !== el.position.row || pos.col !== el.position.col || pos.section !== el.position.section) {
      issue('position mismatch')
    }
    if (el.shells.reduce((a, b) => a + b, 0) !== el.number) issue('shell electrons do not sum to atomic number')
    if (el.meltingPointK !== null && el.boilingPointK !== null && el.meltingPointK >= el.boilingPointK) {
      // Carbon and arsenic sublime; the source gives triple-point values, so equality or inversion is not auto-rejected.
      if (el.number !== 6 && el.number !== 33) issue('melting point is not below boiling point')
    }
  })

export type ElementRecord = z.infer<typeof ElementSchema>

export const ElementListSchema = z
  .array(ElementSchema)
  .length(ELEMENT_COUNT)
  .superRefine((list, ctx) => {
    list.forEach((el, i) => {
      if (el.number !== i + 1) ctx.addIssue({ code: 'custom', message: `index ${i} holds element ${el.number}` })
    })
    const cells = new Set(list.map((e) => `${e.position.row}:${e.position.col}`))
    if (cells.size !== ELEMENT_COUNT) ctx.addIssue({ code: 'custom', message: 'two elements share a table cell' })
  })



export const LICENCE_STATUSES = ['open', 'attribution-required', 'share-alike', 'unlicensed', 'unverified'] as const

export const SourceSchema = z.strictObject({
  id: z.string().min(1),
  name: z.string(),
  version: z.string().nullable(),
  role: z.string(),
  url: z.string(),
  retrieved: z.string().nullable(),
  /**
   * What is KNOWN about reuse terms. "unverified" means no licence statement was found or checked; it is never a
   * clearance. Nothing here is legal advice.
   */
  licence: z.strictObject({ status: z.enum(LICENCE_STATUSES), note: z.string() }),
})

export const DatasetSchema = z
  .strictObject({
    meta: z.strictObject({
      generatedFrom: z.string(),
      upstreamRepository: z.url(),
      upstreamLicense: z.string(),
      rawSha256: z.string().length(64),
      mendeleevSha256: z.string().length(64),
      ciaawSha256: z.string().length(64),
      retrieved: z.string(),
      sources: z.array(SourceSchema),
      /** Dataset-wide summary of each field's main source. The per-element truth is `element.provenance`. */
      fieldStatus: z.record(z.string(), z.strictObject({ sourceId: z.string(), status: z.enum(FIELD_STATUSES), note: z.string().optional() })),
      crossChecks: z.strictObject({
        isotopesVsNist: z.strictObject({
          reference: z.string(),
          compared: z.number().int(),
          massDisagreements: z.number().int(),
          abundanceDisagreements: z.array(z.string()),
          referenceHasNoValue: z.array(z.string()),
        }),
        /** Changes between the previous (CIAAW 2016 via mendeleev) weights and CIAAW 2024. */
        atomicWeightPreviousVsCiaaw2024: z.array(z.string()),
        ionizationEnergy1CommunityVsNist: z.array(z.string()),
        /** Community-file values compared with the CRC-cited values that replaced them, per property. */
        communityVsCrc: z.record(z.string(), z.array(z.string())),
      }),
      licensing: z.strictObject({
        summary: z.string(),
        /** For each property: how many elements still take their value from the unlicensed community file. */
        communityOnlyValues: z.record(z.string(), z.number().int()),
      }),
      droppedRecords: z.array(z.string()),
      nameOverrides: z.array(z.string()),
      categoryDisagreements: z.array(z.string()),
      corrections: z.array(z.string()),
      notes: z.array(z.string()),
    }),
    elements: ElementListSchema,
  })
  .superRefine((d, ctx) => {
    const ids = new Set(d.meta.sources.map((s) => s.id))
    if (ids.size !== d.meta.sources.length) ctx.addIssue({ code: 'custom', message: 'duplicate source id' })
    for (const el of d.elements) {
      for (const [prop, p] of Object.entries(el.provenance)) {
        if (!ids.has(p.sourceId)) ctx.addIssue({ code: 'custom', message: `${el.symbol}.${prop}: unknown source "${p.sourceId}"` })
      }
    }
  })

export type Dataset = z.infer<typeof DatasetSchema>
