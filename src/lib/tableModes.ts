import { CATEGORIES, type CategoryId } from '../domain/classification.ts'
import { ORIGIN_LABELS, originOf, type Origin } from '../domain/origin.ts'
import type { ElementRecord } from '../domain/schema.ts'
import { BIN_COUNT, HEAT_STEPS, binOf, makeScale, type HeatStep, type Scale } from './colorScale.ts'
import { formatDensity, missingLabel } from './format.ts'
import { isUnmeasured } from './provenance.ts'
import { phaseAtTemperature } from './temperature.ts'

export type ModeId =
  | 'family'
  | 'metal'
  | 'block'
  | 'state'
  | 'origin'
  | 'electronegativity'
  | 'ionization'
  | 'affinity'
  | 'melting'
  | 'boiling'
  | 'density'

/** What one tile shows in a given mode. Colour is never the only carrier: every class has a glyph and every value is printed. */
export interface Tone {
  /** Short visible text that replaces the atomic mass on the tile: a class name or a value. */
  tag: string
  /** Full plain-English reading for the accessible name, e.g. "Melting point 1811 K". */
  full: string
  /** Redundant, non-colour marker for classes (qualitative modes). */
  glyph: string | null
  /** Qualitative colour. */
  color: string | null
  /** Quantitative colour pair (background and a text colour that passes contrast). */
  heat: HeatStep | null
  /** No value in the dataset. Never drawn as zero. */
  noData: boolean
  /** Estimated, calculated or predicted rather than measured; the tag carries an asterisk. */
  estimated: boolean
}

export interface LegendItem {
  key: string
  label: string
  count: number
  glyph: string | null
  color: string | null
  heat: HeatStep | null
  noData: boolean
}

export interface ModeView {
  id: ModeId
  label: string
  kind: 'family' | 'qualitative' | 'quantitative'
  /** What the mode shows, in plain English. Read before the visualization. */
  blurb: string
  /** Honest limits of the data or the convention. */
  caveats: readonly string[]
  /** Unit of a quantitative mode. */
  unit: string | null
  /** Tone for one element; null in the family mode, where tiles keep their category styling. */
  tone: (e: ElementRecord) => Tone | null
  legend: readonly LegendItem[]
  /** How many elements carry the asterisk (estimated or calculated values). */
  estimatedCount: number
}

interface ModeMeta {
  id: ModeId
  label: string
  group: 'group' | 'measure'
}

export const MODES: readonly ModeMeta[] = [
  { id: 'family', label: 'Element families', group: 'group' },
  { id: 'metal', label: 'Metals, metalloids and nonmetals', group: 'group' },
  { id: 'block', label: 'Atomic blocks (s, p, d, f)', group: 'group' },
  { id: 'state', label: 'Physical state at room temperature', group: 'group' },
  { id: 'origin', label: 'Natural and synthetic', group: 'group' },
  { id: 'electronegativity', label: 'Electronegativity', group: 'measure' },
  { id: 'ionization', label: 'First ionization energy', group: 'measure' },
  { id: 'affinity', label: 'Electron affinity', group: 'measure' },
  { id: 'melting', label: 'Melting point', group: 'measure' },
  { id: 'boiling', label: 'Boiling point', group: 'measure' },
  { id: 'density', label: 'Density', group: 'measure' },
]

const ESTIMATE_CAVEAT =
  'An asterisk (*) and a dashed outline mark values that are estimated or calculated, not measured. From element 100 up, every property in this dataset is an estimate or a prediction.'
const MISSING_CAVEAT = 'Hatched tiles have no value in the dataset. A missing value is not zero.'

// ---------- Qualitative modes ----------

interface QualClass {
  key: string
  label: string
  /** Shorter text for a small tile; the legend and screen-reader text use the full label. */
  short?: string
  glyph: string
  color: string
}

interface QualDef {
  id: ModeId
  label: string
  blurb: string
  caveats: readonly string[]
  classes: readonly QualClass[]
  /** Stable label for per-tile text; must not embed a changing value (temperature) or every tile re-renders per scrub frame. */
  toneLabel?: string
  classify: (e: ElementRecord) => { key: string; estimated: boolean }
}

const METAL_OF: Readonly<Record<CategoryId, 'metal' | 'metalloid' | 'nonmetal'>> = {
  'alkali-metal': 'metal',
  'alkaline-earth-metal': 'metal',
  'transition-metal': 'metal',
  'post-transition-metal': 'metal',
  lanthanoid: 'metal',
  actinoid: 'metal',
  metalloid: 'metalloid',
  'reactive-nonmetal': 'nonmetal',
  halogen: 'nonmetal',
  'noble-gas': 'nonmetal',
}

