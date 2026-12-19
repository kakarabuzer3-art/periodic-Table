/**
 * Real-world conditions for the 14 well-known reactions (v7.11.0).
 *
 * Concepts adapted — honestly labelled — from modern German lab
 * technology research: executable digital twins (physics model +
 * live T/P readouts, predict before acting), multiscale modelling
 * (molecular / micro / macro levels), and AI-tutor style feedback.
 * This app does NOT contain BASF/Siemens/Fraunhofer technology;
 * the panel is a rule-based learning model.
 *
 * Every number is typical/approximate and labelled as such.
 * ΔH is given only where it is well established (H₂O, CO₂);
 * elsewhere only the direction (exo/endothermic) is claimed.
 */

export interface RealWorldConditions {
  /** Balanced equation as it happens in the real world. */
  equation: string
  /** Where this reaction really happens (industry / lab / nature). */
  context: string
  /** Typical temperature, plain words with approx value. */
  typicalTemp: string
  /** Typical pressure, plain words with approx value. */
  typicalPressure: string
  /** Catalyst, or "None" / honest equivalent. */
  catalyst: string
  /** Equilibrium / yield note, or null when not relevant. */
  equilibrium: string | null
  /** Product melting point K (approx), null if it decomposes/sublimes. */
  productMeltK: number | null
  /** Product boiling point K at 1 atm (approx), null if decomposes. */
  productBoilK: number | null
  /** Honest phase caveat (sublimation, decomposition…). */
  phaseNote: string | null
  /** ΔH kJ/mol only where well established, else null. */
  deltaHKjPerMol: number | null
  /** Multiscale levels: molecular / micro / macro. */
  levels: { molecular: string; micro: string; macro: string }
  /** Gas moles reactants -> products, for Le Chatelier (NH₃). */
  gasMoles?: { reactants: number; products: number }
}

