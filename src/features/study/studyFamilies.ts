import type { CategoryId } from '../../domain/classification'

/**
 * Element families for the Chemistry Study periodic-table chapter (v7.48.0, Study v7.52.0).
 * The 10 families Abuzer circled on the main table, taught inside the
 * existing Chapter 1 lessons — no extra sections. Member lists and counts are
 * NOT hand-written here: the explorer derives them from classify() and the
 * canonical element list, so they always match the dataset (118 total).
 * Simple English, one real example and one safety note per family.
 */
export interface StudyFamily {
  id: CategoryId
  label: string
  /** Expected member count — test-locked against the dataset categories. */
  count: number
  color: string
  where: string
  definition: string
  properties: string[]
  reactivity: string
  uses: string
  safety: string
  example: string
  remember: string
  representative: {
    symbol: string
    name: string
    protons: number
    neutrons: number
    shells: number[]
    note: string
  }
}

export const STUDY_FAMILIES: StudyFamily[] = [
  {
    id: 'alkali-metal',
    label: 'Alkali metals',
    count: 6,
    color: '#ef6a55',
    where: 'Group 1, far left column (hydrogen is not one of them)',
    definition:
      'Alkali metals are the group 1 metals: lithium, sodium, potassium, rubidium, caesium and francium. Each atom has just 1 electron in its outer shell, and it gives that electron away very easily, forming a +1 ion.',
    properties: [
      'Soft metals — sodium and potassium can be cut with a knife.',
      'Low density: lithium, sodium and potassium float on water.',
      'Shiny when freshly cut, but they tarnish in air within seconds.',
      'Low melting points for metals, and they get lower down the group.',
    ],
    reactivity:
      'Very reactive. They react with water to make an alkaline hydroxide and hydrogen gas: 2Na + 2H₂O → 2NaOH + H₂. Reactivity INCREASES down the group — lithium fizzes gently, potassium bursts into lilac flame, caesium explodes.',
    uses:
      'Sodium compounds are everywhere: table salt NaCl, washing soda, soap. Potassium compounds are fertilisers. Lithium is used in rechargeable batteries.',
    safety:
      'Never touch them with wet hands and never drop them in water to "see what happens". They are stored under oil so air and moisture cannot reach them. Francium is also radioactive and extremely rare.',
    example:
      'A pea-sized piece of sodium on water melts into a ball, fizzes around the surface and slowly disappears — it has become sodium hydroxide solution and hydrogen gas.',
    remember:
      'Hydrogen sits at the top of group 1 but is NOT an alkali metal. It is a non-metal gas.',
    representative: {
      symbol: 'Na', name: 'Sodium', protons: 11, neutrons: 12, shells: [2, 8, 1],
      note: 'Sodium 2, 8, 1 — one outer electron, easily given away → Na⁺.',
    },
  },
  {
    id: 'alkaline-earth-metal',
    label: 'Alkaline earth metals',
    count: 6,
    color: '#f0a53c',
    where: 'Group 2, second column from the left',
    definition:
      'Alkaline earth metals are the group 2 metals: beryllium, magnesium, calcium, strontium, barium and radium. Each atom has 2 outer electrons and forms a +2 ion.',
    properties: [
      'Harder, denser and higher-melting than the alkali metals next to them.',
      'Silvery metals that tarnish in air, magnesium fastest of the common ones.',
      'Their compounds are very common in rocks: limestone and chalk are calcium carbonate.',
    ],
    reactivity:
      'Reactive, but less violently than group 1. Reactivity increases down the group: magnesium reacts slowly with cold water but fast with steam, calcium fizzes steadily in cold water, barium reacts quickly. They form alkaline hydroxides, hence the name.',
    uses:
      'Magnesium: light alloys, flares, and the centre of chlorophyll in leaves. Calcium: bones, teeth, cement and lime. Barium sulfate is swallowed for X-ray images of the gut because it is insoluble.',
    safety:
      'Beryllium dust is poisonous to lungs. Soluble barium salts are toxic. Radium is strongly radioactive — it was once painted on watch dials before its danger was understood.',
    example:
      'Calcium in cold water sinks, fizzes steadily and turns the water milky: Ca + 2H₂O → Ca(OH)₂ + H₂. The milkiness is slightly soluble calcium hydroxide.',
    remember:
      'Group 2 = 2 outer electrons = +2 ions. Magnesium is Mg²⁺, calcium is Ca²⁺ — never Mg⁺ or Ca⁺.',
    representative: {
      symbol: 'Ca', name: 'Calcium', protons: 20, neutrons: 20, shells: [2, 8, 8, 2],
      note: 'Calcium 2, 8, 8, 2 — two outer electrons given away → Ca²⁺.',
    },
  },
  {
    id: 'transition-metal',
    label: 'Transition metals',
    count: 38,
    color: '#4f93e6',
    where: 'The big block in the middle, groups 3 to 12',
    definition:
      'Transition metals are the 38 d-block metals in the middle of the table — iron, copper, zinc, silver, gold and their neighbours. Their outer electrons sit in a d-subshell, which gives them special chemistry.',
    properties: [
      'Hard, strong metals with high melting points and high density (mercury is the famous liquid exception).',
      'Good conductors of heat and electricity.',
      'They form coloured compounds: copper sulfate is blue, potassium permanganate is purple.',
      'Many have several oxidation states: iron forms Fe²⁺ and Fe³⁺, copper forms Cu⁺ and Cu²⁺.',
      'They and their compounds make excellent catalysts.',
    ],
    reactivity:
      'Much less reactive than group 1 and 2 metals. Iron rusts slowly, copper does not react with water at all, and gold and platinum hardly react with anything — that is why they stay shiny as jewellery.',
    uses:
      'Iron and steel for buildings and machines, copper for wires and pipes, zinc for galvanising steel against rust, nickel and chromium in stainless steel, silver and gold for jewellery and electronics.',
    safety:
      'Mercury and its compounds are poisonous, and chromium(VI) compounds are toxic and cause cancer. Fine metal powders can catch fire — the same metal in a solid bar is safe to handle.',
    example:
      'Iron is the catalyst in the Haber process that makes ammonia for fertilisers, and copper sulfate solution is the blue liquid used in school electrolysis experiments.',
    remember:
      'Coloured compounds and variable charges are the family signature. If a compound is brightly coloured, a transition metal is usually inside.',
    representative: {
      symbol: 'Fe', name: 'Iron', protons: 26, neutrons: 30, shells: [2, 8, 14, 2],
      note: 'Iron 2, 8, 14, 2 — the third shell keeps filling across the transition block.',
    },
  },
  {
    id: 'post-transition-metal',
    label: 'Post-transition metals',
    count: 12,
    color: '#8da2c4',
    where: 'Right side of the table, under the metalloid staircase',
    definition:
      'Post-transition metals are the p-block metals to the right of the transition block: aluminium, gallium, indium, tin, thallium, lead, bismuth, polonium and the four superheavy elements nihonium to livermorium.',
    properties: [
      'Softer and lower-melting than transition metals — gallium melts in your hand (about 30 °C).',
      'Still metals: they conduct electricity and can be shaped, aluminium very easily.',
      'Aluminium is light and protected by a thin oxide skin, so it does not rust away.',
      'The four heaviest members have only ever been made a few atoms at a time; their properties are predicted, not measured.',
    ],
    reactivity:
      'Moderately reactive. Aluminium looks unreactive only because of its oxide layer — remove it and aluminium reacts fast. Lead and tin react slowly, which is why they were used for pipes and cans.',
    uses:
      'Aluminium: foil, cans, aircraft and window frames. Tin: coating steel food cans and solder. Lead: car batteries and radiation shielding. Bismuth is in some stomach medicines.',
    safety:
      'Lead and thallium are poisonous — lead pipes and lead paint are banned in many places. Polonium is intensely radioactive.',
    example:
      'A drinks can is aluminium: light, strong enough, and it does not rust because a tough layer of aluminium oxide seals the surface.',
    remember:
      'Aluminium is a metal even though it is light and silvery-white. "Light" does not mean non-metal.',
    representative: {
      symbol: 'Al', name: 'Aluminium', protons: 13, neutrons: 14, shells: [2, 8, 3],
      note: 'Aluminium 2, 8, 3 — three outer electrons → Al³⁺.',
    },
  },
  {
    id: 'metalloid',
    label: 'Metalloids',
    count: 6,
    color: '#d6c445',
    where: 'On the staircase line between metals and non-metals',
    definition:
      'Metalloids are the six elements on the staircase: boron, silicon, germanium, arsenic, antimony and tellurium. Their properties are in between metals and non-metals.',
    properties: [
      'They look shiny like metals but are brittle like non-metals.',
      'They conduct electricity a little — and better when hot or lit. These are semiconductors.',
      'Silicon is the second most common element in Earth’s crust, mostly as sand and rock.',
    ],
    reactivity:
      'Mostly unreactive in daily life. Silicon does not react with water or air, which is why sand and glass last for thousands of years. Their oxides are weakly acidic or amphoteric.',
    uses:
      'Silicon: computer chips, solar cells and glass. Germanium: electronics and fibre optics. Boron compounds: borosilicate (heat-proof) glass and detergents. Antimony hardens alloys.',
    safety:
      'Arsenic and its compounds are famous poisons. Pure silicon and glass are safe; the danger is in specific compounds, not the whole family.',
    example:
      'Every phone and computer runs on silicon chips. Pure silicon conducts poorly, but adding tiny amounts of other elements (doping) makes it conduct exactly as engineers want.',
    remember:
      'The staircase is a border, not a wall. Which elements count as metalloids varies a little between books — these six are the most common choice.',
    representative: {
      symbol: 'Si', name: 'Silicon', protons: 14, neutrons: 14, shells: [2, 8, 4],
      note: 'Silicon 2, 8, 4 — four outer electrons, shared in a giant network like diamond.',
    },
  },
  {
    id: 'reactive-nonmetal',
    label: 'Reactive nonmetals',
    count: 7,
    color: '#55c783',
    where: 'Top right of the table, left of the halogens',
    definition:
      'Reactive nonmetals are hydrogen, carbon, nitrogen, oxygen, phosphorus, sulfur and selenium — the non-metals that are neither halogens nor noble gases. They gain or share electrons instead of giving them away.',
    properties: [
      'Mostly gases (H₂, N₂, O₂) or dull, brittle solids (carbon, sulfur, phosphorus).',
      'Poor conductors of electricity — except graphite, a form of carbon.',
      'They form acidic oxides: CO₂, SO₂ and NO₂ all make acids with water.',
      'These seven elements build almost all living things: carbon, hydrogen, oxygen, nitrogen, phosphorus and sulfur are the CHNOPS of life.',
    ],
    reactivity:
      'They react by sharing electrons (covalent bonds) or gaining them. Oxygen supports burning, hydrogen burns, white phosphorus even catches fire in air. Nitrogen is the calm one — its triple bond N≡N is very hard to break.',
    uses:
      'Oxygen for breathing and steel-making, nitrogen for fertilisers and food packaging, carbon as fuel, diamond and graphite, sulfur for sulfuric acid and vulcanising rubber, phosphorus for fertilisers and matches.',
    safety:
      'Hydrogen mixed with air explodes. White phosphorus burns skin badly. Sulfur dioxide and nitrogen dioxide are poisonous gases from burning fuels — they cause acid rain.',
    example:
      'Plants take carbon dioxide from air and water from soil and build glucose: 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂. Almost all food on Earth starts with these non-metals.',
    remember:
      'Non-metal does not mean unimportant or safe. Oxygen, carbon and nitrogen run the whole living world.',
    representative: {
      symbol: 'O', name: 'Oxygen', protons: 8, neutrons: 8, shells: [2, 6],
      note: 'Oxygen 2, 6 — needs 2 more electrons, so it shares or gains two.',
    },
  },
  {
    id: 'halogen',
    label: 'Halogens',
    count: 6,
    color: '#2ab5a5',
    where: 'Group 17, second column from the right',
    definition:
      'Halogens are the group 17 non-metals: fluorine, chlorine, bromine, iodine, astatine and tennessine. Each atom has 7 outer electrons and needs just one more, forming a −1 ion. "Halogen" means salt-maker.',
    properties: [
      'They travel in pairs: F₂, Cl₂, Br₂, I₂ — diatomic molecules.',
      'States change down the group: fluorine and chlorine are gases, bromine is a red-brown liquid, iodine is a dark solid that sublimes to purple vapour.',
      'Coloured and sharp-smelling, unlike most gases.',
    ],
    reactivity:
      'Very reactive non-metals. Reactivity DECREASES down the group — fluorine is the most reactive element of all. A more reactive halogen pushes a less reactive one out of its salt: Cl₂ + 2KI → 2KCl + I₂ (displacement).',
    uses:
      'Chlorine disinfects drinking water and swimming pools and makes bleach and PVC. Fluoride protects teeth. Iodine is an antiseptic and is needed by the thyroid gland in tiny amounts.',
    safety:
      'Chlorine and bromine are poisonous, corrosive gases/liquids — never mix bleach with acid or ammonia cleaners, it releases chlorine gas. Astatine and tennessine are radioactive and almost non-existent in nature.',
    example:
      'Bubble chlorine into potassium iodide solution and it turns brown: chlorine has displaced iodine from its salt, proving chlorine is more reactive than iodine.',
    remember:
      'Halogen reactivity goes DOWN the group, opposite to alkali metals. Fluorine at the top is the strongest.',
    representative: {
      symbol: 'Cl', name: 'Chlorine', protons: 17, neutrons: 18, shells: [2, 8, 7],
      note: 'Chlorine 2, 8, 7 — one electron short of full → Cl⁻.',
    },
  },
  {
    id: 'noble-gas',
    label: 'Noble gases',
    count: 7,
    color: '#a98ae8',
    where: 'Group 18, far right column',
    definition:
      'Noble gases are the group 18 elements: helium, neon, argon, krypton, xenon, radon and oganesson. Their outer shells are already full, so they almost never react. They were once called "inert gases".',
    properties: [
      'Colourless gases that travel as single atoms, not pairs.',
      'Very low boiling points — helium boils at about −269 °C, the lowest of any substance.',
      'They glow in bright colours when electricity passes through them: neon orange-red, argon lilac.',
      'About 1% of air is argon; helium is so light it escapes from Earth into space.',
    ],
    reactivity:
      'Almost none. Helium, neon and argon form no stable compounds in normal conditions. The heavier members can be forced: xenon forms XeF₂ with fluorine. "Noble" means they stay aloof, like nobility refusing to mix.',
    uses:
      'Helium: balloons, airships and cooling MRI scanners. Neon: advertising signs. Argon: filling light bulbs and shielding hot metal during welding. Krypton and xenon: bright lamps and ion thrusters on spacecraft.',
    safety:
      'They are not poisonous, but they can suffocate by pushing oxygen away in closed spaces. Radon is radioactive and can collect in houses built on granite — it is a real indoor health risk. Oganesson exists only a few atoms at a time.',
    example:
      'A neon sign is just a glass tube of neon gas with electricity passing through it. The orange-red glow is neon atoms giving out light energy — no burning, no reaction.',
    remember:
      'Full outer shell = happy atom = no reaction. Noble gases are the proof of the octet idea.',
    representative: {
      symbol: 'Ne', name: 'Neon', protons: 10, neutrons: 10, shells: [2, 8],
      note: 'Neon 2, 8 — outer shell already full, so it does not react.',
    },
  },
  {
    id: 'lanthanoid',
    label: 'Lanthanoids',
    count: 15,
    color: '#f08fbc',
    where: 'The first f-row below the main table, lanthanum to lutetium (57–71)',
    definition:
      'Lanthanoids are the 15 elements from lanthanum to lutetium, drawn in a row below the main table to keep it narrow. They are sometimes called rare-earth metals, though some are not rare at all.',
    properties: [
      'Silvery metals that tarnish in air and are quite soft.',
      'They behave almost identically to each other, mostly forming +3 ions — separating them is famously hard.',
      'Several are strongly magnetic in compounds, and some glow in bright colours under UV light.',
      'Their atoms slowly shrink across the row (lanthanoid contraction).',
    ],
    reactivity:
      'Moderately reactive metals, similar to calcium. They react with water slowly and burn in air when powdered. Because they are so similar, chemists historically struggled to tell them apart.',
    uses:
      'Neodymium makes the strongest permanent magnets (headphones, motors, wind turbines). Europium and terbium give red and green colours in screens and lamps. Cerium sparks in lighter flints and cleans car exhaust in catalytic converters.',
    safety:
      'The metals themselves are only mildly harmful, but fine powders can catch fire, and mining them can release radioactive thorium waste — the real problem is pollution, not the elements.',
    example:
      'The tiny powerful magnet in your earphones is probably neodymium-iron-boron. A lanthanoid is holding it together.',
    remember:
      'They are placed below the table only to save width. In a wide table they sit in period 6, between barium and hafnium.',
    representative: {
      symbol: 'Nd', name: 'Neodymium', protons: 60, neutrons: 82, shells: [2, 8, 18, 22, 8, 2],
      note: 'Neodymium — the inner f-shell fills across this row while the outside stays similar.',
    },
  },
  {
    id: 'actinoid',
    label: 'Actinoids',
    count: 15,
    color: '#c8607f',
    where: 'The second f-row below the main table, actinium to lawrencium (89–103)',
    definition:
      'Actinoids are the 15 elements from actinium to lawrencium, drawn below the lanthanoids. Every one of them is radioactive — their nuclei are unstable and decay.',
    properties: [
      'Dense, silvery metals that tarnish in air; uranium is about 19 times denser than water.',
      'Only thorium and uranium occur in useful amounts in nature. The rest are made in nuclear reactors or particle accelerators.',
      'They release energy as they decay — heat, radiation, and new elements.',
    ],
    reactivity:
      'Chemically they are reactive metals, similar to the lanthanoids. But their nuclear behaviour matters more: uranium-235 can split (fission) in a chain reaction, releasing enormous energy.',
    uses:
      'Uranium is nuclear power station fuel. Thorium is a possible future fuel. Americium-241 is inside most smoke detectors. Plutonium powers some space probes. The rest are research-only.',
    safety:
      'Radiation from actinoids damages living cells, and some are also chemically poisonous. They are handled only by trained people with shielding. This is not a family to experiment with.',
    example:
      'In a nuclear power station, uranium-235 nuclei split into smaller nuclei plus neutrons and energy. The energy boils water, and the steam turns turbines — the same steam idea as a coal station, a different heat source.',
    remember:
      'All actinoids are radioactive, even the natural ones. "Natural" does not mean safe.',
    representative: {
      symbol: 'U', name: 'Uranium', protons: 92, neutrons: 146, shells: [2, 8, 18, 32, 21, 9, 2],
      note: 'Uranium — a huge atom; its nucleus is unstable and slowly decays.',
    },
  },
]