const QUALITATIVE: Readonly<Record<'metal' | 'block' | 'state' | 'origin', QualDef>> = {
  metal: {
    id: 'metal',
    label: 'Metals, metalloids and nonmetals',
    blurb:
      'Metals are usually shiny and conduct electricity and heat well; most can be bent or hammered. Nonmetals mostly do not conduct and are brittle as solids. Metalloids sit between the two.',
    caveats: [
      'The line between metalloids and the metals and nonmetals beside them is a convention, and sources differ. This table follows the same classification as the element families.',
      'From element 109 up, the class follows the element\u2019s position in the table, not observed behaviour. Those tiles are marked with an asterisk.',
    ],
    classes: [
      { key: 'metal', label: 'Metal', glyph: '\u25CF', color: '#4f93e6' },
      { key: 'metalloid', label: 'Metalloid', glyph: '\u25B2', color: '#d6c445' },
      { key: 'nonmetal', label: 'Nonmetal', glyph: '\u25A0', color: '#55c783' },
    ],
    classify: (e) => ({ key: METAL_OF[e.category], estimated: e.classificationBasis === 'predicted' }),
  },
  block: {
    id: 'block',
    label: 'Atomic blocks (s, p, d, f)',
    blurb:
      'The block tells you which kind of orbital holds the element\u2019s highest-energy electron in its usual arrangement: s, p, d or f. The blocks are why the table has its shape.',
    caveats: [
      'Blocks follow this table\u2019s layout. La\u2013Yb and Ac\u2013No are drawn in the f-block rows, and Lu and Lr are d-block (group 3). By their ground-state electron configurations, La and Ac have no f electron, and the placement of group 3 is disputed.',
      'Helium is in group 18 but is an s-block element, because its two electrons fill the 1s orbital.',
    ],
    classes: [
      { key: 's', label: 's-block', glyph: '\u25CF', color: '#ef6a55' },
      { key: 'p', label: 'p-block', glyph: '\u25B2', color: '#55c783' },
      { key: 'd', label: 'd-block', glyph: '\u25A0', color: '#4f93e6' },
      { key: 'f', label: 'f-block', glyph: '\u25C6', color: '#f08fbc' },
    ],
    classify: (e) => ({ key: e.block, estimated: false }),
  },
  state: {
    id: 'state',
    label: 'Physical state at room temperature',
    blurb:
      'Whether the pure element is a solid, a liquid or a gas at 25 \u00B0C (298.15 K) and normal atmospheric pressure. Most elements are solids.',
    caveats: [
      'Elements 100 and above have never been made in amounts large enough to observe their state. Their states here are predictions and carry an asterisk. Francium and astatine are estimates and carry one too.',
      'The state of every other element comes from a community dataset that cites no source (marked unverified in the element details); this app checks it against melting and boiling points but not against an original. An element with no state would show as Unknown, never as Solid.',
    ],
    classes: [
      { key: 'Solid', label: 'Solid', glyph: '\u25A0', color: '#8da2c4' },
      { key: 'Liquid', label: 'Liquid', glyph: '\u25B2', color: '#2ab5a5' },
      { key: 'Gas', label: 'Gas', glyph: '\u25CF', color: '#f0a53c' },
      { key: 'Unknown', label: 'Unknown', glyph: '\u2013', color: '#6b7a90' },
    ],
    classify: (e) => ({ key: e.phase ?? 'Unknown', estimated: isUnmeasured(e, 'phase') }),
  },
  origin: {
    id: 'origin',
    label: 'Natural and synthetic',
    blurb:
      'Primordial elements have been on Earth since it formed. Trace elements exist in nature only in tiny amounts that radioactive decay or nuclear reactions keep renewing. Synthetic elements (95 and up) are made in laboratories and reactors.',
    caveats: [
      'This is the usual way of counting, 83 primordial plus 11 trace elements. It is a convention compiled for this app, not an IUPAC or CIAAW classification.',
      'Trace elements are: Tc, Pm, Po, At, Rn, Fr, Ra, Ac, Pa, Np and Pu.',
    ],
    classes: [
      { key: 'primordial', label: ORIGIN_LABELS.primordial, glyph: '\u25CF', color: '#55c783' },
      { key: 'trace', label: ORIGIN_LABELS.trace, short: 'Trace', glyph: '\u25B2', color: '#d6c445' },
      { key: 'synthetic', label: ORIGIN_LABELS.synthetic, glyph: '\u25A0', color: '#a98ae8' },
    ],
    classify: (e) => ({ key: originOf(e.number) satisfies Origin, estimated: false }),
  },
}

