export type FormulaCategory =
  | 'kitchen-food'
  | 'health-medicine'
  | 'cleaning-household'
  | 'nature-atmosphere'
  | 'industry-energy'
  | 'biochemistry'

export type FormulaPhase = 'basic' | 'intermediate' | 'advanced'

export interface DangerousCombination {
  readonly mixWith: string
  readonly resultingHazard: string
  readonly healthDamage: string
  readonly injuryOrDisease: string
}

export interface ChemicalHazardInfo {
  readonly severity: 'danger' | 'warning' | 'caution' | 'safe'
  readonly dangerousMixings?: readonly DangerousCombination[]
  readonly healthRisks: string
  readonly safeHandling: string
}

export type ReactionType =
  | 'Synthesis'
  | 'Decomposition'
  | 'Neutralization'
  | 'Redox'
  | 'Combustion'
  | 'Precipitation'
  | 'Biochemical'
  | 'Hydration'
  | 'Photochemical'

export interface ChemicalReaction {
  readonly id: string
  readonly name: string
  readonly type: ReactionType
  readonly equation: string
  readonly reactants: readonly string[]
  readonly products: readonly string[]
  readonly plainExplanation: string
  readonly everydayRelevance: string
  readonly conditions?: string
}

export interface FormulaElementCount {
  readonly symbol: string
  readonly count: number
  readonly name: string
}

export interface EverydayFormula {
  readonly id: string
  readonly commonName: string
  readonly iupacName: string
  readonly formula: string
  readonly formulaFormatted: string
  readonly letter: string
  readonly category: FormulaCategory
  readonly phase: FormulaPhase
  readonly molarMassGmol: number
  readonly stateAt298K: 'solid' | 'liquid' | 'gas'
  readonly appearance: string
  readonly everydayDescription: string
  readonly elements: readonly FormulaElementCount[]
  readonly reactions: readonly ChemicalReaction[]
  readonly safetyNote?: string
  readonly hazardInfo?: ChemicalHazardInfo
  readonly funFact: string
}

export interface FormulaCategoryMeta {
  readonly id: FormulaCategory
  readonly label: string
  readonly description: string
  readonly iconName: string
}

export const FORMULA_CATEGORIES: Record<FormulaCategory, FormulaCategoryMeta> = {
  'kitchen-food': {
    id: 'kitchen-food',
    label: 'Kitchen & Food',
    description: 'Cooking, baking, seasoning, beverages, and culinary chemistry',
    iconName: 'Utensils',
  },
  'health-medicine': {
    id: 'health-medicine',
    label: 'Health & Medicine',
    description: 'Pain relief, vitamins, antacids, disinfectants, and bodily electrolytes',
    iconName: 'HeartPulse',
  },
  'cleaning-household': {
    id: 'cleaning-household',
    label: 'Cleaning & Household',
    description: 'Soaps, bleaches, scale removers, glass cleaners, and sanitizers',
    iconName: 'Sparkles',
  },
  'nature-atmosphere': {
    id: 'nature-atmosphere',
    label: 'Nature & Atmosphere',
    description: 'Air gases, rain, earth minerals, rocks, ozone, and soil nutrients',
    iconName: 'Trees',
  },
  'industry-energy': {
    id: 'industry-energy',
    label: 'Energy & Industry',
    description: 'Fuels, batteries, metals, glass, cement, and chemical synthesis',
    iconName: 'Zap',
  },
  biochemistry: {
    id: 'biochemistry',
    label: 'Biochemistry & Life',
    description: 'Cellular energy, sugars, amino acids, DNA bases, and respiration',
    iconName: 'Dna',
  },
}
