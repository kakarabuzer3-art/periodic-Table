/**
 * Lab Measure data for EVERY Acids/Bases/Chemicals entry (v7.57.9).
 * Abuzer: DNA detail showed "Not known" everywhere — why? Because only
 * the 6 Lab-ready chemicals had state/amount data. Now every entry has
 * an honest room-temperature state (solid / liquid / gas) so it can be
 * measured the right way: solid by mg/g/kg/tonne, liquid by mL/L,
 * gas by mL/L/mol (approx. STP), mixtures by volume or mass by form.
 *
 * Honesty rules:
 * - State is the usual form a beginner meets at room temperature
 *   (solutions are liquid, ammonia/methylamine are gases, dry ice solid).
 * - Molar mass is computed from the written formula (compositionOf);
 *   mixtures/polymers/classes have NO single molar mass — said plainly.
 * - Density is curated only where a common value is well known;
 *   otherwise null = "Not known", never invented.
 * - Lab reaction support stays separate (labChemical.ts, 6 ready).
 */
import type { ChemicalEntry } from '../data/acidBaseChemicals.ts'
import { compositionOf } from './chemicalDetail.ts'

export type MeasureState = 'solid' | 'liquid' | 'gas'

export interface LabMeasure {
  state: MeasureState
  /** Beginner form words, e.g. "solid powder", "liquid solution", "gas". */
  formLabel: string
  /** g/cm3 where honestly known (approx. for mixtures), else null. */
  density: number | null
  densityApprox: boolean
  /** From formula; null for mixture/polymer/class/variable water. */
  molarMass: number | null
  /** Why molar mass is null, in simple words. */
  molarMassNote: string | null
  units: string[]
  defaultAmount: number
  defaultUnit: string
}

const GAS = new Set([
  'hydrosulfuric-acid','hydroselenic-acid','hydrotelluric-acid','ammonia',
  'methylamine','ethylamine','dimethylamine','trimethylamine','methane',
  'lpg','natural-gas','oxygen','carbon-dioxide','hydrogen-gas','nitrogen-gas',
  'helium','argon','chlorine-gas','fluorine-gas','carbon-monoxide','ozone',
  'sulfur-dioxide','nitrogen-dioxide','neon','nitrous-oxide','ethane',
  'propane','butane','acetylene','biogas','ethylene','boron-trifluoride',
  'phosgene','formaldehyde',
])

const LIQUID = new Set([
  // acid solutions / liquid acids
  'hydrochloric-acid','sulfuric-acid','nitric-acid','acetic-acid','carbonic-acid',
  'lactic-acid','phosphoric-acid','formic-acid','hydrobromic-acid','hydroiodic-acid',
  'hydrofluoric-acid','perchloric-acid','chloric-acid','chlorous-acid','hypochlorous-acid',
  'sulfurous-acid','nitrous-acid','hypophosphorous-acid','chromic-acid','hydrocyanic-acid',
  'thiocyanic-acid','tetrafluoroboric-acid','fluorosilicic-acid','propionic-acid',
  'butyric-acid','valeric-acid','caproic-acid','acrylic-acid','methacrylic-acid',
  'pantothenic-acid','pyruvic-acid','gluconic-acid','oleic-acid','linoleic-acid',
  'linolenic-acid','arachidonic-acid','fluoroantimonic-acid','magic-acid','aqua-regia',
  'triflic-acid','chlorosulfonic-acid','dithionic-acid','caros-acid',
  'hexafluorophosphoric-acid','pyrophosphoric-acid','hypobromous-acid','hypoiodous-acid',
  'methanesulfonic-acid','trifluoroacetic-acid','tin-iv-chloride',
  'silicic-acid','arsenous-acid','bromic-acid','permanganic-acid', // solution-only, unstable pure
  // liquid bases / solutions
  'choline-hydroxide','tetrabutylammonium-hydroxide','tetramethylammonium-hydroxide',
  'benzyltrimethylammonium-hydroxide','tetraethylammonium-hydroxide','hydrazine',
  'triethylamine','ethanolamine','aniline','pyridine','piperidine','morpholine',
  'nicotine','dbu','phosphazene-base','n-butyllithium','grignard-reagents','tmp-base',
  // liquid chemicals
  'water','ethanol','hydrogen-peroxide','bleach','petrol','diesel','crude-oil',
  'kerosene','biodiesel','mercury-metal','iodine-tincture','antiseptic-dettol-type',
  'sunscreen','honey','olive-oil','shampoo','toothpaste','dishwashing-liquid',
  'disinfectant-liquid','hand-sanitizer','fabric-softener','air-freshener',
  'glass-cleaner','benzene','toluene','xylene','acetone','methanol','isopropanol',
  'glycerol','chloroform','carbon-tetrachloride','universal-indicator',
  'fehling-solution','bromine','nitroglycerin','vitamin-e','vitamin-k1','omega-3',
  'sodium-silicate','epoxy-resin','sulfur-trioxide',
])