function buildQualitative(def: QualDef, elements: readonly ElementRecord[]): ModeView {
  const byKey = new Map(def.classes.map((c) => [c.key, c]))
  const counts = new Map(def.classes.map((c) => [c.key, 0]))
  let estimatedCount = 0
  for (const e of elements) {
    const { key, estimated } = def.classify(e)
    counts.set(key, (counts.get(key) ?? 0) + 1)
    if (estimated) estimatedCount++
  }
  return {
    id: def.id,
    label: def.label,
    kind: 'qualitative',
    blurb: def.blurb,
    caveats: def.caveats,
    unit: null,
    tone: (e) => {
      const { key, estimated } = def.classify(e)
      const cls = byKey.get(key)
      if (!cls) throw new Error(`${def.id}: unknown class ${key} for ${e.symbol}`)
      return {
        tag: (cls.short ?? cls.label) + (estimated ? '*' : ''),
        full: `${def.toneLabel ?? def.label}: ${cls.label}${estimated ? ' (predicted or estimated)' : ''}`,
        glyph: cls.glyph,
        color: cls.color,
        heat: null,
        noData: false,
        estimated,
      }
    },
    // A class with no members is not listed, except that nothing hides: 'Unknown' appears the moment an element lacks a value.
    legend: def.classes.filter((c) => c.key !== 'Unknown' || (counts.get(c.key) ?? 0) > 0).map((c) => ({
      key: c.key,
      label: c.label,
      count: counts.get(c.key) ?? 0,
      glyph: c.glyph,
      color: c.color,
      heat: null,
      noData: false,
    })),
    estimatedCount,
  }
}

// ---------- Quantitative modes ----------

interface Reading {
  value: number | null
  estimated: boolean
}

interface QuantDef {
  id: ModeId
  label: string
  blurb: string
  caveats: readonly string[]
  unit: string
  scale: Scale['kind']
  read: (e: ElementRecord) => Reading
  /** Plain reading of the original value in its own unit. */
  describe: (e: ElementRecord, value: number) => string
}

/** Density in g/cm\u00B3 so that gases (listed in g/L) and solids share one axis. */
export function densityGPerCm3(e: ElementRecord): number | null {
  if (!e.density) return null
  return e.density.unit === 'g/L' ? e.density.value / 1000 : e.density.value
}

