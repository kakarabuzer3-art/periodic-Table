import type { ElementRecord } from '../domain/schema.ts'

export type BondClassification =
  | 'Ionic Bond (Electron Transfer)'
  | 'Polar Covalent Bond (Unequal Sharing)'
  | 'Nonpolar Covalent Bond (Equal Sharing)'
  | 'Metallic Bond (Delocalized Electron Sea)'
  | 'Multi-Component Complex / Alloy'
  | 'Inert / Noble Gas (Closed Octet)'
  | 'Single Element (Select 2+ Elements)'

export interface ReactantEntry {
  element: ElementRecord
  count: number
}

export interface ReactionStage {
  step: number
  title: string
  description: string
  energyNote: string
}

export interface ReactionAnalysis {
  formula: string
  productName: string
  productPhase: 'Solid' | 'Liquid' | 'Gas' | 'Aqueous / Mixture'
  bondType: BondClassification
  deltaElectronegativity: number | null
  enthalpyNature: 'Exothermic (Releases Energy)' | 'Endothermic (Absorbs Energy)' | 'Thermoneutral / Alloy' | 'Inert (No Spontaneous Reaction)'
  totalIonizationEnergyKjMol: number
  electronDonor: { symbol: string; name: string; electronsLost: number; ie1: number | null } | null
  electronAcceptor: { symbol: string; name: string; electronsGained: number; ea: number | null } | null
  electronBehaviorSummary: string
  stages: readonly ReactionStage[]
}

const KNOWN_REACTIONS: Record<string, { formula: string; name: string; phase: 'Solid' | 'Liquid' | 'Gas'; exothermic: boolean; note: string }> = {
  'H:2,O:1': { formula: 'H₂O', name: 'Water (Dihydrogen Monoxide)', phase: 'Liquid', exothermic: true, note: '2 H₂(g) + O₂(g) → 2 H₂O(l) releases 572 kJ/mol as hydrogen and oxygen form strong polar O–H covalent bonds.' },
  'H:1,O:1': { formula: 'H₂O / OH⁻', name: 'Water / Hydroxide System', phase: 'Liquid', exothermic: true, note: 'Hydrogen and oxygen combine exothermically via polar covalent electron sharing.' },
  'Cl:1,Na:1': { formula: 'NaCl', name: 'Sodium Chloride (Table Salt)', phase: 'Solid', exothermic: true, note: '2 Na(s) + Cl₂(g) → 2 NaCl(s): Sodium (soft metal) transfers its 3s¹ electron to Chlorine (toxic gas), crystallizing into an edible cubic ionic lattice!' },
  'C:1,O:2': { formula: 'CO₂', name: 'Carbon Dioxide', phase: 'Gas', exothermic: true, note: 'C(s) + O₂(g) → CO₂(g) releases 393.5 kJ/mol, forming linear double covalent O=C=O bonds.' },
  'C:1,O:1': { formula: 'CO', name: 'Carbon Monoxide', phase: 'Gas', exothermic: true, note: 'Partial oxidation forms a strong triple-bonded C≡O gas molecule.' },
  'H:3,N:1': { formula: 'NH₃', name: 'Ammonia', phase: 'Gas', exothermic: true, note: 'N₂(g) + 3 H₂(g) ⇌ 2 NH₃(g) forms trigonal pyramidal polar covalent bonds.' },
  'C:1,H:4': { formula: 'CH₄', name: 'Methane (Natural Gas)', phase: 'Gas', exothermic: true, note: 'Tetrahedral nonpolar covalent carbon-hydrogen bonds.' },
  'Fe:2,O:3': { formula: 'Fe₂O₃', name: 'Iron(III) Oxide (Rust / Hematite)', phase: 'Solid', exothermic: true, note: 'Iron atoms oxidize by donating 3d/4s electrons to oxygen, forming a reddish-brown ionic oxide lattice.' },
  'H:1,Cl:1': { formula: 'HCl', name: 'Hydrogen Chloride', phase: 'Gas', exothermic: true, note: 'Hydrogen gas and chlorine gas react vigorously to form polar covalent HCl gas.' },
  'H:2,O:4,S:1': { formula: 'H₂SO₄', name: 'Sulfuric Acid', phase: 'Liquid', exothermic: true, note: 'Highly exothermic acid synthesis combining hydrogen, sulfur, and oxygen covalent networks.' },
  'C:6,H:12,O:6': { formula: 'C₆H₁₂O₆', name: 'Glucose (Hexose Sugar)', phase: 'Solid', exothermic: false, note: 'Complex organic carbohydrate ring formed via endothermic photosynthetic carbon fixation.' },
  'C:1,H:1,Na:1,O:3': { formula: 'NaHCO₃', name: 'Sodium Bicarbonate (Baking Soda)', phase: 'Solid', exothermic: true, note: 'Ionic Na⁺ paired with covalently bonded HCO₃⁻ bicarbonate polyatomic anions.' },
}

