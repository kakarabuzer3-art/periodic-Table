export type VisualKind =
  | 'states' | 'mixture' | 'separation'
  | 'table' | 'arrangement' | 'elementbox' | 'families' | 'metals'
  | 'ions' | 'covalent' | 'reaction' | 'equation' | 'formula'
  | 'indicators' | 'formulaid' | 'ph' | 'neutralisation' | 'salt' | 'family'
  | 'methane' | 'methyl' | 'alkyl' | 'alkane'

/**
 * Mini periodic table for the 'table' visual (v7.57.0): 8 columns =
 * groups 1, 2, 13, 14, 15, 16, 17, 18 (transition metals skipped, as
 * in school short tables). The old 9-column grid put O, S, Se, Te in
 * the noble-gas column and F/Cl/Br/I were missing entirely.
 */
export const MINI_PERIODIC_TABLE: readonly (readonly string[])[] = [
  ['H', '', '', '', '', '', '', 'He'],
  ['Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne'],
  ['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar'],
  ['K', 'Ca', 'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr'],
  ['Rb', 'Sr', 'In', 'Sn', 'Sb', 'Te', 'I', 'Xe'],
]
export const MINI_TABLE_GROUP_LABELS = ['1', '2', '13', '14', '15', '16', '17', '18'] as const
export interface StudyChapter {
  id: string
  part: string
  title: string
  subtitle: string
  definition: string
  points: string[]
  example: string
  mistake: string
  visual: VisualKind
  visualCaption: string
  keywords: string
}

/**
 * Chemistry Study (v7.52.0, audit fixes v7.52.1, organic basics v7.53.0):
 * Chapter 1 Chemistry Basics first (states of matter live only there),
 * then the three chemistry chapters of the Federal Board (FBISE)
 * General Science book published by the National Book Foundation in
 * book order — book Chapter 5 Periodic Table, book Chapter 6 Chemical
 * Reactions and Bonding, book Chapter 7 Acids, Bases and Salts — then
 * Chapter 5 Organic Basics (methane, methyl, alkyl, alkanes A to Z).
 * Written in our own simple words (not copied from the book).
 * Every lesson: definition, detail points, real example, its own
 * different topic-matched 3D visual, remember point with honest limit.
 * No quiz, no class-level wording.
 */
export const STUDY_PARTS = [
  'Chapter 1 · Chemistry Basics (start here — foundation before the book)',
  'Chapter 2 · Periodic Table (Book Chapter 5)',
  'Chapter 3 · Chemical Reactions and Bonding (Book Chapter 6)',
  'Chapter 4 · Acids, Bases and Salts (Book Chapter 7)',
  'Chapter 5 · Organic Basics — Methane, Methyl and Alkyl (extra chapter, beyond the book)',
] as const

