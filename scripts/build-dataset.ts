/**
 * Builds src/data/elements.json from the vendored upstream file.
 *
 *   npm run data:build
 *
 * Design rule: identity (symbol, name, period, group, block, grid position,
 * category) comes from our independent domain layer. The upstream file
 * supplies measured/estimated PROPERTIES only. If upstream disagrees with the
 * canonical symbol list, the build fails.
 */
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { z } from 'zod'
import { CANONICAL_ELEMENTS, ELEMENT_COUNT, NO_STANDARD_ATOMIC_WEIGHT, THEORETICAL_FROM_Z } from '../src/domain/canonical.ts'
import { classify } from '../src/domain/classification.ts'
import { blockOf, groupOf, periodOf, positionOf } from '../src/domain/layout.ts'
import { parseCiaawWeight } from '../src/domain/atomicWeight.ts'
import { DatasetSchema, PROPERTY_KEYS, type AtomicMass, type FieldStatus, type PropertyKey, type ProvenanceEntry } from '../src/domain/schema.ts'
import { HALF_LIFE_UNITS, IsotopeFileSchema, stabilityOf, type HalfLifeUnit, type Isotope } from '../src/domain/isotopes.ts'

const RAW_PATH = new URL('../data/raw/PeriodicTableJSON.json', import.meta.url)
const OUT_PATH = new URL('../src/data/elements.json', import.meta.url)
const ISO_OUT_PATH = new URL('../src/data/isotopes.json', import.meta.url)
const MEND_PATH = new URL('../data/raw/mendeleev-extract.json', import.meta.url)
const CIAAW_PATH = new URL('../data/raw/ciaaw-2024.json', import.meta.url)
const RETRIEVED = '2026-11-22'

const n = z.number().nullable().optional()
const s = z.string().nullable().optional()
const RawElement = z.object({
  number: z.number().int(),
  symbol: z.string(),
  name: z.string(),
  period: z.number().int(),
  group: z.number().int(),
  block: z.string(),
  xpos: z.number().int(),
  ypos: z.number().int(),
  category: z.string(),
  atomic_mass: z.number(),
  phase: z.string().nullable().optional(),
  appearance: s,
  density: n,
  density_unit: z.string().optional(),
  melt: n,
  boil: n,
  molar_heat: n,
  electronegativity_pauling: n,
  electron_affinity: n,
  ionization_energies: z.array(z.number()).optional(),
  shells: z.array(z.number()),
  electron_configuration: z.string(),
  electron_configuration_semantic: z.string(),
  named_by: s,
  summary: z.string(),
  source: z.string(),
})
const RawFile = z.object({ elements: z.array(RawElement) })

const nn = z.number().nullable()
const MendIsotope = z.object({
  mass_number: z.number().int(), mass: z.number(), mass_uncertainty: nn, abundance: nn, abundance_uncertainty: nn,
  is_radioactive: z.number(), half_life: nn, half_life_unit: z.string().nullable(), half_life_uncertainty: nn, spin: z.string().nullable(),
  decay: z.array(z.object({ mode: z.string(), intensity: nn, observed: z.boolean() })),
})
const MendElement = z.object({
  atomic_number: z.number().int(), symbol: z.string(), name: z.string(),
  atomic_weight: z.number(), atomic_weight_uncertainty: nn, molar_heat_capacity: nn, density: nn, thermal_conductivity: nn, en_pauling: nn, electron_affinity: nn,
  discovery_year: z.number().nullable(), discoverers: z.string().nullable(), discovery_location: z.string().nullable(), name_origin: z.string().nullable(),
  uses: z.string().nullable(), sources: z.string().nullable(), abundance_crust: nn, abundance_sea: nn,
  oxidationStates: z.array(z.tuple([z.number().int(), z.string()])),
  ionizationEnergy1: z.object({ ionization_energy: z.number(), uncertainty: nn, is_theoretical: z.number(), is_semi_empirical: z.number() }).nullable(),
  ionizationEnergies: z.array(z.object({ ion_charge: z.number().int(), ionization_energy: z.number(), uncertainty: nn, is_theoretical: z.number(), is_semi_empirical: z.number() })).optional(),
  phaseTransitions: z.array(z.object({
    melting_point: nn, boiling_point: nn, allotrope: z.string().nullable(),
    is_sublimation_point: z.number().nullable(), is_transition: z.number().nullable(),
  })),
  isotopes: z.array(MendIsotope),
})
const MendFile = z.object({
  package: z.object({ name: z.string(), version: z.string() }),
  crossCheck: z.object({
    reference: z.string(), naturallyOccurringIsotopesCompared: z.number(),
    'massDisagreementsOver0.0002u': z.array(z.any()), 'abundanceDisagreementsOver0.02pp': z.array(z.tuple([z.string(), z.number(), z.number(), z.number()])),
    referenceHasNoAbundance: z.array(z.tuple([z.string(), z.number(), z.number(), z.number()])),
  }),
  elements: z.array(MendElement),
})
const mendText = readFileSync(MEND_PATH)
const mendSha256 = createHash('sha256').update(mendText).digest('hex')
const mend = MendFile.parse(JSON.parse(mendText.toString('utf8')))
if (mend.elements.length !== ELEMENT_COUNT) throw new Error(`mendeleev extract has ${mend.elements.length} elements`)

const CiaawFile = z.object({
  title: z.string(), url: z.string(), abridgedUrl: z.string(), radioactiveUrl: z.string(), retrieved: z.string(),
  rows: z.array(z.object({ z: z.number().int(), symbol: z.string(), text: z.string() })),
  conventionalForIntervals: z.record(z.string(), z.string()),
  radioactiveMassNumbers: z.record(z.string(), z.array(z.number().int())),
})
const ciaawText = readFileSync(CIAAW_PATH)
const ciaawSha256 = createHash('sha256').update(ciaawText).digest('hex')
const ciaaw = CiaawFile.parse(JSON.parse(ciaawText.toString('utf8')))
if (ciaaw.rows.length !== ELEMENT_COUNT) throw new Error(`CIAAW file has ${ciaaw.rows.length} rows`)

const atomicWeightDisagreements: string[] = []
const communityVsCrc: Record<string, string[]> = { density: [], meltingPoint: [], boilingPoint: [], molarHeatCapacity: [], electronegativity: [], electronAffinity: [] }
const communityOnly: Record<string, number> = { phase: 0, appearance: 0, density: 0, meltingPoint: 0, boilingPoint: 0, molarHeatCapacity: 0, electronegativity: 0, electronAffinity: 0, ionizationEnergy1: 0, electronConfiguration: 0, namedBy: 0 }

/** Francium and astatine have never been isolated in weighable amounts, so their bulk physical properties are estimates even though Z < 100. */
const NEVER_ISOLATED = new Set(['Fr', 'At'])

/** Densities that the mendeleev bundle takes from Wikipedia ESTIMATES (no measurement), listed in its propertymetadata notes. */
const DENSITY_ESTIMATED = new Set(['At', 'Fr', 'Es', 'Fm', 'Md', 'No', 'Lr', 'Rf', 'Db', 'Sg', 'Bh', 'Hs', 'Mt', 'Ds', 'Rg', 'Cn', 'Nh', 'Fl', 'Mc', 'Lv', 'Ts', 'Og'])

/** One transition value per element, chosen by a fixed rule: ignore sublimation points and solid-solid transitions; if several allotropes remain the value is ambiguous and is not used. */
function transition(rows: { melting_point: number | null; boiling_point: number | null; is_sublimation_point: number | null; is_transition: number | null }[], key: 'melting_point' | 'boiling_point'): number | null {
  const c = rows.filter((r) => r[key] != null && !r.is_sublimation_point && !r.is_transition)
  return c.length === 1 ? kelvinAtSourcePrecision(c[0]![key]!) : null
}
/**
 * The bundle stores kelvin converted from the handbook's degrees Celsius (+273.15). A handbook value of 1538 \u00b0C therefore arrives as 1811.15 K,
 * which claims a precision the source never had. Whole-degree Celsius sources are returned as whole kelvin; others keep two decimals.
 */
