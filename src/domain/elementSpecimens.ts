export type OccurrenceCategory =
  | 'native-element'
  | 'sulfide-ore'
  | 'oxide-ore'
  | 'silicate-ore'
  | 'halide-evaporite'
  | 'carbonate-phosphate'
  | 'atmospheric-cryogenic'
  | 'byproduct-refining'
  | 'nuclear-reactor'
  | 'particle-accelerator'

export type CommercialStatus =
  | 'major-commodity'
  | 'precious-bullion'
  | 'industrial-chemical'
  | 'critical-tech-metal'
  | 'nuclear-fuel'
  | 'specialty-isotope'
  | 'research-only'
  | 'synthetic-accelerator'

export type SpecimenType =
  | 'bullion-bar'
  | 'metallic-ingot'
  | 'crystal-cluster'
  | 'native-nugget'
  | 'raw-chunk'
  | 'liquid-droplet'
  | 'liquid-ampoule'
  | 'oil-submerged'
  | 'gas-discharge'
  | 'pellet-cask'
  | 'target-chamber'

export type LusterType =
  | 'metallic'
  | 'sub-metallic'
  | 'adamantine'
  | 'vitreous'
  | 'resinous'
  | 'silvery-liquid'
  | 'fuming-liquid'
  | 'gas-emission'
  | 'radioactive-glow'
  | 'target-foil'

export interface MineralOre {
  name: string
  formula: string
  role?: string
}

export interface SpecimenVisualColors {
  primary: string
  secondary: string
  shadow: string
  specular: string
  glow?: string
  textOnPrimary?: string
}

export interface ElementSpecimen {
  number: number
  symbol: string
  name: string

  occurrenceCategory: OccurrenceCategory
  occurrenceCategoryLabel: string

  visualDescription: string
  specimenType: SpecimenType
  specimenLabel: string

  colors: SpecimenVisualColors
  lusterType: LusterType
  hallmarkText?: string

  ores: readonly MineralOre[]
  primaryExtraction: string
  majorProducers: readonly string[]
  crustalAbundanceCategory: string

  commercialStatus: CommercialStatus
  commercialStatusLabel: string
  priceBenchmark: {
    usdPerKg?: number
    formattedPrice: string
    standardTradeUnit: string
    marketNote: string
  }
}

/**
 * Formats raw chemical formulas (e.g. "(Fe,Ni)9S8", "Al2O3", "(Ni,Mg)3Si2O5(OH)4")
 * into authentic chemical subscript notation with standard scientific typography.
 * E.g. "(Fe,Ni)9S8" -> "(Fe, Ni)₉S₈"
 */
export function formatChemicalFormula(formula: string): string {
  if (!formula) return ''
  // Ensure space after commas for readable alloy/solution notation
  let formatted = formula.replace(/,([^\s])/g, ', $1')

  const subscriptDigits: Record<string, string> = {
    '0': '₀',
    '1': '₁',
    '2': '₂',
    '3': '₃',
    '4': '₄',
    '5': '₅',
    '6': '₆',
    '7': '₇',
    '8': '₈',
    '9': '₉',
  }

  // Replace numbers following letters or ')' or ']' with subscript equivalents
  formatted = formatted.replace(/([A-Za-z)\]])(\d+)/g, (_, prefix, digits) => {
    const sub = digits
      .split('')
      .map((d: string) => subscriptDigits[d] || d)
      .join('')
    return `${prefix}${sub}`
  })

  return formatted
}

