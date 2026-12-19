import type { ElementRecord } from '../domain/schema.ts'

export type BondClassification =
  | 'Ionic Bond (Electron Transfer)'
  | 'Polar Covalent Bond (Unequal Sharing)'
  | 'Nonpolar Covalent Bond (Equal Sharing)'
  | 'Metallic Bond (Delocalized Electron Sea)'
  | 'Multi-Component Complex / Alloy'
  | 'Inert / Noble Gas (Closed Octet)'
  | 'Ionic + Covalent (Polyatomic Ion)'
  | 'Not verified (Unknown Mix)'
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

export interface ElementEnergyRow {
  symbol: string
  name: string
  count: number
  valenceElectrons: number
  phaseAtRoom: string | null
  meltingPointK: number | null
  boilingPointK: number | null
  electronegativity: number | null
  /** First ionization energy in kJ/mol, or null when the dataset has no value. */
  ie1KJPerMol: number | null
  /** Electron affinity in kJ/mol, or null when the dataset has no value. */
  electronAffinityKJPerMol: number | null
}

export interface ProductSafety {
  /** True only when this exact mix is one of the well-known reactions in KNOWN_REACTIONS. */
  isKnown: boolean
  /** Plain-English answer to "has this happened in the real world?" */
  realWorld: string
  /** Plain-English safety note. Never a how-to for a real experiment. */
  safety: string
  /** pH is shown only for a known strong acid/base, and even then only as a warning that it depends on concentration. Otherwise "Unknown". */
  ph: string
}

export interface ReactionAnalysis {
  formula: string
  productName: string
  productPhase: 'Solid' | 'Liquid' | 'Gas' | 'Aqueous / Mixture' | 'Not known'
  bondType: BondClassification
  deltaElectronegativity: number | null
  enthalpyNature: 'Exothermic (Releases Energy)' | 'Endothermic (Absorbs Energy)' | 'Thermoneutral / Alloy' | 'Inert (No Spontaneous Reaction)' | 'Not known (Not Verified)'
  totalIonizationEnergyKjMol: number
  /** Selected atoms whose first ionization energy is missing from the dataset. */
  missingIeCount: number
  electronDonor: { symbol: string; name: string; electronsLost: number; ie1: number | null } | null
  electronAcceptor: { symbol: string; name: string; electronsGained: number; ea: number | null } | null
  electronBehaviorSummary: string
  stages: readonly ReactionStage[]
  /** True only when this exact mix is one of the well-known reactions in KNOWN_REACTIONS. */
  isKnown: boolean
  /** One or two short sentences, in simple English, for a beginner. */
  simpleSummary: string
  /** One row per selected element, with the real numbers from the dataset. */
  perElement: readonly ElementEnergyRow[]
  productSafety: ProductSafety
  /** Plain-English reason for the bond type, using the real Δχ number. */
  bondRule: string
  /** Canonical known-reaction key, or null when not a known reaction. */
  knownKey: string | null
}

interface KnownReaction {
  formula: string
  name: string
  phase: 'Solid' | 'Liquid' | 'Gas'
  exothermic: boolean
  bond: BondClassification
  note: string
  donor?: { symbol: string; electronsLost: number }
  acceptor?: { symbol: string; electronsGained: number }
}