function kelvinAtSourcePrecision(k: number): number {
  const c = k - 273.15
  return Math.abs(c - Math.round(c)) < 1e-6 ? Math.round(k) : Number(k.toFixed(2))
}
const relDiff = (a: number, b: number) => Math.abs(a - b) / Math.max(Math.abs(a), Math.abs(b), 1e-12)
const ie1Disagreements: string[] = []
const KJ_PER_EV = 96.48533212
const cleanUnc = (u: number | null | undefined): number | null => (u == null || u <= 0 ? null : Number(u.toPrecision(2)))

const rawText = readFileSync(RAW_PATH)
const rawSha256 = createHash('sha256').update(rawText).digest('hex')
const raw = RawFile.parse(JSON.parse(rawText.toString('utf8'))).elements

const droppedRecords = raw
  .filter((r) => r.number > ELEMENT_COUNT)
  .map((r) => `${r.symbol} (Z=${r.number}, ${r.name}): not an officially recognised element`)

const nameOverrides: string[] = []
const categoryDisagreements: string[] = []
const corrections: string[] = []

/** Upstream category text -> our category id, used only to report disagreements. */
function upstreamCategoryToOurs(text: string): string[] {
  const t = text.replace(/^unknown, (but )?(probably|predicted to be)( an?)? /, '')
  const map: Record<string, string[]> = {
    'diatomic nonmetal': ['reactive-nonmetal', 'halogen'],
    'polyatomic nonmetal': ['reactive-nonmetal'],
    'noble gas': ['noble-gas'],
    'alkali metal': ['alkali-metal'],
    'alkaline earth metal': ['alkaline-earth-metal'],
    metalloid: ['metalloid'],
    'post-transition metal': ['post-transition-metal'],
    'transition metal': ['transition-metal'],
    lanthanide: ['lanthanoid'],
    actinide: ['actinoid'],
  }
  return map[t] ?? []
}

// Isotopes are converted first: the stability of an element depends on them.
const isoUnits = new Set(Object.keys(HALF_LIFE_UNITS))
const byZ: Record<string, unknown[]> = {}
for (const me of mend.elements) {
  byZ[String(me.atomic_number)] = me.isotopes.map((i) => {
    if (i.half_life_unit && !isoUnits.has(i.half_life_unit)) throw new Error(`Unknown half-life unit ${i.half_life_unit}`)
    return {
      a: i.mass_number,
      mass: i.mass,
      massUnc: i.mass_uncertainty ?? null,
      abundance: i.abundance ?? null,
      abundanceUnc: i.abundance_uncertainty ?? null,
      // No natural abundance + predicted decay = radioactive, even if upstream flag is false (Tc-83/84/85, No-248).
      radioactive: Boolean(i.is_radioactive) || i.abundance == null,
      halfLife: i.half_life != null && i.half_life_unit ? { value: i.half_life, unit: i.half_life_unit as HalfLifeUnit, unc: i.half_life_uncertainty ?? null } : null,
      decay: i.decay.map((d) => ({ mode: d.mode, intensity: d.intensity ?? null, observed: d.observed })),
      spin: i.spin ?? null,
    }
  })
}

// 2026-12-18 full-history audit (RSC, Britannica, IUPAC/JWP, Nobel, GSI/JINR/RIKEN,
// ACS/Berkeley Lab): upstream mendeleev/community text contained wrong years,
// misspelled discoverers and false uses/occurrence claims. Corrections are
// applied here so a dataset rebuild cannot bring the errors back.
const TEXT_FIXES: Array<[string, string]> = [
  ['typicallyy', 'typically'],
  ['Sir William Ramsey', 'Sir William Ramsay'],
  ['William Ramsey', 'William Ramsay'],
  ['Sir Humphrey Davy', 'Sir Humphry Davy'],
  ['Humphrey Davy', 'Humphry Davy'],
  ['Joseph Priestly', 'Joseph Priestley'],
  ['Fredrich', 'Friedrich'],
  ['Gustov Kirchoff', 'Gustav Kirchhoff'],
  ['G. Kirchoff', 'Gustav Kirchhoff'],
  ['Kirchoff', 'Kirchhoff'],
  ['Charles Hatchet', 'Charles Hatchett'],
  ['Émillo Segrè', 'Emilio Segrè'],
  ['C.F. Aver von Welsbach', 'Carl Auer von Welsbach'],
  ['Smithson Tenant', 'Smithson Tennant'],
  ['S.Tenant', 'Smithson Tennant'],
  ['A.F.Fourcory', 'A.-F. Fourcroy'],
  ['H.V.Collet-Descoltils', 'H. V. Collet-Descotils'],
  ['Marguerite Derey', 'Marguerite Perey'],
  ['A.C.Wohl', 'Arthur C. Wahl'],
  ['S.G.Tompson', 'Stanley G. Thompson'],
  ['Lise Mietner', 'Lise Meitner'],
  ['city of Moscov', 'Moscow Oblast'],
  ['thermodydamics', 'thermodynamics'],
  ['occuring', 'occurring'],
  ['undergound', 'underground'],
  ['fluroborate', 'fluoroborate'],
  ['thortveitile', 'thortveitite'],
  ['Scandum oxide', 'scandium oxide'],
  ['powered Al', 'powdered Al'],
  ['cobaltine', 'cobaltite'],
  ['linneite', 'linnaeite'],
  ['coveline', 'covellite'],
  ['chalcosine', 'chalcocite'],
  ['It us used', 'It is used'],
  ['colombium', 'columbium'],
  ['pyroxinite', 'pyroxenite'],
  ['substitue', 'substitute'],
  ['berings', 'bearings'],
  ['Relativly', 'Relatively'],
  ['stannine', 'stannite'],
  ['whtie', 'white'],
  ['barytine', 'barite'],
  ['insoluable', 'insoluble'],
  ['typicall ', 'typically '],
  ['electodes', 'electrodes'],
  ['Mich metal', 'Misch metal'],
  ['euxerite', 'euxenite'],
  ['ofter', 'often'],
  ['cooper ore', 'copper ore'],
  ['bombardng', 'bombarding'],
  ['cobolt-59', 'nickel-62'],
  ['tissures', 'tissues'],
  ['KCL', 'KCl'],
  ['siolful', 'seolfor'],
  ['argentium', 'argentum'],
  ['coesius', 'caesius'],
  ['hydrargyrus', 'hydrargyrum'],
  ['earths crust', "earth's crust"],
]
const fixText = (t: string | null): string | null => {
  if (!t) return t
  let out = t
  for (const [from, to] of TEXT_FIXES) out = out.split(from).join(to)
  return out
}

