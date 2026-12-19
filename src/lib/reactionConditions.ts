/**
 * Real-world conditions for the 50 well-known reactions (14 in v7.11.0, +36 in v7.12.0).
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
  'H:2,O:2': {
    equation: 'Anthraquinone process (industry); 2 H₂O₂ → 2 H₂O + O₂ (decomposition)',
    context: 'Industrial anthraquinone autoxidation process; dilute solutions used for bleaching/disinfection.',
    typicalTemp: 'Approx. room temperature to 60 °C in process steps',
    typicalPressure: 'About 1 atm to a few atm',
    catalyst: 'Palladium-type catalyst in the anthraquinone cycle',
    equilibrium: 'Decomposition is favoured and speeded by light, heat and metal ions; stabilisers slow it.',
    productMeltK: 272,
    productBoilK: 423,
    phaseNote: 'Boils with decomposition at approx. 150 °C; concentrated material is hazardous.',
    deltaHKjPerMol: null,
    levels: {
      molecular: 'H–O–O–H: a bent chain with a weak O–O single bond.',
      micro: 'Hydrogen bonding makes a liquid miscible with water.',
      macro: 'Clear liquid that fizzes into oxygen bubbles as it decomposes.',
    },
  },
  'Na:2,O:1': {
    equation: '4 Na(s) + O₂(g) → 2 Na₂O(s) (limited oxygen)',
    context: 'Formed when sodium burns in limited oxygen; excess oxygen gives peroxide instead.',
    typicalTemp: 'Ignition/heating, hundreds of °C',
    typicalPressure: 'About 1 atm',
    catalyst: 'None',
    equilibrium: 'With excess oxygen, sodium peroxide is favoured instead.',
    productMeltK: 1405,
    productBoilK: null,
    phaseNote: 'Very high melting; decomposes/sublimes at extreme temperature rather than boiling cleanly.',
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Two Na⁺ ions balance one O²⁻ ion.',
      micro: 'Ionic crystal that grabs water eagerly.',
      macro: 'White solid that becomes caustic soda solution on contact with water.',
    },
  },
  'Ca:1,O:1': {
    equation: 'CaCO₃(s) → CaO(s) + CO₂(g) (calcination)',
    context: 'Lime kilns calcining limestone for cement and industry.',
    typicalTemp: 'Approx. 900–1000 °C',
    typicalPressure: 'About 1 atm; CO₂ is driven off',
    catalyst: 'None',
    equilibrium: 'Reversible: high CO₂ pressure pushes back to CaCO₃; removing CO₂ drives lime formation.',
    productMeltK: 2845,
    productBoilK: 3123,
    phaseNote: null,
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Ca²⁺ and O²⁻ in a rock-salt type lattice.',
      micro: 'Hard ionic crystals that react with moisture and CO₂ in air.',
      macro: 'White lumps/powder that heat up and crumble when water is added.',
    },
  },
  'C:1,Ca:1,O:3': {
    equation: 'Ca²⁺(aq) + CO₃²⁻(aq) → CaCO₃(s); heat: CaCO₃ → CaO + CO₂',
    context: 'Nature: limestone/chalk/shells. Industry: quarried and calcined for lime/cement.',
    typicalTemp: 'Forms at room temperature in water; decomposes approx. 825 °C',
    typicalPressure: 'About 1 atm',
    catalyst: 'None',
    equilibrium: 'Acid dissolves it releasing CO₂; heating decomposes it to CaO + CO₂.',
    productMeltK: null,
    productBoilK: null,
    phaseNote: 'Does not melt at 1 atm — decomposes to CaO + CO₂ on strong heating.',
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Ca²⁺ beside a flat CO₃²⁻ ion (C covalently bonded to 3 O).',
      micro: 'Ionic crystal, almost insoluble in pure water.',
      macro: 'White rock/powder that fizzes with acid.',
    },
  },
  'Ca:1,H:2,O:2': {
    equation: 'CaO(s) + H₂O(l) → Ca(OH)₂(s)',
    context: 'Slaking quicklime; limewater is its dilute solution.',
    typicalTemp: 'Room temperature; reaction itself releases heat',
    typicalPressure: 'About 1 atm',
    catalyst: 'None',
    equilibrium: 'Slightly soluble; absorbs CO₂ from air and turns back to CaCO₃.',
    productMeltK: null,
    productBoilK: null,
    phaseNote: 'Decomposes on heating (approx. 512 °C) to CaO + H₂O instead of melting.',
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Ca²⁺ with two OH⁻ ions (O–H covalent inside each).',
      micro: 'Layered ionic solid, sparingly soluble.',
      macro: 'White powder; clear limewater turns milky with CO₂.',
    },
  },
  'H:1,Na:1,O:1': {
    equation: '2 NaCl(aq) + 2 H₂O(l) —electrolysis→ 2 NaOH(aq) + H₂ + Cl₂',
    context: 'Chlor-alkali industry electrolysing brine.',
    typicalTemp: 'Approx. 80–90 °C in membrane cells (typical)',
    typicalPressure: 'About 1 atm',
    catalyst: 'None — electricity and membrane separation drive it',
    equilibrium: 'Electrolysis is driven electrically; products are kept apart to stop them reacting back.',
    productMeltK: 591,
    productBoilK: 1661,
    phaseNote: null,
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Na⁺ and OH⁻ ions; O–H covalent inside hydroxide.',
      micro: 'Ionic solid that absorbs water from air and dissolves with heat.',
      macro: 'White pellets/flakes making a slippery, corrosive solution.',
    },
  },
  'H:1,K:1,O:1': {
    equation: '2 KCl(aq) + 2 H₂O(l) —electrolysis→ 2 KOH(aq) + H₂ + Cl₂',
    context: 'Chlor-alkali type electrolysis of KCl brine.',
    typicalTemp: 'Approx. 80–90 °C in cells (typical)',
    typicalPressure: 'About 1 atm',
    catalyst: 'None — electricity drives it',
    equilibrium: 'Products are separated so H₂/Cl₂ do not react back.',
    productMeltK: 633,
    productBoilK: 1600,
    phaseNote: null,
    deltaHKjPerMol: null,
    levels: {
      molecular: 'K⁺ and OH⁻ ions.',
      micro: 'Water-absorbing ionic solid, very soluble.',
      macro: 'White solid dissolving exothermically to a corrosive alkali.',
    },
  },
  'H:1,N:1,O:3': {
    equation: 'Ostwald: 4 NH₃ + 5 O₂ → 4 NO + 6 H₂O; then NO → NO₂; 3 NO₂ + H₂O → 2 HNO₃ + NO',
    context: 'Ostwald process in fertiliser/chemical plants.',
    typicalTemp: 'Approx. 800–900 °C over the catalyst; absorption cooler',
    typicalPressure: 'A few atm in modern plants (typical)',
    catalyst: 'Platinum–rhodium gauze catalyst',
    equilibrium: 'NO₂ absorption equilibrium is pushed by water and recycling NO.',
    productMeltK: 231,
    productBoilK: 356,
    phaseNote: 'Boils/decomposes around approx. 83 °C, giving brown NO₂ fumes.',
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Flat molecule: N bonded to 3 O, one O carrying H.',
      micro: 'In water it ionises almost completely to H₃O⁺ + NO₃⁻.',
      macro: 'Fuming colourless/yellow liquid that attacks metals and skin.',
    },
  },
  'C:2,H:4,O:2': {
    equation: 'CH₃OH + CO → CH₃COOH (methanol carbonylation, industry)',
    context: 'Industry: methanol carbonylation. Nature/food: fermentation makes vinegar.',
    typicalTemp: 'Approx. 150–200 °C industrial carbonylation',
    typicalPressure: 'Approx. 30–60 atm industrial (typical)',
    catalyst: 'Rhodium/iridium catalyst systems',
    equilibrium: 'Carbonylation equilibrium is pushed by CO pressure.',
    productMeltK: 290,
    productBoilK: 391,
    phaseNote: null,
    deltaHKjPerMol: null,
    levels: {
      molecular: 'CH₃–C(=O)–OH: a carboxylic acid group gives the acidity.',
      micro: 'Hydrogen-bonded liquid, miscible with water.',
      macro: 'Sharp vinegar smell; pure acid freezes near room temperature.',
    },
  },
  'C:2,H:6,O:1': {
    equation: 'C₆H₁₂O₆ → 2 C₂H₅OH + 2 CO₂ (fermentation); or C₂H₄ + H₂O → C₂H₅OH',
    context: 'Fermentation by yeast, or industrial hydration of ethylene.',
    typicalTemp: 'Fermentation approx. 30 °C; hydration approx. 300 °C',
    typicalPressure: 'Fermentation about 1 atm; hydration approx. 60–70 atm (typical)',
    catalyst: 'Yeast enzymes, or phosphoric-acid catalyst for hydration',
    equilibrium: 'Hydration is reversible; excess steam and recycling help yield.',
    productMeltK: 159,
    productBoilK: 351,
    phaseNote: 'Isomer warning: dimethyl ether (same C₂H₆O) is a gas boiling at approx. −24 °C.',
    deltaHKjPerMol: null,
    levels: {
      molecular: 'CH₃CH₂–OH with a polar –OH group.',
      micro: 'Hydrogen bonds raise boiling point; mixes with water.',
      macro: 'Clear flammable liquid with a spirit smell.',
    },
  },
  'O:2,S:1': {
    equation: 'S(s) + O₂(g) → SO₂(g)',
    context: 'Burning sulfur / roasting sulfide ores; first step of contact process.',
    typicalTemp: 'Burning temperature, hundreds of °C',
    typicalPressure: 'About 1 atm',
    catalyst: 'None for burning; V₂O₅ later converts SO₂ to SO₃',
    equilibrium: 'Further oxidation to SO₃ is an equilibrium (contact process).',
    productMeltK: 198,
    productBoilK: 263,
    phaseNote: null,
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Bent O=S=O molecule with a lone pair on S.',
      micro: 'Polar molecules, fairly soluble in water forming sulfurous acid.',
      macro: 'Colourless gas with a burnt-match choking smell.',
    },
  },
  'N:1,O:1': {
    equation: 'N₂ + O₂ ⇌ 2 NO (very hot); industry: 4 NH₃ + 5 O₂ → 4 NO + 6 H₂O',
    context: 'Ostwald process; lightning and hot engines also form it.',
    typicalTemp: 'Approx. 800–900 °C catalytic ammonia oxidation; air reaction needs >1500 °C',
    typicalPressure: 'About 1 to a few atm',
    catalyst: 'Platinum–rhodium in Ostwald process',
    equilibrium: 'Endothermic equilibrium: hotter gives more NO, then rapid cooling traps it.',
    productMeltK: 109,
    productBoilK: 121,
    phaseNote: null,
    deltaHKjPerMol: null,
    levels: {
      molecular: 'N≡O-like bond with an unpaired electron (a radical).',
      micro: 'Weak attractions — gas except when very cold.',
      macro: 'Colourless gas turning brown in air as NO₂ forms.',
    },
  },
  'N:1,O:2': {
    equation: '2 NO(g) + O₂(g) → 2 NO₂(g)',
    context: 'Ostwald process and engine exhaust chemistry.',
    typicalTemp: 'Room temperature oxidation; cooling favours dimer',
    typicalPressure: 'About 1 atm',
    catalyst: 'None',
    equilibrium: '2 NO₂ ⇌ N₂O₄: cooling favours colourless dimer, warming favours brown NO₂.',
    productMeltK: 262,
    productBoilK: 294,
    phaseNote: 'Boiling point approx. 21 °C, with NO₂/N₂O₄ equilibrium throughout.',
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Bent O–N–O molecule with an unpaired electron.',
      micro: 'Molecules pair up into N₂O₄ when cold.',
      macro: 'Brown gas with a sharp smell; fades when cooled.',
    },
  },
  'N:2,O:1': {
    equation: 'Industrial catalytic routes from ammonia oxidation / ammonium nitrate chemistry (specialist plants)',
    context: 'Specialist industrial production; natural soil microbes also emit it.',
    typicalTemp: 'Heated industrial reactors (route-dependent)',
    typicalPressure: 'Stored liquefied under pressure in cylinders',
    catalyst: 'Route-dependent catalysts',
    equilibrium: 'Decomposes to N₂ + O₂ when heated strongly, releasing oxygen.',
    productMeltK: 182,
    productBoilK: 185,
    phaseNote: null,
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Straight N–N–O molecule, isoelectronic with CO₂.',
      micro: 'Weak attractions; liquefies under pressure at room temperature.',
      macro: 'Colourless gas; cylinders hold it as a liquid under pressure.',
    },
  },
  'Mg:1,O:1': {
    equation: '2 Mg(s) + O₂(g) → 2 MgO(s); industry also calcines MgCO₃/Mg(OH)₂',
    context: 'Refractory bricks, cement and chemical industry.',
    typicalTemp: 'Burning/calcining at hundreds to >1000 °C',
    typicalPressure: 'About 1 atm',
    catalyst: 'None',
    equilibrium: 'Very stable oxide; only extreme conditions reduce it.',
    productMeltK: 3125,
    productBoilK: 3873,
    phaseNote: null,
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Mg²⁺ and O²⁻ ions.',
      micro: 'Very strong ionic lattice — extremely high melting point.',
      macro: 'White powder; magnesium ribbon burns with blinding white light.',
    },
  },
  'Al:2,O:3': {
    equation: 'Bayer process from bauxite, then calcination to Al₂O₃; smelting reverses it by electrolysis',
    context: 'Alumina refineries feeding aluminium smelters; ceramics/abrasives.',
    typicalTemp: 'Calcination approx. 1000 °C+',
    typicalPressure: 'About 1 atm',
    catalyst: 'None (caustic soda in Bayer digestion)',
    equilibrium: 'Electrolysis in smelters drives the reverse with huge electricity input.',
    productMeltK: 2345,
    productBoilK: 3250,
    phaseNote: null,
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Al³⁺ and O²⁻ in a dense corundum lattice.',
      micro: 'Extremely hard, high-melting crystals.',
      macro: 'White powder/ceramic; gem corundum is transparent crystal.',
    },
  },
  'O:2,Si:1': {
    equation: 'Si + O₂ → SiO₂ (burning silicon); mostly mined as sand/quartz',
    context: 'Mined quartz sand; melted with soda/lime to make glass.',
    typicalTemp: 'Melts approx. 1713 °C',
    typicalPressure: 'About 1 atm',
    catalyst: 'None',
    equilibrium: 'Very stable; reacts with HF and hot concentrated alkali.',
    productMeltK: 1986,
    productBoilK: 3223,
    phaseNote: null,
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Network solid: SiO₄ tetrahedra sharing corners endlessly.',
      micro: 'No molecules to separate — melting must break covalent bonds.',
      macro: 'Hard crystals/sand; melts to a viscous liquid that cools as glass.',
    },
  },
  'Fe:3,O:4': {
    equation: '3 Fe + 4 H₂O(g) → Fe₃O₄ + 4 H₂ (hot iron + steam); also mined as magnetite',
    context: 'Iron ore; formed on hot steel in steam/air.',
    typicalTemp: 'Red-hot iron, approx. 600 °C+ with steam',
    typicalPressure: 'About 1 atm',
    catalyst: 'None',
    equilibrium: 'Oxidises further toward Fe₂O₃ in air when heated.',
    productMeltK: 1870,
    productBoilK: null,
    phaseNote: 'Melts approx. 1597 °C and decomposes at higher temperature; no clean boiling claimed.',
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Fe²⁺ and Fe³⁺ with O²⁻ in a spinel lattice.',
      micro: 'Magnetic crystals — electrons hop between Fe²⁺/Fe³⁺.',
      macro: 'Black magnetic mineral that sticks to magnets.',
    },
  },
  'Cu:1,O:1': {
    equation: '2 Cu(s) + O₂(g) → 2 CuO(s) (heating in air)',
    context: 'Ceramics, catalysts, battery materials.',
    typicalTemp: 'Approx. 300–500 °C in air (typical)',
    typicalPressure: 'About 1 atm',
    catalyst: 'None',
    equilibrium: 'At very high temperature it loses oxygen toward Cu₂O.',
    productMeltK: null,
    productBoilK: null,
    phaseNote: 'Decomposes at approx. 1326 °C rather than melting/boiling cleanly at 1 atm.',
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Cu²⁺ and O²⁻ in a distorted lattice.',
      micro: 'Black ionic solid, insoluble in water, dissolves in acids.',
      macro: 'Black powder; copper heated in air blackens.',
    },
  },
  'O:1,Zn:1': {
    equation: '2 Zn + O₂ → 2 ZnO (zinc vapour burning); industry oxidises zinc vapour',
    context: 'Pigment/sunscreen/rubber industry.',
    typicalTemp: 'Zinc boils approx. 907 °C; vapour burns in air',
    typicalPressure: 'About 1 atm',
    catalyst: 'None',
    equilibrium: 'Very stable; dissolves in acids and strong alkalis (amphoteric).',
    productMeltK: 2248,
    productBoilK: null,
    phaseNote: 'Sublimes/decomposes at approx. 1975 °C; no normal boiling point claimed.',
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Zn²⁺ and O²⁻, tetrahedral wurtzite arrangement.',
      micro: 'White crystals that turn yellow when hot, white again on cooling.',
      macro: 'White powder in sunscreen and paints.',
    },
  },
  'Ag:1,Cl:1': {
    equation: 'AgNO₃(aq) + NaCl(aq) → AgCl(s) + NaNO₃(aq)',
    context: 'Lab precipitation; photographic film/paper chemistry.',
    typicalTemp: 'Room temperature',
    typicalPressure: 'About 1 atm',
    catalyst: 'None — light drives its darkening',
    equilibrium: 'Extremely insoluble; light reduces it toward metallic silver.',
    productMeltK: 728,
    productBoilK: 1820,
    phaseNote: null,
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Ag⁺ and Cl⁻ ions.',
      micro: 'Ionic crystal almost insoluble in water; light breaks Ag–Cl bonds.',
      macro: 'White curdy precipitate turning grey/violet in sunlight.',
    },
  },
  'Ba:1,O:4,S:1': {
    equation: 'BaCl₂(aq) + Na₂SO₄(aq) → BaSO₄(s) + 2 NaCl(aq)',
    context: 'Precipitation industry; mined as baryte.',
    typicalTemp: 'Room temperature precipitation',
    typicalPressure: 'About 1 atm',
    catalyst: 'None',
    equilibrium: 'So insoluble that sulfate tests rely on it forming even in acid.',
    productMeltK: 1853,
    productBoilK: null,
    phaseNote: 'Melts approx. 1580 °C and decomposes at higher temperature; no boiling claimed.',
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Ba²⁺ beside tetrahedral SO₄²⁻.',
      micro: 'Dense ionic crystals that barely dissolve.',
      macro: 'Heavy white powder opaque to X-rays.',
    },
  },
  'Cl:1,K:1': {
    equation: 'Mined as potash (sylvite); also KOH + HCl → KCl + H₂O',
    context: 'Potash mining and fertiliser industry.',
    typicalTemp: 'Room temperature (mining/processing)',
    typicalPressure: 'About 1 atm',
    catalyst: 'None',
    equilibrium: 'Very soluble; electrolysis of solution gives KOH instead.',
    productMeltK: 1043,
    productBoilK: 1693,
    phaseNote: null,
    deltaHKjPerMol: null,
    levels: {
      molecular: 'K⁺ and Cl⁻ ions.',
      micro: 'Cubic ionic crystals similar to NaCl.',
      macro: 'White crystals, salty-bitter taste.',
    },
  },
  'Ca:1,Cl:2': {
    equation: 'CaCO₃ + 2 HCl → CaCl₂ + CO₂ + H₂O; also Solvay by-product',
    context: 'Chemical industry and de-icing salt production.',
    typicalTemp: 'Room temperature to heated evaporation',
    typicalPressure: 'About 1 atm',
    catalyst: 'None',
    equilibrium: 'Deliquescent: pulls moisture from air until it dissolves in it.',
    productMeltK: 1045,
    productBoilK: 2208,
    phaseNote: null,
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Ca²⁺ balanced by two Cl⁻.',
      micro: 'Ionic solid forming hydrates with water.',
      macro: 'White pellets that turn wet in humid air.',
    },
  },
  'Cl:2,Mg:1': {
    equation: 'MgO/MgCO₃ + 2 HCl → MgCl₂ + H₂O/CO₂; electrolysis of molten MgCl₂ gives Mg metal',
    context: 'Seawater/brine processing and magnesium smelters.',
    typicalTemp: 'Evaporation/crystallisation; electrolysis approx. 700 °C molten',
    typicalPressure: 'About 1 atm',
    catalyst: 'None — electricity for metal production',
    equilibrium: 'Hydrated salt hydrolyses on heating, so anhydrous production needs care.',
    productMeltK: 987,
    productBoilK: 1685,
    phaseNote: null,
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Mg²⁺ with two Cl⁻; usually found as hexahydrate.',
      micro: 'Very soluble, water-absorbing ionic crystals.',
      macro: 'White flakes/pellets that attract moisture.',
    },
  },
  'Cl:1,H:4,N:1': {
    equation: 'NH₃ + HCl → NH₄Cl (white smoke where the gases meet); Solvay by-product',
    context: 'Fertiliser and chemical industry.',
    typicalTemp: 'Room temperature formation; sublimes approx. 338 °C',
    typicalPressure: 'About 1 atm',
    catalyst: 'None',
    equilibrium: 'Heating dissociates it to NH₃ + HCl gases, which recombine on cooling.',
    productMeltK: null,
    productBoilK: null,
    phaseNote: 'Sublimes/dissociates at approx. 338 °C instead of melting at 1 atm.',
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Tetrahedral NH₄⁺ beside Cl⁻.',
      micro: 'Ionic crystals, very soluble in water.',
      macro: 'White solid; white smoke forms where ammonia and HCl vapours meet.',
    },
  },
  'C:1,Na:2,O:3': {
    equation: '2 NaHCO₃ → Na₂CO₃ + CO₂ + H₂O (heating, Solvay process)',
    context: 'Solvay process soda ash; also mined trona.',
    typicalTemp: 'Calcining approx. 160–230 °C (typical)',
    typicalPressure: 'About 1 atm',
    catalyst: 'None (ammonia recycled in Solvay)',
    equilibrium: 'Reacts with acids releasing CO₂; solution is alkaline by hydrolysis.',
    productMeltK: 1124,
    productBoilK: null,
    phaseNote: 'Melts approx. 851 °C; decomposes at very high temperature, no clean boiling claimed.',
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Two Na⁺ beside flat CO₃²⁻.',
      micro: 'Soluble ionic crystals; hydrate forms washing soda.',
      macro: 'White powder that makes alkaline solution and fizzes with acid.',
    },
  },
  'Na:2,O:4,S:1': {
    equation: '2 NaCl + H₂SO₄ → Na₂SO₄ + 2 HCl (Mannheim, heated); also mined',
    context: 'Chemical industry and mineral deposits.',
    typicalTemp: 'Mannheim furnace approx. 800 °C (typical)',
    typicalPressure: 'About 1 atm',
    catalyst: 'None',
    equilibrium: 'Hydrate/anhydrous forms switch around approx. 32 °C.',
    productMeltK: 1157,
    productBoilK: 1702,
    phaseNote: 'High-temperature values approx.; decomposes near boiling.',
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Two Na⁺ beside tetrahedral SO₄²⁻.',
      micro: 'Soluble ionic crystals; decahydrate melts in its own water.',
      macro: 'White powder/crystals used in detergent formulations.',
    },
  },
  'Cu:1,O:4,S:1': {
    equation: 'CuO + H₂SO₄ → CuSO₄ + H₂O; crystallisation gives blue CuSO₄·5H₂O',
    context: 'Chemical industry, agriculture and electroplating.',
    typicalTemp: 'Warm acid dissolution; crystallise on cooling',
    typicalPressure: 'About 1 atm',
    catalyst: 'None',
    equilibrium: 'Heating blue hydrate drives off water stepwise to white anhydrous salt.',
    productMeltK: null,
    productBoilK: null,
    phaseNote: 'Anhydrous CuSO₄ decomposes at approx. 650 °C instead of melting cleanly.',
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Cu²⁺ beside SO₄²⁻; water molecules coordinate Cu²⁺ in blue hydrate.',
      micro: 'Ionic solid; hydration changes colour white → blue.',
      macro: 'Blue crystals that turn white on heating — a water test.',
    },
  },
  'Br:1,H:1': {
    equation: 'H₂ + Br₂ → 2 HBr (catalytic, heated)',
    context: 'Industrial synthesis in specialist plants.',
    typicalTemp: 'Approx. 200–400 °C over catalyst (typical)',
    typicalPressure: 'About 1 atm',
    catalyst: 'Platinum/asbestos-type catalysts historically; modern routes vary',
    equilibrium: 'Equilibrium formation; product absorbed in water as acid.',
    productMeltK: 187,
    productBoilK: 206,
    phaseNote: null,
    deltaHKjPerMol: null,
    levels: {
      molecular: 'H–Br polar covalent bond.',
      micro: 'In water ionises to H₃O⁺ + Br⁻.',
      macro: 'Colourless fuming gas, sharp smell.',
    },
  },
  'H:1,I:1': {
    equation: 'H₂ + I₂ ⇌ 2 HI',
    context: 'Specialist synthesis; absorbed in water as hydroiodic acid.',
    typicalTemp: 'Approx. 400–500 °C for equilibrium formation (typical)',
    typicalPressure: 'About 1 atm',
    catalyst: 'Platinum-type catalyst can speed equilibrium',
    equilibrium: 'Reversible equilibrium — never complete; HI also decomposes with light/air.',
    productMeltK: 222,
    productBoilK: 238,
    phaseNote: null,
    deltaHKjPerMol: null,
    levels: {
      molecular: 'H–I polar covalent, weakest of the hydrogen halides.',
      micro: 'Ionises in water; iodide is easily oxidised to I₂.',
      macro: 'Colourless gas fuming in moist air, may turn brown from I₂.',
    },
  },
  'H:2,S:1': {
    equation: 'Decay of sulfur proteins; industry removes it: Claus process converts H₂S to sulfur',
    context: 'Oil/gas treatment (Claus), sewers and geothermal sources.',
    typicalTemp: 'Ambient formation; Claus furnace >1000 °C',
    typicalPressure: 'About 1 atm; pressurised in gas plants',
    catalyst: 'Alumina catalyst in Claus converters',
    equilibrium: 'Burning with limited oxygen gives sulfur + water (Claus equilibrium steps).',
    productMeltK: 187,
    productBoilK: 213,
    phaseNote: null,
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Bent H–S–H molecule, weaker hydrogen bonding than water.',
      micro: 'Gas, moderately soluble, weak acid in water.',
      macro: 'Rotten-egg smell at low levels; high levels kill smell and people.',
    },
  },
  'O:2,Ti:1': {
    equation: 'Chloride process: TiCl₄ + O₂ → TiO₂ + 2 Cl₂; sulfate process also used',
    context: 'Pigment industry (rutile/anatase).',
    typicalTemp: 'Approx. 900–1000 °C chloride process (typical)',
    typicalPressure: 'About 1 atm to a few atm',
    catalyst: 'None — chlorine is recycled',
    equilibrium: 'Very stable oxide; crystal form (rutile/anatase) depends on conditions.',
    productMeltK: 2116,
    productBoilK: 3245,
    phaseNote: null,
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Ti⁴⁺ surrounded by O²⁻ in rutile/anatase lattices.',
      micro: 'Hard, high-refractive-index crystals scattering light strongly.',
      macro: 'Intensely white powder in paint and sunscreen.',
    },
  },
  'Mn:1,O:2': {
    equation: 'Mined as pyrolusite; also made by oxidising Mn²⁺ salts',
    context: 'Battery and chemical industry.',
    typicalTemp: 'Ambient mining/processing; decomposes on strong heating',
    typicalPressure: 'About 1 atm',
    catalyst: 'MnO₂ itself catalyses H₂O₂ decomposition',
    equilibrium: 'Heating releases oxygen stepwise to lower manganese oxides.',
    productMeltK: null,
    productBoilK: null,
    phaseNote: 'Decomposes at approx. 535 °C releasing O₂ instead of melting.',
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Mn⁴⁺ in octahedral O²⁻ surroundings.',
      micro: 'Black/brown crystals, insoluble in water.',
      macro: 'Black powder in alkaline batteries.',
    },
  },
  'O:1,Pb:1': {
    equation: '2 Pb + O₂ → 2 PbO (oxidising molten lead)',
    context: 'Lead industry and battery manufacture.',
    typicalTemp: 'Approx. 500–600 °C oxidation (typical)',
    typicalPressure: 'About 1 atm',
    catalyst: 'None',
    equilibrium: 'Further oxidation can give Pb₃O₄ (red lead) under controlled conditions.',
    productMeltK: 1161,
    productBoilK: 1745,
    phaseNote: null,
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Pb²⁺ with O²⁻, layered litharge structure.',
      micro: 'Dense ionic/covalent-character solid, insoluble in water.',
      macro: 'Yellow/red powder; lead dulls as oxide forms.',
    },
  },
  'O:2,Sn:1': {
    equation: 'Sn + O₂ → SnO₂ (heating tin in oxygen); mined as cassiterite',
    context: 'Tin mining/smelting feedstock and coatings industry.',
    typicalTemp: 'Strong heating in oxygen; smelting reduces it back to Sn',
    typicalPressure: 'About 1 atm',
    catalyst: 'None',
    equilibrium: 'Carbon reduction in smelting reverses it to tin metal + CO/CO₂.',
    productMeltK: 1903,
    productBoilK: null,
    phaseNote: 'Melts approx. 1630 °C; sublimes/decomposes at higher temperature, no boiling claimed.',
    deltaHKjPerMol: null,
    levels: {
      molecular: 'Sn⁴⁺ in rutile O²⁻ lattice.',
      micro: 'Hard, dense, insoluble crystals.',
      macro: 'Dark cassiterite crystals; white powder in ceramics.',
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