/** Curated densities g/cm3 (room temp, common form). Approx = mixture/typical. */
const DENSITY: Record<string, [number, boolean]> = {
  water: [1.0, false], // conc-dependent solution densities (sulfuric/nitric/acetic/phosphoric) omitted: moles would overstate solute 'formic-acid': [1.22, false],
  'lactic-acid': [1.21, false], 'oleic-acid': [0.895, false], phenol: [1.07, false],
  ethanol: [0.789, false], methanol: [0.792, false], acetone: [0.784, false],
  glycerol: [1.26, false], benzene: [0.877, false], toluene: [0.867, false],
  chloroform: [1.49, false], 'carbon-tetrachloride': [1.59, false],
  petrol: [0.74, true], diesel: [0.85, true], kerosene: [0.8, true],
  'crude-oil': [0.85, true], 'olive-oil': [0.91, true], honey: [1.42, true],
  'mercury-metal': [13.53, false], bromine: [3.11, false],
  'sodium-chloride': [2.16, false], 'sodium-hydroxide': [2.13, false],
  'potassium-hydroxide': [2.04, false], 'calcium-carbonate': [2.71, false],
  glucose: [1.54, false], sucrose: [1.59, false], urea: [1.32, false],
  'copper-sulfate': [2.29, false], 'iron-metal': [7.87, false],
  'copper-metal': [8.96, false], 'aluminium-metal': [2.7, false],
  'lead-metal': [11.34, false], steel: [7.85, true], silica: [2.65, false],
  sulfur: [2.07, false], 'iodine-element': [4.93, false], graphite: [2.26, false],
  diamond: [3.51, false], 'calcium-oxide': [3.34, false], 'zinc-oxide': [5.61, false],
  'aluminium-oxide': [3.95, false], 'titanium-dioxide': [4.23, false],
  'potassium-chloride': [1.98, false], 'ammonium-nitrate': [1.72, false],
  'sodium-bicarbonate': [2.2, false], 'sodium-carbonate': [2.54, false],
  'citric-acid': [1.66, false], 'boric-acid': [1.44, false],
  aniline: [1.02, false], pyridine: [0.982, false], nicotine: [1.01, false],
  'vitamin-e': [0.95, true],
}

export function measureStateOf(entry: ChemicalEntry): MeasureState {
  if (GAS.has(entry.id)) return 'gas'
  if (LIQUID.has(entry.id)) return 'liquid'
  return 'solid'
}

export function labMeasureOf(entry: ChemicalEntry): LabMeasure {
  const state = measureStateOf(entry)
  const kind = entry.isMixture ? 'mixture' : entry.formKind
  const formLabel =
    kind === 'mixture' ? `${state} mixture`
    : kind === 'polymer' ? 'solid polymer'
    : kind === 'class' ? `${state} (class — forms vary)`
    : kind === 'material' ? 'solid material'
    : state === 'gas' ? 'gas'
    : state === 'liquid' ? 'liquid'
    : 'solid'
  const composition = entry.formula && !entry.isMixture && !entry.formKind
    ? compositionOf(entry.formula) : null
  const molarMass = composition?.molarMass ?? null
  const molarMassNote = molarMass !== null ? null
    : entry.isMixture ? 'No single molar mass — it is a mixture'
    : entry.formKind ? `No single molar mass — ${entry.formKind}, chain/class size varies`
    : composition?.variablePart ? 'No single molar mass — water part varies'
    : 'Not known'
  const [density, densityApprox] = DENSITY[entry.id] ?? [null, false]
  const units = state === 'solid' ? ['mg', 'g', 'kg', 'tonne']
    : state === 'liquid' ? (entry.isMixture || entry.formKind ? ['mL', 'L', 'g', 'kg'] : ['mL', 'L'])
    : ['mL', 'L', 'mmol', 'mol']
  return {
    state, formLabel, density, densityApprox, molarMass, molarMassNote, units,
    defaultAmount: state === 'solid' ? 10 : state === 'liquid' ? 25 : 1,
    defaultUnit: state === 'solid' ? 'g' : state === 'liquid' ? 'mL' : 'L',
  }
}

/** Convert a chosen amount to base grams / mL / moles where honest. */
export function measureConvert(
  measure: LabMeasure, amount: number, unit: string,
  concentration?: number,
): { massG: number | null; volumeMl: number | null; moles: number | null } {
  let massG: number | null = null, volumeMl: number | null = null, moles: number | null = null
  if (!Number.isFinite(amount) || amount <= 0) return { massG, volumeMl, moles }
  if (unit === 'mg' || unit === 'g' || unit === 'kg' || unit === 'tonne') {
    massG = amount * (unit === 'mg' ? 0.001 : unit === 'kg' ? 1000 : unit === 'tonne' ? 1e6 : 1)
    moles = measure.molarMass ? massG / measure.molarMass : null
    volumeMl = measure.density ? massG / measure.density : null
  } else if (unit === 'mL' || unit === 'L') {
    volumeMl = amount * (unit === 'L' ? 1000 : 1)
    if (measure.state === 'gas') {
      moles = volumeMl / 24450 // approx. room temp 25C molar volume 24.45 L/mol
      massG = measure.molarMass ? moles * measure.molarMass : null
    } else if (concentration) {
      moles = concentration * (volumeMl / 1000)
      massG = measure.molarMass ? moles * measure.molarMass : null
    } else {
      massG = measure.density ? volumeMl * measure.density : null
      moles = massG !== null && measure.molarMass ? massG / measure.molarMass : null
    }
  } else if (unit === 'mmol' || unit === 'mol') {
    moles = amount * (unit === 'mmol' ? 0.001 : 1)
    massG = measure.molarMass ? moles * measure.molarMass : null
    volumeMl = measure.state === 'gas' ? moles * 24450
      : massG !== null && measure.density ? massG / measure.density : null
  }
  return { massG, volumeMl, moles }
}