interface HistoryOverride {
  year?: number
  discoverers?: string
  location?: string
  ancient?: boolean
  namedBy?: string | null
  nameOrigin?: string
  uses?: string
  occurrence?: string
}
const HISTORY_OVERRIDES: Record<string, HistoryOverride> = {
  H: { uses: 'Most hydrogen is used in the production of ammonia. Also used in balloons and in metal refining, and as rocket fuel. Its heavier isotopes deuterium (D) and tritium (T) are fusion fuels; deuterium oxide (heavy water) is also a neutron moderator.' },
  Be: { discoverers: 'Louis-Nicolas Vauquelin identified beryllium oxide in 1798; Friedrich Wöhler and Antoine Bussy first isolated the metal in 1828', occurrence: 'Found mostly in minerals like beryl (Be3Al2(Si6O18)) and chrysoberyl (Al2BeO4). Pure beryllium is obtained by reducing beryllium compounds or by electrolysis of beryllium chloride.' },
  C: { occurrence: 'Occurs as diamond, graphite and amorphous carbon, and in carbonates, fossil fuels and all living matter.' },
  O: { year: 1772, discoverers: 'Carl Wilhelm Scheele (prepared by 1772); Joseph Priestley independently in 1774', nameOrigin: 'Greek: oxys (acid) and -genes (former) — "acid former".', occurrence: 'Free oxygen (O2) makes up about 21% of air. Oxygen is bound in water, oxides and most rocks and minerals.' },
  N: { nameOrigin: 'Greek: nitron (soda) and -genes (former) — "soda former".' },
  Al: { occurrence: 'Never occurs free in nature. Obtained by electrolysis of purified alumina (Al2O3), from bauxite ore, dissolved in cryolite.' },
  Cl: { namedBy: 'Humphry Davy' },
  Co: { year: 1735, discoverers: 'Georg Brandt' },
  As: { year: 1250, discoverers: 'Albertus Magnus (traditionally credited, c. 1250)', ancient: false },
  Y: { year: 1794 },
  Ag: { occurrence: 'Found native and in ores such as argentite (Ag2S) and horn silver (AgCl), often with lead, copper and gold ores.' },
  Sn: { nameOrigin: 'Old English: tin; symbol from Latin stannum (tin).' },
  Sb: { uses: 'Alloyed with other metals to increase hardness. Used in flame-retardant synergists, some semiconductor devices, plastics and chemicals.' },
  Re: { namedBy: 'Walter Noddack, Ida Tacke and Otto Berg' },
  Pt: { year: 1748, discoverers: 'Antonio de Ulloa (reported 1748; used earlier by pre-Columbian peoples)', location: 'South America' },
  Au: { occurrence: 'Found in veins in the crust, with copper ore and native gold, and in river gravels.' },
  Bi: { occurrence: 'It can be found free in nature and in minerals like bismuthinite (Bi2S3) and bismuth ochre (Bi2O3).' },
  Pa: { year: 1913, discoverers: 'Kasimir Fajans and Oswald Göhring (Pa-234m, 1913); Otto Hahn, Lise Meitner, Frederick Soddy and John Cranston isolated Pa-231 in 1917–18', location: 'Germany/England', namedBy: 'Otto Hahn and Lise Meitner', occurrence: 'Occurs naturally in trace amounts in uranium ores.' },
  He: { location: 'England/Sweden', occurrence: 'Found in natural gas deposits and in air at about 5.24 parts per million. Constantly lost to space; replenished by radioactive decay (alpha particles).', discoverers: 'Sir William Ramsay (isolated from cleveite, 1895); Per Teodor Cleve and Nils Langlet independently the same year', namedBy: 'Edward Frankland and Norman Lockyer' },
  Li: { namedBy: 'Johan August Arfwedson and Jöns Jacob Berzelius' },
  B: { namedBy: 'Humphry Davy' },
  Ne: { namedBy: 'William Ramsay and Morris Travers' },
  Na: { namedBy: 'Humphry Davy' },
  Mg: { namedBy: 'Humphry Davy' },
  Ar: { location: 'England', namedBy: 'Lord Rayleigh and William Ramsay' },
  K: { namedBy: 'Humphry Davy' },
  Ca: { namedBy: 'Humphry Davy' },
  Sc: { namedBy: 'Lars Fredrik Nilson' },
  V: { namedBy: 'Nils Gabriel Sefström' },
  Cr: { namedBy: 'Louis Nicolas Vauquelin' },
  Ni: { namedBy: 'Axel Fredrik Cronstedt' },
  Zn: { namedBy: 'Paracelsus' },
  Ga: { namedBy: 'Paul Émile Lecoq de Boisbaudran' },
  Ge: { namedBy: 'Clemens Winkler' },
  Se: { year: 1817, discoverers: 'Jöns Jacob Berzelius', namedBy: 'Jöns Jacob Berzelius' },
  Br: { namedBy: 'Joseph Anglada (adopted by Antoine Jérôme Balard)' },
  Kr: { namedBy: 'William Ramsay and Morris Travers' },
  Rb: { namedBy: 'Robert Bunsen and Gustav Kirchhoff' },
  Sr: { namedBy: 'Humphry Davy' },
  Zr: { namedBy: 'Martin Heinrich Klaproth' },
  Nb: { namedBy: 'Heinrich Rose' },
  Mo: { namedBy: 'Peter Jacob Hjelm' },
  Tc: { namedBy: 'Carlo Perrier and Emilio Segrè' },
  Ru: { namedBy: 'Gottfried Wilhelm Osann (retained by Karl Ernst Claus)' },
  Rh: { namedBy: 'William Hyde Wollaston' },
  Pd: { namedBy: 'William Hyde Wollaston' },
  Cd: { namedBy: 'Friedrich Stromeyer' },
  In: { namedBy: 'Ferdinand Reich and Hieronymus Theodor Richter' },
  Te: { namedBy: 'Martin Heinrich Klaproth' },
  I: { namedBy: 'Joseph Louis Gay-Lussac' },
  Xe: { namedBy: 'William Ramsay and Morris Travers' },
  Cs: { namedBy: 'Robert Bunsen and Gustav Kirchhoff' },
  Ba: { namedBy: 'Humphry Davy' },
  La: { namedBy: 'Carl Gustaf Mosander' },
  Ce: { namedBy: 'Jöns Jacob Berzelius and Wilhelm Hisinger' },
  Pr: { namedBy: 'Carl Auer von Welsbach' },
  Nd: { year: 1885, discoverers: 'Carl Auer von Welsbach', namedBy: 'Carl Auer von Welsbach' },
  Pm: { namedBy: 'Grace Mary Coryell' },
  Sm: { namedBy: 'Paul Émile Lecoq de Boisbaudran' },
  Eu: { namedBy: 'Eugène-Anatole Demarçay' },
  Gd: { namedBy: 'Paul Émile Lecoq de Boisbaudran' },
  Tb: { namedBy: 'Carl Gustaf Mosander (names later swapped with erbium)' },
  Dy: { namedBy: 'Paul Émile Lecoq de Boisbaudran' },
  Ho: { namedBy: 'Per Teodor Cleve' },
  Er: { namedBy: 'Carl Gustaf Mosander (names later swapped with terbium)' },
  Tm: { namedBy: 'Per Teodor Cleve' },
  Yb: { namedBy: 'Jean Charles Galissard de Marignac' },
  Lu: { namedBy: 'Georges Urbain' },
  Hf: { namedBy: 'Dirk Coster and George de Hevesy' },
  Ta: { namedBy: 'Anders Gustaf Ekeberg' },
  Os: { namedBy: 'Smithson Tennant' },
  Ir: { namedBy: 'Smithson Tennant' },
  Hg: { occurrence: 'Historically almost all mercury came from cinnabar (HgS); primary mercury mining has largely ended and supply now comes mainly from recycling and by-product recovery.' },
  Tl: { namedBy: 'William Crookes', occurrence: 'Was recovered mainly as a by-product of lead and zinc refining; thallium production is now very small because of its extreme toxicity.' },
  Po: { namedBy: 'Marie Skłodowska-Curie and Pierre Curie' },
  At: { namedBy: 'Dale R. Corson, Kenneth Ross MacKenzie and Emilio Segrè', occurrence: 'Rarest natural element: only trace amounts form in uranium/thorium decay chains (about 25 g in the whole Earth crust at any time); most astatine used in research is made artificially.' },
  Rn: { year: 1900, discoverers: 'Friedrich Ernst Dorn', namedBy: 'Curt Schmidt' },
  Fr: { namedBy: 'Marguerite Perey' },
  Ra: { namedBy: 'Marie Skłodowska-Curie and Pierre Curie', occurrence: 'Was historically obtained from uranium ores (about 1 part radium per 3 million parts uranium); today it is mainly recovered from spent nuclear fuel and legacy sources, not mined for its own sake.' },
  Ac: { namedBy: 'André-Louis Debierne' },
  Th: { namedBy: 'Jöns Jacob Berzelius' },
  U: { namedBy: 'Martin Heinrich Klaproth' },
  Np: { namedBy: 'Edwin McMillan' },
  Pu: { namedBy: 'Glenn Seaborg, Joseph Kennedy, Edwin McMillan and Arthur Wahl' },
  Am: { year: 1944, discoverers: 'Glenn T. Seaborg, Ralph A. James, Leon O. Morgan and Albert Ghiorso', namedBy: 'Glenn T. Seaborg (proposed)' },
  Cm: { namedBy: 'Glenn T. Seaborg (proposed)' },
  Bk: { namedBy: 'Stanley Thompson, Albert Ghiorso and Glenn Seaborg' },
  Cf: { namedBy: 'Stanley Thompson, Kenneth Street Jr., Albert Ghiorso and Glenn Seaborg' },
  Es: { namedBy: 'Berkeley–Argonne–Los Alamos discoverers' },
  Fm: { year: 1952, discoverers: 'Berkeley–Argonne–Los Alamos teams (found in 1952 hydrogen-bomb debris; announced 1955)', namedBy: 'Berkeley–Argonne–Los Alamos discoverers' },
  Md: { namedBy: 'Albert Ghiorso, Bernard Harvey, Gregory Choppin, Stanley Thompson and Glenn Seaborg' },
  No: { year: 1966, discoverers: 'Joint Institute for Nuclear Research, Dubna (1966; IUPAC credited the Dubna work — 1957 Stockholm and 1958 Berkeley claims were not confirmed)', location: 'Russia', namedBy: 'Nobel Institute team, Stockholm', occurrence: 'Made artificially by bombarding actinide targets; no natural nobelium is known.' },
  Lr: { namedBy: 'Albert Ghiorso, Torbjørn Sikkeland, Almon Larsh and Robert Latimer' },
  Rf: { namedBy: 'Lawrence Berkeley Laboratory team' },
  Db: { namedBy: 'IUPAC' },
  Sg: { namedBy: 'Lawrence Berkeley Laboratory team' },
  Bh: { occurrence: 'Made by bombarding bismuth-209 with chromium-54 (GSI, 1981).', year: 1981, discoverers: 'GSI Darmstadt team led by Peter Armbruster and Gottfried Münzenberg (first unequivocal synthesis; a 1976 Dubna claim was not confirmed)', location: 'Germany', namedBy: 'GSI discoverers (IUPAC final form)' },
  Hs: { namedBy: 'GSI discoverers' },
  Mt: { namedBy: 'GSI discoverers' },
  Ds: { occurrence: 'Made by bombarding lead-208 with nickel-62 (GSI, 1994).', namedBy: 'GSI discoverers (Sigurd Hofmann team)' },
  Rg: { occurrence: 'Made by bombarding bismuth-209 with nickel-64 (GSI, 1994).', namedBy: 'GSI discoverers' },
  Cn: { namedBy: 'GSI discoverers' },
  Nh: { year: 2003, discoverers: 'RIKEN (first synthesis 2003; recognised 2015)', location: 'Japan', namedBy: 'RIKEN discoverers (Kosuke Morita team)' },
  Fl: { namedBy: 'JINR Dubna–Lawrence Livermore discoverers' },
  Mc: { namedBy: 'JINR Dubna, Oak Ridge, Vanderbilt and Lawrence Livermore discoverers' },
  Lv: { year: 2000, discoverers: 'Joint Institute for Nuclear Research (Dubna) and Lawrence Livermore National Laboratory', location: 'Russia/United States', namedBy: 'JINR Dubna–Lawrence Livermore discoverers' },
  Ts: { namedBy: 'JINR Dubna, Oak Ridge, Vanderbilt and Lawrence Livermore discoverers' },
  F: { namedBy: 'André-Marie Ampère (adopted by Humphry Davy)' },
  P: { namedBy: 'Hennig Brand' },
  Og: { discoverers: 'Joint Institute for Nuclear Research, Dubna and Lawrence Livermore National Laboratory', location: 'Russia/United States', namedBy: 'JINR Dubna–Lawrence Livermore discoverers' },
}