export const REAL_WORLD: Record<string, RealWorldConditions> = {
  'H:2,O:1': {
    equation: '2 H₂(g) + O₂(g) → 2 H₂O(l)',
    context: 'Combustion — hydrogen burning in oxygen; also fuel cells, where it happens quietly with a catalyst instead of a flame.',
    typicalTemp: 'Needs a spark or flame to start (approx. 500 °C+ ignition); then very hot flame',
    typicalPressure: 'About 1 atm (normal air pressure)',
    catalyst: 'None for burning; platinum catalyst in fuel cells',
    equilibrium: null,
    productMeltK: 273,
    productBoilK: 373,
    phaseNote: null,
    deltaHKjPerMol: -285.8,
    levels: {
      molecular: 'Each O atom shares electrons with 2 H atoms — bent H₂O molecules with polar O–H bonds.',
      micro: 'Water molecules attract each other with hydrogen bonds, so they cling together as a liquid.',
      macro: 'You see steam condensing into liquid water droplets.',
    },
  },
  'Cl:1,Na:1': {
    equation: '2 Na(s) + Cl₂(g) → 2 NaCl(s)  ·  Industry mostly: 2 NaCl(l) —electrolysis→ 2 Na + Cl₂ (the reverse)',
    context: 'Direct reaction is violent and not how salt is made. Real table salt is mined or evaporated from seawater; industry splits molten salt by electrolysis to get sodium and chlorine.',
    typicalTemp: 'Direct reaction ignites at room temperature; electrolysis of molten salt at approx. 600–850 °C',
    typicalPressure: 'About 1 atm',
    catalyst: 'None — electricity drives the industrial reverse reaction',
    equilibrium: null,
    productMeltK: 1074,
    productBoilK: 1686,
    phaseNote: null,
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Na gives its outer electron to Cl: Na⁺ and Cl⁻ ions form.',
      micro: 'Ions pack into a regular cubic crystal lattice — every Na⁺ surrounded by Cl⁻.',
      macro: 'White cubic salt crystals you can sprinkle on food.',
    },
  },
  'C:1,O:2': {
    equation: 'C(s) + O₂(g) → CO₂(g)',
    context: 'Combustion — burning carbon fuels (coal, wood, petrol) and breathing out.',
    typicalTemp: 'Burning temperature, approx. 600 °C+ for charcoal to catch',
    typicalPressure: 'About 1 atm',
    catalyst: 'None',
    equilibrium: null,
    productMeltK: null,
    productBoilK: null,
    phaseNote: 'At 1 atm CO₂ never melts — solid dry ice sublimes (solid → gas) at approx. −78 °C (195 K). Liquid CO₂ needs high pressure.',
    deltaHKjPerMol: -393.5,
    levels: {
      molecular: 'One C double-bonded to two O atoms in a straight line: O=C=O.',
      micro: 'CO₂ molecules barely attract each other, so they fly apart as a gas.',
      macro: 'Invisible gas that makes fizzy drinks bubble and feeds plants.',
    },
  },
  'C:1,O:1': {
    equation: '2 C(s) + O₂(g) → 2 CO(g)  (not enough oxygen for CO₂)',
    context: 'Incomplete combustion — faulty heaters, car exhaust before the catalyst. A poisonous gas.',
    typicalTemp: 'Burning temperature with limited oxygen',
    typicalPressure: 'About 1 atm',
    catalyst: 'Car catalytic converters turn CO into CO₂ (platinum-group metals)',
    equilibrium: null,
    productMeltK: 68,
    productBoilK: 82,
    phaseNote: null,
    deltaHKjPerMol: null,
    levels: {
      molecular: 'C and O joined by a very strong triple bond, C≡O.',
      micro: 'Small molecules with weak attractions — a gas even when very cold.',
      macro: 'Colourless, odourless poisonous gas — that is why CO alarms exist.',
    },
  },
  'H:3,N:1': {
    equation: 'N₂(g) + 3 H₂(g) ⇌ 2 NH₃(g)',
    context: 'Haber–Bosch process — how almost all ammonia fertiliser is made in huge chemical plants.',
    typicalTemp: 'Approx. 450 °C (a compromise: hotter is faster but makes less ammonia)',
    typicalPressure: 'Approx. 150–300 atm (very high pressure)',
    catalyst: 'Iron catalyst (promoted iron)',
    equilibrium: 'Reversible equilibrium: only approx. 15% converts per pass; unreacted gases are recycled. Higher pressure pushes toward NH₃ (4 gas molecules → 2). Higher temperature pushes back toward N₂ + H₂ but makes it reach equilibrium faster.',
    productMeltK: 195,
    productBoilK: 240,
    phaseNote: 'In the plant the ammonia is condensed out as a liquid by cooling under pressure.',
    deltaHKjPerMol: null,
    gasMoles: { reactants: 4, products: 2 },
    levels: {
      molecular: 'N shares electrons with 3 H atoms — a pyramid-shaped NH₃ molecule with a lone pair.',
      micro: 'NH₃ molecules hydrogen-bond to each other; that is why it dissolves so well in water.',
      macro: 'Sharp-smelling gas; liquefied under pressure and shipped to fertiliser factories.',
    },
  },
  'C:1,H:4': {
    equation: 'C + 2 H₂ → CH₄  (in nature: microbes make methane; industry mostly extracts it)',
    context: 'Natural gas from underground; also made by microbes in wetlands, landfills and cow stomachs. Directly combining carbon and hydrogen is not the usual route.',
    typicalTemp: 'Microbes: warm, approx. 30–40 °C. Lab hydrogenation needs heat + catalyst',
    typicalPressure: 'About 1 atm (gas wells are pressurised underground)',
    catalyst: 'Nickel-type catalysts for lab/industrial hydrogenation; enzymes in microbes',
    equilibrium: null,
    productMeltK: 91,
    productBoilK: 112,
    phaseNote: null,
    deltaHKjPerMol: null,
    levels: {
      molecular: 'C in the centre, 4 H atoms at tetrahedron corners, sharing electrons evenly.',
      micro: 'Nonpolar molecules with very weak attractions — a gas unless extremely cold.',
      macro: 'The gas that burns blue on a kitchen stove.',
    },
  },
  'Fe:2,O:3': {
    equation: '4 Fe(s) + 3 O₂(g) → 2 Fe₂O₃(s)  (everyday rusting also needs water)',
    context: 'Rusting of iron and steel in moist air — slow corrosion. Fe₂O₃ is also the mineral hematite, an iron ore.',
    typicalTemp: 'Room temperature, but very slow (days to years); faster when warm and wet',
    typicalPressure: 'About 1 atm (oxygen from air)',
    catalyst: 'None — water and salt speed it up (electrochemical corrosion)',
    equilibrium: null,
    productMeltK: 1838,
    productBoilK: null,
    phaseNote: 'Fe₂O₃ decomposes at very high temperature (approx. 1565 °C) rather than boiling normally.',
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Fe atoms lose 3 electrons each (Fe³⁺); O atoms gain 2 each (O²⁻).',
      micro: 'Ions form a hard crystal lattice; rust is a flaky hydrated version of this.',
      macro: 'Reddish-brown flaky layer that weakens bridges, cars and tools.',
    },
  },
  'Cl:1,H:1': {
    equation: 'H₂(g) + Cl₂(g) → 2 HCl(g)',
    context: 'Industrial synthesis by burning hydrogen in chlorine; dissolved in water it becomes hydrochloric acid.',
    typicalTemp: 'Flame temperature; the gas mixture can react explosively in bright light',
    typicalPressure: 'About 1 atm',
    catalyst: 'None (light can trigger it)',
    equilibrium: null,
    productMeltK: 159,
    productBoilK: 188,
    phaseNote: null,
    deltaHKjPerMol: null,
    levels: {
      molecular: 'H and Cl share one pair of electrons, pulled toward Cl — a polar molecule.',
      micro: 'In water HCl splits into H⁺ (really H₃O⁺) and Cl⁻ — that is what makes it a strong acid.',
      macro: 'Sharp, choking gas; as acid it cleans metals and is in your stomach in dilute form.',
    },
  },
  'H:2,O:4,S:1': {
    equation: 'Contact process: S + O₂ → SO₂;  2 SO₂ + O₂ ⇌ 2 SO₃;  SO₃ + H₂O → H₂SO₄ (via oleum)',
    context: 'Contact process — the world’s most-made industrial chemical, for fertiliser, batteries and industry. Not made by mixing H, S and O atoms directly.',
    typicalTemp: 'Approx. 450 °C for the SO₂ → SO₃ step (compromise like ammonia)',
    typicalPressure: 'About 1–2 atm (only slightly above air pressure)',
    catalyst: 'Vanadium(V) oxide, V₂O₅',
    equilibrium: 'The SO₂ ⇌ SO₃ step is a reversible equilibrium; approx. 450 °C balances speed against yield, and excess oxygen pushes it forward.',
    productMeltK: 283,
    productBoilK: 610,
    phaseNote: 'Concentrated H₂SO₄ decomposes around its boiling point (approx. 337 °C).',
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Sulfur in the centre bonded to 4 O atoms; two of them carry H — those H can leave as H⁺, making it an acid.',
      micro: 'Thick, syrupy liquid; mixing with water releases a lot of heat.',
      macro: 'Heavy oily acid in car batteries and fertiliser plants — handle with great care.',
    },
  },
  'C:6,H:12,O:6': {
    equation: '6 CO₂ + 6 H₂O —light→ C₆H₁₂O₆ + 6 O₂  (photosynthesis)',
    context: 'Photosynthesis in green plants and algae — powered by sunlight, not by mixing C, H and O atoms.',
    typicalTemp: 'Approx. 15–35 °C in leaves',
    typicalPressure: 'About 1 atm',
    catalyst: 'Chlorophyll + enzymes in chloroplasts',
    equilibrium: 'Endothermic: it stores light energy in chemical bonds; respiration runs it backwards and releases that energy.',
    productMeltK: 419,
    productBoilK: null,
    phaseNote: 'Glucose melts with decomposition at approx. 146 °C and caramelises/burns instead of boiling.',
    deltaHKjPerMol: null,
    levels: {
      molecular: 'A ring of 5 C + 1 O with –OH groups all around; cells recognise its exact shape.',
      micro: 'Many –OH groups hydrogen-bond, so glucose dissolves easily in water and forms crystals when dry.',
      macro: 'White sweet crystals; the fuel your cells burn for energy.',
    },
  },
  'C:1,H:1,Na:1,O:3': {
    equation: 'Solvay process (industry): NaCl + NH₃ + CO₂ + H₂O → NaHCO₃ + NH₄Cl',
    context: 'Solvay process for soda ash and baking soda; also the fizz when baking soda meets acid in cooking.',
    typicalTemp: 'Approx. room temperature to 40 °C in the Solvay towers; decomposes on heating from approx. 80–100 °C',
    typicalPressure: 'About 1 atm',
    catalyst: 'None (ammonia is recycled in the process)',
    equilibrium: 'Heating reverses it: 2 NaHCO₃ → Na₂CO₃ + CO₂ + H₂O — that CO₂ release makes cakes rise.',
    productMeltK: null,
    productBoilK: null,
    phaseNote: 'NaHCO₃ does not melt — it decomposes on heating (approx. 270 °C fully; slowly from approx. 80 °C).',
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Na⁺ ion next to HCO₃⁻: carbon bonded covalently to 3 O atoms, one carrying H.',
      micro: 'Ionic crystal that dissolves in water and reacts with acids to release CO₂ bubbles.',
      macro: 'White powder in baking; also in some fire extinguishers and antacids.',
    },
  },
  'F:1,H:1': {
    equation: 'CaF₂ + H₂SO₄ → 2 HF + CaSO₄  (industry);  H₂ + F₂ → 2 HF is explosive',
    context: 'Made industrially from fluorspar and sulfuric acid; used to etch glass and make refrigerants. Extremely dangerous — specialist plants only.',
    typicalTemp: 'Approx. 200–300 °C in the industrial kiln',
    typicalPressure: 'About 1 atm',
    catalyst: 'None',
    equilibrium: null,
    productMeltK: 190,
    productBoilK: 293,
    phaseNote: 'HF boils at approx. 20 °C, so it is a gas on a warm day and liquid when cool.',
    deltaHKjPerMol: null,
    levels: {
      molecular: 'H–F polar covalent bond; F pulls electrons hardest of all elements.',
      micro: 'HF molecules hydrogen-bond strongly, which is why its boiling point is far higher than HCl.',
      macro: 'Fuming, corrosive liquid/gas that etches glass — never a home chemical.',
    },
  },
  'B:1,F:3': {
    equation: 'B₂O₃ + 6 HF → 2 BF₃ + 3 H₂O  (industrial routes vary)',
    context: 'Industrial catalyst gas for chemical synthesis; made in specialist plants, not from B + F₂ in a school lab.',
    typicalTemp: 'Heated industrial reactors (hundreds of °C, route-dependent)',
    typicalPressure: 'About 1 atm as a gas; stored compressed',
    catalyst: 'BF₃ itself is used as a catalyst in other reactions',
    equilibrium: null,
    productMeltK: 145,
    productBoilK: 173,
    phaseNote: null,
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Flat triangle: B in the centre, 3 F around it; B has only 6 outer electrons, so it grabs electron pairs (Lewis acid).',
      micro: 'Weak attractions between molecules — a gas that fumes in moist air.',
      macro: 'Colourless toxic gas used inside sealed industrial equipment.',
    },
  },
  'F:2,Xe:1': {
    equation: 'Xe(g) + F₂(g) → XeF₂(s)',
    context: 'First noble-gas compounds were made in 1962; XeF₂ is made in research/industrial labs under controlled conditions and used as a fluorinating agent.',
    typicalTemp: 'Approx. 400 °C in a sealed nickel vessel (typical recipe), or photochemical routes at lower temperature',
    typicalPressure: 'Sealed vessel, a few atm of F₂ (typical)',
    catalyst: 'None — heat or UV light; vessel walls must resist fluorine',
    equilibrium: 'Excess xenon favours XeF₂ over XeF₄/XeF₆; product is separated by sublimation.',
    productMeltK: 402,
    productBoilK: null,
    phaseNote: 'XeF₂ melts at approx. 129 °C and sublimes readily; it decomposes rather than boiling cleanly at 1 atm.',
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Straight F–Xe–F molecule — proof that “inert” noble gases can bond when fluorine pulls hard enough.',
      micro: 'White crystals that sublime (solid → vapour) and react with water.',
      macro: 'White solid kept in dry, sealed containers in research labs.',
    },
  },
}

