export type VisualKind =
  | 'states' | 'atom' | 'isotopes' | 'shells' | 'table' | 'metals' | 'family' | 'ions'
  | 'bonding' | 'formula' | 'equation' | 'ph' | 'mole' | 'solution' | 'electro' | 'organic'

export interface Class9Chapter {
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
 * Learn Chemistry — Class 9 (v7.47.0): step by step, chemistry first, then
 * slowly deeper — atom, electrons, periodic table, bonding and beyond.
 * Simple English for a 9th class student, one real example per chapter,
 * and the common mistake beginners make. No quiz (removed by Abuzer).
 */
export const CLASS9_PARTS = [
  'Part 1 · Chemistry and matter',
  'Part 2 · Inside the atom',
  'Part 3 · The periodic table',
  'Part 4 · Bonding and reactions',
] as const

export const CLASS9_CHAPTERS: Class9Chapter[] = [
  {
    id: 'what-is-chemistry',
    part: 'Part 1 · Chemistry and matter',
    title: 'What is chemistry? Matter and its states',
    subtitle: 'Start here — everything around you',
    definition:
      'Chemistry is the study of matter — what things are made of, how they change, and why. Matter is anything that has mass and takes up space. Almost all matter you meet is a solid, a liquid or a gas.',
    points: [
      'Solid: particles are packed close and only vibrate. Fixed shape and fixed volume. Example: ice, iron nail, salt.',
      'Liquid: particles are close but can slide past each other. Fixed volume, shape of the container. Example: water, oil, milk.',
      'Gas: particles are far apart and move fast in all directions. No fixed shape or volume. Example: air, steam, oxygen.',
      'Heating gives particles more energy: solid melts to liquid, liquid boils to gas. Cooling does the opposite.',
      'A physical change keeps the same substance (ice melting). A chemical change makes a new substance (iron rusting, wood burning).',
    ],
    example:
      'Water shows all three states: ice (solid) melts to water (liquid), then boils to steam (gas). It is still H₂O — only the particle movement changed.',
    mistake:
      'Steam is not smoke and not the white cloud above a kettle. Real steam is an invisible gas; the white cloud is tiny liquid water drops that already condensed.',
    visual: 'states',
    visualCaption: 'Particles in a solid, a liquid and a gas. Press Play to see them move.',
    keywords: 'matter solid liquid gas states melting boiling evaporation condensation physical chemical change',
  },
  {
    id: 'element-compound-mixture',
    part: 'Part 1 · Chemistry and matter',
    title: 'Element, compound or mixture?',
    subtitle: 'Three kinds of substances',
    definition:
      'An element contains only one kind of atom. A compound contains two or more elements chemically joined in a fixed ratio. A mixture contains substances simply mixed, in any ratio, not chemically joined.',
    points: [
      'Element: oxygen O₂, iron Fe, gold Au — cannot be split into simpler substances by chemical means.',
      'Compound: water H₂O, carbon dioxide CO₂ — fixed ratio, new properties, split only by chemical reactions.',
      'Mixture: air, sea water, soil — any ratio, each part keeps its own properties, separated by physical methods.',
      'A compound formula is fixed: water is always H₂O, never H₃O as a stable compound.',
    ],
    example:
      'Hydrogen burns and oxygen helps burning, but water H₂O puts fires out. A compound has completely new properties, unlike a mixture.',
    mistake:
      'Air is not a compound. It is a mixture of nitrogen, oxygen and other gases that can be separated physically.',
    visual: 'states',
    visualCaption: 'Element, compound and mixture particles side by side.',
    keywords: 'element compound mixture substance fixed ratio air sea water',
  },
  {
    id: 'physical-chemical-change',
    part: 'Part 1 · Chemistry and matter',
    title: 'Physical change or chemical change?',
    subtitle: 'Same substance or new substance?',
    definition:
      'In a physical change no new substance is made — melting, dissolving, cutting. In a chemical change a new substance forms, often with colour change, gas, heat or light.',
    points: [
      'Physical: ice melting, salt dissolving, water boiling. Easy to reverse.',
      'Chemical: iron rusting, wood burning, milk turning sour. Hard to reverse.',
      'Signs of chemical change: new colour, bubbles of gas, temperature change, precipitate, light.',
      'Mass is conserved in both — atoms are only rearranged.',
    ],
    example:
      'Melting ice is physical: still H₂O. Burning a candle wick is chemical: wax + oxygen become carbon dioxide and water.',
    mistake:
      'Dissolving looks like disappearing, but it is physical. Evaporate the water and the salt comes back unchanged.',
    visual: 'states',
    visualCaption: 'Particles rearrange: melting keeps the substance, burning makes a new one.',
    keywords: 'physical chemical change melting rusting burning precipitate',
  },
  {
    id: 'separation-methods',
    part: 'Part 1 · Chemistry and matter',
    title: 'Separating mixtures',
    subtitle: 'Filtration, evaporation, distillation',
    definition:
      'Mixtures can be separated by physical methods because each part keeps its own properties. Choose the method by the property that differs: particle size, solubility or boiling point.',
    points: [
      'Filtration: insoluble solid from liquid, like sand from water.',
      'Evaporation and crystallisation: dissolved solid from solution, like salt from sea water.',
      'Simple distillation: pure liquid from solution, like pure water from salt water.',
      'Fractional distillation: liquids with close boiling points, like crude oil fractions.',
      'Chromatography: coloured substances, like ink dyes, by how far they travel.',
    ],
    example:
      'To get pure salt from rock salt: dissolve in water, filter off the sand, then evaporate or crystallise the salt solution.',
    mistake:
      'Distillation does not separate a compound into elements. It only separates mixtures — water stays H₂O.',
    visual: 'solution',
    visualCaption: 'Dissolved particles pass through filter paper; big solid grains stay behind.',
    keywords: 'separation filtration evaporation crystallisation distillation chromatography mixtures',
  },
  {
    id: 'atom',
    part: 'Part 2 · Inside the atom',
    title: 'The atom — proton, neutron, electron',
    subtitle: 'The smallest building block of an element',
    definition:
      'An atom is the smallest part of an element that still behaves like that element. In the centre is the nucleus, made of protons and neutrons. Tiny electrons move around the nucleus in shells.',
    points: [
      'Proton: positive charge (+1), mass about 1 unit. It lives in the nucleus.',
      'Neutron: no charge (0), mass about 1 unit. It also lives in the nucleus.',
      'Electron: negative charge (−1), almost no mass (about 1/1836 of a proton). It moves around the nucleus.',
      'A neutral atom has equal protons and electrons, so + and − cancel: total charge zero.',
      'Almost all the mass of an atom is in the nucleus, but almost all its size is the electron space around it.',
    ],
    example:
      'A carbon atom has 6 protons, usually 6 neutrons and 6 electrons. The 6 protons are what make it carbon — change the proton number and it becomes a different element.',
    mistake:
      'Electrons do not travel in fixed circles like planets. The shell picture is a simple school model; real electrons form a cloud of where they are likely to be.',
    visual: 'atom',
    visualCaption: 'Carbon atom: 6 protons and 6 neutrons in the nucleus, 6 electrons in shells. Drag to turn it, press Play to move the electrons.',
    keywords: 'atom proton neutron electron nucleus charge mass element carbon',
  },
  {
    id: 'proton-neutron-electron',
    part: 'Part 2 · Inside the atom',
    title: 'Proton, neutron, electron — charges and masses',
    subtitle: 'The three particles compared',
    definition:
      'Protons are positive and heavy, neutrons are neutral and heavy, electrons are negative and almost massless. Protons and neutrons sit in the nucleus; electrons move in shells around it.',
    points: [
      'Proton: charge +1, relative mass 1, in the nucleus.',
      'Neutron: charge 0, relative mass 1, in the nucleus.',
      'Electron: charge −1, relative mass about 1/1836, in shells.',
      'Neutral atom: protons = electrons, so charges cancel.',
      'Ions form when electrons are gained or lost — protons never change in chemistry.',
    ],
    example:
      'Helium: 2 protons, 2 neutrons, 2 electrons. Charge: +2 −2 = 0, neutral. Mass is almost all in the nucleus: about 4 units.',
    mistake:
      'Electrons are not weightless, just very light. In school calculations we take their mass as zero.',
    visual: 'atom',
    visualCaption: 'Nucleus in the centre, electrons in shells around it. Drag to turn, Play to move.',
    keywords: 'proton neutron electron charge relative mass nucleus shells',
  },
  {
    id: 'atomic-number-mass-isotopes',
    part: 'Part 2 · Inside the atom',
    title: 'Atomic number, mass number and isotopes',
    subtitle: 'How we count the particles',
    definition:
      'Atomic number (Z) is the number of protons. It decides which element it is. Mass number (A) is protons + neutrons. Isotopes are atoms of the same element with different numbers of neutrons.',
    points: [
      'Atomic number Z = number of protons. In a neutral atom, electrons = protons too.',
      'Mass number A = protons + neutrons. So neutrons = A − Z.',
      'Isotopes: same Z (same element, same chemistry), different A (different mass).',
      'Example: carbon-12 has 6 neutrons, carbon-14 has 8 neutrons. Both are carbon.',
      'Relative atomic mass on the table is an average of the isotopes, which is why chlorine is about 35.5, not a whole number.',
    ],
    example:
      'Sodium is written ²³₁₁Na: Z = 11 protons (and 11 electrons), A = 23, so neutrons = 23 − 11 = 12.',
    mistake:
      'Mass number is not the mass written on the periodic table. Mass number is a whole-number count for one isotope; the table value is a weighted average.',
    visual: 'isotopes',
    visualCaption: 'Carbon-12 and carbon-14: same 6 protons, different neutrons.',
    keywords: 'atomic number mass number isotopes protons neutrons carbon-14 relative atomic mass',
  },
  {
    id: 'electron-shells',
    part: 'Part 2 · Inside the atom',
    title: 'Electron shells and configuration',
    subtitle: 'Where the electrons sit',
    definition:
      'Electrons sit in shells (energy levels) around the nucleus. The first shell holds up to 2 electrons, the second up to 8, and the third up to 8 in the simple school model for the first 20 elements.',
    points: [
      'Fill the lowest shell first: 2, then 8, then 8 (school model up to calcium, Z = 20).',
      'Configuration is written shell by shell: sodium (11 electrons) is 2, 8, 1.',
      'The outer shell electrons are called valence electrons. They decide how the atom reacts.',
      'Atoms react to get a full outer shell — usually 8 electrons (the octet rule), or 2 for hydrogen and helium.',
      'Noble gases already have full outer shells, so they hardly react at all.',
    ],
    example:
      'Chlorine has 17 electrons: 2, 8, 7. It needs just 1 more electron for a full outer shell, which is why chlorine is so reactive.',
    mistake:
      'The 2, 8, 8 rule is only the school shortcut. Deeper shells can hold more (2n²: 2, 8, 18, 32), but for Class 9 elements the simple filling works.',
    visual: 'shells',
    visualCaption: 'Sodium 2, 8, 1 and chlorine 2, 8, 7 — count the outer electrons.',
    keywords: 'electron shells configuration valence octet 2 8 8 outer shell noble gas',
  },
  {
    id: 'ions-valence',
    part: 'Part 2 · Inside the atom',
    title: 'Ions and valence',
    subtitle: 'When atoms gain or lose electrons',
    definition:
      'An ion is an atom (or group of atoms) with a charge, formed when electrons are lost or gained. Valence (valency) is the combining power of an atom — how many electrons it loses, gains or shares.',
    points: [
      'Lose electrons → positive ion (cation). Sodium loses 1: Na → Na⁺ + e⁻.',
      'Gain electrons → negative ion (anion). Chlorine gains 1: Cl + e⁻ → Cl⁻.',
      'The charge number equals electrons lost or gained: Mg²⁺ lost 2, O²⁻ gained 2.',
      'Common ions to learn: Na⁺, K⁺, Ca²⁺, Mg²⁺, Al³⁺, Cl⁻, O²⁻, OH⁻, NO₃⁻, SO₄²⁻, CO₃²⁻, NH₄⁺.',
      'Valency from the group: group 1 → 1, group 2 → 2, group 13 → 3, group 16 → 2, group 17 → 1.',
    ],
    example:
      'Magnesium (2, 8, 2) loses its 2 outer electrons to become Mg²⁺ (2, 8) — a full outer shell. Oxygen (2, 6) gains 2 to become O²⁻ (2, 8). Together they make MgO.',
    mistake:
      'An ion still has the same protons. Only electrons change. Na and Na⁺ are both sodium because both have 11 protons.',
    visual: 'ions',
    visualCaption: 'Sodium gives 1 electron to chlorine: Na⁺ and Cl⁻ are formed.',
    keywords: 'ions cation anion valence valency charge gain lose electrons',
  },
  {
    id: 'isotopes',
    part: 'Part 2 · Inside the atom',
    title: 'Isotopes — same element, different mass',
    subtitle: 'Same protons, different neutrons',
    definition:
      'Isotopes are atoms of the same element with the same number of protons but different numbers of neutrons. They react in almost the same way, but their masses differ.',
    points: [
      'Carbon-12: 6 protons, 6 neutrons. Carbon-14: 6 protons, 8 neutrons.',
      'Chlorine-35 and chlorine-37 explain the table mass of about 35.5.',
      'Some isotopes are radioactive: carbon-14 is used to date old wood and bones.',
      'Chemistry depends on electrons, so isotopes behave almost identically in reactions.',
    ],
    example:
      'Hydrogen has three isotopes: protium (0 neutrons), deuterium (1 neutron, in heavy water) and tritium (2 neutrons, radioactive).',
    mistake:
      'Isotopes are not different elements. Same proton number always means same element.',
    visual: 'isotopes',
    visualCaption: 'Carbon-12 and carbon-14: same 6 protons, different neutrons.',
    keywords: 'isotopes carbon-14 chlorine-35 radioactive neutrons dating',
  },
  {
    id: 'periodic-table',
    part: 'Part 3 · The periodic table',
    title: 'The periodic table — groups, periods, families',
    subtitle: 'A map of all 118 elements',
    definition:
      'The periodic table arranges elements by atomic number. Columns are groups (elements with the same outer electrons, so similar behaviour). Rows are periods (the number of electron shells).',
    points: [
      'Group = vertical column. Same group means same number of valence electrons and similar reactions.',
      'Period = horizontal row. Same period means the same number of electron shells.',
      'Group 1: alkali metals (Li, Na, K) — very reactive, 1 outer electron.',
      'Group 17: halogens (F, Cl, Br) — reactive non-metals, 7 outer electrons.',
      'Group 18: noble gases (He, Ne, Ar) — full outer shells, almost no reactions.',
      'The table has 10 families in all: alkali metals, alkaline earth metals, transition metals, post-transition metals, metalloids, reactive nonmetals, halogens, noble gases, lanthanoids and actinoids. Explore each family below.',
      'Exam line: hydrogen sits in group 1 but is NOT an alkali metal. The lanthanoid and actinoid rows are drawn below only to keep the table narrow.',
      'Moving across a period, properties change gradually; the pattern repeats each period — that is why it is called periodic.',
    ],
    example:
      'Sodium (group 1, period 3) is 2, 8, 1. Potassium (group 1, period 4) is 2, 8, 8, 1. Same outer electron, so both react violently with water.',
    mistake:
      'Group number is not the number of shells — that is the period. Group tells outer electrons; period tells shells.',
    visual: 'table',
    visualCaption: 'A small map of the table: groups go down, periods go across.',
    keywords: 'periodic table groups periods families alkali alkaline earth transition post-transition metalloids reactive nonmetals halogens noble gases lanthanoids actinoids columns rows',
  },
  {
    id: 'read-element-box',
    part: 'Part 3 · The periodic table',
    title: 'How to read an element box',
    subtitle: 'Symbol, number and mass',
    definition:
      'Each box on the table tells you the symbol, atomic number and relative atomic mass. From the atomic number you can work out protons, electrons, shells and group behaviour.',
    points: [
      'Big letters: symbol. One capital, sometimes one small letter: Na, Cl, Fe.',
      'Small whole number: atomic number Z = protons = electrons in a neutral atom.',
      'Decimal number: relative atomic mass, the isotope average.',
      'Position: group tells valence electrons, period tells shells.',
      'Example box Na, 11, 23.0: 11 protons, 11 electrons, shells 2,8,1, group 1, period 3.',
    ],
    example:
      'Find chlorine: Cl, 17, 35.5. So 17 protons, 17 electrons, shells 2,8,7 — group 17, period 3, needs 1 electron.',
    mistake:
      'The symbol does not always match the English name: Na is sodium (natrium), Fe is iron (ferrum), K is potassium (kalium).',
    visual: 'table',
    visualCaption: 'One element box, labelled piece by piece.',
    keywords: 'element box symbol atomic number relative atomic mass read sodium chlorine',
  },
  {
    id: 'metals-nonmetals',
    part: 'Part 3 · The periodic table',
    title: 'Metals, non-metals and metalloids',
    subtitle: 'Three kinds of elements',
    definition:
      'Most elements are metals (left and centre of the table). Non-metals are on the right. A few elements on the staircase line, like silicon, are metalloids with properties in between.',
    points: [
      'Metals: shiny, conduct heat and electricity, bend without breaking (malleable and ductile), usually high melting points.',
      'Non-metals: dull, poor conductors (except graphite), brittle when solid, often gases or low-melting solids.',
      'Metalloids (B, Si, Ge, As, Sb, Te): semi-conductors — silicon is the heart of computer chips.',
      'Metal oxides are usually basic; non-metal oxides are usually acidic.',
      'Metals tend to lose electrons in reactions; non-metals tend to gain or share them.',
      'The 10 families split this way: alkali, alkaline earth, transition, post-transition, lanthanoid and actinoid families are metals; reactive nonmetals, halogens and noble gases are non-metals; metalloids sit between. Explore each family below.',
    ],
    example:
      'Copper wire carries electricity because copper is a metal. The plastic coating does not, because it is made of non-metal compounds — that is why the wire is safe to touch.',
    mistake:
      'Mercury is a metal even though it is liquid at room temperature, and graphite (carbon) conducts electricity even though carbon is a non-metal. Rules have exceptions.',
    visual: 'metals',
    visualCaption: 'Metals on the left, metalloids on the staircase, non-metals on the right.',
    keywords: 'metals non-metals metalloids conductor malleable ductile silicon staircase',
  },
  {
    id: 'bonding',
    part: 'Part 4 · Bonding and reactions',
    title: 'Ionic bonding — giving and taking electrons',
    subtitle: 'Metal gives, non-metal takes',
    definition:
      'A chemical bond is a force holding atoms together. In ionic bonding electrons are transferred. In covalent bonding electrons are shared. In metallic bonding, metal atoms sit in a sea of moving electrons.',
    points: [
      'Ionic: metal gives electrons to non-metal. Opposite charges attract in a giant lattice. Example: NaCl, MgO.',
      'Ionic compounds: high melting points, conduct electricity only when molten or dissolved (ions can move).',
      'Covalent: non-metals share pairs of electrons. Example: H₂O, CO₂, CH₄. Each shared pair is one bond.',
      'Simple covalent molecules: low melting/boiling points, do not conduct electricity (no ions, no free electrons).',
      'Metallic: positive metal ions in a sea of delocalised electrons. This explains conductivity and bending without breaking.',
      'Double bond = 2 shared pairs (O=O), triple bond = 3 shared pairs (N≡N).',
    ],
    example:
      'In water, oxygen shares one pair with each hydrogen. Oxygen gets a full outer shell (8 around it), each hydrogen gets 2 — everyone is stable, nothing was transferred.',
    mistake:
      'Ionic compounds do not contain molecules. Solid NaCl is a giant lattice of Na⁺ and Cl⁻ ions — there is no single "NaCl molecule" in the salt crystal.',
    visual: 'bonding',
    visualCaption: 'Left: ionic transfer Na → Cl. Right: covalent sharing in water. Drag to turn.',
    keywords: 'bonding ionic covalent metallic transfer sharing lattice delocalised electrons',
  },
  {
    id: 'covalent-metallic-bonding',
    part: 'Part 4 · Bonding and reactions',
    title: 'Covalent and metallic bonding',
    subtitle: 'Sharing electrons, and the electron sea',
    definition:
      'In covalent bonding non-metal atoms share pairs of electrons. In metallic bonding, positive metal ions sit in a sea of moving electrons that hold the metal together.',
    points: [
      'Single bond = 1 shared pair, double = 2 pairs, triple = 3 pairs.',
      'Water H₂O and methane CH₄ are simple covalent molecules: low boiling points, no conduction.',
      'Giant covalent: diamond and graphite — very high melting points. Graphite conducts, diamond does not.',
      'Metallic bonding explains why metals conduct and bend instead of shattering.',
    ],
    example:
      'In methane, carbon shares one pair with each of 4 hydrogens. Carbon has 8 electrons around it, each hydrogen has 2.',
    mistake:
      'Sharing does not mean each atom owns the pair. The shared electrons are attracted to both nuclei at once.',
    visual: 'bonding',
    visualCaption: 'Covalent sharing in water, and the metallic electron sea. Drag to turn.',
    keywords: 'covalent metallic sharing pairs diamond graphite delocalised sea',
  },
  {
    id: 'formulas-valency',
    part: 'Part 4 · Bonding and reactions',
    title: 'Writing formulas with valency',
    subtitle: 'From names to symbols',
    definition:
      'A chemical formula shows which elements are in a compound and how many atoms of each. Use valency (or ion charges) so the total positive and negative charges cancel to zero.',
    points: [
      'Write the metal (or positive ion) first, then the non-metal.',
      'Swap the valency numbers down as subscripts: Ca (2) and Cl (1) → CaCl₂.',
      'Cancel down if both numbers divide: Mg (2) and O (2) → MgO, not Mg₂O₂.',
      'For groups of atoms use brackets: Ca(OH)₂ means one Ca²⁺ and two OH⁻ groups.',
      'Subscript numbers count atoms: H₂SO₄ has 2 H, 1 S and 4 O atoms.',
      'Learn the common compound ions: OH⁻, NO₃⁻, SO₄²⁻, CO₃²⁻, NH₄⁺, PO₄³⁻.',
    ],
    example:
      'Aluminium sulfate: Al³⁺ and SO₄²⁻. Swap charges: Al₂(SO₄)₃. Check: 2 × (+3) = +6 and 3 × (−2) = −6. Balanced.',
    mistake:
      'Never change a subscript to balance an equation or a formula — CaCl₂ is calcium chloride, CaCl would be a different (wrong) substance.',
    visual: 'formula',
    visualCaption: 'Swap the charges down: Ca²⁺ + Cl⁻ becomes CaCl₂.',
    keywords: 'formula valency subscript brackets charges compound ions writing',
  },
  {
    id: 'equations-balancing',
    part: 'Part 4 · Bonding and reactions',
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
    id: 'acids-bases-salts',
    part: 'Part 4 · Bonding and reactions',
    title: 'Acids, bases, salts and pH',
    subtitle: 'The chemistry of sour and soapy',
    definition:
      'Acids produce H⁺ ions in water and have pH below 7. Bases neutralise acids; soluble bases are alkalis and produce OH⁻ ions, pH above 7. pH 7 is neutral. Acid + base → salt + water.',
    points: [
      'pH scale runs 0–14. Lower is more acidic, higher is more alkaline. Each step is 10× more H⁺.',
      'Common acids: hydrochloric HCl, sulfuric H₂SO₄, nitric HNO₃, ethanoic (vinegar).',
      'Common alkalis: sodium hydroxide NaOH, potassium hydroxide KOH, calcium hydroxide Ca(OH)₂, ammonia NH₃.',
      'Neutralisation: HCl + NaOH → NaCl + H₂O. The salt takes its name from the acid: chloride, sulfate, nitrate.',
      'Acid + metal → salt + hydrogen. Acid + carbonate → salt + water + carbon dioxide.',
      'Indicators change colour: litmus red in acid, blue in alkali; universal indicator shows the full pH range.',
      'Strong vs weak is about how fully the acid ionises; concentrated vs dilute is about how much is dissolved. They are different ideas.',
    ],
    example:
      'Stomach acid is about pH 1–2. An antacid tablet (a base) neutralises some of it, bringing the pH up towards 7 and easing the burning feeling.',
    mistake:
      'Never taste a chemical to test if it is an acid. And "weak acid" does not mean safe — concentrated ethanoic acid still burns skin.',
    visual: 'ph',
    visualCaption: 'The pH scale: acid on the left, neutral in the middle, alkali on the right.',
    keywords: 'acids bases alkalis salts ph neutralisation indicators litmus strong weak',
  },
  {
    id: 'moles',
    part: 'Part 4 · Bonding and reactions',
    title: 'The mole — counting atoms by weighing',
    subtitle: 'A chemist’s dozen',
    definition:
      'One mole of a substance contains 6.02 × 10²³ particles (Avogadro’s number). The mass of one mole in grams equals the relative formula mass. Moles = mass ÷ molar mass.',
    points: [
      'Relative formula mass (Mr): add up the relative atomic masses in the formula. H₂O: 2×1 + 16 = 18.',
      'Molar mass = Mr in grams per mole. One mole of water weighs 18 g.',
      'Moles = mass (g) ÷ molar mass (g/mol).',
      'Mass = moles × molar mass. Number of particles = moles × 6.02 × 10²³.',
      'One mole of any gas occupies about 24 dm³ at room temperature and pressure.',
    ],
    example:
      'How many moles in 36 g of water? Molar mass is 18 g/mol, so moles = 36 ÷ 18 = 2 mol — about 1.2 × 10²⁴ molecules.',
    mistake:
      'A mole is a count, not a mass. One mole of hydrogen atoms (1 g) and one mole of lead atoms (207 g) contain the same number of atoms.',
    visual: 'mole',
    visualCaption: '18 g of water and 44 g of carbon dioxide — both are exactly one mole.',
    keywords: 'mole avogadro molar mass relative formula mass particles grams',
  },
  {
    id: 'solutions-concentration',
    part: 'Part 4 · Bonding and reactions',
    title: 'Solutions and concentration',
    subtitle: 'Dissolving things in water',
    definition:
      'A solution forms when a solute dissolves in a solvent. The substance that dissolves is the solute, the liquid is the solvent, and together they make the solution. Concentration says how much solute is in a given volume.',
    points: [
      'Solute + solvent = solution. In salt water: salt is solute, water is solvent.',
      'Concentration (mol/dm³) = moles of solute ÷ volume of solution in dm³.',
      'Concentration can also be in g/dm³ = mass of solute ÷ volume.',
      'Saturated solution: no more solute can dissolve at that temperature.',
      'Solubility usually rises with temperature for solids, but falls for gases — warm soda goes flat faster.',
      'Crystallisation: evaporate some solvent, cool, and pure crystals form. Filtration separates insoluble solids; distillation separates liquids by boiling point.',
    ],
    example:
      'Dissolve 0.5 mol of NaCl and make the volume up to 1 dm³: concentration = 0.5 ÷ 1 = 0.5 mol/dm³.',
    mistake:
      'Volume must be in dm³ (litres), not cm³. Divide cm³ by 1000 first — forgetting this is the most common concentration error.',
    visual: 'solution',
    visualCaption: 'Solute particles spread evenly through the solvent.',
    keywords: 'solution solute solvent concentration saturated solubility crystallisation filtration distillation',
  },
  {
    id: 'electrochemistry',
    part: 'Part 4 · Bonding and reactions',
    title: 'Electrochemistry basics',
    subtitle: 'Electricity and chemical change',
    definition:
      'Electrolysis uses electricity to break down an ionic compound when it is molten or dissolved. Positive ions move to the negative electrode (cathode); negative ions move to the positive electrode (anode).',
    points: [
      'Electrolyte: the molten or dissolved ionic compound that conducts. Electrodes carry the current in and out.',
      'Cathode is negative: cations (positive ions) go there and gain electrons (reduction).',
      'Anode is positive: anions (negative ions) go there and lose electrons (oxidation).',
      'Memory trick: OIL RIG — Oxidation Is Loss, Reduction Is Gain (of electrons).',
      'Molten lead bromide: Pb²⁺ + 2e⁻ → Pb at the cathode; 2Br⁻ → Br₂ + 2e⁻ at the anode.',
      'Solid ionic compounds cannot be electrolysed — the ions are locked in the lattice and cannot move.',
    ],
    example:
      'Electrolysis of molten sodium chloride gives sodium metal at the cathode and chlorine gas at the anode — two useful but dangerous substances from common salt.',
    mistake:
      'Ions move, electrons do not swim through the liquid. Electrons travel in the wires; ions carry the charge through the electrolyte.',
    visual: 'electro',
    visualCaption: 'Cations to the cathode (−), anions to the anode (+).',
    keywords: 'electrochemistry electrolysis cathode anode cation anion oxidation reduction electrolyte',
  },
  {
    id: 'organic-intro',
    part: 'Part 4 · Bonding and reactions',
    title: 'Organic chemistry intro — hydrocarbons',
    subtitle: 'The chemistry of carbon',
    definition:
      'Organic chemistry is the study of carbon compounds. Hydrocarbons contain only carbon and hydrogen. Alkanes have only single bonds (general formula CₙH₂ₙ₊₂); alkenes have a C=C double bond (CₙH₂ₙ).',
    points: [
      'Carbon forms 4 bonds, so it can build long chains, branches and rings — millions of compounds.',
      'Alkanes: methane CH₄, ethane C₂H₆, propane C₃H₈, butane C₄H₁₀. Saturated — no double bonds.',
      'Alkenes: ethene C₂H₄, propene C₃H₆. Unsaturated — the C=C double bond makes them more reactive.',
      'Complete combustion of hydrocarbons gives carbon dioxide and water: CH₄ + 2O₂ → CO₂ + 2H₂O.',
      'Incomplete combustion (not enough oxygen) gives carbon monoxide, a poisonous gas, and soot.',
      'Crude oil is a mixture of hydrocarbons, separated by fractional distillation into petrol, diesel, kerosene and more.',
    ],
    example:
      'The gas in a home stove is mostly methane, CH₄. It burns with a blue flame when oxygen is plenty — complete combustion to CO₂ and water.',
    mistake:
      'Organic does not mean natural or chemical-free. Petrol, plastics and medicines are organic chemicals, and many natural substances are poisonous.',
    visual: 'organic',
    visualCaption: 'Methane CH₄ (alkane) and ethene C₂H₄ (alkene, C=C double bond). Drag to turn.',
    keywords: 'organic hydrocarbons alkanes alkenes methane combustion crude oil fractional distillation',
  },
]