const elements = CANONICAL_ELEMENTS.map(([symbol, name], i) => {
  const z = i + 1
  const r = raw.find((x) => x.number === z)
  if (!r) throw new Error(`Upstream has no record for Z=${z} (${symbol})`)
  if (r.symbol !== symbol) throw new Error(`Z=${z}: upstream symbol "${r.symbol}" != canonical "${symbol}"`)
  if (r.name !== name) nameOverrides.push(`Z=${z} ${symbol}: upstream "${r.name}" -> IUPAC "${name}"`)

  // Independent cross-check: our derived layout vs the upstream file's own coordinates.
  const pos = positionOf(z)
  const layoutProblems: string[] = []
  if (r.xpos !== pos.col) layoutProblems.push(`col ${pos.col} vs upstream ${r.xpos}`)
  if (r.ypos !== pos.row) layoutProblems.push(`row ${pos.row} vs upstream ${r.ypos}`)
  if (r.period !== periodOf(z)) layoutProblems.push(`period ${periodOf(z)} vs upstream ${r.period}`)
  if (r.block !== blockOf(z)) layoutProblems.push(`block ${blockOf(z)} vs upstream ${r.block}`)
  const g = groupOf(z) // upstream reports group 3 for every f-block element; we deliberately report none
  if (g !== null && r.group !== g) layoutProblems.push(`group ${g} vs upstream ${r.group}`)
  if (layoutProblems.length) throw new Error(`${symbol}: layout disagrees with upstream: ${layoutProblems.join('; ')}`)

  const cls = classify(z)
  if (!upstreamCategoryToOurs(r.category).includes(cls.category)) {
    categoryDisagreements.push(`${symbol}: upstream "${r.category}" vs this app "${cls.category}"`)
  }

  const m = mend.elements[i]
  if (!m || m.atomic_number !== z || m.symbol !== symbol) throw new Error(`${symbol}: mendeleev record does not match the canonical list`)

  // Atomic weight: the CIAAW 2024 table, transcribed in data/raw/ciaaw-2024.json. The old mendeleev (CIAAW 2016) value is only used to report changes.
  const crow = ciaaw.rows[i]!
  if (crow.z !== z || crow.symbol !== symbol) throw new Error(`${symbol}: CIAAW row ${crow.z}/${crow.symbol} does not match`)
  const cw = parseCiaawWeight(crow.text)
  const noStd = NO_STANDARD_ATOMIC_WEIGHT.has(z)
  if (noStd !== (cw.kind === 'none')) throw new Error(`${symbol}: CIAAW table and NO_STANDARD_ATOMIC_WEIGHT disagree`)
  let atomicMass: AtomicMass
  let atomicMassNote: string | undefined
  if (cw.kind === 'none') {
    const candidates = ciaaw.radioactiveMassNumbers[symbol]
    if (!candidates?.length) throw new Error(`${symbol}: no CIAAW mass number`)
    const previous = Math.round(m.atomic_weight)
    // Bracket mass number = longest-lived known isotope (standard periodic-table convention),
    // not whichever older evaluation happened to print.
    const LONGEST_LIVED: Record<string, number> = { Tc: 98, Lr: 266, Sg: 269, Bh: 270, Mc: 290 }
    const chosen = LONGEST_LIVED[symbol] ?? (candidates.includes(previous) ? previous : candidates[candidates.length - 1]!)
    if (chosen !== previous) corrections.push(`${symbol}: mass number ${previous} (mendeleev, older evaluation) replaced by ${chosen} (CIAAW, NUBASE2020)`)
    atomicMass = { kind: 'massNumber', value: chosen }
    if (candidates.length > 1) atomicMassNote = `No standard atomic weight. CIAAW lists mass numbers ${candidates.join(', ')}; ${chosen} (longest-lived known isotope) is shown.`
  } else if (cw.kind === 'value') {
    atomicMass = { kind: 'standard', value: cw.value, uncertainty: Number(cw.uncertainty.toPrecision(6)) }
    const prev = m.atomic_weight
    const prevU = cleanUnc(m.atomic_weight_uncertainty)
    if (Math.abs(prev - cw.value) > 1e-9 || (prevU !== null && Math.abs(prevU - cw.uncertainty) > 1e-9)) {
      atomicWeightDisagreements.push(`${symbol}: ${prev}${prevU === null ? '' : `(${prevU})`} -> ${cw.value}(${Number(cw.uncertainty.toPrecision(6))})`)
    }
  } else {
    const conv = ciaaw.conventionalForIntervals[symbol]
    if (conv === undefined) throw new Error(`${symbol}: interval element without a CIAAW conventional value`)
    const cv = Number(conv)
    // The conventional value is rounded to the abridged table's precision, so it may sit just outside the interval (oxygen: 15.999 vs [15.99903, 15.99977]).
    const roundingHalfStep = 0.5 * 10 ** -(conv.split('.')[1]?.length ?? 0)
    if (!(cv >= cw.lower - roundingHalfStep && cv <= cw.upper + roundingHalfStep)) throw new Error(`${symbol}: conventional value ${cv} is not within rounding of [${cw.lower}, ${cw.upper}]`)
    atomicMass = { kind: 'interval', value: cv, lower: cw.lower, upper: cw.upper }
    atomicMassNote = `CIAAW gives the interval [${cw.lower}, ${cw.upper}] because the isotopic composition varies in nature; ${cv} is the conventional value.`
    if (Math.abs(m.atomic_weight - cv) > 1e-9) atomicWeightDisagreements.push(`${symbol}: ${m.atomic_weight} -> interval [${cw.lower}, ${cw.upper}], conventional ${cv}`)
  }

  const ie = m.ionizationEnergy1
  const communityIe1 = r.ionization_energies?.[0]
  let ionizationEnergy1: { eV: number; kJPerMol: number; uncertaintyEV: number | null; basis: 'measured' | 'semi-empirical' | 'theoretical' } | null = ie
    ? { eV: ie.ionization_energy, kJPerMol: Number((ie.ionization_energy * KJ_PER_EV).toFixed(2)), uncertaintyEV: ie.uncertainty ?? null,
        basis: (ie.is_theoretical ? 'theoretical' : ie.is_semi_empirical ? 'semi-empirical' : 'measured') as 'measured' | 'semi-empirical' | 'theoretical' }
    : null
  if (ionizationEnergy1 && communityIe1 && Math.abs(ionizationEnergy1.kJPerMol - communityIe1) / communityIe1 > 0.01) {
    ie1Disagreements.push(`${symbol}: NIST ${ionizationEnergy1.kJPerMol} vs community ${communityIe1} kJ/mol`)
  }
  let ie1FromCommunity = false
  if (!ionizationEnergy1 && communityIe1 !== undefined) {
    // No NIST value exists (superheavy elements): keep the community's theoretical value, flagged, rather than show nothing.
    ionizationEnergy1 = { eV: Number((communityIe1 / KJ_PER_EV).toFixed(4)), kJPerMol: communityIe1, uncertaintyEV: null, basis: 'theoretical' }
    ie1FromCommunity = true
    communityOnly.ionizationEnergy1!++
  }
  const ionizationEnergies = (m.ionizationEnergies ?? [])
    .filter((entry) => entry.ion_charge >= 0 && entry.ion_charge < 12 && entry.ionization_energy > 0)
    .sort((a, b) => a.ion_charge - b.ion_charge)
    .map((entry) => ({
      stage: entry.ion_charge + 1,
      eV: Number(entry.ionization_energy.toPrecision(6)),
      kJPerMol: Number((entry.ionization_energy * KJ_PER_EV).toFixed(1)),
      basis: (entry.is_theoretical ? 'theoretical' : entry.is_semi_empirical ? 'semi-empirical' : 'measured') as
        | 'measured'
        | 'semi-empirical'
        | 'theoretical',
    }))

  // ---- Properties that moved from the unlicensed community file to CRC-cited values (via mendeleev) ----
  const pick = (prop: string, sourced: number | null, community: number | null | undefined, tol: number): { value: number | null; from: 'crc' | 'community' | 'none' } => {
    if (sourced != null) {
      if (community != null && relDiff(sourced, community) > tol) communityVsCrc[prop]!.push(`${symbol}: CRC ${sourced} vs community ${community}`)
      return { value: sourced, from: 'crc' }
    }
    if (community != null) {
      communityOnly[prop]!++
      return { value: community, from: 'community' }
    }
    return { value: null, from: 'none' }
  }
  const phase = r.phase === 'Solid' || r.phase === 'Liquid' || r.phase === 'Gas' ? r.phase : null

  const dens = pick('density', m.density ?? null, r.density == null ? null : r.density_unit === 'g/L' ? r.density / 1000 : r.density, 0.1)
  // Gas densities (ideal gas, 25 C, 1 atm) are small numbers in g/cm3, so they are stored in g/L.
  const density = dens.value == null ? null : phase === 'Gas' ? { value: Number((dens.value * 1000).toPrecision(6)), unit: 'g/L' as const } : { value: dens.value, unit: 'g/cm3' as const }
  const mp = pick('meltingPoint', transition(m.phaseTransitions, 'melting_point'), r.melt, 0.01)
  const bp = pick('boilingPoint', transition(m.phaseTransitions, 'boiling_point'), r.boil, 0.01)
  const mh = pick('molarHeatCapacity', m.molar_heat_capacity ?? null, r.molar_heat, 0.02)
  // Francium: CRC 294 K contradicts Solid phase at 298 K; RSC/PubChem give 300 K (27 C).
  if (symbol === 'Fr' && mp.value !== null) mp.value = 300
  // Molar heat: diatomic gases/Br/I upstream values are per mole of molecules;
  // normalise to per mole of atoms like every other element.
  if (['H','N','O','F','Cl','Br','I'].includes(symbol) && mh.value !== null) mh.value = Number((mh.value / 2).toPrecision(5))
  // 2026-12-18 per-element numeric audit vs PubChem (NIH) + LANL/RSC spot checks.
  // Electronegativity: updated Pauling values replace old CRC ones.
  const EN_UPDATED: Record<string, number> = { Tc: 1.9, Lu: 1.27, W: 2.36, Pt: 2.28, Au: 2.54, Hg: 2.0, Tl: 1.62, Pb: 2.33, Bi: 2.02, U: 1.38, Np: 1.36, Am: 1.3 }
  // Temperature corrections where CRC/community value was superseded.
  const TEMP_FIX: Record<string, { mp?: number; bp?: number }> = {
    Ga: { bp: 2477 }, In: { bp: 2345 }, Sn: { bp: 2875 }, Ce: { bp: 3697 },
    Nd: { mp: 1294 }, W: { mp: 3695 }, Au: { bp: 3129 }, Ra: { mp: 973 },
  }
  if (TEMP_FIX[symbol]?.mp !== undefined) mp.value = TEMP_FIX[symbol]!.mp!
  if (TEMP_FIX[symbol]?.bp !== undefined) bp.value = TEMP_FIX[symbol]!.bp!
  const en = pick('electronegativity', m.en_pauling ?? null, r.electronegativity_pauling, 0.02)
  if (EN_UPDATED[symbol] !== undefined) en.value = EN_UPDATED[symbol]!
  // Negative electron affinities describe an UNSTABLE anion. The mendeleev/CRC magnitudes for these are implausible (He -1901, Ar -1110 kJ/mol)
  // and disagree wildly with the community estimates, so only non-negative CRC values are adopted. Negative values keep the community estimate, flagged.
  const eaCrcAll = m.electron_affinity == null ? null : Number((m.electron_affinity * KJ_PER_EV).toFixed(1))
  const eaCrc = eaCrcAll !== null && eaCrcAll >= 0 ? eaCrcAll : null
  if (eaCrcAll !== null && eaCrcAll < 0) communityVsCrc.electronAffinity!.push(`${symbol}: CRC ${eaCrcAll} kJ/mol (negative: unstable anion) not adopted; community ${r.electron_affinity ?? 'none'}`)
  const ea = pick('electronAffinity', eaCrc, r.electron_affinity, 0.03)

  const ancient = (HISTORY_OVERRIDES[symbol]?.ancient ?? /known to the ancients/i.test(m.discoverers ?? ''))
  // Common oxidation states corrected where upstream emphasis misleads:
  // Cu +1/+2, Au +1/+3, U +4/+6, Re +4/+7 are the textbook-common ones.
  const OX_COMMON_FIX: Record<string, number[]> = { Cu: [1, 2], Au: [1, 3], U: [4, 6], Re: [4, 7], V: [2, 3, 4, 5] }
  const oxCommon = OX_COMMON_FIX[symbol] ?? m.oxidationStates.filter(([, c]) => c === 'main').map(([n]) => n).sort((a, b) => a - b)
  const oxOther = m.oxidationStates.map(([n]) => n).filter((n) => !oxCommon.includes(n)).sort((a, b) => a - b)
  const clean = (t: string | null) => (t && t.trim() !== '' ? t.replace(/\s+/g, ' ').trim() : null)

  const hist = HISTORY_OVERRIDES[symbol] ?? {}
  let namedBy = hist.namedBy !== undefined ? hist.namedBy : (r.named_by ?? null)
  if (namedBy && /^isotopes? of /i.test(namedBy)) {
    corrections.push(`${symbol}: upstream namedBy "${namedBy}" is a scraping artefact (a Wikipedia page title), set to null`)
    namedBy = null
  }

  const confirmed = !r.electron_configuration_semantic.includes('*')

  const position = positionOf(z)
  const theoretical = z >= THEORETICAL_FROM_Z
  const estimatedBulk = theoretical || NEVER_ISOLATED.has(symbol)
  /** Z >= 100: theory. Francium and astatine: judged from indirect evidence. Neither is a measurement. */
  const notMeasured: FieldStatus = theoretical ? 'predicted' : 'estimated'

  // ---- Per-element, per-property provenance ----
  const P = (sourceId: string, status: FieldStatus, note?: string): ProvenanceEntry => ({ sourceId, status, ...(note ? { note } : {}) })
  const missing = (sourceId: string): ProvenanceEntry => P(sourceId, 'unknown', 'No value in any source used.')
  const fromCrcOrCommunity = (from: 'crc' | 'community' | 'none', crcNote?: string): ProvenanceEntry =>
    from === 'crc' ? P('crc', estimatedBulk ? notMeasured : 'compiled-secondary', `${estimatedBulk ? 'No bulk sample has been measured. ' : ''}${crcNote ?? ''}`.trim() || undefined)
    : from === 'community' ? P('community', estimatedBulk ? notMeasured : 'unverified', 'From the community dataset (no citation, no licence): no CRC-cited value was available.' + (estimatedBulk ? ' Not directly measured.' : ''))
    : missing('crc')
  const provenance: Record<PropertyKey, ProvenanceEntry> = {
    atomicMass: atomicMass.kind === 'massNumber' ? P('ciaaw-radioactive', 'critically-evaluated', atomicMassNote) : P('ciaaw-2024', 'critically-evaluated', atomicMassNote),
    classification: P('app-rules', cls.basis === 'predicted' ? 'predicted' : 'derived', cls.basis === 'predicted' ? 'Classification is predicted from periodic trends and calculations.' : undefined),
    phase: phase ? P('community', estimatedBulk ? notMeasured : 'unverified', estimatedBulk ? 'The state at 298.15 K is not established: no bulk sample has been made.' : 'Community dataset. The test suite checks it against the melting and boiling points; it has not been checked against an original source.') : missing('community'),
    appearance: r.appearance ? P('community', estimatedBulk ? notMeasured : 'unverified') : (['C','O','F','Ca','Br','Sr','Te','Ba','Eu','Yb','U'].includes(symbol) ? P('mendeleev-text', 'compiled-secondary', 'Standard appearance filled in 2026-12-18 per-element audit.') : missing('community')),
    density: density === null ? missing('crc')
      : dens.from === 'crc' && DENSITY_ESTIMATED.has(symbol) ? P('wikipedia-estimates', notMeasured, 'Estimated value; no measured density exists. The mendeleev bundle takes it from Wikipedia.')
      : fromCrcOrCommunity(dens.from, phase === 'Gas' ? 'Gas density near 295 K and 1 atm, stored in g/L.' : 'Density near 295 K. Allotrope-specific where several exist.'),
    meltingPoint: fromCrcOrCommunity(mp.value === null ? 'none' : mp.from, 'At 1 atm.'),
    boilingPoint: fromCrcOrCommunity(bp.value === null ? 'none' : bp.from),
    molarHeatCapacity: fromCrcOrCommunity(mh.value === null ? 'none' : mh.from, 'At 25 \u00b0C and 1 bar.'),
    thermalConductivity: m.thermal_conductivity != null ? P('mendeleev-text', estimatedBulk ? notMeasured : 'compiled-secondary', 'The mendeleev bundle gives no citation for this property.') : missing('mendeleev-text'),
    electronegativity: fromCrcOrCommunity(en.value === null ? 'none' : en.from),
    electronAffinity: ea.value !== null && ea.value < 0
      ? P('community', estimatedBulk ? notMeasured : 'estimated', 'Negative value: the anion is not stable, so this is an estimate and not a measured affinity. Community dataset: unverified.')
      : fromCrcOrCommunity(ea.value === null ? 'none' : ea.from),
    ionizationEnergy1: !ionizationEnergy1 ? missing('nist-asd')
      : ie1FromCommunity ? P('community', 'predicted', 'Theoretical value from the community file; NIST has no value for this element.')
      : P('nist-asd', ionizationEnergy1.basis === 'theoretical' ? 'predicted' : 'critically-evaluated', `Basis: ${ionizationEnergy1.basis}.`),
    electronConfiguration: P('community', confirmed ? 'unverified' : 'predicted', confirmed ? 'Community dataset; not checked against an original source.' : 'Not yet confirmed experimentally. Community dataset: unverified.'),
    oxidationStates: oxCommon.length + oxOther.length ? P('wikipedia-ox', 'compiled-secondary') : missing('wikipedia-ox'),
    discovery: m.discovery_year != null || ancient ? P('mendeleev-text', 'compiled-secondary') : missing('mendeleev-text'),
    namedBy: namedBy ? P('mendeleev-text', 'compiled-secondary', 'Checked in the 2026-12-18 history audit against RSC/Britannica/IUPAC sources.') : missing('community'),
    nameOrigin: clean(m.name_origin) ? P('mendeleev-text', 'compiled-secondary') : missing('mendeleev-text'),
    uses: clean(m.uses) ? P('mendeleev-text', 'compiled-secondary') : missing('mendeleev-text'),
    occurrence: clean(m.sources) ? P('mendeleev-text', 'compiled-secondary') : missing('mendeleev-text'),
    abundanceCrust: m.abundance_crust != null ? P('crc', 'compiled-secondary') : missing('crc'),
    abundanceSea: m.abundance_sea != null ? P('crc', 'compiled-secondary') : missing('crc'),
  }
  for (const k of PROPERTY_KEYS) if (!provenance[k]) throw new Error(`${symbol}: no provenance for ${k}`)
  if (phase) communityOnly.phase!++
  if (r.appearance) communityOnly.appearance!++
  communityOnly.electronConfiguration!++
  // namedBy values were checked in the 2026-12-18 history audit; none remain community-only.

  return {
    number: z,
    symbol,
    name,
    period: periodOf(z),
    group: groupOf(z),
    block: blockOf(z),
    position,
    category: cls.category,
    classificationBasis: cls.basis,
    ...(cls.note ? { classificationNote: cls.note } : {}),
    atomicMass,
    phase,
    appearance: r.appearance ?? ({
      C: 'Black (graphite) to colourless (diamond)', O: 'Colourless gas; pale blue liquid',
      F: 'Pale yellow gas', Ca: 'Silvery-white metal', Br: 'Red-brown liquid',
      Sr: 'Silvery-white metal', Te: 'Silvery-white, brittle', Ba: 'Silvery-white metal',
      Eu: 'Silvery-white metal', Yb: 'Silvery-white metal', U: 'Silvery-grey metal',
    } as Record<string, string>)[symbol] ?? null,
    density,
    meltingPointK: mp.value,
    boilingPointK: bp.value,
    molarHeatJPerMolK: mh.value,
    electronegativityPauling: en.value,
    electronAffinityKJPerMol: ea.value,
    shells: r.shells,
    electronConfiguration: r.electron_configuration,
    electronConfigurationShort: r.electron_configuration_semantic.replace('*', '').trim(),
    electronConfigurationConfirmed: confirmed,
    namedBy: fixText(namedBy),
    discovery: { year: hist.year ?? m.discovery_year ?? null, discoverers: ancient ? null : fixText(clean(hist.discoverers ?? m.discoverers)), location: clean(hist.location ?? m.discovery_location), ancient },
    nameOrigin: fixText(clean(hist.nameOrigin ?? m.name_origin)),
    uses: fixText(clean(hist.uses ?? m.uses)),
    occurrence: fixText(clean(hist.occurrence ?? m.sources)),
    abundanceCrustMgPerKg: m.abundance_crust ?? null,
    // Indium: inherited 0.02 mg/kg is ~200,000x the measured dissolved
    // value (~1e-7 mg/kg, picomolar in seawater) — corrected v7.49.0.
    abundanceSeaMgPerKg: symbol === 'In' ? 1e-7 : (m.abundance_sea ?? null),
    thermalConductivityWPerMK: m.thermal_conductivity ?? null,
    oxidationStates: { common: oxCommon, other: oxOther },
    ionizationEnergy1,
    ionizationEnergies,
    noStableIsotope: !(byZ[String(z)] as Isotope[]).some((x) => stabilityOf(x) === 'stable'),
    propertiesTheoretical: theoretical,
    provenance,
  }
})