const QUANTITATIVE: Readonly<Record<Exclude<ModeId, 'family' | 'metal' | 'block' | 'state' | 'origin'>, QuantDef>> = {
  electronegativity: {
    id: 'electronegativity',
    label: 'Electronegativity',
    blurb:
      'How strongly an atom pulls on the electrons it shares in a chemical bond. This is the Pauling scale, which has no unit. In general it rises across a period and falls down a group.',
    caveats: [
      'Trends are general patterns with exceptions, not exact rules.',
      'Some elements, such as helium, neon and argon, have no value because they hardly form bonds.',
      MISSING_CAVEAT,
      ESTIMATE_CAVEAT,
    ],
    unit: 'Pauling scale',
    scale: 'linear',
    read: (e) => ({ value: e.electronegativityPauling, estimated: isUnmeasured(e, 'electronegativity') }),
    describe: (_e, v) => `Electronegativity ${v} (Pauling scale)`,
  },
  ionization: {
    id: 'ionization',
    label: 'First ionization energy',
    blurb:
      'The energy needed to pull the outermost electron off a single gaseous atom. A high value means the atom holds its electron tightly. In general it rises across a period and falls down a group.',
    caveats: [
      'Trends are general patterns with exceptions, not exact rules.',
      'Values come from the NIST Atomic Spectra Database. The heaviest elements have only calculated values, or none.',
      MISSING_CAVEAT,
      'An asterisk (*) and a dashed outline mark values that are semi-empirical or calculated rather than directly measured.',
    ],
    unit: 'kJ/mol',
    scale: 'linear',
    read: (e) => ({ value: e.ionizationEnergy1?.kJPerMol ?? null, estimated: e.ionizationEnergy1 !== null && (e.ionizationEnergy1.basis !== 'measured' || isUnmeasured(e, 'ionizationEnergy1')) }),
    describe: (_e, v) => `First ionization energy ${v} kJ/mol`,
  },
  affinity: {
    id: 'affinity',
    label: 'Electron affinity',
    blurb:
      'The energy change when a single gaseous atom gains an electron. A positive number means energy is released, so the atom takes up the electron readily. A negative number means the source lists that adding an electron costs energy.',
    caveats: [
      'The pattern across the table is irregular, with many exceptions. Do not expect a smooth trend.',
      'Negative values, as listed for helium and radon, mean adding an electron costs energy in the source data.',
      MISSING_CAVEAT,
      ESTIMATE_CAVEAT,
    ],
    unit: 'kJ/mol',
    scale: 'linear',
    read: (e) => ({ value: e.electronAffinityKJPerMol, estimated: isUnmeasured(e, 'electronAffinity') }),
    describe: (_e, v) => `Electron affinity ${v} kJ/mol`,
  },
  melting: {
    id: 'melting',
    label: 'Melting point',
    blurb:
      'The temperature at which the solid element melts, at normal pressure, in kelvin (K). Subtract 273.15 to get degrees Celsius. Carbon and tungsten melt at very high temperatures, while helium melts only near absolute zero.',
    caveats: [
      'Carbon and arsenic do not melt at normal pressure. The source gives their triple-point values, so treat them as special cases.',
      MISSING_CAVEAT,
      ESTIMATE_CAVEAT,
    ],
    unit: 'K',
    scale: 'linear',
    read: (e) => ({ value: e.meltingPointK, estimated: isUnmeasured(e, 'meltingPoint') }),
    describe: (_e, v) => `Melting point ${v} K`,
  },
  boiling: {
    id: 'boiling',
    label: 'Boiling point',
    blurb:
      'The temperature at which the liquid element boils, at normal pressure, in kelvin (K). Subtract 273.15 to get degrees Celsius.',
    caveats: ['Carbon and arsenic sublime (turn straight from solid to gas), so they have no boiling point here.', MISSING_CAVEAT, ESTIMATE_CAVEAT],
    unit: 'K',
    scale: 'linear',
    read: (e) => ({ value: e.boilingPointK, estimated: isUnmeasured(e, 'boilingPoint') }),
    describe: (_e, v) => `Boiling point ${v} K`,
  },
  density: {
    id: 'density',
    label: 'Density',
    blurb:
      'How much mass fits in a given volume, shown in grams per cubic centimetre (g/cm\u00B3). Gases are thousands of times less dense than metals, so this map uses a logarithmic scale: each step is a constant multiple, not a constant difference.',
    caveats: [
      'Densities are for about 295 K. Gas values (1 atm) are converted from g/L. Where an element has several forms, the source\u2019s choice is shown, so carbon is not simply graphite or diamond.',
      'Astatine, francium and the elements from 99 up have estimated densities that nobody has measured.',
      MISSING_CAVEAT,
      ESTIMATE_CAVEAT,
    ],
    unit: 'g/cm\u00B3',
    scale: 'log',
    read: (e) => ({ value: densityGPerCm3(e), estimated: isUnmeasured(e, 'density') }),
    describe: (e, _v) => `Density ${e.density ? formatDensity(e.density) : ''}`,
  },
}

/** Compact text that fits a small tile: at most about six characters. */
export function formatTag(v: number): string {
  const a = Math.abs(v)
  if (a === 0) return '0'
  if (a < 0.01) return v.toExponential(1).replace('e-', 'e\u2212')
  if (a < 1) return String(Number(v.toPrecision(2)))
  if (a < 10) return String(Number(v.toFixed(2)))
  if (a < 100) return String(Number(v.toFixed(1)))
  return String(Math.round(v))
}

/** Boundary label for legends. Three significant digits, no scientific notation for ordinary values. */
export function formatEdge(v: number): string {
  const a = Math.abs(v)
  if (a !== 0 && a < 0.001) return v.toExponential(1).replace('e-', 'e\u2212')
  if (a >= 1000) return String(Math.round(v))
  return String(Number(v.toPrecision(3)))
}