export type TwinPhase = 'Solid' | 'Liquid' | 'Gas' | 'Not known'

/** Product phase at temperature T (1 atm basis), honest about decomposition. */
export function productPhaseAt(cond: RealWorldConditions, tempK: number): { phase: TwinPhase; note: string } {
  if (cond.productMeltK === null && cond.productBoilK === null) {
    return { phase: 'Not known', note: cond.phaseNote ?? 'No simple melt/boil data — phase not claimed.' }
  }
  if (cond.productMeltK !== null && tempK < cond.productMeltK) {
    return { phase: 'Solid', note: `Below its approx. melting point (${cond.productMeltK} K at 1 atm).` }
  }
  if (cond.productBoilK !== null && tempK >= cond.productBoilK) {
    return { phase: 'Gas', note: `At/above its approx. boiling point (${cond.productBoilK} K at 1 atm). Higher pressure would raise the boiling point.` }
  }
  if (cond.productMeltK !== null && cond.productBoilK === null && tempK >= cond.productMeltK) {
    return { phase: 'Not known', note: cond.phaseNote ?? 'Melts/decomposes — no clean boiling point claimed.' }
  }
  return { phase: 'Liquid', note: 'Between its approx. melting and boiling points at 1 atm.' }
}

/** Le Chatelier direction for NH₃-type equilibrium; null when N/A. */
export function equilibriumShift(
  cond: RealWorldConditions,
  tempK: number,
  pressureAtm: number,
  exothermic: boolean,
): string | null {
  if (!cond.gasMoles) return null
  const parts: string[] = []
  if (pressureAtm > 10) {
    parts.push(
      cond.gasMoles.products < cond.gasMoles.reactants
        ? `High pressure (${pressureAtm} atm) pushes equilibrium toward products (${cond.gasMoles.reactants} gas molecules → ${cond.gasMoles.products}).`
        : `High pressure (${pressureAtm} atm) pushes equilibrium toward reactants.`,
    )
  } else if (pressureAtm < 0.9) {
    parts.push('Low pressure pushes equilibrium toward the side with more gas molecules — here, back to reactants.')
  }
  if (tempK > 800) {
    parts.push(
      exothermic
        ? 'High temperature makes it reach equilibrium faster, but for this exothermic reaction it lowers the equilibrium yield.'
        : 'High temperature favours this endothermic reaction and speeds it up.',
    )
  } else if (tempK < 400) {
    parts.push('Low temperature favours yield for this exothermic reaction, but the reaction becomes very slow — that is why industry uses a catalyst and approx. 450 °C.')
  }
  return parts.length ? parts.join(' ') : 'Near everyday conditions: equilibrium position is moderate; industry compromises on temperature and uses high pressure + catalyst.'
}