const KNOWN_REACTIONS: Record<string, KnownReaction> = {
  'H:2,O:1': { formula: 'H₂O', name: 'Water (Dihydrogen Monoxide)', phase: 'Liquid', exothermic: true, bond: 'Polar Covalent Bond (Unequal Sharing)', note: '2 H₂(g) + O₂(g) → 2 H₂O(l) releases 571.6 kJ for the reaction as written — that is 285.8 kJ per mol of H₂O formed — as hydrogen and oxygen form strong polar O–H covalent bonds.' },
  'Cl:1,Na:1': { formula: 'NaCl', name: 'Sodium Chloride (Table Salt)', phase: 'Solid', exothermic: true, bond: 'Ionic Bond (Electron Transfer)', donor: { symbol: 'Na', electronsLost: 1 }, acceptor: { symbol: 'Cl', electronsGained: 1 }, note: '2 Na(s) + Cl₂(g) → 2 NaCl(s): Sodium (soft metal) transfers its 3s¹ electron to Chlorine (toxic gas), crystallizing into an edible cubic ionic lattice!' },
  'C:1,O:2': { formula: 'CO₂', name: 'Carbon Dioxide', phase: 'Gas', exothermic: true, bond: 'Polar Covalent Bond (Unequal Sharing)', note: 'C(s) + O₂(g) → CO₂(g) releases 393.5 kJ/mol, forming linear double covalent O=C=O bonds.' },
  'C:1,O:1': { formula: 'CO', name: 'Carbon Monoxide', phase: 'Gas', exothermic: true, bond: 'Polar Covalent Bond (Unequal Sharing)', note: 'Partial oxidation forms a strong triple-bonded C≡O gas molecule.' },
  'H:3,N:1': { formula: 'NH₃', name: 'Ammonia', phase: 'Gas', exothermic: true, bond: 'Polar Covalent Bond (Unequal Sharing)', note: 'N₂(g) + 3 H₂(g) ⇌ 2 NH₃(g) forms trigonal pyramidal polar covalent bonds.' },
  'C:1,H:4': { formula: 'CH₄', name: 'Methane (Natural Gas)', phase: 'Gas', exothermic: true, bond: 'Nonpolar Covalent Bond (Equal Sharing)', note: 'Tetrahedral nonpolar covalent carbon-hydrogen bonds.' },
  'Fe:2,O:3': { formula: 'Fe₂O₃', name: 'Iron(III) Oxide (Hematite)', phase: 'Solid', exothermic: true, bond: 'Ionic Bond (Electron Transfer)', donor: { symbol: 'Fe', electronsLost: 3 }, acceptor: { symbol: 'O', electronsGained: 2 }, note: 'Iron(III) oxide is an ionic lattice of Fe³⁺ and O²⁻ ions (hematite; everyday rust is a hydrated iron oxide, not exactly this compound).' },
  'Cl:1,H:1': { formula: 'HCl', name: 'Hydrogen Chloride', phase: 'Gas', exothermic: true, bond: 'Polar Covalent Bond (Unequal Sharing)', note: 'Hydrogen gas and chlorine gas react vigorously to form polar covalent HCl gas.' },
  'H:2,O:4,S:1': { formula: 'H₂SO₄', name: 'Sulfuric Acid', phase: 'Liquid', exothermic: true, bond: 'Polar Covalent Bond (Unequal Sharing)', note: 'Highly exothermic acid synthesis combining hydrogen, sulfur, and oxygen covalent networks.' },
  'C:6,H:12,O:6': { formula: 'C₆H₁₂O₆', name: 'Glucose (Hexose Sugar)', phase: 'Solid', exothermic: false, bond: 'Polar Covalent Bond (Unequal Sharing)', note: 'Complex organic carbohydrate ring formed via endothermic photosynthetic carbon fixation.' },
  'C:1,H:1,Na:1,O:3': { formula: 'NaHCO₃', name: 'Sodium Bicarbonate (Baking Soda)', phase: 'Solid', exothermic: true, bond: 'Ionic + Covalent (Polyatomic Ion)', donor: { symbol: 'Na', electronsLost: 1 }, note: 'Ionic Na⁺ paired with covalently bonded HCO₃⁻ bicarbonate polyatomic anions.' },
  'F:1,H:1': { formula: 'HF', name: 'Hydrogen Fluoride', phase: 'Gas', exothermic: true, bond: 'Polar Covalent Bond (Unequal Sharing)', note: 'HF is a polar covalent gas at room temperature — a well-known exception to the rough Δχ school rule, which would wrongly call it ionic.' },
  'B:1,F:3': { formula: 'BF₃', name: 'Boron Trifluoride', phase: 'Gas', exothermic: true, bond: 'Polar Covalent Bond (Unequal Sharing)', note: 'BF₃ is a polar covalent gas with a flat trigonal-planar shape — another exception to the rough Δχ school rule.' },
  'F:2,Xe:1': { formula: 'XeF₂', name: 'Xenon Difluoride', phase: 'Solid', exothermic: true, bond: 'Polar Covalent Bond (Unequal Sharing)', note: 'Xenon does form real compounds: XeF₂ is a stable white solid made from xenon and fluorine gas under controlled conditions. Noble gases are usually unreactive, not always inert.' },
}

/**
 * Safety and real-world notes ONLY for the well-known reactions above.
 * Anything not in this map is "Not known / Not verified" — the app never
 * invents a pH, a toxicity claim, or a real-world use for an unknown mix.
 */
