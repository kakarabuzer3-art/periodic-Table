/**
 * Learn sections for Acids, Bases & Chemicals (v7.40.0).
 *
 * Abuzer's direction: this Learn area is only about acids, bases and
 * chemicals in real life. Periodic Table structure topics are deliberately
 * not repeated here. Four rich sections (Kakar's structure): point
 * definitions in simple English, a small table where it helps, real
 * examples from the entries in this section, and an honest limit where a
 * simple rule stops being exact.
 */

export interface LearnExample {
  /** Entry id in ACID_BASE_CHEMICALS. */
  readonly entryId: string
  readonly text: string
}

export interface LearnTable {
  readonly caption: string
  readonly columns: readonly string[]
  readonly rows: readonly (readonly string[])[]
}

export interface LearnSectionData {
  readonly id: string
  readonly title: string
  /** One-line definition shown under the title. */
  readonly definition: string
  /** Short point-by-point explanation in simple words. */
  readonly points: readonly string[]
  readonly table?: LearnTable
  readonly examples: readonly LearnExample[]
  readonly honestLimit: string
  readonly keywords: string
}

export const LEARN_SECTIONS: readonly LearnSectionData[] = [
  {
    id: 'acids-bases-ph',
    title: 'Acids, bases and pH',
    definition: 'An acid gives hydrogen ions (H+) in water. A base neutralises an acid, and an alkali is a base that dissolves in water.',
    points: [
      'Acids in daily life: acetic acid in vinegar, citric acid in lemons, lactic acid in yoghurt, hydrochloric acid in stomach fluid.',
      'Sodium hydroxide (NaOH) is a strong base — in water it splits almost completely into Na+ and OH− ions. Strong is not the same as concentrated: a dilute NaOH solution is still a strong base, just with fewer ions in each litre, so its pH is lower.',
      'Bases in daily life: sodium hydroxide for soap, calcium hydroxide for cement and soil, magnesium hydroxide in antacids, ammonia in some cleaners.',
      'Every alkali is a base, but not every base is an alkali: copper oxide neutralises acids yet does not dissolve in water.',
      'Indicators show acid or alkali by colour. Blue litmus turns red in acid; red litmus turns blue in alkali. Universal indicator changes colour across the whole pH scale, so it estimates pH, not only the side.',
      'pH measures a water solution: below 7 acidic, about 7 neutral at room temperature, above 7 alkaline. Each step means 10 times the hydrogen-ion concentration — pH 3 has 10 times the H+ concentration of pH 4.',
      'Strong or weak is about splitting into ions: a strong acid splits almost completely, a weak acid only partly. Concentrated or dilute is about amount dissolved. They are different questions.',
      'Danger follows both together: concentrated acetic acid can burn skin, while a very dilute strong acid can have a mild pH. Vinegar is dilute and weak; both words are needed.',
      'Sulfuric acid warns against simple labels: its first hydrogen ion is given up completely, its second only partly.',
      'At the extreme end, superacids are stronger than 100% sulfuric acid and superbases are far stronger than ordinary hydroxides. They are specialist laboratory chemicals measured on special scales, not stronger household products.',
      'Never taste or touch an unknown chemical to test it. Sour taste and soapy feel are not safe tests.',
    ],
    table: {
      caption: 'Approximate pH of familiar solutions',
      columns: ['Solution', 'Approximate pH', 'Side'],
      rows: [
        ['Stomach fluid', '1–2', 'Acidic'],
        ['Vinegar', '2–3', 'Acidic'],
        ['Clean rain', 'About 5.6', 'Slightly acidic'],
        ['Pure water (room temperature)', 'About 7', 'Neutral'],
        ['Blood', '7.35–7.45', 'Slightly alkaline'],
        ['Soap solution', '9–10', 'Alkaline'],
        ['Concentrated sodium hydroxide solution (about 0.1–1 mol/L)', '13–14', 'Alkaline'],
      ],
    },
    examples: [
      { entryId: 'acetic-acid', text: 'Vinegar is a dilute solution of acetic acid, around pH 2–3. Dilute describes the water amount; weak describes the acid.' },
      { entryId: 'sodium-hydroxide', text: 'Sodium hydroxide (caustic soda) is an alkali: it dissolves in water, makes soap, and can badly burn skin and eyes.' },
      { entryId: 'hydrochloric-acid', text: 'Hydrochloric acid helps your stomach digest food, and stronger grades are sold as cleaners. Concentration changes the danger.' },
      { entryId: 'fluoroantimonic-acid', text: 'Fluoroantimonic acid is a superacid kept in special containers because it attacks glass. Normal pH numbers do not describe it.' },
    ],
    honestLimit: 'pH only makes sense for solutions in water, and exact pH depends on concentration and temperature. That is why cards here give approximate ranges and leave superacid pH blank.',
    keywords: 'acid base alkali ph indicator litmus universal strong weak concentrated dilute superacid superbase vinegar',
  },
  {
    id: 'reactions-you-will-meet',
    title: 'Reactions you will actually meet',
    definition: 'Most acid reactions you meet are neutralisation, acid with a metal, or acid with a carbonate. Each makes a salt.',
    points: [
      'Neutralisation: acid + hydroxide base → salt + water. Example: hydrochloric acid + sodium hydroxide → sodium chloride + water.',
      'Acid + many metals → salt + hydrogen gas. The hydrogen can be tested with a lit splint, which makes a squeaky pop — a teacher demonstration, not a home experiment.',
      'Acid + carbonate → salt + water + carbon dioxide. The fizz is carbon dioxide escaping, as when vinegar meets baking soda or limescale.',
      'Carbon dioxide turns limewater milky. That is the standard test for the gas, for example from limestone reacting with acid.',
      'A salt is not only table salt. Copper sulfate, calcium carbonate and ammonium nitrate are salts with different uses and dangers.',
      'Salt names come from the acid: hydrochloric acid gives chlorides, sulfuric acid gives sulfates, nitric acid gives nitrates, acetic acid gives acetates.',
      'Oxides join the same story: metal oxides are usually basic, non-metal oxides usually acidic, and a few such as aluminium oxide and zinc oxide are amphoteric — they react with both acids and strong bases.',
      'Carbon monoxide is a neutral oxide: neither acidic nor basic, but still a poisonous gas. Neutral never means safe.',
      'Neutralisation is used in antacids, treating acidic soil with lime, treating factory waste, and titration, where exact amounts are measured drop by drop.',
      'The result is not always pH 7. Some salt solutions are slightly acidic or alkaline themselves.',
    ],
    table: {
      caption: 'The three acid reactions and their salts',
      columns: ['Reaction', 'Products', 'Example'],
      rows: [
        ['Acid + hydroxide', 'Salt + water', 'HCl + NaOH → sodium chloride + water'],
        ['Acid + metal', 'Salt + hydrogen', 'HCl + zinc → zinc chloride + hydrogen'],
        ['Acid + carbonate', 'Salt + water + carbon dioxide', 'Vinegar + baking soda → fizz of CO2'],
        ['Hydrochloric acid salts', 'Chlorides', 'Sodium chloride'],
        ['Sulfuric acid salts', 'Sulfates', 'Copper sulfate'],
        ['Nitric acid salts', 'Nitrates', 'Ammonium nitrate fertiliser'],
      ],
    },
    examples: [
      { entryId: 'sodium-bicarbonate', text: 'Baking soda neutralises stomach acid and releases carbon dioxide. The fizz is part of the reaction, not just bubbles.' },
      { entryId: 'sodium-chloride', text: 'Table salt is the salt from hydrochloric acid and sodium hydroxide — one salt among thousands.' },
      { entryId: 'calcium-carbonate', text: 'Calcium carbonate is limestone, chalk and marble. Acid rain slowly dissolves it, and the released carbon dioxide turns limewater milky.' },
      { entryId: 'calcium-oxide', text: 'Calcium oxide (quicklime) is a basic oxide used in cement and on acidic soil. It reacts strongly with water.' },
    ],
    honestLimit: 'Some acid–base reactions make no water at all, for example acid reacting with ammonia. "Salt plus water" is the common case, not a universal law, and metal-oxide rules have real exceptions.',
    keywords: 'neutralisation reaction metal hydrogen carbonate carbon dioxide limewater salt chloride sulfate nitrate oxide amphoteric titration',
  },
  {
    id: 'chemicals-in-real-life',
    title: 'Chemicals in real life',
    definition: 'A pure compound has a fixed formula — the same ratio every time (some solids vary slightly, so treat the formula as the ideal ratio). A mixture contains several substances in changing amounts, so it honestly has no single formula.',
    points: [
      'Glucose is always C6H12O6. Petrol, air, steel, soap and detergent are mixtures, so this app shows "Mixture — no single formula" instead of inventing one.',
      'Reading a formula: each capital letter starts an element symbol, and the small number after it counts how many of that part are present. H2O means two hydrogen parts and one oxygen part; Ca(OH)2 means the OH group appears twice.',
      'Reading a name: the first word usually names the metal or positive part, the second names the family — sodium chloride, copper sulfate, calcium carbonate. Roman numerals such as iron(II) and iron(III) separate different compounds of the same metal.',
      'Concentration tells how much is dissolved. Percent means parts per hundred; mol/L (molarity) means moles of substance in one litre of solution, the unit labs use for exact reactions.',
      'Household acids and bases: vinegar and citric descaler on the acid side; soap, washing soda, ammonia cleaner and drain cleaner on the alkaline side. The job does not tell you the danger — the label does.',
      'Acid rain forms when sulfur dioxide and nitrogen oxides from burning fuels dissolve in rain. It damages limestone buildings, lakes and soil.',
      'Soil pH decides what grows well. Farmers add lime to acidic soil and sulfur-based treatments to alkaline soil, guided by a soil test, not guessing.',
      '"Natural" does not mean safe and "chemical" does not mean dangerous. Water, oxygen and vitamin C are chemicals; some natural substances are poisons.',
      'Salts such as sodium chloride are built from positive and negative ions in a regular pattern; many other chemicals, such as glucose and ethanol, exist as separate molecules.',
    ],
    table: {
      caption: 'Compound or mixture, and how concentration is written',
      columns: ['Material or label', 'Kind or meaning', 'Honest reading'],
      rows: [
        ['Glucose', 'Compound', 'C6H12O6 — always the same'],
        ['Petrol', 'Mixture', 'No single formula'],
        ['Steel', 'Mixture (alloy)', 'No single formula'],
        ['5% acetic acid', 'Concentration by percent', 'About 5 parts acetic acid per 100 parts solution'],
        ['0.1 mol/L HCl', 'Concentration by molarity', '0.1 mole of HCl in each litre of solution'],
      ],
    },
    examples: [
      { entryId: 'glucose', text: 'Glucose has one fixed formula, C6H12O6, whether it comes from grapes or a factory. The small numbers are counts, not decoration.' },
      { entryId: 'petrol', text: 'Petrol is a mixture of many hydrocarbons. Its recipe changes with grade and season, so no single formula is honest.' },
      { entryId: 'bleach', text: 'Household bleach is a solution of sodium hypochlorite. The label concentration matters: stronger is not simply better.' },
      { entryId: 'copper-sulfate', text: 'Copper sulfate is a blue salt used in farming and labs. Its name tells the family — sulfate — and being a salt says nothing about safety.' },
    ],
    honestLimit: 'Alloys, polymers and many products sit between simple categories, and percent labels can mean mass or volume depending on the product. This app labels mixtures honestly and the product label settles the rest.',
    keywords: 'chemical mixture compound formula name concentration mol percent household acid rain soil petrol steel label',
  },
  {
    id: 'safety-honest-limits',
    title: 'Safety and honest limits',
    definition: 'The product label and its safety data sheet (SDS) are the authority for hazards and safe handling. This app is for learning only.',
    points: [
      'Read the label before use: hazards, protection, ventilation, storage and first aid. The front of a bottle is advertising; the back is the safety information.',
      'Never mix cleaners. Bleach + acid releases poisonous chlorine gas; bleach + ammonia releases poisonous chloramine gases.',
      'Diluting acid: always add acid slowly to water, never water to concentrated acid. The mixture heats up, and the wrong order can boil and splash acid.',
      'Store chemicals upright, closed, in original labelled containers, away from children, food, heat and sunlight. Keep acids away from alkalis and bleach away from acids and ammonia.',
      'Never put chemicals in food or drink bottles, and never remove the label. Most serious home accidents start with an unlabelled container.',
      'Eyes: rinse gently with clean running water for at least 15 minutes, remove contact lenses if easy, and get medical help.',
      'Skin: remove contaminated clothing and rinse with plenty of water. Burns from strong acids or alkalis need medical care.',
      'Swallowed: do not make the person vomit unless a medical professional tells you to. Call your local emergency number or poison centre and keep the labelled container to show them.',
      'Spills: keep people and pets away, ventilate if safe, and follow the label. Large or unknown spills are a job for emergency services, not home cleaning.',
      'Honest limits of this section: pH values are approximate ranges, mixtures have no single formula, strength labels are the school classification, and no page here replaces a label, SDS, teacher or medical advice.',
    ],
    examples: [
      { entryId: 'bleach', text: 'Bleach is useful alone and dangerous mixed. Keeping it away from acids and ammonia prevents poisonous chlorine and chloramine gases.' },
      { entryId: 'hydrogen-peroxide', text: 'Hydrogen peroxide is not recommended for cleaning wounds because it can damage tissue, whatever old advice says. Concentrated grades can burn skin.' },
      { entryId: 'sodium-hydroxide', text: 'Sodium hydroxide burns are serious because damage continues while it stays on skin. Rinse long and get medical help.' },
      { entryId: 'sulfuric-acid', text: 'Concentrated sulfuric acid heats violently with water — that is why acid is added slowly to water, never the reverse.' },
    ],
    honestLimit: 'General first-response points cannot replace local emergency advice. Product labels and official safety instructions win over anything written here.',
    keywords: 'safety sds label bleach chlorine mixing dilute acid into water storage first aid eyes skin swallowed emergency honest limits',
  },
]
