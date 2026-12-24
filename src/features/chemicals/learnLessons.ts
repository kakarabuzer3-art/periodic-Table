/**
 * Learn lessons for the Acids, Bases & Chemicals section (v7.37.0).
 *
 * One ordered list in simple English. Every lesson has a plain definition,
 * a short explanation, one real example taken from the entries in this
 * section, and an honest limit — where the simple rule stops being exact.
 */

export interface LearnLesson {
  readonly id: string
  readonly title: string
  readonly definition: string
  readonly explanation: string
  /** Entry id in ACID_BASE_CHEMICALS used as the real example. */
  readonly exampleEntryId: string
  readonly exampleText: string
  readonly honestLimit: string
  readonly keywords: string
}

export const LEARN_LESSONS: readonly LearnLesson[] = [
  {
    id: 'atom',
    title: 'What is an atom?',
    definition: 'An atom is the smallest piece of an element that still behaves like that element.',
    explanation:
      'Every atom has a centre (nucleus) with protons and usually neutrons, and electrons moving around it. The number of protons is the atomic number (Z) — it decides which element the atom is. A neutral atom has the same number of electrons as protons.',
    exampleEntryId: 'oxygen',
    exampleText: 'Oxygen gas (O₂) is made of oxygen atoms. Each oxygen atom has Z = 8, so 8 protons and, when neutral, 8 electrons.',
    honestLimit: 'Atoms are not tiny solid balls. The ball pictures in this app are a simple model to help you count and compare.',
    keywords: 'atom proton neutron electron nucleus atomic number z element',
  },
  {
    id: 'shells',
    title: 'Electrons and shells',
    definition: 'Electrons sit in shells (layers) around the nucleus, and each shell can hold only a limited number.',
    explanation:
      'In known elements the shells contain at most 2, 8, 18, 32, 32, 18 and 8 electrons — that is the pattern seen, not the theoretical capacity of outer shells. For the first 20 elements the school pattern is 2, 8, 8. Electrons fill lower-energy places first, so a shell is not always completely full before the next one starts.',
    exampleEntryId: 'sodium-chloride',
    exampleText: 'A sodium atom has shells 2, 8, 1. That single outer electron is why sodium reacts so easily and forms table salt with chlorine.',
    honestLimit: 'Shells are a school model. In real atoms electrons are in orbitals — clouds of probability, not fixed circular paths.',
    keywords: 'shell layer electrons 2 8 18 32 capacity orbital',
  },
  {
    id: 'valence',
    title: 'Outer (valence) electrons',
    definition: 'The electrons in the outermost shell are called valence electrons. They do almost all the chemistry.',
    explanation:
      'Atoms bond by giving, taking or sharing valence electrons. A full outer shell (usually 8 electrons, or 2 for hydrogen and helium) is very stable, so atoms tend towards that arrangement.',
    exampleEntryId: 'methane',
    exampleText: 'Carbon has 4 valence electrons and each hydrogen has 1. In methane (CH₄) carbon shares with four hydrogens, so every atom ends with a full outer shell.',
    honestLimit: 'The "full outer shell" idea (octet rule) works for many simple substances, but transition metals and some compounds break it.',
    keywords: 'valence outer electrons octet full shell stable',
  },
  {
    id: 'compound-mixture',
    title: 'Compound or mixture?',
    definition: 'A compound contains two or more different elements chemically joined in a fixed ratio. A mixture is substances mixed together with no fixed ratio. A single element such as O2 is neither a compound nor a mixture.',
    explanation:
      'A compound has one exact formula, like H₂O or NaCl. A mixture, like petrol or air, contains many substances in changing amounts, so it honestly has no single formula.',
    exampleEntryId: 'glucose',
    exampleText: 'Glucose is a compound: always C₆H₁₂O₆. Petrol is a mixture of many hydrocarbons, so this app shows "Mixture — no single formula" for it.',
    honestLimit: 'Some materials sit in between, for example alloys and polymers. The app labels them as mixtures or classes instead of inventing a formula.',
    keywords: 'compound mixture formula fixed ratio petrol alloy polymer',
  },
  {
    id: 'acid',
    title: 'What is an acid?',
    definition: 'An acid is a substance that can give hydrogen ions (H⁺) to water or to a base.',
    explanation:
      'In water, acids turn blue litmus red; other indicators change to their own acid colour. The more H⁺ ions in the solution, the lower the pH. Acids react with bases, many metals and carbonates.',
    exampleEntryId: 'hydrochloric-acid',
    exampleText: 'Hydrochloric acid (HCl) is present in stomach fluid. Vinegar is a dilute solution of acetic acid, a weak acid. Never taste a chemical to test it.',
    honestLimit: 'This is the school (Arrhenius/Brønsted) definition. A wider definition (Lewis) also counts substances with no hydrogen — see the Lewis acids and bases lesson later in this list.',
    keywords: 'acid hydrogen ion h+ sour proton donor',
  },
  {
    id: 'base-alkali',
    title: 'What is a base? What is an alkali?',
    definition: 'A base is a substance that can accept H⁺ ions or neutralise an acid. An alkali is a base that dissolves in water.',
    explanation:
      'Alkalis make alkaline solutions (pH above 7 at room temperature) and can feel soapy — never test an unknown chemical by touch. Not every base is an alkali: copper oxide is a base but does not dissolve in water, so it is not an alkali.',
    exampleEntryId: 'sodium-hydroxide',
    exampleText: 'Sodium hydroxide (NaOH, caustic soda) dissolves in water, so it is an alkali. It is used to make soap — and it can badly burn skin.',
    honestLimit: '"Base" is used in more than one definition in chemistry. This app follows the school meaning and says so where it matters.',
    keywords: 'base alkali hydroxide dissolve neutralise soapy',
  },
  {
    id: 'ph',
    title: 'The pH scale',
    definition: 'pH measures hydrogen-ion concentration in a water solution: below 7 acidic, about 7 neutral at room temperature, above 7 alkaline.',
    explanation:
      'Each pH step means 10 times the hydrogen-ion concentration: pH 3 has 10 times the H+ concentration of pH 4, and 100 times that of pH 5. That is not the same as acid strength. Pure water at room temperature is about pH 7.',
    exampleEntryId: 'acetic-acid',
    exampleText: 'Vinegar is about pH 2–3, pure water about 7, and a strong sodium hydroxide solution about 13–14.',
    honestLimit: 'pH only makes sense for solutions in water, and the exact value depends on concentration and temperature. That is why cards here give approximate ranges.',
    keywords: 'ph scale acid base neutral 7 logarithmic',
  },
  {
    id: 'neutralisation',
    title: 'Neutralisation',
    definition: 'When an acid reacts with a base or alkali it forms a salt and water; with a carbonate or hydrogencarbonate it also releases carbon dioxide, and some acid–base reactions make no water at all.',
    explanation:
      'With a hydroxide base, H+ from the acid and OH− from the base join to make water, and the remaining ions form a salt. With baking soda there is no OH−: acid + hydrogencarbonate gives a salt, water and CO2. This is how antacid tablets calm excess stomach acid.',
    exampleEntryId: 'sodium-bicarbonate',
    exampleText: 'Baking soda (sodium bicarbonate) neutralises stomach acid and releases carbon dioxide bubbles — the fizz you see.',
    honestLimit: 'Neutralisation does not always give pH exactly 7. The salt formed can itself be slightly acidic or alkaline.',
    keywords: 'neutralisation neutralise salt water antacid reaction',
  },
  {
    id: 'salt',
    title: 'What is a salt?',
    definition: 'A salt is an ionic compound containing cations and anions other than H+ or OH− as the defining ions — table salt is only one of thousands.',
    explanation:
      'Salts form when an acid reacts with a base, a metal or a carbonate. In a solid salt the ions sit in a regular lattice; in water many salts split into free ions, which is why salt water conducts electricity.',
    exampleEntryId: 'sodium-chloride',
    exampleText: 'Table salt (NaCl) is sodium ions (Na⁺) and chloride ions (Cl⁻). Copper sulfate is a blue salt used in farming and labs.',
    honestLimit: 'Not every salt dissolves in water, and not every salt solution is neutral. The name "salt" says nothing about safety.',
    keywords: 'salt ionic lattice ions sodium chloride',
  },
  {
    id: 'oxide',
    title: 'What is an oxide?',
    definition: 'An oxide is a compound in which oxygen is bonded to another element, usually with oxygen in the −2 oxidation state.',
    explanation:
      'Metal oxides are usually basic, non-metal oxides are usually acidic, and a few are amphoteric (they can act both ways). Rust, sand and carbon dioxide are all oxides.',
    exampleEntryId: 'calcium-oxide',
    exampleText: 'Calcium oxide (quicklime, CaO) is a basic oxide used in cement. Carbon dioxide (CO₂) is an acidic oxide — it makes fizzy drinks slightly acidic.',
    honestLimit: 'The metal = basic, non-metal = acidic rule is a useful pattern, not a law. Carbon monoxide (CO) is a neutral oxide.',
    keywords: 'oxide oxygen basic acidic amphoteric rust',
  },
  {
    id: 'ionic-bonding',
    title: 'Ionic bonding — electrons transferred',
    definition: 'In ionic bonding, one atom gives electrons to another, making positive and negative ions that attract each other.',
    explanation:
      'Metals tend to lose valence electrons and non-metals tend to gain them. The opposite charges hold the ions together in a lattice. Ionic compounds usually have high melting points and conduct electricity when molten or dissolved.',
    exampleEntryId: 'sodium-chloride',
    exampleText: 'Sodium gives its 1 outer electron to chlorine: Na⁺ and Cl⁻. That transfer is why table salt forms crystals instead of molecules.',
    honestLimit: 'Real bonds are rarely 100% ionic. There is a sliding scale between ionic and covalent — see the electronegativity lesson.',
    keywords: 'ionic bonding transfer electrons ions lattice metal non-metal',
  },
  {
    id: 'covalent-bonding',
    title: 'Covalent bonding — electrons shared',
    definition: 'In covalent bonding, atoms share pairs of electrons so each atom gets a fuller outer shell.',
    explanation:
      'Each shared pair counts for both atoms. One shared pair is a single bond, two pairs a double bond, three pairs a triple bond. Covalent substances form molecules, like water, methane and glucose.',
    exampleEntryId: 'methane',
    exampleText: 'In methane (CH₄), carbon shares one pair with each of four hydrogens. In oxygen gas (O₂) the two atoms share two pairs — a double bond.',
    honestLimit: 'The shared-pair picture is a model. Real electron clouds spread out, and some molecules need resonance structures to describe them honestly.',
    keywords: 'covalent bonding shared pair single double triple molecule',
  },
  {
    id: 'electronegativity',
    title: 'Electronegativity — who pulls the electrons?',
    definition: 'Electronegativity measures how strongly an atom pulls shared electrons towards itself.',
    explanation:
      'If one atom pulls much harder, the shared pair sits closer to it: that end becomes slightly negative (δ−) and the other slightly positive (δ+). This is a polar covalent bond. A very large difference behaves like ionic bonding.',
    exampleEntryId: 'hydrochloric-acid',
    exampleText: 'Chlorine (3.16) pulls harder than hydrogen (2.20), so in HCl the shared pair sits near chlorine: H is δ+ and Cl is δ−.',
    honestLimit: 'The common school rule (difference above about 1.7 = ionic) is approximate. Hydrogen fluoride has a large difference but is still a polar covalent gas, not an ionic solid.',
    keywords: 'electronegativity pull polar delta partial charge difference',
  },
  {
    id: 'lone-pairs',
    title: 'Lone pairs — electrons not in a bond',
    definition: 'A lone pair is a pair of valence electrons on one atom that is not shared in a bond.',
    explanation:
      'Lone pairs still count in the electron account: the electrons the atom itself contributes to bonds (one per single bond) plus its lone electrons equal its valence electrons. In ammonia nitrogen contributes 3 bond electrons and keeps 2 lone: 3 + 2 = 5. Lone pairs also push bonds apart, which decides molecule shapes, and they are how bases grab H⁺ ions.',
    exampleEntryId: 'ammonia',
    exampleText: 'Nitrogen in ammonia (NH₃) has 5 valence electrons: 3 in bonds to hydrogen and 1 lone pair. That lone pair is what makes ammonia a base.',
    honestLimit: 'In the 3D view here, lone-pair dots are placed schematically. Their count is exact for simple molecules; their exact positions are a model.',
    keywords: 'lone pair non-bonding electrons shape ammonia base',
  },
  {
    id: 'metallic-bonding',
    title: 'Metallic bonding — a sea of electrons',
    definition: 'In a metal, positive metal ions sit in a shared sea of delocalised electrons.',
    explanation:
      'The outer electrons are not tied to one atom; they move through the whole piece of metal. That is why metals conduct electricity and heat, and why they can bend without shattering.',
    exampleEntryId: 'steel',
    exampleText: 'Steel is mostly iron with a little carbon. The electron sea lets it conduct and be shaped, while carbon makes it harder than pure iron.',
    honestLimit: 'Alloys like steel and brass are mixtures of metals, so they have no single formula. The app labels them honestly as such.',
    keywords: 'metallic bonding electron sea delocalised conduct alloy',
  },
  {
    id: 'strong-weak',
    title: 'Strong vs weak, and concentration',
    definition: 'Strong means the acid or base splits into ions almost completely in water. Weak means only a small part splits.',
    explanation:
      'Strength is not the same as concentration. Concentration is how much substance is dissolved in a given volume. A concentrated weak acid can still be dangerous, and a very dilute strong acid can have a mild pH.',
    exampleEntryId: 'sulfuric-acid',
    exampleText: 'Sulfuric acid\'s first proton ionises completely (strong); its second proton ionises only partly. Acetic acid in vinegar is weak. But concentrated acetic acid can still burn skin.',
    honestLimit: 'Strength labels in this app are the standard school classification. Exact splitting depends on concentration and temperature.',
    keywords: 'strong weak acid base concentration dilute ionise dissociate',
  },
  {
    id: 'amphoteric',
    title: 'Amphoteric — can act as acid or base',
    definition: 'An amphoteric substance can react as a base with acids and as an acid with strong bases.',
    explanation:
      'Aluminium hydroxide and zinc oxide are classic examples. Which way they behave depends on what they meet, so a single label of "acid" or "base" would be misleading.',
    exampleEntryId: 'aluminium-hydroxide',
    exampleText: 'Aluminium hydroxide is used in antacids because it neutralises stomach acid, yet it also dissolves in strong sodium hydroxide solution.',
    honestLimit: 'Amphoteric behaviour depends on conditions. The app marks these entries "Amphoteric & special" instead of forcing them into one side.',
    keywords: 'amphoteric both acid base aluminium hydroxide zinc oxide',
  },
  {
    id: 'lewis',
    title: 'Lewis acids and bases — electron pairs',
    definition: 'A Lewis acid accepts a pair of electrons; a Lewis base donates a pair of electrons.',
    explanation:
      'This wider definition covers reactions with no hydrogen at all. Boron trifluoride (BF₃) has an incomplete outer shell, so it eagerly accepts an electron pair from a base like ammonia.',
    exampleEntryId: 'boron-trifluoride',
    exampleText: 'BF₃ is listed with the acids here even though it contains no hydrogen — under the Lewis definition it is an acid because it accepts electron pairs.',
    honestLimit: 'Which definition is "right" depends on the job. School exams usually want the H⁺ definition; later chemistry courses use Lewis.',
    keywords: 'lewis acid base electron pair acceptor donor boron trifluoride',
  },
  {
    id: 'superacid-superbase',
    title: 'Superacids and superbases',
    definition: 'A superacid is stronger than 100% sulfuric acid; a superbase is far stronger than ordinary hydroxide bases.',
    explanation:
      'Fluoroantimonic acid can protonate substances that ordinary acids cannot touch. Superbases such as phosphazenes grab protons extremely strongly (DBU is a strong organic base, often grouped with them) and are used to drive difficult reactions.',
    exampleEntryId: 'fluoroantimonic-acid',
    exampleText: 'Fluoroantimonic acid is kept in special containers because it attacks glass. Its strength is measured on special scales, not the normal pH scale.',
    honestLimit: 'Normal pH numbers do not apply to superacids and superbases. This app honestly leaves their pH blank instead of inventing a number.',
    keywords: 'superacid superbase fluoroantimonic dbu phosphazene extreme',
  },
  {
    id: 'safety',
    title: 'Safety: labels, SDS and honest limits',
    definition: 'A safety data sheet (SDS) is the official document that lists a chemical\'s hazards and safe handling.',
    explanation:
      'Colour, smell and "natural" origin do not tell you if something is safe. Concentration, amount, and how it enters the body matter. Always read the product label, use protection, and never mix cleaners — bleach plus acid releases poisonous chlorine gas.',
    exampleEntryId: 'hydrogen-peroxide',
    exampleText: 'Dilute hydrogen peroxide is sold as a bleach/antiseptic, but it is not recommended for cleaning wounds because it can damage tissue. Concentrated grades can burn skin and are used as a rocket propellant oxidiser. Same chemical, very different danger.',
    honestLimit: 'This app is for learning only and is not an SDS. For real handling, the product label and official safety instructions are the authority.',
    keywords: 'safety sds hazard label bleach mixing danger protection',
  },
]