const KNOWN_SAFETY: Record<string, ProductSafety> = {
  'H:2,O:1': { isKnown: true, realWorld: 'Yes — water is made and used every day. It is the most common liquid on Earth.', safety: 'Safe to drink when it is clean water. This screen does not test real water.', ph: 'Unknown — no single pH number is shown here.' },
  'Cl:1,Na:1': { isKnown: true, realWorld: 'Yes — table salt is made and eaten every day.', safety: 'Safe in normal food amounts. Too much salt is not good for health.', ph: 'Unknown — salt water is not an acid or a base in this lab.' },
  'C:1,O:2': { isKnown: true, realWorld: 'Yes — breathing out and burning fuel make carbon dioxide every day.', safety: 'In fresh air, in small amounts, it is not poisonous. In a closed room with a lot of it, it can make breathing hard. Get fresh air.', ph: 'Unknown.' },
  'C:1,O:1': { isKnown: true, realWorld: 'Yes — carbon monoxide is made when fuel burns without enough air.', safety: 'Poisonous gas with no smell. It can kill. Never breathe it. Do not try this.', ph: 'Unknown.' },
  'H:3,N:1': { isKnown: true, realWorld: 'Yes — ammonia is used in cleaning products and fertiliser.', safety: 'Sharp smell. It can hurt eyes and lungs. Do not mix cleaning products and do not try this at home.', ph: 'Unknown — no single pH number is shown here.' },
  'C:1,H:4': { isKnown: true, realWorld: 'Yes — methane is natural gas, used for cooking and heating.', safety: 'Flammable gas. It can catch fire and explode. Do not try this.', ph: 'Unknown.' },
  'Fe:2,O:3': { isKnown: true, realWorld: 'Yes — iron(III) oxide is the mineral hematite; rust on iron is a related hydrated oxide.', safety: 'Rust is not food and not medicine. Do not eat it.', ph: 'Unknown.' },
  'Cl:1,H:1': { isKnown: true, realWorld: 'Yes — hydrogen chloride gas is used in industry.', safety: 'Strong acid when it meets water. It can burn skin and lungs. Do not try this.', ph: 'Strong acid — the exact pH depends on how much water it is mixed with, so no single number is shown here.' },
  'H:2,O:4,S:1': { isKnown: true, realWorld: 'Yes — sulfuric acid is made in factories for industry.', safety: 'Strong acid. It can burn skin badly. Do not try this.', ph: 'Strong acid — the exact pH depends on how much water it is mixed with, so no single number is shown here.' },
  'C:6,H:12,O:6': { isKnown: true, realWorld: 'Yes — glucose is sugar made by plants and eaten as food.', safety: 'Safe in normal food amounts.', ph: 'Unknown.' },
  'C:1,H:1,Na:1,O:3': { isKnown: true, realWorld: 'Yes — baking soda is used in cooking.', safety: 'Safe in normal food amounts.', ph: 'Unknown.' },
  'F:1,H:1': { isKnown: true, realWorld: 'Yes — hydrogen fluoride is used in industry; in water it is hydrofluoric acid.', safety: 'Very dangerous — it can burn skin deeply and damage bones. Do not try this.', ph: 'Acid in water — the exact pH depends on concentration, so no single number is shown here.' },
  'B:1,F:3': { isKnown: true, realWorld: 'Yes — boron trifluoride gas is used as an industrial catalyst.', safety: 'Toxic, corrosive gas. Do not try this.', ph: 'Unknown.' },
  'F:2,Xe:1': { isKnown: true, realWorld: 'Yes — xenon difluoride is a real, well-studied noble-gas compound.', safety: 'Strong oxidising and fluorinating agent; reacts with water to make HF. Do not try this.', ph: 'Unknown.' },
}

const UNKNOWN_SAFETY: ProductSafety = {
  isKnown: false,
  realWorld: 'Not known — this exact mix is not a well-known reaction in this lab.',
  safety: 'Not known / Not verified — do not try this.',
  ph: 'Unknown.',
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
    cat === 'alkaline-earth-metal' ||
    cat === 'transition-metal' ||
    cat === 'post-transition-metal' ||
    cat === 'lanthanoid' ||
    cat === 'actinoid'
  )
}