function buildQuantitative(def: QuantDef, elements: readonly ElementRecord[]): ModeView {
  const readings = elements.map((e) => def.read(e))
  const present = readings.flatMap((r) => (r.value === null ? [] : [r.value]))
  const scale = makeScale(present, def.scale)

  const binCounts = new Array<number>(BIN_COUNT).fill(0)
  let missing = 0
  let estimatedCount = 0
  for (const r of readings) {
    if (r.value === null) missing++
    else binCounts[binOf(scale, r.value)]!++
    if (r.value !== null && r.estimated) estimatedCount++
  }

  const legend: LegendItem[] = HEAT_STEPS.map((step, i) => ({
    key: `bin-${i}`,
    label: `${formatEdge(scale.edges[i] as number)} to ${formatEdge(scale.edges[i + 1] as number)}`,
    count: binCounts[i] ?? 0,
    glyph: null,
    color: null,
    heat: step,
    noData: false,
  }))
  legend.push({ key: 'nodata', label: 'No value', count: missing, glyph: null, color: null, heat: null, noData: true })

  return {
    id: def.id,
    label: def.label,
    kind: 'quantitative',
    blurb: def.blurb,
    caveats: def.caveats,
    unit: def.unit,
    tone: (e) => {
      const r = def.read(e)
      if (r.value === null) {
        return { tag: '\u2014', full: `${def.label}: ${missingLabel(e).toLowerCase()}`, glyph: null, color: null, heat: null, noData: true, estimated: false }
      }
      return {
        tag: formatTag(r.value) + (r.estimated ? '*' : ''),
        full: def.describe(e, r.value) + (r.estimated ? ' (estimated or calculated)' : ''),
        glyph: null,
        color: null,
        heat: HEAT_STEPS[binOf(scale, r.value)] ?? null,
        noData: false,
        estimated: r.estimated,
      }
    },
    legend,
    estimatedCount,
  }
}

const FAMILY_VIEW = (elements: readonly ElementRecord[]): ModeView => {
  const counts = new Map<CategoryId, number>()
  for (const e of elements) counts.set(e.category, (counts.get(e.category) ?? 0) + 1)
  return {
    id: 'family',
    label: 'Element families',
    kind: 'family',
    blurb:
      'Elements grouped by how they behave chemically, for example the very reactive alkali metals or the almost unreactive noble gases. Select a family below to highlight it.',
    caveats: ['Families are a teaching convention. Sources disagree about a few elements, such as hydrogen, selenium and astatine. Dashed tiles are predicted classes.'],
    unit: null,
    tone: () => null,
    legend: (Object.keys(CATEGORIES) as CategoryId[]).map((id) => ({
      key: id,
      label: CATEGORIES[id].label,
      count: counts.get(id) ?? 0,
      glyph: null,
      color: null,
      heat: null,
      noData: false,
    })),
    estimatedCount: elements.filter((e) => e.classificationBasis === 'predicted').length,
  }
}

export function buildModeView(id: ModeId, elements: readonly ElementRecord[], tempK = 298): ModeView {
  if (id === 'family') return FAMILY_VIEW(elements)
  if (id === 'state' && Math.abs(tempK - 298) >= 0.5) {
    const dynamicStateDef: QualDef = {
      ...QUALITATIVE.state,
      label: `Physical state at ${tempK.toLocaleString('en-US')} K`,
      toneLabel: 'Physical state',
      blurb: `Simulated physical state at ${tempK.toLocaleString('en-US')} K (${Math.round(tempK - 273.15)} °C) and 1 atm, computed by comparing against each element's melting and boiling points.`,
      caveats: [
        'Where melting or boiling point is missing in the dataset (e.g., superheavy elements), state shows as Unknown rather than guessing.',
        'Carbon and arsenic sublime at atmospheric pressure; above their triple-point/sublimation range they are marked as gas/sublimation.',
        ...QUALITATIVE.state.caveats,
      ],
      classify: (e) => {
        const sim = phaseAtTemperature(e, tempK)
        return { key: sim.phase, estimated: sim.estimated }
      },
    }
    return buildQualitative(dynamicStateDef, elements)
  }
  if (id === 'metal' || id === 'block' || id === 'state' || id === 'origin') return buildQualitative(QUALITATIVE[id], elements)
  return buildQuantitative(QUANTITATIVE[id], elements)
}

/**
 * Reuse the previous Tone object when nothing visible changed, so memoised
 * tiles skip re-rendering while the Heat Dimmer scrubs (v7.45.0). Before this,
 * every scrub frame minted 118 new tone objects and re-rendered every tile.
 */
export function stabilizeTones(
  prev: readonly (Tone | null)[] | null,
  next: readonly (Tone | null)[],
): (Tone | null)[] {
  if (!prev || prev.length !== next.length) return [...next]
  return next.map((tone, i) => {
    const old = prev[i]
    if (!tone || !old) return tone
    return tone.tag === old.tag && tone.full === old.full && tone.glyph === old.glyph &&
      tone.color === old.color && tone.heat === old.heat && tone.noData === old.noData &&
      tone.estimated === old.estimated
      ? old
      : tone
  })
}