/** Rule-based lab tutor feedback. No fake AI claim. */
export function tutorFeedback(
  cond: RealWorldConditions | null,
  tempK: number,
  pressureAtm: number,
  exothermic: boolean,
): string {
  if (!cond) {
    return 'Lab tutor (rule-based): this mix is not verified in this lab, so I will not predict a product, phase or yield at any temperature or pressure. Do not try it.'
  }
  const warnings: string[] = []
  if (tempK >= 1500) warnings.push(`⚠ ${tempK} K is extreme heat — in the real world most equipment fails and burns are severe.`)
  if (pressureAtm >= 100) warnings.push(`⚠ ${pressureAtm} atm is industrial high pressure — real vessels are thick steel, inspected, and dangerous if they burst.`)
  const shift = equilibriumShift(cond, tempK, pressureAtm, exothermic)
  const rate =
    tempK >= 800
      ? 'At this temperature molecules collide hard and often, so reactions generally run much faster.'
      : tempK <= 273
        ? 'At this cold temperature molecules move slowly, so most reactions crawl or stop.'
        : 'At this temperature molecular collisions are moderate; many reactions need a catalyst or a spark to get going.'
  return ['Lab tutor (rule-based):', rate, shift ?? '', ...warnings].filter(Boolean).join(' ')
}