function energyRow(r: ReactantEntry): ElementEnergyRow {
  const el = r.element
  return {
    symbol: el.symbol,
    name: el.name,
    count: r.count,
    valenceElectrons: el.shells[el.shells.length - 1] ?? 1,
    phaseAtRoom: el.phase,
    meltingPointK: el.meltingPointK,
    boilingPointK: el.boilingPointK,
    electronegativity: el.electronegativityPauling,
    ie1KJPerMol: el.ionizationEnergy1?.kJPerMol ?? null,
    electronAffinityKJPerMol: el.electronAffinityKJPerMol,
  }
}

export function chargeLabel(symbol: string, electrons: number, sign: '+' | '-'): string {
  const sup: Record<string, string> = { '2': '²', '3': '³', '4': '⁴' }
  const mag = electrons > 1 ? (sup[String(electrons)] ?? String(electrons)) : ''
  return `${symbol}${mag}${sign === '+' ? '⁺' : '⁻'}`
}

/** Electron-affinity wording with the sign explained honestly. */
export function electronAffinityNote(symbol: string, ea: number | null): string {
  if (ea === null) return `Electron affinity of ${symbol} is not in the dataset.`
  if (ea > 0) return `Electron affinity(${symbol}) = ${ea} kJ/mol released when one electron is added to a neutral atom (first electron only).`
  if (ea < 0) return `Electron affinity(${symbol}) = ${ea} kJ/mol — the negative sign means energy is NOT released; adding an electron to a neutral ${symbol} atom takes energy instead.`
  return `Electron affinity(${symbol}) = 0 kJ/mol — adding one electron releases no energy.`
}

function bondRuleFor(deltaEn: number | null, bondType: BondClassification, isKnown: boolean): string {
  const rough =
    deltaEn === null
      ? 'No electronegativity difference can be measured here.'
      : `Δχ = ${deltaEn}. The Δχ cut-offs (0.4 and 1.7) are only a rough school rule — a guide, not proof. Real exceptions exist: HF and BF₃ stay polar covalent gases even though Δχ is above 1.7.`
  if (bondType === 'Not verified (Unknown Mix)') {
    return `${rough} This exact mix is not a verified reaction in this lab, so no bond type, product, phase or energy change is claimed for it.`
  }
  if (bondType === 'Metallic Bond (Delocalized Electron Sea)') {
    return 'All the atoms here are metals, so in a metal or alloy their outer electrons are shared by the whole group, like a sea. The exact alloy this mix would make is not verified here.'
  }
  if (isKnown) return `This is a well-known compound, so its bond type above is the real one. ${rough}`
  return rough
}

