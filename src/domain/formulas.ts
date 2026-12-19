export type FormulaCategory =
  | 'kitchen-food'
  | 'health-medicine'
  | 'cleaning-household'
  | 'nature-atmosphere'
  | 'industry-energy'
  | 'biochemistry'

export type FormulaPhase = 'basic' | 'intermediate' | 'advanced'

/** Beginner section: chemical type first, then where it is used in real life. */
export type ChemClass =
  | 'acids'
  | 'bases-alkalis'
  | 'salts'
  | 'oxides'
  | 'fuels-energy'
  | 'kitchen-food'
  | 'cleaning-household'
  | 'health-medicine'
  | 'nature-air'
  | 'industry'
  | 'biochemistry'

export interface ChemClassMeta {
  readonly id: ChemClass
  readonly label: string
  readonly beginnerLine: string
}

export const CHEM_CLASSES: Record<ChemClass, ChemClassMeta> = {
  acids: { id: 'acids', label: 'Acids', beginnerLine: 'Sour chemicals that give H+ ions in water. Strong ones burn skin.' },
  'bases-alkalis': { id: 'bases-alkalis', label: 'Bases & Alkalis', beginnerLine: 'Opposite of acids. An alkali is a base that dissolves in water.' },
  salts: { id: 'salts', label: 'Salts', beginnerLine: 'Made when an acid and a base cancel each other. Table salt is one of many.' },
  oxides: { id: 'oxides', label: 'Oxides', beginnerLine: 'A chemical joined with oxygen, like rust or carbon dioxide.' },
  'fuels-energy': { id: 'fuels-energy', label: 'Fuels & Energy', beginnerLine: 'Things we burn for heat and movement. Most fuels are mixtures, not one formula.' },
  'kitchen-food': { id: 'kitchen-food', label: 'Kitchen & Food', beginnerLine: 'Chemicals in cooking, drinks and food.' },
  'cleaning-household': { id: 'cleaning-household', label: 'Cleaning & Household', beginnerLine: 'Soaps, bleach and cleaners used at home. Never mix cleaners.' },
  'health-medicine': { id: 'health-medicine', label: 'Health & Medicine', beginnerLine: 'Medicines, antiseptics and body chemicals.' },
  'nature-air': { id: 'nature-air', label: 'Nature & Air', beginnerLine: 'Chemicals in air, water, rocks and weather.' },
  industry: { id: 'industry', label: 'Industry', beginnerLine: 'Materials and chemicals made in factories.' },
  biochemistry: { id: 'biochemistry', label: 'Biochemistry', beginnerLine: 'Chemistry inside living things: sugar, energy and body building blocks.' },
}

export const BEGINNER_GLOSSARY: readonly { term: string; meaning: string }[] = [
  { term: 'Acid', meaning: 'Sour chemical; gives H+ in water (lemon, vinegar, HCl).' },
  { term: 'Base', meaning: 'Opposite of an acid; cancels an acid.' },
  { term: 'Alkali', meaning: 'A base that dissolves in water (NaOH, KOH).' },
  { term: 'Salt', meaning: 'Acid + base product, e.g. NaCl table salt.' },
  { term: 'Oxide', meaning: 'Element joined with oxygen, e.g. rust Fe2O3.' },
  { term: 'Compound', meaning: 'Two or more elements chemically joined, one formula.' },
  { term: 'Mixture', meaning: 'Things mixed but not joined; no single formula (petrol, crude oil).' },
]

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
  readonly chemClass: ChemClass
  /** True for fuels etc. that are mixtures: no single formula or molar mass. */
  readonly isMixture?: boolean
  readonly compositionNote?: string
  readonly phase: FormulaPhase
  readonly molarMassGmol: number | null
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