export const STUDY_CHAPTERS: StudyChapter[] = [
  // ---------- Chapter 1 · Chemistry Basics ----------
  {
    id: 'matter-states',
    part: 'Chapter 1 · Chemistry Basics (start here — foundation before the book)',
    title: 'Matter and its states — solid, liquid, gas',
    subtitle: 'Start here — everything around you',
    definition:
      'Chemistry is the study of matter: what things are made of, how they change, and why. Matter is anything that has mass and takes up space, and almost all of it is a solid, a liquid or a gas.',
    points: [
      'Solid: particles packed close, only vibrating. Fixed shape and volume. Ice, iron nail, salt.',
      'Liquid: particles close but sliding past each other. Fixed volume, shape of the container. Water, oil, milk.',
      'Gas: particles far apart, moving fast in all directions. No fixed shape or volume. Air, steam, oxygen.',
      'Heating gives particles energy: solid melts to liquid, liquid boils to gas. Cooling reverses it.',
    ],
    example:
      'Water shows all three states: ice melts to water, then boils to steam. It is still H₂O — only the particle movement changed.',
    mistake:
      'Remember the limit: real steam is an invisible gas. The white cloud above a kettle is tiny liquid drops that already condensed, not steam and not smoke.',
    visual: 'states',
    visualCaption: 'Particles in a solid, a liquid and a gas — this example lives only in this basics lesson. Press Play to see them move.',
    keywords: 'matter solid liquid gas states melting boiling evaporation condensation chemistry basics',
  },
  {
    id: 'element-compound-mixture',
    part: 'Chapter 1 · Chemistry Basics (start here — foundation before the book)',
    title: 'Element, compound or mixture?',
    subtitle: 'Three kinds of substances',
    definition:
      'An element contains only one kind of atom. A compound contains two or more elements chemically joined in a fixed ratio. A mixture contains substances simply mixed, in any ratio, not chemically joined.',
    points: [
      'Element: oxygen O₂, iron Fe, gold Au — cannot be split into simpler substances by chemical means.',
      'Compound: water H₂O, carbon dioxide CO₂ — fixed ratio, new properties, split only by chemical reactions.',
      'Mixture: air, sea water, soil — any ratio, each part keeps its own properties.',
      'A compound formula is fixed: water is always H₂O.',
    ],
    example:
      'Hydrogen burns and oxygen helps burning, but water H₂O puts fires out. A compound has completely new properties, unlike a mixture.',
    mistake:
      'Remember the limit: air is not a compound. It is a mixture of nitrogen, oxygen and other gases that can be separated physically.',
    visual: 'mixture',
    visualCaption: 'Element atoms alone, compound molecules joined, mixture particles simply mixed.',
    keywords: 'element compound mixture substance fixed ratio air sea water basics',
  },
  {
    id: 'changes-separation',
    part: 'Chapter 1 · Chemistry Basics (start here — foundation before the book)',
    title: 'Changes and separating mixtures',
    subtitle: 'Physical or chemical? Filter or evaporate?',
    definition:
      'In a physical change no new substance is made — melting, dissolving, filtering. In a chemical change a new substance forms. Mixtures can be separated by physical methods because each part keeps its own properties.',
    points: [
      'Physical change: ice melting, salt dissolving. Easy to reverse, same substance.',
      'Chemical change: iron rusting, wood burning, milk turning sour. New substance, hard to reverse.',
      'Filtration separates an insoluble solid from a liquid, like sand from water.',
      'Evaporation and crystallisation get a dissolved solid back, like salt from sea water.',
      'Distillation separates a pure liquid from a solution, like pure water from salt water.',
    ],
    example:
      'To get pure salt from rock salt: dissolve in water, filter off the sand, then evaporate or crystallise the salt solution.',
    mistake:
      'Remember the limit: distillation separates mixtures only. It cannot split a compound into elements — water stays H₂O.',
    visual: 'separation',
    visualCaption: 'Filtering sand from salt water: big grains stay on the paper, dissolved salt passes through.',
    keywords: 'physical chemical change separation filtration evaporation crystallisation distillation mixtures basics',
  },
  // ---------- Chapter 2 · Periodic Table (book Chapter 5) ----------
  {
    id: 'periodic-table',
    part: 'Chapter 2 · Periodic Table (Book Chapter 5)',
    title: 'The periodic table — groups and periods',
    subtitle: 'A map of all 118 elements',
    definition:
      'The periodic table arranges all known elements in order of atomic number. Columns are called groups and rows are called periods. Elements in the same group behave in similar ways.',
    points: [
      'Group = vertical column. Same group means the same outer-electron pattern, so similar reactions. Halogens have 7 outer electrons and sit in group 17; noble gases have a full outer shell in group 18.',
      'Period = horizontal row. Same period means the same number of electron shells.',
      'Group 1 metals react strongly with water. Group 17 elements are reactive non-metals. Group 18 gases hardly react at all.',
      'Properties change slowly across a period, then the pattern repeats in the next period — that is why it is called periodic.',
      'Exam line: hydrogen sits above group 1 but is NOT an alkali metal. The two rows drawn below the table belong inside it; they are placed below only to keep the table narrow.',
    ],
    example:
      'Sodium and potassium are both in group 1. Both are soft metals, both react fast with water, and potassium reacts even faster — same family, same behaviour.',
    mistake:
      'Group is the column, period is the row. Outer electrons show the group pattern — halogens 7 outer electrons in group 17, noble gases a full shell in group 18 — while the period tells the number of shells. Chlorine is not in group 7.',
    visual: 'table',
    visualCaption: 'A small map of the table: groups go down, periods go across. Press Play and drag to explore.',
    keywords: 'periodic table groups periods columns rows atomic number families alkali halogens noble gases',
  },
  {
    id: 'electron-arrangement',
    part: 'Chapter 2 · Periodic Table (Book Chapter 5)',
    title: 'Atomic number and electron arrangement (first 18)',
    subtitle: 'Why the table is arranged this way',
    definition:
      'Atomic number is the number of protons in an atom, and a neutral atom has the same number of electrons. Electrons sit in shells around the nucleus: the first shell holds up to 2, the second up to 8, the third up to 8 for the first 18 elements.',
    points: [
      'Fill the lowest shell first: 2, then 8, then 8.',
      'Arrangement is written shell by shell: sodium (11 electrons) is 2, 8, 1.',
      'The period number equals the number of shells used: sodium 2,8,1 has 3 shells, so it is in period 3.',
      'Outer electrons show the group pattern: chlorine 2,8,7 has 7 outer electrons and is in group 17, while noble gases with a full outer shell are in group 18. For groups 13–18, outer electrons = group number − 10.',
      'First 18: H 1 · He 2 · Li 2,1 · Be 2,2 · B 2,3 · C 2,4 · N 2,5 · O 2,6 · F 2,7 · Ne 2,8 · Na 2,8,1 · Mg 2,8,2 · Al 2,8,3 · Si 2,8,4 · P 2,8,5 · S 2,8,6 · Cl 2,8,7 · Ar 2,8,8.',
    ],
    example:
      'Oxygen has atomic number 8, so 8 electrons arranged 2, 6. Two shells means period 2, and 6 outer electrons means group 16 — check the table and oxygen is exactly there.',
    mistake:
      'The 2, 8, 8 filling is the simple school model for the first 18–20 elements. Deeper shells can hold more electrons in heavier elements.',
    visual: 'arrangement',
    visualCaption: 'Electron arrangements of the first 18 elements, shell by shell. Press Play to watch the outer shell fill.',
    keywords: 'atomic number electron arrangement shells configuration first 18 protons electrons 2 8 8',
  },
  {
    id: 'read-element-box',
    part: 'Chapter 2 · Periodic Table (Book Chapter 5)',
    title: 'How to read an element box',
    subtitle: 'Symbol, number and mass',
    definition:
      'Each box on the table tells you the symbol, atomic number and relative atomic mass of one element. From the atomic number you can work out protons, electrons, shells and group behaviour.',
    points: [
      'Big letters: the symbol. One capital letter, sometimes one small letter: Na, Cl, Fe.',
      'Small whole number: atomic number = protons = electrons in a neutral atom.',
      'Decimal number: relative atomic mass, the average mass of its isotopes.',
      'Position also speaks: the group column follows the outer-electron pattern (halogens 7 outer, group 17; noble gases full shell, group 18), and the period tells the shells.',
      'Example box Na, 11, 23.0: 11 protons, 11 electrons, arrangement 2,8,1, group 1, period 3.',
    ],
    example:
      'Find chlorine: Cl, 17, 35.5. So 17 protons, 17 electrons, arrangement 2,8,7 — group 17, period 3, and it needs 1 more electron for a full outer shell.',
    mistake:
      'The symbol does not always match the English name: Na is sodium (natrium), Fe is iron (ferrum), K is potassium (kalium).',
    visual: 'elementbox',
    visualCaption: 'One element box, labelled piece by piece: symbol, atomic number and mass.',
    keywords: 'element box symbol atomic number relative atomic mass read sodium chlorine',
  },
  {
    id: 'element-families',
    part: 'Chapter 2 · Periodic Table (Book Chapter 5)',
    title: 'Element families',
    subtitle: 'Ten families, one table',
    definition:
      'Elements fall into ten families with shared behaviour: alkali metals, alkaline earth metals, transition metals, post-transition metals, metalloids, reactive nonmetals, halogens, noble gases, lanthanoids and actinoids.',
    points: [
      'Alkali metals (group 1): soft, very reactive, 1 outer electron. Sodium and potassium.',
      'Alkaline earth metals (group 2): reactive, 2 outer electrons. Magnesium and calcium.',
      'Transition metals (centre): hard, strong, colourful compounds. Iron, copper, gold.',
      'Halogens (group 17): reactive non-metals needing 1 electron. Chlorine and iodine. Halogen means salt-maker.',
      'Noble gases (group 18): full outer shells, almost no reactions. Helium and neon.',
      'Explore every family below: tap a family to see its members lit up on the table with a representative atom.',
    ],
    example:
      'Chlorine cleans drinking water and iodine cleans wounds — both are halogens, both grab one electron eagerly, which is exactly how they kill germs.',
    mistake:
      'Families are about behaviour, not just position. Hydrogen sits above group 1 but is a non-metal gas, not an alkali metal.',
    visual: 'families',
    visualCaption: 'The ten element families with their sizes. Then explore each family in the explorer below.',
    keywords: 'families alkali alkaline earth transition post-transition metalloids reactive nonmetals halogens noble gases lanthanoids actinoids',
  },
  {
    id: 'metals-nonmetals',
    part: 'Chapter 2 · Periodic Table (Book Chapter 5)',
    title: 'Metals, non-metals, metalloids — and their uses',
    subtitle: 'Three kinds of elements',
    definition:
      'Most elements are metals, on the left and centre of the table. Non-metals are on the right. A few elements on the staircase line, like silicon, are metalloids with properties in between.',
    points: [
      'Metals: shiny, conduct heat and electricity, bend without breaking. Uses: copper wires, iron bridges, aluminium foil and aircraft.',
      'Non-metals: dull, poor conductors, often gases. Uses: oxygen for breathing and steel-making, chlorine for clean water, carbon in fuels and pencils.',
      'Metalloids (B, Si, Ge, As, Sb, Te): semi-conductors. Silicon is the heart of computer chips and solar cells.',
      'Metal oxides are usually basic; non-metal oxides are usually acidic.',
      'Metals tend to lose electrons in reactions; non-metals tend to gain or share them.',
    ],
    example:
      'Copper wire carries electricity because copper is a metal. The plastic coating does not, because it is made of non-metal compounds — that is why the wire is safe to touch.',
    mistake:
      'Mercury is a metal even though it is liquid at room temperature, and graphite (carbon) conducts electricity even though carbon is a non-metal. Rules have exceptions.',
    visual: 'metals',
    visualCaption: 'Metals on the left, metalloids on the staircase, non-metals on the right.',
    keywords: 'metals non-metals metalloids conductor malleable ductile silicon staircase uses copper aluminium',
  },
  // ---------- Chapter 3 · Chemical Reactions and Bonding (book Chapter 6) ----------
  {
    id: 'ionic-bonding',
    part: 'Chapter 3 · Chemical Reactions and Bonding (Book Chapter 6)',
    title: 'Ionic bonding — giving and taking electrons',
    subtitle: 'Metal gives, non-metal takes',
    definition:
      'A chemical bond is a force holding atoms together. In ionic bonding, a metal atom gives electrons to a non-metal atom. The metal becomes a positive ion, the non-metal a negative ion, and opposite charges attract.',
    points: [
      'Sodium (2,8,1) gives its 1 outer electron to chlorine (2,8,7): Na⁺ and Cl⁻ form, both with full outer shells.',
      'Lose electrons → positive ion. Gain electrons → negative ion. The charge equals electrons lost or gained.',
      'Ionic compounds form a giant lattice of ions, not single molecules: solid salt is Na⁺ and Cl⁻ packed in a regular pattern.',
      'High melting points. They conduct electricity only when molten or dissolved, because then the ions can move.',
      'Examples: sodium chloride NaCl, magnesium oxide MgO, calcium chloride CaCl₂.',
    ],
    example:
      'Table salt is an ionic compound. Dry salt does not conduct electricity, but salt dissolved in water does — the Na⁺ and Cl⁻ ions are free to move and carry charge.',
    mistake:
      'An ion still has the same protons. Only electrons change. Na and Na⁺ are both sodium because both have 11 protons.',
    visual: 'ions',
    visualCaption: 'Sodium gives 1 electron to chlorine: Na⁺ and Cl⁻ are formed. Press Play to see the electron move.',
    keywords: 'ionic bonding transfer ions cation anion lattice sodium chloride charge gain lose electrons',
  },
  {
    id: 'covalent-bonding',
    part: 'Chapter 3 · Chemical Reactions and Bonding (Book Chapter 6)',
    title: 'Covalent bonding — sharing electrons',
    subtitle: 'Non-metals share pairs',
    definition:
      'In covalent bonding, non-metal atoms share pairs of electrons so that each atom gets a full outer shell. Each shared pair is one covalent bond.',
    points: [
      'Single bond = 1 shared pair. Double bond = 2 pairs (O=O). Triple bond = 3 pairs (N≡N).',
      'In water, oxygen shares one pair with each hydrogen: oxygen has 8 electrons around it, each hydrogen has 2.',
      'In methane CH₄, carbon shares one pair with each of 4 hydrogens.',
      'Simple covalent molecules have low melting and boiling points and do not conduct electricity — no ions, no free electrons.',
      'Examples: water H₂O, carbon dioxide CO₂, methane CH₄, oxygen O₂.',
    ],
    example:
      'The gas in a home stove is mostly methane, CH₄ — a covalent molecule. It is a gas at room temperature because the weak forces between molecules break easily.',
    mistake:
      'Sharing does not mean each atom owns the pair. The shared electrons are attracted to both nuclei at the same time — that attraction is the bond.',
    visual: 'covalent',
    visualCaption: 'Sharing in action: water H₂O and methane CH₄, each shared pair is one bond. Drag to turn.',
    keywords: 'covalent bonding sharing pairs single double triple water methane molecules',
  },
  {
    id: 'chemical-reactions',
    part: 'Chapter 3 · Chemical Reactions and Bonding (Book Chapter 6)',
    title: 'Chemical reactions — new substances form',
    subtitle: 'Signs and everyday examples',
    definition:
      'In a chemical reaction, starting substances (reactants) change into new substances (products) with different properties. Atoms are only rearranged — none are created or destroyed.',
    points: [
      'Signs of a reaction: colour change, bubbles of gas, temperature change, a solid forming (precipitate), light or sound.',
      'Burning (combustion): fuel + oxygen → carbon dioxide + water, releasing heat and light.',
      'Rusting: iron + oxygen + water → rust. Slow, but it eats bridges and ships.',
      'Cooking, digestion and photosynthesis are chemical reactions too.',
      'A physical change (melting ice, dissolving salt) makes no new substance and is easy to reverse.',
    ],
    example:
      'Magnesium ribbon burns with a bright white flame in oxygen and leaves white magnesium oxide powder — a completely new substance from a shiny metal and an invisible gas.',
    mistake:
      'Dissolving looks like disappearing, but it is physical, not a reaction. Evaporate the water and the salt comes back unchanged.',
    visual: 'reaction',
    visualCaption: 'Magnesium burning in oxygen: atoms rearrange into magnesium oxide. Press Play for the flame.',
    keywords: 'chemical reaction reactants products signs combustion rusting precipitate new substance',
  },
  {
    id: 'equations-balancing',
    part: 'Chapter 3 · Chemical Reactions and Bonding (Book Chapter 6)',
    title: 'Chemical equations and balancing',
    subtitle: 'Atoms are never created or destroyed',
    definition:
      'A chemical equation shows reactants (left) turning into products (right). It must be balanced: the same number of each atom on both sides, because atoms are only rearranged.',
    points: [
      'Word equation first: methane + oxygen → carbon dioxide + water.',
      'Symbol equation: CH₄ + O₂ → CO₂ + H₂O, then balance with big numbers in front (coefficients).',
      'Balance one element at a time; leave oxygen and hydrogen for near the end.',
      'Balanced: CH₄ + 2O₂ → CO₂ + 2H₂O. Count: C 1=1, H 4=4, O 4=4.',
      'State symbols: (s) solid, (l) liquid, (g) gas, (aq) dissolved in water.',
      'Total mass of reactants = total mass of products (conservation of mass).',
    ],
    example:
      'Burning magnesium: 2Mg + O₂ → 2MgO. Two magnesium atoms and two oxygen atoms on both sides — nothing appeared or vanished.',
    mistake:
      'You may change the big coefficient numbers, never the small subscript numbers. H₂O₂ is hydrogen peroxide, not "balanced water".',
    visual: 'equation',
    visualCaption: 'CH₄ + 2O₂ → CO₂ + 2H₂O — count the atoms on both sides.',
    keywords: 'equations balancing coefficients reactants products conservation mass state symbols',
  },
  {
    id: 'formulas-valency',
    part: 'Chapter 3 · Chemical Reactions and Bonding (Book Chapter 6)',
    title: 'Writing formulas with valency',
    subtitle: 'From names to symbols',
    definition:
      'A chemical formula shows which elements are in a compound and how many atoms of each. Use valency (combining power) or ion charges so the total positive and negative charges cancel to zero.',
    points: [
      'Write the metal (or positive ion) first, then the non-metal.',
      'Swap the valency numbers down as subscripts: Ca (2) and Cl (1) → CaCl₂.',
      'Cancel down if both numbers divide: Mg (2) and O (2) → MgO, not Mg₂O₂.',
      'For groups of atoms use brackets: Ca(OH)₂ means one Ca²⁺ and two OH⁻ groups.',
      'Subscript numbers count atoms: H₂SO₄ has 2 H, 1 S and 4 O atoms.',
      'Learn the common compound ions: OH⁻, NO₃⁻, SO₄²⁻, CO₃²⁻, NH₄⁺.',
    ],
    example:
      'Aluminium sulfate: Al³⁺ and SO₄²⁻. Swap charges: Al₂(SO₄)₃. Check: 2 × (+3) = +6 and 3 × (−2) = −6. Balanced.',
    mistake:
      'Never change a subscript to balance an equation or a formula — CaCl₂ is calcium chloride, CaCl would be a different (wrong) substance.',
    visual: 'formula',
    visualCaption: 'Swap the charges down: Ca²⁺ + Cl⁻ becomes CaCl₂.',
    keywords: 'formula valency subscript brackets charges compound ions writing',
  },
  // ---------- Chapter 4 · Acids, Bases and Salts (book Chapter 7) ----------
  {
    id: 'acids-bases-indicators',
    part: 'Chapter 4 · Acids, Bases and Salts (Book Chapter 7)',
    title: 'Acids, bases and indicators',
    subtitle: 'Sour, soapy, and colour clues',
    definition:
      'Acids produce H⁺ ions in water and taste sour. Bases neutralise acids; bases that dissolve in water are called alkalis and produce OH⁻ ions. Indicators are dyes that change colour in acids and alkalis.',
    points: [
      'Common acids: hydrochloric HCl (stomach), sulfuric H₂SO₄ (car batteries), ethanoic acid (vinegar), citric acid (lemon).',
      'Common alkalis: sodium hydroxide NaOH (soap making), calcium hydroxide Ca(OH)₂ (limewater), ammonia (cleaners).',
      'Litmus: red in acid, blue in alkali. It only tells acid or alkali, not how strong.',
      'Universal indicator: a rainbow of colours that shows the pH number.',
      'Natural indicators exist too: red cabbage juice and turmeric change colour with acids and alkalis.',
      'Strong vs weak is about how fully the acid splits into ions; concentrated vs dilute is about how much is dissolved. Different ideas.',
    ],
    example:
      'A drop of lemon juice turns blue litmus red, and soap solution turns red litmus blue. Two cheap paper strips, and you know acid from alkali without tasting anything.',
    mistake:
      'Never taste a chemical to test if it is an acid. And "weak acid" does not mean safe — concentrated vinegar acid still burns skin.',
    visual: 'indicators',
    visualCaption: 'Litmus in acid turns red, in alkali turns blue, in water stays purple.',
    keywords: 'acids bases alkalis indicators litmus universal indicator sour soapy strong weak',
  },
  {
    id: 'identify-acid-base-formula',
    part: 'Chapter 4 · Acids, Bases and Salts (Book Chapter 7)',
    title: 'Acid or base? Read the formula',
    subtitle: 'Peek at the formula first',
    definition:
      'An acid makes H⁺ ions in water; a base neutralises an acid, and a soluble base (alkali) makes OH⁻ ions. You can often guess from the formula before any test: hydrogen first, or a –COOH ending, usually means acid; a metal joined to OH, or a metal oxide, usually means base.',
    points: [
      'ACID clue 1 — H written first: HCl hydrochloric acid, HNO₃ nitric acid, H₂SO₄ sulfuric acid, H₃PO₄ phosphoric acid. That first H can leave as H⁺ in water.',
      'ACID clue 2 — ends with –COOH: CH₃COOH is ethanoic acid (vinegar). The H of the –COOH group is the acidic hydrogen, even though H is not written first.',
      'BASE clue 1 — metal + OH: NaOH sodium hydroxide, KOH potassium hydroxide, Ca(OH)₂ calcium hydroxide. In water they release OH⁻, so they are alkalis.',
      'BASE clue 2 — metal oxide or carbonate: CaO (quicklime), MgO and Na₂CO₃ (washing soda) neutralise acids, so they are bases even with no OH in the formula.',
      'Ammonia NH₃ is a weak base with no OH in its formula: in water NH₃ + H₂O ⇌ NH₄⁺ + OH⁻, so it makes OH⁻ and turns litmus blue.',
      'Formula alone is a clue, not proof — confirm with an indicator or pH. Salts can be neutral (NaCl), acidic (NH₄Cl) or alkaline (CH₃COONa) in solution.',
    ],
    example:
      'Read three formulas like a detective: HNO₃ starts with H → acid. Ca(OH)₂ is calcium + OH → base (alkali). CH₃COOH ends with –COOH → acid, the vinegar acid. Then check with litmus: red, blue, red.',
    mistake:
      'Remember the exceptions: CH₄ (methane) and NH₃ contain H but methane is not an acid — its H never leaves as H⁺. Water H₂O is neutral, and NaHCO₃ (baking soda) can act as both a weak base and a very weak acid. When in doubt, test — never taste.',
    visual: 'formulaid',
    visualCaption: 'Formula detective: H first or –COOH means acid; metal + OH means base. Ammonia and salts are the honest exceptions.',
    keywords: 'identify acid base formula hydrogen first COOH hydroxide metal oxide ammonia exception litmus detective',
  },
  {
    id: 'ph-scale',
    part: 'Chapter 4 · Acids, Bases and Salts (Book Chapter 7)',
    title: 'The pH scale',
    subtitle: 'Measuring how acidic or alkaline',
    definition:
      'pH measures how acidic or alkaline a solution is — it is linked to the concentration of H⁺ ions in the solution. School scales are usually drawn from 0 to 14, with neutral pure water at about pH 7 at 25 °C: below that is acidic, above it is alkaline.',
    points: [
      'Lower pH = higher H⁺ concentration in that solution. It does NOT by itself mean a stronger acid.',
      'Strength and concentration are different ideas: strength is how fully an acid splits into ions (strong = almost fully, weak = only partly); concentration is how much acid is dissolved in each litre.',
      'So a concentrated weak acid can have a lower pH than a very dilute strong acid — pH depends on both together.',
      'Neutral is about pH 7 only near 25 °C. Neutral pH changes with temperature (it is lower in hot water), because water itself splits into ions more when hot.',
      'Each pH step is 10 times the H⁺ concentration: pH 2 has 100 times the H⁺ concentration of pH 4.',
      'Everyday approximate values: stomach acid ~1–2, lemon ~2, vinegar ~3, rain ~5.6, soap solution ~9, bleach ~12. Exact values depend on concentration and temperature.',
    ],
    example:
      'Farmers test soil pH before planting. If the soil is too acidic, they add slaked lime (a base) to bring the pH up so crops grow well.',
    mistake:
      'Remember the limits: 0 and 14 are not walls — very concentrated acids and alkalis can have pH below 0 or above 14. Neutral does not always mean exactly 7, weak does not mean dilute or safe, and rain is naturally slightly acidic (about pH 5.6) because of dissolved carbon dioxide.',
    visual: 'ph',
    visualCaption: 'The school pH scale: acid on the left, neutral (about 7 at 25 °C) in the middle, alkali on the right. The 0–14 line is a guide, not a hard limit.',
    keywords: 'ph scale acid alkali neutral 0 14 universal indicator soil stomach',
  },
  {
    id: 'neutralisation',
    part: 'Chapter 4 · Acids, Bases and Salts (Book Chapter 7)',
    title: 'Neutralisation — acid + base → salt + water',
    subtitle: 'Cancelling acid with base',
    definition:
      'Neutralisation is the reaction of an acid with a base to form a salt and water. The H⁺ ions from the acid and OH⁻ ions from the base join to make water, and the pH moves towards the neutral point (about 7 at room temperature).',
    points: [
      'General equation: acid + base → salt + water. HCl + NaOH → NaCl + H₂O.',
      'Acid + metal → salt + hydrogen. Zinc + sulfuric acid → zinc sulfate + hydrogen.',
      'Acid + carbonate → salt + water + carbon dioxide. The fizzing is CO₂ gas.',
      'The salt name comes from the acid: hydrochloric → chloride, sulfuric → sulfate, nitric → nitrate.',
      'The first part of the salt name comes from the metal or base: sodium, calcium, ammonium.',
    ],
    example:
      'Stomach acid is about pH 1–2. An antacid tablet contains a base that neutralises some of the acid, bringing the pH up towards neutral and easing the burning feeling.',
    mistake:
      'Neutralisation does not destroy the acid atoms. They end up in the salt and water — mass is conserved, as always.',
    visual: 'neutralisation',
    visualCaption: 'HCl + NaOH → NaCl + H₂O: H⁺ and OH⁻ join to make water, Na⁺ and Cl⁻ make the salt.',
    keywords: 'neutralisation acid base salt water carbonate metal hydrogen antacid',
  },
  {
    id: 'salts-uses',
    part: 'Chapter 4 · Acids, Bases and Salts (Book Chapter 7)',
    title: 'Salts — making them and using them',
    subtitle: 'More than table salt',
    definition:
      'A salt is the compound formed when the hydrogen of an acid is replaced by a metal or ammonium. Salts are ionic compounds with a regular crystal lattice, and many are useful in daily life.',
    points: [
      'Making a soluble salt: add excess insoluble base or carbonate to warm acid, filter off the extra solid, then evaporate or crystallise.',
      'Sodium chloride NaCl: table salt, food preservation, making chlorine and sodium hydroxide.',
      'Calcium sulfate: plaster of Paris for casts and building. Copper sulfate: fungicide and school crystals.',
      'Ammonium nitrate and other ammonium salts: fertilisers that feed crops with nitrogen.',
      'Epsom salt (magnesium sulfate): medicine and bath salt. Baking soda (sodium hydrogencarbonate): cooking and antacid.',
    ],
    example:
      'To make copper sulfate crystals: warm dilute sulfuric acid, stir in excess black copper oxide until no more dissolves, filter, then let the blue solution crystallise slowly.',
    mistake:
      '"Salt" in chemistry is a whole family, not only table salt. And some salts are poisonous — never eat a laboratory chemical, even if it looks like kitchen salt.',
    visual: 'salt',
    visualCaption: 'A salt crystal lattice: positive and negative ions in a regular pattern, like Na⁺ and Cl⁻ in table salt.',
    keywords: 'salts crystal lattice crystallisation fertiliser plaster copper sulfate sodium chloride uses',
  },
  // ---------- Chapter 5 · Organic Basics — Methane, Methyl and Alkyl (extra chapter, beyond the book) ----------
  {
    id: 'methane',
    part: 'Chapter 5 · Organic Basics — Methane, Methyl and Alkyl (extra chapter, beyond the book)',
    title: 'Methane CH₄ — the simplest hydrocarbon',
    subtitle: 'One carbon, four hydrogens, a perfect pyramid',
    definition:
      'Methane is the simplest hydrocarbon: one carbon atom joined by single covalent bonds to four hydrogen atoms, CH₄. A hydrocarbon contains only carbon and hydrogen. Carbon always makes 4 bonds, and in methane all four go to hydrogen.',
    points: [
      'Shape: the 4 hydrogens sit at the corners of a tetrahedron (a triangular pyramid) around the carbon, with bond angles of about 109.5° — as far apart as possible. Drag the model to see it from every side.',
      'Saturated: every bond is a single bond, so methane cannot add more atoms. It is the first member of the alkane family.',
      'Real world: methane is the main gas in natural gas (Sui gas) for cooking and heating, and in biogas made from dung and rotting waste.',
      'Burning: CH₄ + 2O₂ → CO₂ + 2H₂O. A clean blue flame when there is plenty of air.',
      'Colourless and odourless by itself: gas companies add a smelly chemical so leaks can be noticed. Methane is also a greenhouse gas, so leaks warm the planet.',
      'Lighter than air and only slightly soluble in water — it bubbles out of marshes and rice fields, which is why it is also called marsh gas.',
    ],
    example:
      'Turn on a home gas stove: the blue flame is mostly methane burning. One methane molecule needs two oxygen molecules and makes one carbon dioxide and two water molecules — count the atoms and they balance exactly.',
    mistake:
      'Remember: methane is not an acid even though its formula has hydrogen. Its H atoms are locked in covalent bonds and never leave as H⁺ ions. And never test a gas leak with a flame — methane mixed with air can explode.',
    visual: 'methane',
    visualCaption: 'Methane in 3D: one carbon in the centre, four hydrogens at tetrahedron corners (109.5°). Drag to rotate, Play to spin.',
    keywords: 'methane CH4 hydrocarbon alkane tetrahedron natural gas biogas fuel marsh gas organic',
  },
  {
    id: 'methyl-group',
    part: 'Chapter 5 · Organic Basics — Methane, Methyl and Alkyl (extra chapter, beyond the book)',
    title: 'Methyl –CH₃ — methane with one hand free',
    subtitle: 'Remove one H, get a building block',
    definition:
      'A methyl group, written –CH₃, is what remains when you remove one hydrogen atom from methane. The carbon still has 3 hydrogens and one free bond — like one free hand — ready to join to something else.',
    points: [
      'Methane CH₄ minus one H = methyl –CH₃. The dash shows the free bond where it attaches to the rest of a molecule.',
      'On its own, •CH₃ is a methyl radical: very reactive and short-lived, because the free bond wants a partner immediately.',
      'Inside molecules it is stable and everywhere: ethane is CH₃–CH₃ (two methyls joined), methanol is CH₃–OH, and vinegar acid CH₃COOH starts with a methyl group.',
      'Naming: one carbon = meth-. Methane (CH₄), methanol (CH₃OH) and methyl (–CH₃) all start with the same one-carbon root.',
      'Real world: methyl groups sit in fuels, medicines, plastics and even in DNA, where adding a methyl group can switch a gene on or off.',
      'Do not confuse: methyl –CH₃ (3 H, one free bond) is not methylene =CH₂ (2 H, two free bonds) and not methyne ≡CH (1 H, three free bonds).',
    ],
    example:
      'Take ethane, C₂H₆, and split it in your mind between the two carbons: CH₃–CH₃. Each half is a methyl group, and the bond between them is exactly where their two free hands joined.',
    mistake:
      'Remember: methyl is a group, not a complete stable molecule. Writing CH₃ alone in an equation usually means the reactive radical — in a real substance it is always attached to something.',
    visual: 'methyl',
    visualCaption: 'Methyl –CH₃: carbon with three hydrogens and one free bond (dashed) reaching out to join a partner. Drag to rotate.',
    keywords: 'methyl CH3 radical group methane remove hydrogen methanol ethane free bond organic',
  },
  {
    id: 'alkyl-group',
    part: 'Chapter 5 · Organic Basics — Methane, Methyl and Alkyl (extra chapter, beyond the book)',
    title: 'Alkyl groups — the alkane family with one hand free',
    subtitle: 'Methyl, ethyl, propyl, butyl…',
    definition:
      'An alkyl group is formed by removing one hydrogen atom from an alkane, giving the general formula CₙH₂ₙ₊₁–. Methyl is simply the first and smallest alkyl group. Each alkyl group has one free bond to attach to another atom or group.',
    points: [
      'The series: methyl –CH₃ (1 C), ethyl –CH₂CH₃ (2 C), propyl –C₃H₇ (3 C), butyl –C₄H₉ (4 C). One more carbon each time.',
      'Naming rule: take the alkane name and change –ane to –yl. Methane → methyl, ethane → ethyl, propane → propyl, butane → butyl.',
      'General formula check: for n carbons an alkyl group has 2n + 1 hydrogens. Ethyl: n = 2, so 5 H — C₂H₅–. Correct.',
      'Alkyl groups are building blocks: attach –OH and you get an alcohol (CH₃OH methanol, C₂H₅OH ethanol), attach –COOH and you get an acid (CH₃COOH vinegar acid).',
      'Real world: ethanol C₂H₅OH is in hand sanitiser and drinks; long alkyl chains make soaps and detergents grip grease with their oily carbon tail.',
      'Bigger alkyl group = bigger, oilier molecule: methyl is tiny and water-friendly partners dominate, while a long chain like C₁₇H₃₅– in soap loves oil and hates water.',
    ],
    example:
      'Soap is an alkyl chain with a water-loving head. The long carbon tail (the alkyl part) buries itself in grease, the head stays in water, and together they pull the dirt away when you rinse.',
    mistake:
      'Remember: alkyl (with a y) is the group with a free bond; alkane is the complete molecule. Ethyl C₂H₅– is a group, ethane C₂H₆ is the gas. One hydrogen makes all the difference.',
    visual: 'alkyl',
    visualCaption: 'Alkyl groups growing: methyl, ethyl, propyl, butyl — one carbon more each time, one free bond at the end.',
    keywords: 'alkyl group methyl ethyl propyl butyl CnH2n+1 naming yl alcohol soap chain organic',
  },
  {
    id: 'alkane-series',
    part: 'Chapter 5 · Organic Basics — Methane, Methyl and Alkyl (extra chapter, beyond the book)',
    title: 'Alkanes A to Z — methane to butane and beyond',
    subtitle: 'One family, one general formula',
    definition:
      'Alkanes are saturated hydrocarbons with only single bonds and the general formula CₙH₂ₙ₊₂. Methane, ethane, propane and butane are the first four. They form a homologous series: same general formula, similar reactions, properties changing gradually.',
    points: [
      'Count with the formula: methane CH₄ (n=1), ethane C₂H₆ (n=2), propane C₃H₈ (n=3), butane C₄H₁₀ (n=4), pentane C₅H₁₂ (n=5). Hydrogens are always 2n + 2.',
      'Naming prefixes count carbons: meth- 1, eth- 2, prop- 3, but- 4, pent- 5, hex- 6. Add –ane for the alkane family.',
      'Real world fuels: methane is natural gas, propane and butane are LPG in cylinders and lighters, and petrol is a mixture of longer alkanes (about C₅–C₁₂).',
      'As the chain grows: boiling point rises and the alkane changes from gas (C₁–C₄) to liquid (petrol, kerosene) to waxy solid (paraffin wax, candle).',
      'All alkanes burn in oxygen to give carbon dioxide and water, and all are fairly unreactive otherwise — single bonds are hard to break.',
      'From alkanes to plastic: ethane from natural gas is cracked to ethene, and ethene molecules join into long chains to make poly(ethene) — the plastic of bags and bottles.',
      'Remove one H from any alkane and you get its alkyl group (previous lesson): butane C₄H₁₀ → butyl –C₄H₉.',
    ],
    example:
      'A gas cylinder at home holds LPG — mostly propane C₃H₈ and butane C₄H₁₀ squeezed into liquid. Open the valve and it boils back to gas, ready to burn, exactly like methane but with longer carbon chains.',
    mistake:
      'Remember the limit: alkanes are only one organic family. Alkenes (C=C double bond, e.g. ethene C₂H₄) and alcohols (with –OH) follow different formulas — do not force every carbon compound into CₙH₂ₙ₊₂.',
    visual: 'alkane',
    visualCaption: 'The alkane series in 3D: methane, ethane, propane, butane — the carbon chain grows by one each time. Drag to rotate.',
    keywords: 'alkanes series methane ethane propane butane pentane CnH2n+2 homologous LPG petrol naming prefixes organic',
  },
]