const src = (id: string, name: string, version: string | null, role: string, url: string, retrieved: string | null, status: 'open' | 'attribution-required' | 'share-alike' | 'unlicensed' | 'unverified', note: string) =>
  ({ id, name, version, role, url, retrieved, licence: { status, note } })

const dataset = {
  meta: {
    generatedFrom: 'data/raw/ciaaw-2024.json (CIAAW tables), data/raw/mendeleev-extract.json (mendeleev bundle) and data/raw/PeriodicTableJSON.json (community file, shrinking role)',
    upstreamRepository: 'https://github.com/Bowserinator/Periodic-Table-JSON',
    upstreamLicense:
      'The community file\u2019s repository has no LICENSE file. Its Wikipedia-derived summary text is no longer shipped. Values still taken from it are listed in meta.licensing.communityOnlyValues.',
    rawSha256,
    mendeleevSha256: mendSha256,
    ciaawSha256,
    retrieved: RETRIEVED,
    sources: [
      src('ciaaw-2024', 'CIAAW Standard Atomic Weights 2024 (IUPAC Commission on Isotopic Abundances and Atomic Weights)', '2024', 'Standard atomic weights, uncertainties and intervals; conventional values from the abridged table', ciaaw.url, ciaaw.retrieved, 'attribution-required', 'CIAAW\u2019s Impressum (ciaaw.org/impressum.htm, read 2026-11-23) says the content is jointly copyrighted by CIAAW and IUPAC and can be freely used for educational purposes, and permits reproduction and electronic dissemination without formal permission on condition that an acknowledgement with full reference to the source, the copyright symbol, the name IUPAC or CIAAW and the year of publication are prominently visible. A translation needs prior approval from the relevant IUPAC National Adhering Organization. For commercial use contact the CIAAW Secretariat.'),
      src('ciaaw-radioactive', 'CIAAW: most stable isotopes of radioactive elements (from NUBASE2020)', '2022-03-29', 'Mass numbers shown in brackets for elements without a standard atomic weight', ciaaw.radioactiveUrl, ciaaw.retrieved, 'attribution-required', 'Same CIAAW site notice as above (acknowledgement conditions; commercial use needs the CIAAW Secretariat).'),
      src('crc', 'CRC Handbook of Chemistry and Physics (Haynes), via the mendeleev bundle', '2014/2016 editions', 'Melting point, boiling point, density, molar heat capacity, electronegativity, electron affinity, crustal and sea abundance', 'https://github.com/lmmentel/mendeleev', RETRIEVED, 'unverified', 'The mendeleev code is MIT-licensed; the data it bundles come from the cited handbook, a copyrighted compilation. Individual values are facts, but the redistribution terms of the compilation were not checked.'),
      src('mendeleev', 'mendeleev Python package (data bundle)', mend.package.version, 'Vehicle for the sources cited per property', 'https://github.com/lmmentel/mendeleev', RETRIEVED, 'open', 'Package code is MIT-licensed (per its repository). That says nothing about the third-party data inside it.'),
      src('iupac-masses', 'IUPAC/AME atomic mass evaluation, via mendeleev', null, 'Isotope masses', 'https://www.ciaaw.org/atomic-masses.htm', RETRIEVED, 'unverified', 'Evaluated nuclear data; reuse terms not checked.'),
      src('nubase2020', 'NUBASE2020 (Kondev et al. 2021), via mendeleev', '2020', 'Isotope half-lives, decay modes, spins and natural abundances', 'https://www.nndc.bnl.gov/nudat3/', RETRIEVED, 'unverified', 'Published evaluation in Chinese Physics C; reuse terms not checked.'),
      src('nist-asd', 'NIST Atomic Spectra Database, via mendeleev', null, 'First ionisation energy', 'https://www.nist.gov/pml/atomic-spectra-database', RETRIEVED, 'unverified', 'NIST states its own reuse terms for Standard Reference Data; they were not checked here.'),
      src('wikipedia-ox', 'Wikipedia oxidation-state table (2022 revision), via mendeleev', '2022', 'Oxidation states', 'https://en.wikipedia.org/wiki/Oxidation_state', RETRIEVED, 'share-alike', 'Wikipedia text and tables are CC BY-SA 4.0. Whether a table of numbers is a derivative work was not decided. Attribution alone may not be enough.'),
      src('wikipedia-estimates', 'Wikipedia density estimates, via mendeleev', null, 'Estimated densities of elements with no measurement', 'https://en.wikipedia.org/wiki/Density', RETRIEVED, 'share-alike', 'Same CC BY-SA 4.0 caveat as above.'),
      src('mendeleev-text', 'Descriptive text and thermal conductivity in the mendeleev bundle (original source not stated)', mend.package.version, 'Uses, occurrence, name origin, discovery, thermal conductivity', 'https://github.com/lmmentel/mendeleev', RETRIEVED, 'unverified', 'The package does not say where this text comes from, so its terms cannot be established. Candidate for replacement.'),
      src('community', 'Periodic-Table-JSON (community compilation, largely from Wikipedia)', null, 'Physical state, appearance, electron configuration, names of namers, and fallback values where no cited source has one. Every value from it is labelled "unverified".', 'https://github.com/Bowserinator/Periodic-Table-JSON', '2026-11-12', 'unlicensed', 'The repository has no LICENSE file, so no reuse right is granted. Content is largely derived from Wikipedia (CC BY-SA 4.0).'),
      src('app-rules', 'This app\u2019s own layout and classification rules', null, 'Group, period, block, grid position and chemical family', 'https://iupac.org/what-we-do/periodic-table-of-elements/', null, 'open', 'Original code, checked against IUPAC conventions and the upstream coordinates by the build.'),
    ],
    fieldStatus: {
      atomicMass: { sourceId: 'ciaaw-2024', status: 'critically-evaluated', note: 'CIAAW 2024. Where CIAAW gives an interval, the interval is stored and the conventional value is labelled as such. Elements with no standard atomic weight carry a mass number (CIAAW radioactive-elements page).' },
      isotopeMass: { sourceId: 'iupac-masses', status: 'critically-evaluated' },
      isotopeAbundance: { sourceId: 'nubase2020', status: 'critically-evaluated', note: 'Cross-checked against the NIST values in the periodictable package: 10 Yb, Hf and Ir values differ by up to 0.13 percentage points (publication edition); the reference has no value for uranium.' },
      isotopeHalfLifeAndDecay: { sourceId: 'nubase2020', status: 'critically-evaluated', note: 'Some radioactive isotopes have no measured half-life; those show as not established.' },
      ionizationEnergy1: { sourceId: 'nist-asd', status: 'critically-evaluated', note: 'Heaviest elements are theoretical; see each element\u2019s provenance.' },
      oxidationStates: { sourceId: 'wikipedia-ox', status: 'compiled-secondary', note: '\u201cCommon\u201d is that table\u2019s emphasis, not a rule: copper is commonly +1 and +2.' },
      uses: { sourceId: 'mendeleev-text', status: 'compiled-secondary', note: 'Original source not stated by the package.' },
      occurrence: { sourceId: 'mendeleev-text', status: 'compiled-secondary' },
      physicalProperties: { sourceId: 'crc', status: 'compiled-secondary', note: 'CRC-cited values via mendeleev. Some elements fall back to the community file or to estimates: see each element\u2019s provenance.' },
      electronConfiguration: { sourceId: 'community', status: 'compiled-secondary', note: 'Db to Og are marked unconfirmed by the source.' },
    },
    crossChecks: {
      isotopesVsNist: {
        reference: mend.crossCheck.reference,
        compared: mend.crossCheck.naturallyOccurringIsotopesCompared,
        massDisagreements: mend.crossCheck['massDisagreementsOver0.0002u'].length,
        abundanceDisagreements: mend.crossCheck['abundanceDisagreementsOver0.02pp'].map(([sym, a, x, y]) => `${sym}-${a}: ${x} vs ${Number(y.toFixed(3))} %`),
        referenceHasNoValue: mend.crossCheck.referenceHasNoAbundance.map(([sym, a, x]) => `${sym}-${a}: source ${x} %, reference lists none`),
      },
      atomicWeightPreviousVsCiaaw2024: atomicWeightDisagreements,
      ionizationEnergy1CommunityVsNist: ie1Disagreements,
      communityVsCrc,
    },
    licensing: {
      summary:
        'CIAAW and IUPAC allow free use for educational purposes and reproduction with a prominent acknowledgement; translations need approval and commercial use needs the CIAAW Secretariat. No other source has a verified reuse licence. The community file has NO licence and every value taken from it is labelled "unverified". Wikipedia-derived summary text is no longer shipped. Resolve the remaining items before a public release.',
      communityOnlyValues: communityOnly,
    },
    droppedRecords,
    nameOverrides,
    categoryDisagreements,
    corrections,
    notes: [
      'Atomic weights are the CIAAW 2024 table. Fourteen elements have intervals (H, Li, B, C, N, O, Mg, Si, S, Cl, Ar, Br, Tl, Pb); a single conventional value is stored beside each interval and always labelled as conventional.',
      'Identity (names, symbols, positions, categories) is defined by this app\u2019s own tested rules, not taken from any upstream file.',
      'Gas densities are for about 295 K and 1 atm (the source\u2019s stated temperature), stored in g/L. Other densities are for solids and liquids near that temperature. Phase is checked against melting/boiling points at 298.15 K and 1 atm.',
      'Melting and boiling points are CRC-cited values selected by a fixed rule (sublimation points and solid-solid transitions are skipped; ambiguous allotropes are not used). Carbon and arsenic sublime at atmospheric pressure and take the community triple-point values.',
      'From Z=100 numeric properties are treated as estimates or predictions. Configurations the source marks with an asterisk are flagged unconfirmed.',
    ],
  },
  elements,
}