/**
 * Analyzes any combination of 2 to 10 selected elements and explains:
 * - Bond type (Ionic, Polar Covalent, Nonpolar Covalent, Metallic, Noble Inert)
 * - Valence electron transfer/sharing & Ionization Energy / Electron Affinity
 * - Reactant phase transitions (Solid/Liquid/Gas -> Product State)
 * - Step-by-step reaction mechanism stages
 * Numbers come only from the bundled element dataset. Anything not in
 * KNOWN_REACTIONS is labelled not known, never invented.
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
      missingIeCount: 0,
      electronDonor: null,
      electronAcceptor: null,
      electronBehaviorSummary: 'Click any elements on the left Periodic Table to add them to the Reaction Chamber.',
      stages: [],
      isKnown: false,
      simpleSummary: 'Pick 2 or more elements. Then this lab will show, in simple words, what they do together.',
      perElement: [],
      productSafety: UNKNOWN_SAFETY,
      bondRule: 'Pick 2 or more elements first.',
      knownKey: null,
    }
  }

  // Build canonical key (sorted by symbol) to match known compounds
  const sortedBySym = [...reactants].sort((a, b) => a.element.symbol.localeCompare(b.element.symbol))
  const key = sortedBySym.map((r) => `${r.element.symbol}:${r.count}`).join(',')
  const known = KNOWN_REACTIONS[key]
  const perElement = reactants.map(energyRow)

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

  const totalIE = Math.round(
    reactants.reduce((sum, r) => sum + (r.element.ionizationEnergy1?.kJPerMol ?? 0) * r.count, 0),
  )
  const missingIeCount = reactants.reduce(
    (n, r) => n + (r.element.ionizationEnergy1?.kJPerMol == null ? r.count : 0),
    0,
  )

  if (reactants.length === 1) {
    const only = reactants[0]!
    const valence = only.element.shells[only.element.shells.length - 1] ?? 1
    return {
      formula: rawFormula,
      productName: `Pure ${only.element.name} (${only.count} atom${only.count > 1 ? 's' : ''})`,
      productPhase: (only.element.phase as 'Solid' | 'Liquid' | 'Gas' | null) ?? 'Not known',
      bondType: 'Single Element (Select 2+ Elements)',
      deltaElectronegativity: 0,
      enthalpyNature: 'Thermoneutral / Alloy',
      totalIonizationEnergyKjMol: totalIE,
      missingIeCount,
      electronDonor: null,
      electronAcceptor: null,
      electronBehaviorSummary: `${only.element.name} has ${valence} valence electron(s) in its outer shell (${only.element.electronConfigurationShort}). Select at least one more element to react!`,
      stages: [
        {
          step: 1,
          title: 'Initial Pure Element State',
          description: `${only.element.name} starts in its ${only.element.phase ?? 'unknown'} state with ${valence} valence electron(s).`,
          energyNote: `1st Ionization Energy: ${only.element.ionizationEnergy1?.kJPerMol ?? 'not in dataset'} kJ/mol`,
        },
      ],
      isKnown: false,
      simpleSummary: `This is pure ${only.element.name} on its own. One element alone does not make a bond — add one more element to see what happens.`,
      perElement,
      productSafety: UNKNOWN_SAFETY,
      bondRule: 'One element alone does not make a bond. Add one more element.',
      knownKey: null,
    }
  }

  const nobleGas = reactants.find((r) => r.element.category === 'noble-gas')
  const enValues = reactants
    .map((r) => ({ entry: r, en: r.element.electronegativityPauling }))
    .filter((x): x is { entry: ReactantEntry; en: number } => x.en !== null)
  let deltaEn: number | null = null
  if (enValues.length >= 2) {
    const ens = enValues.map((x) => x.en)
    deltaEn = Number((Math.max(...ens) - Math.min(...ens)).toFixed(2))
  }
  const allMetals = reactants.every((r) => isMetalCategory(r.element.category))
  const reactantNames = reactants.map((r) => r.element.name).join(', ')

  // Donor/acceptor ONLY where a known compound defines them, with real charges.
  const donorEntry = known?.donor ? reactants.find((r) => r.element.symbol === known.donor!.symbol) : undefined
  const acceptorEntry = known?.acceptor
    ? reactants.find((r) => r.element.symbol === known.acceptor!.symbol)
    : undefined
  const electronDonor =
    known?.donor && donorEntry
      ? {
          symbol: donorEntry.element.symbol,
          name: donorEntry.element.name,
          electronsLost: known.donor.electronsLost,
          ie1: donorEntry.element.ionizationEnergy1?.kJPerMol ?? null,
        }
      : null
  const electronAcceptor =
    known?.acceptor && acceptorEntry
      ? {
          symbol: acceptorEntry.element.symbol,
          name: acceptorEntry.element.name,
          electronsGained: known.acceptor.electronsGained,
          ea: acceptorEntry.element.electronAffinityKJPerMol,
        }
      : null

  if (!known && !allMetals) {
    // Honesty core: no invented product, phase, bond, enthalpy or mechanism.
    const nobleNote = nobleGas
      ? ` ${nobleGas.element.name} is a noble gas with a full outer shell${nobleGas.element.symbol === 'He' ? ' (a duet of 2 electrons, not an octet)' : ''}, so it is usually unreactive — but some noble-gas compounds do exist (for example XeF₂), so this lab does not claim "no reaction" either.`
      : ''
    return {
      formula: 'Product not known',
      productName: 'Not verified — product not known',
      productPhase: 'Not known',
      bondType: 'Not verified (Unknown Mix)',
      deltaElectronegativity: deltaEn,
      enthalpyNature: 'Not known (Not Verified)',
      totalIonizationEnergyKjMol: totalIE,
      missingIeCount,
      electronDonor: null,
      electronAcceptor: null,
      electronBehaviorSummary: `This exact mix (${reactantNames}) is not a verified reaction in this lab, so no product, bond type or electron transfer is claimed.${nobleNote} The per-element numbers below are real dataset values.`,
      stages: [],
      isKnown: false,
      simpleSummary: `Not verified: this lab does not know a well-known product for ${reactantNames} in these amounts. Do not try it. The element numbers below (electronegativity, ionization energy, electron affinity) are real; Δχ is only a rough school-rule guide.`,
      perElement,
      productSafety: UNKNOWN_SAFETY,
      bondRule: bondRuleFor(deltaEn, 'Not verified (Unknown Mix)', false),
      knownKey: null,
    }
  }

  if (!known && allMetals) {
    return {
      formula: 'Product not known',
      productName: 'Metal mixture — exact alloy not verified',
      productPhase: 'Not known',
      bondType: 'Metallic Bond (Delocalized Electron Sea)',
      deltaElectronegativity: deltaEn,
      enthalpyNature: 'Not known (Not Verified)',
      totalIonizationEnergyKjMol: totalIE,
      missingIeCount,
      electronDonor: null,
      electronAcceptor: null,
      electronBehaviorSummary:
        'All of these are metals. In a metal or alloy the outer electrons form a shared sea — no single atom is the donor or acceptor. Which alloy, if any, this exact mix forms is not verified here.',
      stages: [],
      isKnown: false,
      simpleSummary: `These are all metals (${reactantNames}). Metals bond with a shared electron sea, but the exact alloy product is not verified in this lab. Do not try melting metals at home.`,
      perElement,
      productSafety: UNKNOWN_SAFETY,
      bondRule: bondRuleFor(deltaEn, 'Metallic Bond (Delocalized Electron Sea)', false),
      knownKey: null,
    }
  }

  // Known reaction from here on.
  const k = known!
  const electronBehaviorSummary =
    electronDonor && electronAcceptor
      ? `${electronDonor.name} forms ${chargeLabel(electronDonor.symbol, electronDonor.electronsLost, '+')} ions and ${electronAcceptor.name} forms ${chargeLabel(electronAcceptor.symbol, electronAcceptor.electronsGained, '-')} ions; opposite charges hold the lattice together.`
      : k.bond.includes('Covalent')
        ? 'The atoms share electron pairs in covalent bonds; the more electronegative atom pulls the shared cloud closer, but no full electron transfer happens.'
        : k.note
  const reactantListText = reactants
    .map((r) => `${r.count > 1 ? `${r.count} ` : ''}${r.element.name} (${r.element.phase ?? 'phase not in dataset'})`)
    .join(' + ')
  const stages: ReactionStage[] = [
    {
      step: 1,
      title: 'Stage 1 · Reactants',
      description: `${reactantListText} — the amounts that make ${k.formula}. Real preparation can need special conditions; this screen is not a recipe.`,
      energyNote: 'Well-known compound — checked in this lab',
    },
    {
      step: 2,
      title: 'Stage 2 · Bonding',
      description: electronBehaviorSummary,
      energyNote:
        electronAcceptor !== null
          ? electronAffinityNote(electronAcceptor.symbol, electronAcceptor.ea)
          : deltaEn !== null
            ? `Δχ = ${deltaEn} (rough school-rule guide only)`
            : 'Bond type from the known compound, not from Δχ',
    },
    {
      step: 3,
      title: `Stage 3 · Product (${k.formula} · ${k.phase})`,
      description: k.note,
      energyNote: k.exothermic
        ? 'Exothermic (Releases Energy) — forming this compound from its elements releases energy overall'
        : 'Endothermic (Absorbs Energy) — forming this compound takes in energy overall',
    },
  ]
  return {
    formula: k.formula,
    productName: k.name,
    productPhase: k.phase,
    bondType: k.bond,
    deltaElectronegativity: deltaEn,
    enthalpyNature: k.exothermic ? 'Exothermic (Releases Energy)' : 'Endothermic (Absorbs Energy)',
    totalIonizationEnergyKjMol: totalIE,
    missingIeCount,
    electronDonor,
    electronAcceptor,
    electronBehaviorSummary,
    stages,
    isKnown: true,
    simpleSummary: `${k.formula} is ${k.name}. In simple words: ${electronBehaviorSummary}`,
    perElement,
    productSafety: KNOWN_SAFETY[key] ?? UNKNOWN_SAFETY,
    bondRule: bondRuleFor(deltaEn, k.bond, true),
    knownKey: key,
  }
}