const SUBSCRIPTS: Record<string, string> = {
  '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
  '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
}

function toSubscript(n: number): string {
  if (n <= 1) return ''
  return String(n)
    .split('')
    .map((d) => SUBSCRIPTS[d] ?? d)
    .join('')
}

function isMetalCategory(cat: string): boolean {
  return (
    cat === 'alkali-metal' ||
    cat === 'alkaline-earth' ||
    cat === 'transition-metal' ||
    cat === 'post-transition' ||
    cat === 'lanthanoid' ||
    cat === 'actinoid'
  )
}

/**
 * Analyzes any combination of 2 to 20 selected elements and explains:
 * - Bond type (Ionic, Polar Covalent, Nonpolar Covalent, Metallic, Noble Inert)
 * - Valence electron transfer/sharing & Ionization Energy / Electron Affinity
 * - Reactant phase transitions (Solid/Liquid/Gas -> Product State)
 * - Step-by-step reaction mechanism stages
 */
export function analyzeReaction(reactants: readonly ReactantEntry[]): ReactionAnalysis {
  if (reactants.length === 0) {
    return {
      formula: '—',
      productName: 'Select 2 or more elements from the Periodic Table',
      productPhase: 'Solid',
      bondType: 'Single Element (Select 2+ Elements)',
      deltaElectronegativity: null,
      enthalpyNature: 'Thermoneutral / Alloy',
      totalIonizationEnergyKjMol: 0,
      electronDonor: null,
      electronAcceptor: null,
      electronBehaviorSummary: 'Click any elements on the left Periodic Table to add them to the Reaction Chamber.',
      stages: [],
    }
  }

  // Build canonical key (sorted by symbol) to match known compounds
  const sortedBySym = [...reactants].sort((a, b) => a.element.symbol.localeCompare(b.element.symbol))
  const key = sortedBySym.map((r) => `${r.element.symbol}:${r.count}`).join(',')
  const known = KNOWN_REACTIONS[key]

  // Build stoichiometric formula (Hill-like order: C, H, then metals/others)
  const orderedForFormula = [...reactants].sort((a, b) => {
    if (a.element.symbol === 'C') return -1
    if (b.element.symbol === 'C') return 1
    if (a.element.symbol === 'H') return -1
    if (b.element.symbol === 'H') return 1
    const aMetal = isMetalCategory(a.element.category)
    const bMetal = isMetalCategory(b.element.category)
    if (aMetal !== bMetal) return aMetal ? -1 : 1
    return a.element.symbol.localeCompare(b.element.symbol)
  })
  const rawFormula = orderedForFormula.map((r) => `${r.element.symbol}${toSubscript(r.count)}`).join('')

  if (reactants.length === 1) {
    const only = reactants[0]!
    const valence = only.element.shells[only.element.shells.length - 1] ?? 1
    return {
      formula: rawFormula,
      productName: `Pure ${only.element.name} (${only.count} atom${only.count > 1 ? 's' : ''})`,
      productPhase: (only.element.phase as 'Solid' | 'Liquid' | 'Gas') ?? 'Solid',
      bondType: 'Single Element (Select 2+ Elements)',
      deltaElectronegativity: 0,
      enthalpyNature: 'Thermoneutral / Alloy',
      totalIonizationEnergyKjMol: only.element.ionizationEnergy1?.kJPerMol ?? 0,
      electronDonor: null,
      electronAcceptor: null,
      electronBehaviorSummary: `${only.element.name} has ${valence} valence electron(s) in its outer shell (${only.element.electronConfigurationShort}). Select at least one more element to react!`,
      stages: [
        {
          step: 1,
          title: 'Initial Pure Element State',
          description: `${only.element.name} starts in its ${only.element.phase ?? 'Solid'} state with ${valence} valence electron(s).`,
          energyNote: `1st Ionization Energy: ${only.element.ionizationEnergy1?.kJPerMol ?? '—'} kJ/mol`,
        },
      ],
    }
  }

  // Check if any reactant is a Noble Gas (He, Ne, Ar, Kr, Xe, Rn, Og)
  const nobleGas = reactants.find((r) => r.element.category === 'noble-gas')

  // Compute electronegativity range
  const enValues = reactants
    .map((r) => ({ entry: r, en: r.element.electronegativityPauling }))
    .filter((x): x is { entry: ReactantEntry; en: number } => x.en !== null)

  let deltaEn: number | null = null
  let lowestEnEntry = reactants[0]!
  let highestEnEntry = reactants[reactants.length - 1]!

  if (enValues.length >= 2) {
    enValues.sort((a, b) => a.en - b.en)
    lowestEnEntry = enValues[0]!.entry
    highestEnEntry = enValues[enValues.length - 1]!.entry
    deltaEn = Number((enValues[enValues.length - 1]!.en - enValues[0]!.en).toFixed(2))
  }

  const allMetals = reactants.every((r) => isMetalCategory(r.element.category))
  const hasMetal = reactants.some((r) => isMetalCategory(r.element.category))
  const hasNonMetal = reactants.some((r) => !isMetalCategory(r.element.category))

  let bondType: BondClassification
  let enthalpyNature: ReactionAnalysis['enthalpyNature']
  let productPhase: ReactionAnalysis['productPhase'] = 'Solid'

  if (nobleGas && reactants.length === 2) {
    bondType = 'Inert / Noble Gas (Closed Octet)'
    enthalpyNature = 'Inert (No Spontaneous Reaction)'
    productPhase = 'Gas'
  } else if (allMetals) {
    bondType = 'Metallic Bond (Delocalized Electron Sea)'
    enthalpyNature = 'Thermoneutral / Alloy'
    productPhase = 'Solid'
  } else if (reactants.length >= 4 && !known) {
    bondType = 'Multi-Component Complex / Alloy'
    enthalpyNature = hasMetal && hasNonMetal ? 'Exothermic (Releases Energy)' : 'Endothermic (Absorbs Energy)'
    productPhase = hasMetal ? 'Solid' : 'Aqueous / Mixture'
  } else if (deltaEn !== null && deltaEn >= 1.7) {
    bondType = 'Ionic Bond (Electron Transfer)'
    enthalpyNature = 'Exothermic (Releases Energy)'
    productPhase = 'Solid'
  } else if (deltaEn !== null && deltaEn >= 0.4) {
    bondType = 'Polar Covalent Bond (Unequal Sharing)'
    enthalpyNature = 'Exothermic (Releases Energy)'
    productPhase = known?.phase ?? (reactants.every((r) => r.element.phase === 'Gas') ? 'Gas' : 'Liquid')
  } else {
    bondType = 'Nonpolar Covalent Bond (Equal Sharing)'
    enthalpyNature = 'Exothermic (Releases Energy)'
    productPhase = known?.phase ?? (reactants.every((r) => r.element.phase === 'Gas') ? 'Gas' : 'Solid')
  }

  if (known) {
    productPhase = known.phase
    enthalpyNature = known.exothermic ? 'Exothermic (Releases Energy)' : 'Endothermic (Absorbs Energy)'
  }

  const donorValence = lowestEnEntry.element.shells[lowestEnEntry.element.shells.length - 1] ?? 1
  const acceptorValence = highestEnEntry.element.shells[highestEnEntry.element.shells.length - 1] ?? 7
  const electronsLost = Math.min(4, donorValence)
  const electronsGained = Math.max(1, Math.min(4, 8 - acceptorValence))

  const totalIE = Math.round(
    reactants.reduce((sum, r) => sum + (r.element.ionizationEnergy1?.kJPerMol ?? 0) * r.count, 0),
  )

  const electronBehaviorSummary =
    bondType === 'Inert / Noble Gas (Closed Octet)'
      ? `${nobleGas!.element.name} has a completely filled valence shell (${nobleGas!.element.shells[nobleGas!.element.shells.length - 1]} outer electrons) with very high Ionization Energy (${nobleGas!.element.ionizationEnergy1?.kJPerMol ?? '—'} kJ/mol), so it resists losing or sharing electrons under normal conditions.`
      : bondType === 'Metallic Bond (Delocalized Electron Sea)'
        ? `Metal atoms pool their outer valence electrons into a shared, mobile "electron sea" binding positive metal ions together into a conductive alloy lattice.`
        : bondType === 'Ionic Bond (Electron Transfer)'
          ? `${lowestEnEntry.element.name} (${lowestEnEntry.element.symbol}) has low Ionization Energy (${lowestEnEntry.element.ionizationEnergy1?.kJPerMol ?? '—'} kJ/mol) and donates ${electronsLost} valence electron(s) to ${highestEnEntry.element.name} (${highestEnEntry.element.symbol}), forming oppositely charged ions (${lowestEnEntry.element.symbol}⁺ and ${highestEnEntry.element.symbol}⁻) locked by electrostatic attraction.`
          : `${lowestEnEntry.element.symbol} and ${highestEnEntry.element.symbol} share valence electron pairs (${deltaEn !== null ? `Δχ = ${deltaEn}` : 'orbital overlap'}). ${highestEnEntry.element.symbol} pulls the shared electron cloud slightly closer due to higher electronegativity.`

  const reactantListText = reactants
    .map((r) => `${r.count > 1 ? `${r.count} ` : ''}${r.element.name} (${r.element.phase ?? 'Solid'})`)
    .join(' + ')

  const stages: ReactionStage[] =
    bondType === 'Inert / Noble Gas (Closed Octet)'
      ? [
          {
            step: 1,
            title: 'Collision Without Reaction',
            description: `${reactantListText} collide, but ${nobleGas!.element.name}'s full outer octet repels incoming electrons.`,
            energyNote: `High IE₁ = ${nobleGas!.element.ionizationEnergy1?.kJPerMol ?? '—'} kJ/mol prevents electron loss`,
          },
          {
            step: 2,
            title: 'No Stable Bond Formed',
            description: 'Atoms bounce apart elastically; no new compound forms at standard temperature and pressure.',
            energyNote: 'Net energy change: 0 kJ/mol (Inert mixture)',
          },
        ]
      : [
          {
            step: 1,
            title: 'Stage 1 · Reactant Approach & Phase Mixing',
            description: `${reactantListText} are brought together in the reaction chamber. Thermal kinetic energy causes frequent atomic collisions.`,
            energyNote: 'Activation Energy overcomes initial repulsion',
          },
          {
            step: 2,
            title: 'Stage 2 · Ionization & Valence Excitation',
            description: `${lowestEnEntry.element.name} (${lowestEnEntry.element.symbol}) absorbs ionization energy to loosen ${electronsLost} outer valence electron(s), while ${highestEnEntry.element.name} (${highestEnEntry.element.symbol}) attracts electrons.`,
            energyNote: `IE₁(${lowestEnEntry.element.symbol}) = ${lowestEnEntry.element.ionizationEnergy1?.kJPerMol ?? '—'} kJ/mol · Total IE = ${totalIE.toLocaleString('en-US')} kJ/mol`,
          },
          {
            step: 3,
            title:
              bondType === 'Ionic Bond (Electron Transfer)'
                ? 'Stage 3 · Electron Transfer & Ion Formation'
                : bondType === 'Metallic Bond (Delocalized Electron Sea)'
                  ? 'Stage 3 · Delocalized Electron Sea Formation'
                  : 'Stage 3 · Orbital Overlap & Electron Sharing',
            description: electronBehaviorSummary,
            energyNote:
              highestEnEntry.element.electronAffinityKJPerMol !== null
                ? `Electron Affinity(${highestEnEntry.element.symbol}) = ${highestEnEntry.element.electronAffinityKJPerMol} kJ/mol released`
                : 'Valence orbitals stabilize into lower-energy molecular states',
          },
          {
            step: 4,
            title: `Stage 4 · Final Product (${known?.formula ?? rawFormula} · ${productPhase})`,
            description: known
              ? known.note
              : `Atoms settle into ${rawFormula} in the ${productPhase} state, stabilizing all outer valence shells.`,
            energyNote: enthalpyNature,
          },
        ]

  return {
    formula: known?.formula ?? rawFormula,
    productName: known?.name ?? `${reactants.map((r) => r.element.name).join('–')} Compound`,
    productPhase,
    bondType,
    deltaElectronegativity: deltaEn,
    enthalpyNature,
    totalIonizationEnergyKjMol: totalIE,
    electronDonor:
      bondType === 'Inert / Noble Gas (Closed Octet)'
        ? null
        : {
            symbol: lowestEnEntry.element.symbol,
            name: lowestEnEntry.element.name,
            electronsLost,
            ie1: lowestEnEntry.element.ionizationEnergy1?.kJPerMol ?? null,
          },
    electronAcceptor:
      bondType === 'Inert / Noble Gas (Closed Octet)'
        ? null
        : {
            symbol: highestEnEntry.element.symbol,
            name: highestEnEntry.element.name,
            electronsGained,
            ea: highestEnEntry.element.electronAffinityKJPerMol,
          },
    electronBehaviorSummary,
    stages,
  }
}