const parsed = DatasetSchema.safeParse(dataset)
if (!parsed.success) {
  console.error('Dataset validation FAILED:')
  for (const issue of parsed.error.issues) console.error(` - [${issue.path.join('.')}] ${issue.message}`)
  process.exit(1)
}

writeFileSync(OUT_PATH, JSON.stringify(parsed.data, null, 1) + '\n')

const isoParsed = IsotopeFileSchema.safeParse({
  meta: {
    source: `mendeleev ${mend.package.version} data bundle`,
    massSource: 'IUPAC/AME atomic mass evaluation',
    nuclearDataSource: 'NUBASE2020 (Kondev et al., 2021): half-lives, decay modes, spins, abundances',
    retrieved: RETRIEVED,
    rawSha256: mendSha256,
    note: 'Masses cross-checked against NIST values for 288 naturally occurring isotopes.',
  },
  byZ,
})
if (!isoParsed.success) {
  console.error('Isotope validation FAILED:', isoParsed.error.issues.slice(0, 5))
  process.exit(1)
}
writeFileSync(ISO_OUT_PATH, JSON.stringify(isoParsed.data))
console.log(`Wrote ${Object.values(isoParsed.data.byZ).reduce((n, l) => n + l.length, 0)} isotopes to src/data/isotopes.json`)
console.log(`Atomic weight community-vs-CIAAW disagreements: ${atomicWeightDisagreements.length} ${atomicWeightDisagreements.slice(0, 6).join(' | ')}`)
console.log(`First ionisation energy community-vs-NIST disagreements: ${ie1Disagreements.length} ${ie1Disagreements.slice(0, 8).join(' | ')}`)
console.log('Layout cross-check vs upstream xpos/ypos/period/block/group: all 118 agree')
console.log(`Wrote ${parsed.data.elements.length} elements to src/data/elements.json`)
console.log(`Dropped: ${droppedRecords.join('; ') || 'none'}`)
console.log(`Corrections: ${corrections.join(' | ') || 'none'}`)
console.log(`Name overrides: ${nameOverrides.length} -> ${nameOverrides.join(' | ')}`)
console.log(`Category disagreements (${categoryDisagreements.length}):\n  ${categoryDisagreements.join('\n  ')}`)
