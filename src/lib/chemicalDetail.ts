/**
 * Detail helpers for Acids, Bases & Chemicals cards (v7.32.0):
 * element composition from the formula, approximate pH position, and a
 * plain strength word. Everything here is derived honestly:
 * - Composition is exact atom counting from the written formula; mass %
 *   uses the dataset's CIAAW 2024 atomic weights (copied below for the
 *   44 elements that appear in this section, so the lazy chunk stays light).
 * - pH position is parsed from the entry's own approximate pH text and is
 *   always shown as an approximate range with its condition — never exact.
 * - Strength is normalised from the entry's type label / pH range.
 */

export interface ElementInfo {
  readonly name: string
  readonly weight: number
  /** CPK-style colour for the schematic 3D atom model. */
  readonly color: string
  /** Relative ball size (approx. atomic radius scale, H = 0.55). */
  readonly radius: number
}

export const ELEMENT_INFO: Record<string, ElementInfo> = {
  H: { name: 'Hydrogen', weight: 1.008, color: '#f8fafc', radius: 0.55 },
  He: { name: 'Helium', weight: 4.002602, color: '#fbcfe8', radius: 0.7 },
  Li: { name: 'Lithium', weight: 6.94, color: '#c084fc', radius: 1.1 },
  Be: { name: 'Beryllium', weight: 9.0121831, color: '#4ade80', radius: 0.95 },
  B: { name: 'Boron', weight: 10.81, color: '#f9a8d4', radius: 0.85 },
  C: { name: 'Carbon', weight: 12.011, color: '#475569', radius: 0.85 },
  N: { name: 'Nitrogen', weight: 14.007, color: '#3b82f6', radius: 0.8 },
  O: { name: 'Oxygen', weight: 15.999, color: '#ef4444', radius: 0.8 },
  F: { name: 'Fluorine', weight: 18.998403162, color: '#86efac', radius: 0.75 },
  Ne: { name: 'Neon', weight: 20.1797, color: '#fda4af', radius: 0.75 },
  Na: { name: 'Sodium', weight: 22.98976928, color: '#a78bfa', radius: 1.25 },
  Mg: { name: 'Magnesium', weight: 24.305, color: '#22c55e', radius: 1.15 },
  Al: { name: 'Aluminium', weight: 26.9815384, color: '#cbd5e1', radius: 1.1 },
  Si: { name: 'Silicon', weight: 28.085, color: '#d6b48c', radius: 1.05 },
  P: { name: 'Phosphorus', weight: 30.973761998, color: '#fb923c', radius: 1.0 },
  S: { name: 'Sulfur', weight: 32.06, color: '#facc15', radius: 1.0 },
  Cl: { name: 'Chlorine', weight: 35.45, color: '#4ade80', radius: 0.95 },
  Ar: { name: 'Argon', weight: 39.95, color: '#93c5fd', radius: 0.9 },
  K: { name: 'Potassium', weight: 39.0983, color: '#c084fc', radius: 1.35 },
  Ca: { name: 'Calcium', weight: 40.078, color: '#a3a380', radius: 1.3 },
  Ti: { name: 'Titanium', weight: 47.867, color: '#bfc7ce', radius: 1.15 },
  Cr: { name: 'Chromium', weight: 51.9961, color: '#9db8c4', radius: 1.1 },
  Mn: { name: 'Manganese', weight: 54.938043, color: '#b8a6c9', radius: 1.1 },
  Fe: { name: 'Iron', weight: 55.845, color: '#e08a5a', radius: 1.1 },
  Co: { name: 'Cobalt', weight: 58.933194, color: '#f2a0b5', radius: 1.05 },
  Ni: { name: 'Nickel', weight: 58.6934, color: '#8fd0a8', radius: 1.05 },
  Cu: { name: 'Copper', weight: 63.546, color: '#e07b39', radius: 1.1 },
  Zn: { name: 'Zinc', weight: 65.38, color: '#a8b8d8', radius: 1.1 },
  As: { name: 'Arsenic', weight: 74.921595, color: '#b39ddb', radius: 1.05 },
  Se: { name: 'Selenium', weight: 78.971, color: '#ffb74d', radius: 1.05 },
  Br: { name: 'Bromine', weight: 79.904, color: '#a52a2a', radius: 1.05 },
  Rb: { name: 'Rubidium', weight: 85.4678, color: '#d8b4fe', radius: 1.45 },
  Sr: { name: 'Strontium', weight: 87.62, color: '#a7f3a0', radius: 1.4 },
  Ag: { name: 'Silver', weight: 107.8682, color: '#e5e7eb', radius: 1.2 },
  Sn: { name: 'Tin', weight: 118.71, color: '#c9ced6', radius: 1.25 },
  Sb: { name: 'Antimony', weight: 121.76, color: '#b8c4c4', radius: 1.2 },
  Te: { name: 'Tellurium', weight: 127.6, color: '#d2a679', radius: 1.2 },
  I: { name: 'Iodine', weight: 126.90447, color: '#7c3aed', radius: 1.2 },
  Cs: { name: 'Caesium', weight: 132.90545196, color: '#e9d5ff', radius: 1.55 },
  Ba: { name: 'Barium', weight: 137.327, color: '#86c98a', radius: 1.5 },
  W: { name: 'Tungsten', weight: 183.84, color: '#9db4c8', radius: 1.25 },
  Hg: { name: 'Mercury', weight: 200.592, color: '#c7d2e0', radius: 1.3 },
  Tl: { name: 'Thallium', weight: 204.38, color: '#a89bb0', radius: 1.35 },
  Pb: { name: 'Lead', weight: 207.2, color: '#6b7280', radius: 1.4 },
}

/** Atomic number (Z) for every element used in this section. A neutral atom
 * has exactly Z electrons in total; outer (valence) electrons are separate. */
export const ATOMIC_NUMBER: Record<string, number> = {
  H: 1, He: 2, Li: 3, Be: 4, B: 5, C: 6, N: 7, O: 8, F: 9, Ne: 10,
  Na: 11, Mg: 12, Al: 13, Si: 14, P: 15, S: 16, Cl: 17, Ar: 18, K: 19,
  Ca: 20, Ti: 22, Cr: 24, Mn: 25, Fe: 26, Co: 27, Ni: 28, Cu: 29, Zn: 30,
  As: 33, Se: 34, Br: 35, Rb: 37, Sr: 38, Ag: 47, Sn: 50, Sb: 51, Te: 52,
  I: 53, Cs: 55, Ba: 56, W: 74, Hg: 80, Tl: 81, Pb: 82,
}

export interface CompositionRow {
  readonly symbol: string
  readonly name: string
  readonly count: number
  readonly atomPercent: number
  readonly massPercent: number
}

export interface Composition {
  readonly rows: readonly CompositionRow[]
  readonly totalAtoms: number
  /** Molar mass in g/mol from CIAAW weights; null if a part is variable. */
  readonly molarMass: number | null
  /** True for formulas like Fe2O3·xH2O — variable water not counted. */
  readonly variablePart: boolean
}

/** Counts atoms in one formula part like "Ca(OH)2" or "CH3COOH". */
function countPart(part: string, into: Map<string, number>, multiplier: number): boolean {
  let i = 0
  while (i < part.length) {
    const ch = part[i]!
    if (ch === '(') {
      let depth = 1
      let j = i + 1
      while (j < part.length && depth > 0) {
        if (part[j] === '(') depth++
        else if (part[j] === ')') depth--
        j++
      }
      if (depth !== 0) return false
      const inner = part.slice(i + 1, j - 1)
      let num = ''
      while (j < part.length && /\d/.test(part[j]!)) num += part[j++]
      if (!countPart(inner, into, multiplier * (num ? parseInt(num, 10) : 1))) return false
      i = j
    } else if (/[A-Z]/.test(ch)) {
      let symbol = ch
      if (i + 1 < part.length && /[a-z]/.test(part[i + 1]!)) symbol += part[i + 1]
      let j = i + symbol.length
      let num = ''
      while (j < part.length && /\d/.test(part[j]!)) num += part[j++]
      into.set(symbol, (into.get(symbol) ?? 0) + multiplier * (num ? parseInt(num, 10) : 1))
      i = j
    } else {
      return false
    }
  }
  return true
}

/**
 * Element composition of a written formula, including hydrates
 * ("CuSO4·5H2O", "CaSO4·1/2H2O"). Returns null when the formula cannot
 * be counted honestly (unknown element or unparseable).
 */
export function compositionOf(formula: string): Composition | null {
  const counts = new Map<string, number>()
  let variablePart = false
  for (const segment of formula.split('·')) {
    const seg = segment.trim()
    if (!seg) continue
    const match = seg.match(/^(\d+(?:\/\d+)?|x)?(.*)$/)
    if (!match) return null
    const [, coeff, rest] = match
    if (coeff === 'x') {
      variablePart = true
      continue
    }
    let multiplier = 1
    if (coeff) {
      multiplier = coeff.includes('/')
        ? Number(coeff.split('/')[0]) / Number(coeff.split('/')[1])
        : Number(coeff)
    }
    if (!rest || !countPart(rest, counts, multiplier)) return null
  }
  if (counts.size === 0) return null
  let totalAtoms = 0
  let molarMass = 0
  for (const [symbol, count] of counts) {
    const info = ELEMENT_INFO[symbol]
    if (!info) return null
    totalAtoms += count
    molarMass += count * info.weight
  }
  const rows = [...counts.entries()]
    .map(([symbol, count]) => ({
      symbol,
      name: ELEMENT_INFO[symbol]!.name,
      count,
      atomPercent: (count / totalAtoms) * 100,
      massPercent: ((count * ELEMENT_INFO[symbol]!.weight) / molarMass) * 100,
    }))
    .sort((a, b) => b.massPercent - a.massPercent)
  return { rows, totalAtoms, molarMass: variablePart ? null : molarMass, variablePart }
}

export interface PhPosition {
  /** Approximate low/high ends on the 0–14 scale (clamped for display). */
  readonly low: number
  readonly high: number
  /** True when the honest answer is off-scale (superacid/superbase). */
  readonly offScale: 'below' | 'above' | null
}

/**
 * Structured pH marker parsing (v7.57.0). ONLY the entry's own leading
 * "Approx. pH …" statement may place a marker — prose numbers later in
 * the note belong to something else and must never become this entry's
 * marker (caffeine's note mentions coffee pH 4.5–6, which is coffee's
 * pH, not caffeine's). "pH about 5" parses to 5 (boric acid, H2S, HCN
 * used to get no marker). Words like "near neutral" or "varies" give
 * NO marker — inventing 6–8 for amino acids was a teacher-audit
 * mistake. Two explicit non-leading forms are honoured because they
 * state this entry's own solution value in so many words: limewater
 * "forms limewater at approx. pH 12.4" and insoluble suspensions
 * "stays near neutral (approx. pH 7)".
 */
export function phPositionOf(phText: string | undefined): PhPosition | null {
  if (!phText) return null
  const text = phText.trim().toLowerCase()
  let clause: string | null = null
  // Anchored patterns below only read the start of the remainder, so
  // trailing prose (and decimal points in "2.4–3.4") cannot leak in.
  const leading = text.match(/^approx\. ph\s+(.+)$/)
  if (leading) clause = leading[1]!
  else {
    const explicit = text.match(/(?:forms limewater at|stays near neutral \()\s*approx\. ph\s+(\d+(?:\.\d+)?)/)
    if (explicit) {
      const v = Math.max(0, Math.min(14, Number(explicit[1])))
      return { low: v, high: v, offScale: null }
    }
    return null
  }
  if (/^(depends|in water varies|varies)/.test(clause)) return null
  if (/^above 14/.test(clause)) return { low: 14, high: 14, offScale: 'above' }
  const below = clause.match(/^below\s+(\d+(?:\.\d+)?)/)
  if (below) return { low: 0, high: Math.min(14, Number(below[1])), offScale: Number(below[1]) <= 0 ? 'below' : null }
  const above = clause.match(/^above\s+(\d+(?:\.\d+)?)/)
  if (above) return { low: Math.min(14, Number(above[1])), high: 14, offScale: null }
  const range = clause.match(/^(?:about\s+)?(\d+(?:\.\d+)?)\s*[–—-]\s*(\d+(?:\.\d+)?)/)
  if (range) {
    return { low: Math.max(0, Number(range[1])), high: Math.min(14, Number(range[2])), offScale: null }
  }
  const single = clause.match(/^(?:about\s+)?(\d+(?:\.\d+)?)/)
  if (single) {
    const v = Math.max(0, Math.min(14, Number(single[1])))
    return { low: v, high: v, offScale: null }
  }
  return null
}

export type Strength =
  | 'Very weak'
  | 'Weak'
  | 'Normal (moderate)'
  | 'Strong'
  | 'Very strong'
  | 'Superacid'
  | 'Superbase'
  | 'Amphoteric'
  | 'Not acid/base'
  | 'Not rated'

/** Plain strength word from the type label first, then the pH range. */
export function strengthOf(section: string, typeLabel: string, phText?: string): Strength {
  // Only the descriptor after the group name counts: "Superacid & special ·
  // Nucleic acid polymer" is not a superacid, "Superbases · Very strong
  // base" is very strong.
  const label = typeLabel.toLowerCase().split('·').slice(1).join('·') || typeLabel.toLowerCase()
  if (label.includes('superacid') && !label.includes('not a superacid')) return 'Superacid'
  if (label.includes('superbase') || label.includes('superbases')) return 'Superbase'
  if (label.includes('amphoteric')) return 'Amphoteric'
  if (label.includes('very strong')) return 'Very strong'
  if (label.includes('very weak')) return 'Very weak'
  if (label.includes('weak-to-medium') || label.includes('weak-to-moderate') || label.includes('medium') || label.includes('moderate') || label.includes('strong-ish')) return 'Normal (moderate)'
  if (label.includes('strong')) return 'Strong'
  if (label.includes('basic salt')) return 'Weak'
  if (label.includes('weak') || label.includes('mild')) return 'Weak'
  if (label.includes('lewis acid') || label.includes('amino acid') || label.includes('nucleic')) return 'Not rated'
  if (section === 'chemicals') return 'Not acid/base'
  void phText
  return section === 'acids' || section === 'bases' ? 'Not rated' : 'Not acid/base'
}

/** Formula parts in written order, for the "Read the formula" beginner text. */
export function formulaParts(formula: string): { symbol: string; name: string; count: number }[] | null {
  const counts = new Map<string, number>()
  for (const segment of formula.split('·')) {
    const seg = segment.trim()
    if (!seg) continue
    const match = seg.match(/^(\d+(?:\/\d+)?|x)?(.*)$/)
    if (!match || match[1] === 'x') continue
    const coeff = match[1]
    const multiplier = coeff
      ? coeff.includes('/') ? Number(coeff.split('/')[0]) / Number(coeff.split('/')[1]) : Number(coeff)
      : 1
    if (!match[2] || !countPart(match[2], counts, multiplier)) return null
  }
  if (counts.size === 0) return null
  const parts = []
  for (const [symbol, count] of counts) {
    const info = ELEMENT_INFO[symbol]
    if (!info) return null
    parts.push({ symbol, name: info.name, count })
  }
  return parts
}

/** Outer-shell (valence) electrons for main-group elements. Transition
 * metals are honestly null — their valence depends on the compound. */
export const VALENCE_ELECTRONS: Record<string, number | null> = {
  H: 1, He: 2, Li: 1, Be: 2, B: 3, C: 4, N: 5, O: 6, F: 7, Ne: 8,
  Na: 1, Mg: 2, Al: 3, Si: 4, P: 5, S: 6, Cl: 7, Ar: 8,
  K: 1, Ca: 2, Ti: null, Cr: null, Mn: null, Fe: null, Co: null, Ni: null,
  Cu: null, Zn: 2, As: 5, Se: 6, Br: 7, Rb: 1, Sr: 2, Ag: 1, Sn: 4,
  Sb: 5, Te: 6, I: 7, Cs: 1, Ba: 2, W: null, Hg: null, Tl: 3, Pb: 4,
}
const METALS = new Set(['Li','Be','Na','Mg','Al','K','Ca','Ti','Cr','Mn','Fe','Co','Ni','Cu','Zn','Rb','Sr','Ag','Sn','Cs','Ba','W','Hg','Tl','Pb'])

const EXPANDED_OXYACID_CENTRES = new Set(['P', 'As', 'Sb', 'S', 'Se', 'Te', 'Cl', 'Br', 'I'])

/**
 * Oxyacid/oxo context: one expanded-valence centre bonded only to oxygens,
 * with hydrogens on oxygens (HClO4 = Cl centre, 4 O, 1 OH; H2SO4 = S
 * centre, 4 O, 2 OH; H3PO4 = P centre, 4 O, 3 OH). The centre is bonded
 * to every oxygen — never Cl–H, never O–O.
 */
export function oxyacidContext(
  rows: readonly { symbol: string; count: number }[],
): { centre: string; oxygenCount: number; hydrogenCount: number; hydroxylCount: number } | null {
  const centreRows = rows.filter((r) => EXPANDED_OXYACID_CENTRES.has(r.symbol) && r.count === 1)
  if (centreRows.length !== 1) return null
  const centre = centreRows[0]!.symbol
  const oxygenCount = rows.find((r) => r.symbol === 'O')?.count ?? 0
  const hydrogenCount = rows.find((r) => r.symbol === 'H')?.count ?? 0
  const nonHydrogen = rows.filter((r) => r.symbol !== 'H')
  if (oxygenCount < 1 || !nonHydrogen.every((r) => r.symbol === centre || r.symbol === 'O')) return null
  // One oxygen stays terminal (=O): H3PO3 has 2 OH + 1 P-H, H3PO2 1 OH +
  // 2 P-H, H2SO3 is (HO)2S=O (2 OH), HNO2 is HO-N=O (1 OH). The single-
  // oxygen hypohalous acids are HO-Cl / HO-Br / HO-I: the only O is OH.
  const hydroxylCount = oxygenCount === 1
    ? Math.min(hydrogenCount, 1)
    : Math.min(hydrogenCount, oxygenCount - 1)
  return { centre, oxygenCount, hydrogenCount, hydroxylCount }
}

export interface ElectronInfo {
  readonly kind: 'covalent' | 'ionic' | 'metallic' | 'mixture' | 'unknown'
  readonly totalValence: number | null
  readonly rows: readonly { symbol: string; name: string; count: number; valenceEach: number | null; valenceTotal: number | null }[]
  /** Approx. shared electron pairs (covalent) — schematic estimate. */
  readonly sharedPairs: number | null
  readonly explanation: string
}

/** Electrons shared/transferred, honestly labelled approximate.
 * entryId (when known) lets network/element forms (graphite, diamond,
 * sulfur, phosphorus, silica, fullerene) be explained as the bonded
 * networks they are, not as lone atoms from the bare formula. */
export function electronInfoOf(
  composition: Composition | null,
  typeLabel: string,
  isMixture: boolean,
  entryId?: string,
): ElectronInfo {
  if (isMixture || !composition) {
    return { kind: 'mixture', totalValence: null, rows: [], sharedPairs: null,
      explanation: 'This is a mixture, not one molecule, so no single fixed shared-electron count can honestly be given. Each part has its own bonds.' }
  }
  const rows = composition.rows.map((r) => {
    const v = VALENCE_ELECTRONS[r.symbol] ?? null
    return { symbol: r.symbol, name: r.name, count: r.count, valenceEach: v, valenceTotal: v === null ? null : v * r.count }
  })
  const totalValence = rows.every((r) => r.valenceTotal !== null)
    ? rows.reduce((sum, r) => sum + (r.valenceTotal ?? 0), 0) : null
  const label = typeLabel.toLowerCase()
  const hasMetal = rows.some((r) => METALS.has(r.symbol))
  const hasNonMetal = rows.some((r) => !METALS.has(r.symbol))
  let kind: ElectronInfo['kind'] = 'covalent'
  const descriptor = label.split('·').slice(1).join('·') || label
  if (hasMetal && (descriptor.includes('alloy') || descriptor.includes('metal')) && !/oxide|hydroxide|salt|carbonate|sulfate|chloride/.test(descriptor)) kind = 'metallic'
  else if (hasMetal && hasNonMetal && /ionic|salt|hydroxide|oxide|carbonate|sulfate|chloride|nitrate|base/.test(label)) kind = 'ionic'
  else if (hasMetal && hasNonMetal && composition.rows.length <= 3 && !/acid|organic|amine/.test(label)) kind = 'ionic'
  // Ammonium and quaternary ammonium salts/hydroxides are ionic too:
  // NH4+ / R4N+ cation next to an anion, no N–O covalent bond.
  const rowCount = (sym: string) => rows.find((r) => r.symbol === sym)?.count ?? 0
  const ammoniumLike =
    rowCount('N') >= 1 && /hydroxide|alkali|salt/.test(label) &&
    (rowCount('H') >= 4 || rowCount('C') >= 4) &&
    (rowCount('O') >= 1 || rowCount('Cl') >= 1 || rowCount('S') >= 1 || rowCount('P') >= 1)
  if (ammoniumLike) kind = 'ionic'
  // Organic salts whose label never says "salt": sodium sulfonate dyes
  // (methyl orange = Na+ next to a -SO3- dye anion, never covalent Na-O
  // or S-H) and cationic dye chlorides (methylene blue = dye+ Cl-).
  const alkaliMetal = rows.some((r) => ['Li', 'Na', 'K', 'Rb', 'Cs'].includes(r.symbol))
  if (alkaliMetal && rowCount('S') >= 1 && rowCount('O') >= 3 && rowCount('C') >= 1) kind = 'ionic'
  if (entryId === 'methylene-blue') kind = 'ionic'
  let sharedPairs: number | null = null
  const electronDeficient = rows.some((r) => r.symbol === 'B') || (rows.some((r) => r.symbol === 'Al') && rows.some((r) => ['F','Cl','Br'].includes(r.symbol)))
  const singleAtom = composition.totalAtoms <= 1
  if (kind === 'covalent' && !electronDeficient && !singleAtom && rows.every((r) => r.valenceEach !== null)) {
    const oxy = oxyacidContext(rows)
    if (oxy) {
      // Expanded-valence Lewis model: terminal oxygens double-bonded to the
      // centre, hydroxyl oxygens single-bonded centre–O and O–H.
      // HClO4: 3 Cl=O + Cl–OH + O–H = 8 shared pairs (not the octet-need 5).
      sharedPairs = 2 * (oxy.oxygenCount - oxy.hydroxylCount) + oxy.hydroxylCount + oxy.hydrogenCount
    } else {
      // Octet/duet need: H needs 1 more, others need 8 - valence.
      const need = rows.reduce((sum, r) => sum + r.count * (r.symbol === 'H' ? 1 : Math.max(0, 8 - (r.valenceEach ?? 8))), 0)
      sharedPairs = Math.round(need / 2)
    }
  }
  // Network/element forms: the bare formula (C, S, P, SiO2) is a ratio,
  // not a lone atom or a small molecule (v7.57.0).
  const networkExplanation: Record<string, string> = {
    graphite: 'Covalent network: each carbon is bonded to 3 neighbours in flat honeycomb layers, and its fourth outer electron is delocalised over the layer — that moving electron is why graphite conducts. The formula C is a ratio, not one lone atom; the 3D view shows a representative layer fragment.',
    diamond: 'Covalent network: each carbon is bonded to 4 neighbours in a rigid 3D tetrahedral network, sharing all 4 outer electrons — no free electrons, so diamond is hard and does not conduct. The formula C is a ratio, not one lone atom; the 3D view shows a representative fragment.',
    sulfur: 'Covalent: ordinary sulfur is S8 crown-shaped rings — each sulfur bonded to 2 neighbours, sharing 2 electrons and keeping 4 lone. The formula S is a ratio; the 3D view shows one S8 ring.',
    phosphorus: 'Covalent: white phosphorus is P4 tetrahedra (each P bonded to the other 3, sharing 3 electrons, 2 lone); red phosphorus is those units linked into chains/networks. The formula P is a ratio, not one lone atom.',
    silica: 'Covalent network: every silicon is bonded to 4 oxygens and every oxygen bridges 2 silicons (Si-O-Si), giving the SiO2 ratio — there is no O=Si=O molecule in quartz or sand. Per SiO2 unit there are 4 shared Si-O pairs.',
    fullerene: 'Covalent cage: 60 carbons in a football-shaped cage, each bonded to 3 neighbours (90 bonds in total: 30 double + 60 single in one resonance picture = 120 shared pairs).',
  }
  const explanation =
    entryId && networkExplanation[entryId]
      ? networkExplanation[entryId]!
      : kind === 'covalent'
      ? sharedPairs === null ? 'Covalent bonding: atoms share electrons in pairs, but a shared-pair count is not stated here — the formula alone does not fix the structure (for example electron-deficient or single-atom cases).' : `Covalent bonding: atoms SHARE electrons in pairs. Approx. ${sharedPairs} shared pairs (${sharedPairs * 2} shared electrons) — a schematic Lewis estimate; the exact structure can differ by compound.`
      : kind === 'ionic'
        ? ammoniumLike
          ? 'Mixed bonding: a positive ammonium-type cation (NH4+ or an organic R4N+ group) and a negative anion attract each other (ionic). Inside each ion, atoms such as N–H, C–N and O–H share electrons covalently. There is no covalent N–O bond between the cation and hydroxide.'
          : rows.length > 2 ? 'Mixed bonding: positive metal ions and negative polyatomic ions attract each other (ionic), while atoms inside the polyatomic ion (for example OH− or CO3 2−) share electrons covalently. It is not true that no electrons are shared.' : 'Ionic bonding: the metal transfers outer electrons to the non-metal; the positive and negative ions then attract each other and form a lattice.'
        : kind === 'metallic'
          ? 'Metallic bonding: outer electrons do not stay with one atom — they move through the whole metal as a shared electron sea. That is why metals conduct electricity.'
          : 'The bonding type cannot be stated reliably from the formula alone.'
  return { kind, totalValence, rows, sharedPairs, explanation }
}

export const isMetalSymbol = (symbol: string) => METALS.has(symbol)

/** Pauling electronegativity from the app dataset (CIAAW/CRC-based values
 * already verified for the element pages). Noble gases: honestly absent. */
export const ELECTRONEGATIVITY: Record<string, number> = {
  H: 2.2, Li: 0.98, Be: 1.57, B: 2.04, C: 2.55, N: 3.04, O: 3.44, F: 3.98,
  Na: 0.93, Mg: 1.31, Al: 1.61, Si: 1.9, P: 2.19, S: 2.58, Cl: 3.16,
  K: 0.82, Ca: 1, Ti: 1.54, Cr: 1.66, Mn: 1.55, Fe: 1.83, Co: 1.88,
  Ni: 1.91, Cu: 1.9, Zn: 1.65, As: 2.18, Se: 2.55, Br: 2.96, Rb: 0.82,
  Sr: 0.95, Ag: 1.93, Sn: 1.96, Sb: 2.05, Te: 2.1, I: 2.66, Cs: 0.79,
  Ba: 0.89, W: 2.36, Hg: 2, Tl: 1.62, Pb: 2.33,
}

export interface ElectronegativityPair {
  readonly a: string
  readonly b: string
  readonly enA: number
  readonly enB: number
  readonly delta: number
  /** Symbol that pulls the shared pair harder (null when equal). */
  readonly pulls: string | null
  readonly kind: 'nonpolar covalent' | 'polar covalent' | 'ionic' | 'very polar covalent'
  /** Partial-charge labels only for polar covalent pairs. */
  readonly deltaMinus: string | null
  readonly deltaPlus: string | null
}

export interface ElectronegativityInfo {
  readonly rows: readonly { symbol: string; name: string; en: number | null }[]
  readonly pairs: readonly ElectronegativityPair[]
  readonly explanation: string
}

/**
 * Who pulls the electrons? Pauling EN per element, ΔEN per element pair,
 * school-rule bond type (labelled approximate) and δ+/δ− where polar.
 * HCl: Cl 3.16 vs H 2.20, ΔEN 0.96 → polar covalent, Cl δ−, H δ+,
 * shared pair sits closer to Cl.
 */
export function electronegativityInfo(
  composition: Composition | null,
  typeLabel: string,
  isMixture: boolean,
  formula?: string,
  entryId?: string,
): ElectronegativityInfo {
  if (isMixture || !composition) {
    return { rows: [], pairs: [], explanation: 'This is a mixture, not one molecule, so no single electronegativity pull can honestly be given.' }
  }
  const kind = electronInfoOf(composition, typeLabel, isMixture, entryId).kind
  const rows = composition.rows
    .map((r) => ({ symbol: r.symbol, name: r.name, en: ELECTRONEGATIVITY[r.symbol] ?? null }))
    .sort((x, y) => (y.en ?? -1) - (x.en ?? -1))
  const pairs: ElectronegativityPair[] = []
  const { balls } = atomBalls(composition)
  const bondedPairs = [...new Set(schematicBonds(balls, kind, formula, entryId).map(([x, y]) => [balls[x]!.symbol, balls[y]!.symbol].sort().join('-')))]
    .map((k) => k.split('-') as [string, string])
    .filter(([a, b]) => a !== b)
  for (const [a, b] of bondedPairs) {
    {
      const enA = ELECTRONEGATIVITY[a], enB = ELECTRONEGATIVITY[b]
      if (enA === undefined || enB === undefined) continue
      const delta = Math.round(Math.abs(enA - enB) * 100) / 100
      const pulls = enA === enB ? null : enA > enB ? a : b
      const metalPair = METALS.has(a) !== METALS.has(b)
      let pairKind: ElectronegativityPair['kind']
      if (kind === 'ionic' && metalPair) pairKind = 'ionic'
      else if (delta < 0.4) pairKind = 'nonpolar covalent'
      else if (delta <= 1.7) pairKind = 'polar covalent'
      else pairKind = kind === 'ionic' ? 'ionic' : 'very polar covalent'
      const polar = pairKind === 'polar covalent' || pairKind === 'very polar covalent'
      pairs.push({
        a, b, enA, enB, delta, pulls, kind: pairKind,
        deltaMinus: polar ? pulls : null,
        deltaPlus: polar && pulls ? (pulls === a ? b : a) : null,
      })
    }
  }
  pairs.sort((x, y) => y.delta - x.delta)
  const top = pairs[0]
  const explanation = !top
    ? 'No bonded pair with electronegativity values is shown, so no pull comparison is claimed. Element values above are comparison only — not every element here is bonded to every other.'
    : top.kind === 'ionic'
      ? `${top.pulls} has the higher electronegativity, but here the electron is transferred, not shared (ionic). ΔEN ${top.delta.toFixed(2)} (school rule, approximate).`
      : top.deltaMinus
        ? `${top.deltaMinus} pulls the shared pair more strongly because its electronegativity is higher. So ${top.deltaMinus} carries a slight negative charge (δ−) and ${top.deltaPlus} a slight positive charge (δ+). ΔEN ${top.delta.toFixed(2)} → ${top.kind} (school rule, approximate).`
        : `Their electronegativities are close (ΔEN ${top.delta.toFixed(2)}), so the shared pair stays near the middle — ${top.kind}.`
  return { rows, pairs, explanation }
}

export interface AtomElectronRow {
  readonly symbol: string
  readonly name: string
  readonly count: number
  /** Atomic number Z. */
  readonly atomicNumber: number | null
  /** Total electrons in one neutral atom (= Z). */
  readonly totalElectronsEach: number | null
  readonly valenceEach: number | null
  readonly valenceTotal: number | null
  /** Own electrons put into bonds (shared pairs / transfer / sea), per atom. */
  readonly contributedEach: number | null
  readonly contributedTotal: number | null
  /** Own electrons left as lone pairs, per atom. contributed + lone = valence. */
  readonly loneEach: number | null
  readonly loneTotal: number | null
  readonly electronegativity: number | null
  /** Beginner role: gives / takes / shares how many electrons. */
  readonly role: string
  /** Resulting charge per atom/group where ionic and honest, else null. */
  readonly charge: string | null
}

/** Electrons an atom puts into covalent bonds in the schematic Lewis model:
 * H 1, C 4, N 3, O 2, halogen 1 — octet/duet need, capped at valence so
 * contributed + lone always equals the atom's own valence electrons. */
export function bondContributionOf(symbol: string): number | null {
  const v = VALENCE_ELECTRONS[symbol] ?? null
  if (v === null) return null
  if (symbol === 'H') return 1
  return Math.min(v, Math.max(0, 8 - v))
}

/**
 * Per-atom electron detail with exact accounting: each atom's own outer
 * electrons = electrons put into bonds + lone electrons left over. No double counting —
 * H in HCl contributes its only electron to the shared pair, lone = 0.
 * Ionic received electrons are NOT counted as the receiver's own; the role
 * text says how many arrive (KOH: O own lone 5 + 1 received = 6 around O).
 */
export function atomElectronRows(
  composition: Composition | null,
  typeLabel: string,
  isMixture: boolean,
  entryId?: string,
): AtomElectronRow[] {
  if (isMixture || !composition) return []
  const info = electronInfoOf(composition, typeLabel, isMixture, entryId)
  // Inert-pair hydroxides: Pb(OH)2 / Sn(OH)2 are Pb2+/Sn2+, TlOH is Tl+ —
  // the 6s2/5s2 pair stays on the metal, it is not transferred.
  const inertPairCharge = (sym: string): number | null => {
    const c = (s: string) => info.rows.find((r) => r.symbol === s)?.count ?? 0
    if ((sym === 'Pb' || sym === 'Sn') && c(sym) === 1 && c('O') === 2 && c('H') === 2) return 2
    if (sym === 'Tl' && c('Tl') === 1 && c('O') === 1 && c('H') === 1) return 1
    return null
  }
  const transferred = info.rows
    .filter((r) => METALS.has(r.symbol) && r.valenceTotal !== null)
    .reduce((sum, r) => sum + (inertPairCharge(r.symbol) !== null ? inertPairCharge(r.symbol)! * r.count : (r.valenceTotal ?? 0)), 0)
  const nonMetalRows = info.rows.filter((r) => !METALS.has(r.symbol))
  const nonMetalCount = nonMetalRows.reduce((s, r) => s + r.count, 0)
  // Received electrons go to the most electronegative non-metal first
  // (KOH: the 1 received electron lands on O, not H).
  const receivedBy = new Map<string, number>()
  if (info.kind === 'ionic' && transferred > 0) {
    let left = transferred
    const sorted = [...nonMetalRows].sort(
      (x, y) => (ELECTRONEGATIVITY[y.symbol] ?? 0) - (ELECTRONEGATIVITY[x.symbol] ?? 0),
    )
    for (const r of sorted) {
      if (left <= 0) break
      const give = Math.min(left, r.count)
      receivedBy.set(r.symbol, give)
      left -= give
    }
  }
  return info.rows.map((r) => {
    const v = r.valenceEach
    let role: string
    let charge: string | null = null
    let contributedEach: number | null = null
    const totalAtoms = info.rows.reduce((sum, x) => sum + x.count, 0)
    const ammoniumN = r.symbol === 'N' && info.kind === 'ionic' && (info.rows.find((x) => x.symbol === 'H')?.count ?? 0) >= 4
    const halideAnion = info.kind === 'ionic' && ['F','Cl','Br','I'].includes(r.symbol) && info.rows.some((x) => x.symbol === 'N')
    // Network/element forms (v7.57.0): formula C / S / P / SiO2 is a
    // ratio in a bonded network, never a lone atom with no bonds.
    const networkRole: Record<string, [number, string]> = {
      graphite: [3, 'each carbon bonds to 3 neighbours in a honeycomb layer and puts 3 electrons into shared pairs; the 4th outer electron is delocalised over the layer (it is not a lone dot on one atom)'],
      diamond: [4, 'each carbon bonds to 4 neighbours in the 3D network and puts all 4 outer electrons into shared pairs, keeping 0 lone'],
      sulfur: [2, 'each sulfur in the S8 ring bonds to 2 neighbours, puts 2 electrons into shared pairs and keeps 4 lone (two lone pairs)'],
      phosphorus: [3, 'each phosphorus in white-phosphorus P4 bonds to the other 3 atoms, puts 3 electrons into shared pairs and keeps 2 lone; red phosphorus links these units further'],
      fullerene: [3, 'each carbon bonds to 3 neighbours in the C60 cage; with one double bond in the resonance picture it puts 4 electrons into shared pairs and keeps 0 lone'],
    }
    if (v === null) {
      role = 'outer electrons depend on the compound — no fixed number is honestly given'
    } else if (entryId && networkRole[entryId] && r.symbol !== 'O') {
      contributedEach = entryId === 'fullerene' ? 4 : networkRole[entryId]![0]
      role = networkRole[entryId]![1]
      charge = '0 (neutral)'
    } else if (entryId === 'silica') {
      contributedEach = r.symbol === 'Si' ? 4 : 2
      role = r.symbol === 'Si'
        ? 'each silicon bonds to 4 oxygens and puts all 4 outer electrons into shared Si-O pairs, keeping 0 lone'
        : 'each oxygen bridges 2 silicons (Si-O-Si), puts 2 electrons into shared pairs and keeps 4 lone — it is not a terminal =O'
      charge = '0 (neutral)'
    } else if (totalAtoms <= 1) {
      contributedEach = 0
      role = `a single ${r.symbol} atom on its own — no bond, so it shares 0 electrons and keeps all ${v} outer electrons`
      charge = '0 (neutral)'
    } else if (ammoniumN) {
      contributedEach = 4
      role = 'nitrogen bonds to four atoms in the positive ammonium-type ion (NH4+ or R4N+) and keeps no lone pair; the ion carries the + charge'
      charge = 'part of + ion'
    } else if (halideAnion) {
      contributedEach = 0
      role = `the ${r.symbol} is a separate negative ion — it shares nothing; one received electron joins its ${v} lone electrons`
      charge = `${r.symbol}−`
    } else if (info.kind === 'ionic' && METALS.has(r.symbol)) {
      const give = inertPairCharge(r.symbol) ?? v
      contributedEach = give
      role = give < v
        ? `each ${r.symbol} atom gives away ${give} outer electrons (transfer) and keeps its inert pair of ${v - give} lone electrons`
        : `each ${r.symbol} atom gives away its ${v} outer electron${v === 1 ? '' : 's'} (transfer)`
      charge = `${r.symbol}${give === 1 ? '+' : `${give}+`}`
    } else if (info.kind === 'ionic') {
      const received = receivedBy.get(r.symbol) ?? 0
      const receivedEach = r.count > 0 ? received / r.count : 0
      if (nonMetalRows.length === 1) {
        // NaCl: Cl puts none of its own into a shared pair; the transferred
        // electron joins its 7 lone electrons to complete the octet.
        contributedEach = 0
        role = `does not share — it receives ${receivedEach} electron from the metal, which joins its ${v} lone electrons to complete the octet`
      } else {
        // Polyatomic group (OH in KOH): internal covalent bond still shares.
        const need = bondContributionOf(r.symbol) ?? 0
        const raw = Math.max(0, need - receivedEach)
        contributedEach = Number.isInteger(raw) && Number.isInteger(receivedEach) ? raw : null
        role = contributedEach === null
          ? 'part of a polyatomic ion: atoms inside the ion share electrons covalently, but a simple whole-electron count for each atom is not honestly fixed by the formula alone'
          : received > 0
            ? `shares ${contributedEach} electron inside the group and receives ${receivedEach} electron from the metal — the group receives ${transferred} in total`
            : `shares ${contributedEach} electron inside the group`
      }
      if (nonMetalCount === r.count && r.count > 0 && transferred % r.count === 0) {
        const per = transferred / r.count
        charge = `${r.symbol}${per === 1 ? '−' : `${per}−`}`
      } else {
        charge = null
      }
    } else if (info.kind === 'metallic') {
      contributedEach = v
      role = `each ${r.symbol} atom puts its ${v} outer electrons into the shared electron sea`
    } else {
      const oxy = oxyacidContext(info.rows)
      if (oxy && r.symbol === oxy.centre) {
        // Centre bonded to every oxygen: double bonds to terminal O,
        // single bond to each OH oxygen. HClO4 Cl gives 7, lone 0.
        contributedEach = 2 * (oxy.oxygenCount - oxy.hydroxylCount) + oxy.hydroxylCount + Math.max(0, oxy.hydrogenCount - oxy.hydroxylCount)
        role = `${r.symbol} is the centre and is bonded to every oxygen — double bonds to ${oxy.oxygenCount - oxy.hydroxylCount} terminal O atoms, single bond to ${oxy.hydroxylCount} OH oxygen; it puts ${contributedEach} electrons into shared pairs in total`
      } else if (oxy && r.symbol === 'O') {
        contributedEach = 2
        role = 'every O is bonded to the centre — a terminal O shares 2 of its own electrons in the double bond (one in each shared pair) and keeps 4 lone electrons; the OH oxygen shares 1 electron with the centre and 1 with H, and also keeps 4 lone electrons. There is no O–O bond'
      } else if (oxy && r.symbol === 'H') {
        contributedEach = 1
        role = oxy.hydrogenCount > oxy.hydroxylCount ? `of the ${oxy.hydrogenCount} H atoms, ${oxy.hydroxylCount} sit on oxygens (OH) and ${oxy.hydrogenCount - oxy.hydroxylCount} bond directly to ${oxy.centre}; each H shares its 1 electron` : 'each H is bonded to an oxygen (OH group), not to the centre, and shares its 1 electron'
      } else {
        contributedEach = bondContributionOf(r.symbol)
        const lone = contributedEach === null ? null : v - contributedEach
        role = `each ${r.symbol} atom puts ${contributedEach} electron${contributedEach === 1 ? '' : 's'} into shared pairs and keeps ${lone} lone`
      }
      charge = '0 (neutral)'
    }
    const loneEach = v === null || contributedEach === null || contributedEach > v ? null : (ammoniumN ? 0 : v - contributedEach)
    return {
      symbol: r.symbol, name: r.name, count: r.count,
      atomicNumber: ATOMIC_NUMBER[r.symbol] ?? null,
      totalElectronsEach: ATOMIC_NUMBER[r.symbol] ?? null,
      valenceEach: v, valenceTotal: r.valenceTotal,
      contributedEach,
      contributedTotal: contributedEach === null ? null : contributedEach * r.count,
      loneEach,
      loneTotal: loneEach === null ? null : loneEach * r.count,
      electronegativity: ELECTRONEGATIVITY[r.symbol] ?? null,
      role, charge,
    }
  })
}

export interface AtomBall {
  symbol: string
  x: number
  y: number
  z: number
}

export const MAX_BALLS = 60

/** Deterministic schematic atom positions (formula gives counts, not structure).
 * Small molecules use a graph layout: centre atom in the middle, its bonded
 * neighbours around it, H outside its oxygen/heteroatom — so HClO4 reads as
 * Cl centre with 4 O around and H on one O, not three separate groups. */
export function atomBalls(composition: Composition, formula?: string, kind: ElectronInfo['kind'] = 'covalent', entryId?: string): { balls: AtomBall[]; scaled: boolean } {
  const total = composition.totalAtoms
  const scaled = total > MAX_BALLS
  const balls: AtomBall[] = []
  for (const row of composition.rows) {
    const shown = scaled
      ? Math.max(1, Math.round((row.count / total) * MAX_BALLS))
      : Math.round(row.count)
    for (let k = 0; k < shown; k++) balls.push({ symbol: row.symbol, x: 0, y: 0, z: 0 })
  }
  balls.sort((a, b) => (a.symbol === 'H' ? 1 : 0) - (b.symbol === 'H' ? 1 : 0))
  const n = balls.length
  if (n > 1) {
    // Every molecule is laid out from its bond graph — never a random ball
    // scatter. Glucose (24 atoms) used to fall into a Fibonacci ball where
    // bonded atoms sat far apart and unrelated atoms overlapped, so the
    // sticks crossed everywhere and a beginner could not follow any bond.
    if (isComplexStructure(formula)) {
      // Atom-count cloud only: even Fibonacci spread, no fake structure.
      balls.forEach((b, i) => {
        const t = n === 1 ? 0.5 : i / (n - 1)
        const phi = Math.acos(1 - 2 * t)
        const theta = Math.PI * (1 + Math.sqrt(5)) * i
        b.x = Math.sin(phi) * Math.cos(theta); b.y = Math.cos(phi); b.z = Math.sin(phi) * Math.sin(theta)
      })
      return { balls, scaled }
    }
    layoutFromBondGraph(balls, kind, formula, entryId)
    if (n > 12) relaxLayout(balls, kind, formula, entryId)
    return { balls, scaled }
  }
  return { balls, scaled }
}

type Vec = [number, number, number]
const vNorm = (v: Vec): Vec => {
  const len = Math.hypot(v[0], v[1], v[2]) || 1
  return [v[0] / len, v[1] / len, v[2] / len]
}
const vAdd = (a: Vec, b: Vec, scale = 1): Vec => [a[0] + b[0] * scale, a[1] + b[1] * scale, a[2] + b[2] * scale]

/** Neighbour directions around a centre: linear / trigonal / tetrahedral /
 * trigonal-bipyramidal / octahedral, then Fibonacci sphere. */
function centreDirections(count: number, bentWater = false): Vec[] {
  if (count <= 0) return []
  if (count === 1) return [[1, 0, 0]]
  if (count === 2) {
    if (bentWater) {
      const a = (104.5 / 2) * (Math.PI / 180)
      return [vNorm([-Math.sin(a), Math.cos(a), 0.25]), vNorm([Math.sin(a), Math.cos(a), 0.25])]
    }
    return [[-1, 0, 0], [1, 0, 0]]
  }
  if (count === 3) {
    return [0, 1, 2].map((k) => {
      const a = (k / 3) * Math.PI * 2 - Math.PI / 2
      return vNorm([Math.cos(a), Math.sin(a), 0.38])
    })
  }
  if (count === 4) {
    return ([[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]] as Vec[]).map(vNorm)
  }
  if (count === 5) {
    return ([[0, -1, 0], [0, 1, 0], [1, 0, 0.3], [-0.5, 0, 0.87], [-0.5, 0, -0.87]] as Vec[]).map(vNorm)
  }
  if (count === 6) {
    return ([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]] as Vec[]).map(vNorm)
  }
  return Array.from({ length: count }, (_, k) => {
    const t = count === 1 ? 0.5 : k / (count - 1)
    const phi = Math.acos(1 - 2 * t)
    const theta = Math.PI * (1 + Math.sqrt(5)) * k
    return [Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta)] as Vec
  })
}

function layoutFromBondGraph(balls: AtomBall[], kind: ElectronInfo['kind'] = 'covalent', formula?: string, entryId?: string): void {
  const bonds = schematicBonds(balls, kind, formula, entryId)
  const neighbours: number[][] = balls.map(() => [])
  for (const [a, b] of bonds) {
    neighbours[a]!.push(b)
    neighbours[b]!.push(a)
  }
  if (balls.length === 2) {
    balls[0]!.x = -0.55; balls[1]!.x = 0.55
    return
  }
  const placed = new Set<number>()
  let component = 0
  while (placed.size < balls.length) {
    const remaining = balls.map((b, i) => ({ b, i })).filter(({ i }) => !placed.has(i))
    // Centre: highest-degree non-H non-O atom (Cl in HClO4, S in H2SO4,
    // C in CO2/CH4); otherwise highest-degree heteroatom (O in KOH/H2O).
    const root = [...remaining].sort((x, y) => {
      const score = (idx: number, sym: string) =>
        neighbours[idx]!.length * 10 + (sym !== 'H' && sym !== 'O' ? 5 : sym !== 'H' ? 2 : 0)
      return score(y.i, y.b.symbol) - score(x.i, x.b.symbol) || x.i - y.i
    })[0]!.i
    const rootPos: Vec = [component === 0 ? 0 : (component % 2 === 0 ? -0.75 : 0.75), component > 1 ? 0.55 : 0, 0]
    const queue: { idx: number; parent: number; pos: Vec }[] = [{ idx: root, parent: -1, pos: rootPos }]
    placed.add(root)
    while (queue.length) {
      const { idx, parent, pos } = queue.shift()!
      const ball = balls[idx]!
      ball.x = pos[0]; ball.y = pos[1]; ball.z = pos[2]
      const children = neighbours[idx]!.filter((nb) => nb !== parent && !placed.has(nb))
      if (!children.length) continue
      let directions: Vec[]
      if (parent === -1) {
        const bent = ball.symbol === 'O' && children.every((c) => balls[c]!.symbol === 'H')
        directions = centreDirections(children.length, bent)
      } else {
        const parentPos: Vec = [balls[parent]!.x, balls[parent]!.y, balls[parent]!.z]
        const outward = vNorm([pos[0] - parentPos[0], pos[1] - parentPos[1], pos[2] - parentPos[2]])
        const helper: Vec = Math.abs(outward[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]
        const u = vNorm([
          outward[1] * helper[2] - outward[2] * helper[1],
          outward[2] * helper[0] - outward[0] * helper[2],
          outward[0] * helper[1] - outward[1] * helper[0],
        ])
        const v: Vec = [
          outward[1] * u[2] - outward[2] * u[1],
          outward[2] * u[0] - outward[0] * u[2],
          outward[0] * u[1] - outward[1] * u[0],
        ]
        directions = children.map((child, k) => {
          const cone = balls[child]!.symbol === 'H' ? 0.62 : 0.95
          const azimuth = children.length === 1 ? 0.7 : (k / children.length) * Math.PI * 2
          const ring = vNorm([
            Math.cos(azimuth) * u[0] + Math.sin(azimuth) * v[0],
            Math.cos(azimuth) * u[1] + Math.sin(azimuth) * v[1],
            Math.cos(azimuth) * u[2] + Math.sin(azimuth) * v[2],
          ])
          return vNorm(vAdd(outward, ring, Math.tan(cone)))
        })
      }
      children.forEach((child, k) => {
        placed.add(child)
        const step = balls[child]!.symbol === 'H' ? 0.52 : 0.62
        queue.push({ idx: child, parent: idx, pos: vAdd(pos, directions[k]!, step) })
      })
    }
    component++
  }
}

/**
 * Deterministic tidy-up for larger molecules (glucose and up): bonded atoms
 * settle at one clear stick length, non-bonded atoms push apart so no two
 * balls overlap, and the shape stays mostly in one plane (small z kept for
 * 3D depth) so the default view reads like a clean ball-and-stick diagram.
 * Same input always gives the same layout — no randomness, no motion.
 */
function relaxLayout(balls: AtomBall[], kind: ElectronInfo['kind'] = 'covalent', formula?: string, entryId?: string): void {
  const bonds = schematicBonds(balls, kind, formula, entryId)
  const n = balls.length
  const bonded = new Set(bonds.map(([a, b]) => Math.min(a, b) * 1000 + Math.max(a, b)))
  const isH = balls.map((b) => b.symbol === 'H')
  const pos = new Float64Array(n * 3)
  balls.forEach((b, i) => { pos[i * 3] = b.x; pos[i * 3 + 1] = b.y; pos[i * 3 + 2] = b.z * 0.5 })
  const force = new Float64Array(n * 3)
  const iterations = n <= 30 ? 170 : 120
  for (let iter = 0; iter < iterations; iter++) {
    force.fill(0)
    for (const [a, b] of bonds) {
      const dx = pos[b * 3]! - pos[a * 3]!
      const dy = pos[b * 3 + 1]! - pos[a * 3 + 1]!
      const dz = pos[b * 3 + 2]! - pos[a * 3 + 2]!
      const len = Math.hypot(dx, dy, dz) || 0.001
      const target = isH[a] || isH[b] ? 0.56 : 0.68
      const k = ((len - target) / len) * 0.08
      force[a * 3]! += dx * k; force[a * 3 + 1]! += dy * k; force[a * 3 + 2]! += dz * k
      force[b * 3]! -= dx * k; force[b * 3 + 1]! -= dy * k; force[b * 3 + 2]! -= dz * k
    }
    for (let a = 0; a < n; a++) {
      for (let b = a + 1; b < n; b++) {
        if (bonded.has(a * 1000 + b)) continue
        const dx = pos[b * 3]! - pos[a * 3]!
        const dy = pos[b * 3 + 1]! - pos[a * 3 + 1]!
        const dz = pos[b * 3 + 2]! - pos[a * 3 + 2]!
        const len = Math.hypot(dx, dy, dz) || 0.001
        const min = isH[a] && isH[b] ? 0.48 : isH[a] || isH[b] ? 0.58 : 0.72
        if (len >= min) continue
        const k = -((min - len) / len) * 0.12
        force[a * 3]! += dx * k; force[a * 3 + 1]! += dy * k; force[a * 3 + 2]! += dz * k
        force[b * 3]! -= dx * k; force[b * 3 + 1]! -= dy * k; force[b * 3 + 2]! -= dz * k
      }
    }
    let maxStep = 0
    for (let i = 0; i < n; i++) {
      // Gentle centring + flattening: readable default view, still 3D.
      const fx = force[i * 3]! - pos[i * 3]! * 0.0015
      const fy = force[i * 3 + 1]! - pos[i * 3 + 1]! * 0.0015
      const fz = force[i * 3 + 2]! - pos[i * 3 + 2]! * 0.035
      const mag = Math.hypot(fx, fy, fz)
      const k = mag > 0.03 ? 0.03 / mag : 1
      maxStep = Math.max(maxStep, mag * k)
      pos[i * 3]! += fx * k; pos[i * 3 + 1]! += fy * k; pos[i * 3 + 2]! += fz * k
    }
    if (iter > 120 && maxStep < 0.0006) break
  }
  let cx = 0, cy = 0, cz = 0
  for (let i = 0; i < n; i++) { cx += pos[i * 3]!; cy += pos[i * 3 + 1]!; cz += pos[i * 3 + 2]! }
  balls.forEach((ball, i) => {
    ball.x = pos[i * 3]! - cx / n
    ball.y = pos[i * 3 + 1]! - cy / n
    ball.z = pos[i * 3 + 2]! - cz / n
  })
}

const HALOGENS = new Set(['F', 'Cl', 'Br', 'I'])
const OXY_CENTRES = new Set(['B', 'C', 'Si', 'N', 'P', 'As', 'Sb', 'S', 'Se', 'Te', 'Cl', 'Br', 'I'])

/** Max schematic sticks per atom. Expanded oxyacid centres keep every
 * oxygen: Cl in HClO4 has degree 4 (cap was 1 — the screenshot mistake),
 * S in H2SO4 degree 4, P in H3PO4 degree 4. Terminal halogen stays 1. */
function degreeCap(symbol: string, kind: ElectronInfo['kind'], counts: Map<string, number>): number {
  const v = VALENCE_ELECTRONS[symbol] ?? null
  if (v === null) return 6
  if (kind === 'ionic' && METALS.has(symbol)) return Math.max(1, v)
  if (symbol === 'H' || symbol === 'F') return 1
  if (symbol === 'O') return 2
  const oxygenCount = counts.get('O') ?? 0
  // P in H3PO2 bonds to 2 H + 2 O (degree 4) — cap by valence, not by O count.
  if (['P', 'As', 'Sb'].includes(symbol)) return 5
  if (['S', 'Se', 'Te'].includes(symbol)) {
    // Sulfate S bonds to exactly 4 O; extra O are hydrate waters, not S–O.
    const sulfate = symbol === 'S' && oxygenCount >= 4 && [...counts.keys()].some((s) => METALS.has(s))
    return sulfate ? 4 : 6
  }
  if (['Cl', 'Br', 'I'].includes(symbol)) {
    // Halogen is an oxyacid centre only when nothing else can be the centre:
    // in chloroacetic acid Cl bonds to carbon, in chlorosulfonic acid to S.
    const oxyCentre =
      (counts.get(symbol) ?? 0) === 1 && oxygenCount >= 2 &&
      !counts.has('C') && !counts.has('S') && !counts.has('P') && !counts.has('N')
    return oxyCentre ? Math.min(7, oxygenCount) : 1
  }
  if (symbol === 'N') {
    // Nitrate nitrogen bonds to exactly 3 oxygens (Pb(NO3)2 was drawn
    // with one N bonded to 4 O and the other to 2, v7.57.0).
    const oxygens = counts.get('O') ?? 0
    if (oxygens >= 3 && !counts.has('C') && !counts.has('H')) return 3
    return 4
  }
  if (['B', 'C', 'Si'].includes(symbol)) return 4
  if (METALS.has(symbol)) return Math.max(1, v)
  return Math.max(1, bondContributionOf(symbol) ?? 1)
}

/**
 * Chemical-rule schematic bond graph — who is bound to whom.
 * Heavy skeleton grows from the centre atom by chemical priority, not by
 * nearest position: oxyacid centre–O bonds win, O–O and halogen–halogen
 * are forbidden (except peroxide H2O2 / diatomic O2, Cl2), C–C skeleton
 * before C–O leaves in glucose. H then attaches to oxygen in oxyacids
 * (OH group), else heteroatom, else carbon. One connected graph for a
 * single molecule; valence degree caps respected. Honest schematic —
 * formula alone gives no exact structure, but connectivity is chemical.
 */
/** Formulas whose exact structure still cannot be drawn honestly.
 * Plaster of Paris has fractional water (CaSO4·1/2H2O) — the ball count
 * itself is fractional, so it keeps the honest atom-count model only.
 * Every other formerly-suppressed formula now has curated connectivity
 * below (v7.55.0). */
export const COMPLEX_STRUCTURE_FORMULAS = new Set(['CaSO4·1/2H2O'])
export const isComplexStructure = (formula?: string) => !!formula && COMPLEX_STRUCTURE_FORMULAS.has(formula)

/**
 * Curated exact connectivity for ring/nitro/peroxide compounds whose
 * structure a formula alone cannot tell (v7.55.0, Abuzer: missing 3D
 * structure/bonding add karo). Bonds are written by element occurrence:
 * i('C', 2) = the third carbon ball. Desired double bonds are listed
 * first so electronAccounting places extra pairs on them (terminal =O
 * always wins first). Each graph was checked atom by atom: ring sizes,
 * nitro groups, peroxide bridges and H counts are the real structure.
 */
type Occurrence = (symbol: string, n: number) => number
const CURATED_BONDS: Record<string, (i: Occurrence) => [number, number][]> = {
  // Fluorometallate acids: H+ next to [BF4]- / [SiF6]2- / [PF6]- / [SbF6]-.
  HBF4: (i) => [0, 1, 2, 3].map((n) => [i('B', 0), i('F', n)] as [number, number]),
  H2SiF6: (i) => [0, 1, 2, 3, 4, 5].map((n) => [i('Si', 0), i('F', n)] as [number, number]),
  HPF6: (i) => [0, 1, 2, 3, 4, 5].map((n) => [i('P', 0), i('F', n)] as [number, number]),
  HSbF6: (i) => [0, 1, 2, 3, 4, 5].map((n) => [i('Sb', 0), i('F', n)] as [number, number]),
  // Pyridine: aromatic C5H5N ring, H on every carbon, none on nitrogen.
  C5H5N: (i) => [
    [i('C', 0), i('C', 1)], [i('C', 2), i('C', 3)], [i('C', 4), i('N', 0)],
    [i('C', 1), i('C', 2)], [i('C', 3), i('C', 4)], [i('N', 0), i('C', 0)],
    ...[0, 1, 2, 3, 4].map((n) => [i('C', n), i('H', n)] as [number, number]),
  ],
  // Paracetamol: HO–phenyl–NH–CO–CH3 (para).
  C8H9NO2: (i) => [
    [i('C', 0), i('C', 1)], [i('C', 2), i('C', 3)], [i('C', 4), i('C', 5)],
    [i('C', 1), i('C', 2)], [i('C', 3), i('C', 4)], [i('C', 5), i('C', 0)],
    [i('C', 0), i('O', 0)], [i('O', 0), i('H', 0)],
    [i('C', 3), i('N', 0)], [i('N', 0), i('H', 1)], [i('N', 0), i('C', 6)],
    [i('C', 6), i('O', 1)], [i('C', 6), i('C', 7)],
    [i('C', 1), i('H', 2)], [i('C', 2), i('H', 3)], [i('C', 4), i('H', 4)], [i('C', 5), i('H', 5)],
    [i('C', 7), i('H', 6)], [i('C', 7), i('H', 7)], [i('C', 7), i('H', 8)],
  ],
  // Aspirin: phenyl–COOH with –O–CO–CH3 next to it (ortho).
  C9H8O4: (i) => [
    [i('C', 0), i('C', 1)], [i('C', 2), i('C', 3)], [i('C', 4), i('C', 5)],
    [i('C', 1), i('C', 2)], [i('C', 3), i('C', 4)], [i('C', 5), i('C', 0)],
    [i('C', 0), i('C', 6)], [i('C', 6), i('O', 0)], [i('C', 6), i('O', 1)], [i('O', 1), i('H', 0)],
    [i('C', 1), i('O', 2)], [i('O', 2), i('C', 7)], [i('C', 7), i('O', 3)], [i('C', 7), i('C', 8)],
    [i('C', 2), i('H', 1)], [i('C', 3), i('H', 2)], [i('C', 4), i('H', 3)], [i('C', 5), i('H', 4)],
    [i('C', 8), i('H', 5)], [i('C', 8), i('H', 6)], [i('C', 8), i('H', 7)],
  ],
  // Ibuprofen: isobutyl–phenyl–CH(CH3)–COOH (para).
  C13H18O2: (i) => [
    [i('C', 0), i('C', 1)], [i('C', 2), i('C', 3)], [i('C', 4), i('C', 5)],
    [i('C', 1), i('C', 2)], [i('C', 3), i('C', 4)], [i('C', 5), i('C', 0)],
    [i('C', 0), i('C', 6)], [i('C', 6), i('C', 7)], [i('C', 7), i('C', 8)], [i('C', 7), i('C', 9)],
    [i('C', 3), i('C', 10)], [i('C', 10), i('C', 11)], [i('C', 10), i('C', 12)],
    [i('C', 12), i('O', 0)], [i('C', 12), i('O', 1)], [i('O', 1), i('H', 0)],
    [i('C', 1), i('H', 1)], [i('C', 2), i('H', 2)], [i('C', 4), i('H', 3)], [i('C', 5), i('H', 4)],
    [i('C', 6), i('H', 5)], [i('C', 6), i('H', 6)], [i('C', 7), i('H', 7)],
    [i('C', 8), i('H', 8)], [i('C', 8), i('H', 9)], [i('C', 8), i('H', 10)],
    [i('C', 9), i('H', 11)], [i('C', 9), i('H', 12)], [i('C', 9), i('H', 13)],
    [i('C', 10), i('H', 14)],
    [i('C', 11), i('H', 15)], [i('C', 11), i('H', 16)], [i('C', 11), i('H', 17)],
  ],
  // Glyphosate: HOOC–CH2–NH–CH2–P(=O)(OH)2.
  C3H8NO5P: (i) => [
    [i('C', 0), i('O', 0)], [i('C', 0), i('O', 1)], [i('O', 1), i('H', 0)],
    [i('C', 0), i('C', 1)], [i('C', 1), i('H', 1)], [i('C', 1), i('H', 2)],
    [i('C', 1), i('N', 0)], [i('N', 0), i('H', 3)],
    [i('N', 0), i('C', 2)], [i('C', 2), i('H', 4)], [i('C', 2), i('H', 5)],
    [i('C', 2), i('P', 0)], [i('P', 0), i('O', 2)],
    [i('P', 0), i('O', 3)], [i('O', 3), i('H', 6)],
    [i('P', 0), i('O', 4)], [i('O', 4), i('H', 7)],
  ],
  // Triflic acid: CF3–S(=O)2–OH.
  CF3SO3H: (i) => [
    [i('C', 0), i('F', 0)], [i('C', 0), i('F', 1)], [i('C', 0), i('F', 2)],
    [i('C', 0), i('S', 0)], [i('S', 0), i('O', 0)], [i('S', 0), i('O', 1)],
    [i('S', 0), i('O', 2)], [i('O', 2), i('H', 0)],
  ],
  // Sodium thiosulfate: Na+ Na+ [O3S–S]2-.
  Na2S2O3: (i) => [
    [i('S', 0), i('O', 0)], [i('S', 0), i('O', 1)], [i('S', 0), i('O', 2)],
    [i('S', 0), i('S', 1)],
    [i('Na', 0), i('O', 0)], [i('Na', 1), i('O', 1)],
  ],
  // Dithionic acid: HO3S–SO3H (S–S bond).
  H2S2O6: (i) => [
    [i('S', 0), i('S', 1)],
    [i('S', 0), i('O', 0)], [i('S', 0), i('O', 1)], [i('S', 0), i('O', 2)], [i('O', 2), i('H', 0)],
    [i('S', 1), i('O', 3)], [i('S', 1), i('O', 4)], [i('S', 1), i('O', 5)], [i('O', 5), i('H', 1)],
  ],
  // Peroxydisulfuric acid: HO3S–O–O–SO3H (peroxide bridge).
  H2S2O8: (i) => [
    [i('S', 0), i('O', 0)], [i('S', 0), i('O', 1)], [i('S', 0), i('O', 2)], [i('O', 2), i('H', 0)],
    [i('S', 0), i('O', 3)], [i('O', 3), i('O', 4)], [i('O', 4), i('S', 1)],
    [i('S', 1), i('O', 5)], [i('S', 1), i('O', 6)], [i('S', 1), i('O', 7)], [i('O', 7), i('H', 1)],
  ],
  // Caro's acid: HO–S(=O)2–O–OH (peroxide end).
  H2SO5: (i) => [
    [i('S', 0), i('O', 0)], [i('S', 0), i('O', 1)],
    [i('S', 0), i('O', 2)], [i('O', 2), i('H', 0)],
    [i('S', 0), i('O', 3)], [i('O', 3), i('O', 4)], [i('O', 4), i('H', 1)],
  ],
  // Nitroglycerin: glycerol backbone, each carbon carries –O–NO2.
  C3H5N3O9: (i) => [
    [i('C', 0), i('C', 1)], [i('C', 1), i('C', 2)],
    [i('C', 0), i('O', 0)], [i('O', 0), i('N', 0)], [i('N', 0), i('O', 1)], [i('N', 0), i('O', 2)],
    [i('C', 1), i('O', 3)], [i('O', 3), i('N', 1)], [i('N', 1), i('O', 4)], [i('N', 1), i('O', 5)],
    [i('C', 2), i('O', 6)], [i('O', 6), i('N', 2)], [i('N', 2), i('O', 7)], [i('N', 2), i('O', 8)],
    [i('C', 0), i('H', 0)], [i('C', 0), i('H', 1)], [i('C', 1), i('H', 2)],
    [i('C', 2), i('H', 3)], [i('C', 2), i('H', 4)],
  ],
  // TNT: toluene ring with NO2 at 2,4,6 positions.
  C7H5N3O6: (i) => [
    [i('C', 0), i('C', 1)], [i('C', 2), i('C', 3)], [i('C', 4), i('C', 5)],
    [i('C', 1), i('C', 2)], [i('C', 3), i('C', 4)], [i('C', 5), i('C', 0)],
    [i('C', 0), i('C', 6)],
    [i('C', 1), i('N', 0)], [i('N', 0), i('O', 0)], [i('N', 0), i('O', 1)],
    [i('C', 3), i('N', 1)], [i('N', 1), i('O', 2)], [i('N', 1), i('O', 3)],
    [i('C', 5), i('N', 2)], [i('N', 2), i('O', 4)], [i('N', 2), i('O', 5)],
    [i('C', 2), i('H', 0)], [i('C', 4), i('H', 1)],
    [i('C', 6), i('H', 2)], [i('C', 6), i('H', 3)], [i('C', 6), i('H', 4)],
  ],
  // Picric acid: phenol ring with NO2 at 2,4,6 positions.
  C6H3N3O7: (i) => [
    [i('C', 0), i('C', 1)], [i('C', 2), i('C', 3)], [i('C', 4), i('C', 5)],
    [i('C', 1), i('C', 2)], [i('C', 3), i('C', 4)], [i('C', 5), i('C', 0)],
    [i('C', 0), i('O', 0)], [i('O', 0), i('H', 0)],
    [i('C', 1), i('N', 0)], [i('N', 0), i('O', 1)], [i('N', 0), i('O', 2)],
    [i('C', 3), i('N', 1)], [i('N', 1), i('O', 3)], [i('N', 1), i('O', 4)],
    [i('C', 5), i('N', 2)], [i('N', 2), i('O', 5)], [i('N', 2), i('O', 6)],
    [i('C', 2), i('H', 1)], [i('C', 4), i('H', 2)],
  ],
  // DDT: two chlorophenyl rings on one carbon next to CCl3.
  C14H9Cl5: (i) => [
    [i('C', 0), i('C', 1)], [i('C', 2), i('C', 3)], [i('C', 4), i('C', 5)],
    [i('C', 1), i('C', 2)], [i('C', 3), i('C', 4)], [i('C', 5), i('C', 0)],
    [i('C', 6), i('C', 7)], [i('C', 8), i('C', 9)], [i('C', 10), i('C', 11)],
    [i('C', 7), i('C', 8)], [i('C', 9), i('C', 10)], [i('C', 11), i('C', 6)],
    [i('C', 0), i('C', 12)], [i('C', 6), i('C', 12)], [i('C', 12), i('C', 13)],
    [i('C', 3), i('Cl', 0)], [i('C', 9), i('Cl', 1)],
    [i('C', 13), i('Cl', 2)], [i('C', 13), i('Cl', 3)], [i('C', 13), i('Cl', 4)],
    [i('C', 12), i('H', 0)],
    ...[1, 2, 4, 5, 7, 8, 10, 11].map((n, k) => [i('C', n), i('H', k + 1)] as [number, number]),
  ],
  // RDX: six-membered C–N ring, each nitrogen carries NO2.
  C3H6N6O6: (i) => [
    [i('C', 0), i('N', 0)], [i('N', 0), i('C', 1)], [i('C', 1), i('N', 1)],
    [i('N', 1), i('C', 2)], [i('C', 2), i('N', 2)], [i('N', 2), i('C', 0)],
    [i('N', 0), i('N', 3)], [i('N', 3), i('O', 0)], [i('N', 3), i('O', 1)],
    [i('N', 1), i('N', 4)], [i('N', 4), i('O', 2)], [i('N', 4), i('O', 3)],
    [i('N', 2), i('N', 5)], [i('N', 5), i('O', 4)], [i('N', 5), i('O', 5)],
    [i('C', 0), i('H', 0)], [i('C', 0), i('H', 1)],
    [i('C', 1), i('H', 2)], [i('C', 1), i('H', 3)],
    [i('C', 2), i('H', 4)], [i('C', 2), i('H', 5)],
  ],
  // Caffeine: fused 6+5 rings (xanthine), methyl on three nitrogens.
  C8H10N4O2: (i) => [
    [i('C', 1), i('C', 2)], [i('C', 4), i('N', 3)],
    [i('N', 0), i('C', 0)], [i('C', 0), i('N', 1)], [i('N', 1), i('C', 1)],
    [i('C', 2), i('C', 3)], [i('C', 3), i('N', 0)],
    [i('C', 0), i('O', 0)], [i('C', 3), i('O', 1)],
    [i('C', 1), i('N', 2)], [i('N', 2), i('C', 4)], [i('N', 3), i('C', 2)],
    [i('N', 0), i('C', 5)], [i('N', 1), i('C', 6)], [i('N', 2), i('C', 7)],
    [i('C', 4), i('H', 0)],
    ...[5, 6, 7].flatMap((c, k) => [0, 1, 2].map((h) => [i('C', c), i('H', 1 + k * 3 + h)] as [number, number])),
  ],
  // Nicotine: pyridine ring joined to N-methylpyrrolidine ring.
  C10H14N2: (i) => [
    [i('C', 0), i('C', 1)], [i('C', 2), i('C', 3)], [i('C', 4), i('N', 0)],
    [i('C', 1), i('C', 2)], [i('C', 3), i('C', 4)], [i('N', 0), i('C', 0)],
    [i('C', 2), i('C', 5)],
    [i('C', 5), i('C', 6)], [i('C', 6), i('C', 7)], [i('C', 7), i('C', 8)],
    [i('C', 8), i('N', 1)], [i('N', 1), i('C', 5)], [i('N', 1), i('C', 9)],
    [i('C', 0), i('H', 0)], [i('C', 1), i('H', 1)], [i('C', 3), i('H', 2)], [i('C', 4), i('H', 3)],
    [i('C', 5), i('H', 4)],
    [i('C', 6), i('H', 5)], [i('C', 6), i('H', 6)],
    [i('C', 7), i('H', 7)], [i('C', 7), i('H', 8)],
    [i('C', 8), i('H', 9)], [i('C', 8), i('H', 10)],
    [i('C', 9), i('H', 11)], [i('C', 9), i('H', 12)], [i('C', 9), i('H', 13)],
  ],
  // Sodium acetate: CH3-C(=O)-O- Na+ (dashed ionic contact, locked in
  // v7.57.0 so the carboxylate can never drift).
  C2H3NaO2: (i) => [
    [i('C', 1), i('O', 0)],
    [i('C', 0), i('C', 1)], [i('C', 1), i('O', 1)], [i('O', 1), i('Na', 0)],
    [i('C', 0), i('H', 0)], [i('C', 0), i('H', 1)], [i('C', 0), i('H', 2)],
  ],
  // Sodium benzoate: closed benzene ring + -C(=O)-O- Na+ (v7.57.0:
  // the generic graph left the ring open as a chain).
  C7H5NaO2: (i) => [
    [i('C', 0), i('C', 1)], [i('C', 2), i('C', 3)], [i('C', 4), i('C', 5)],
    [i('C', 6), i('O', 0)],
    [i('C', 1), i('C', 2)], [i('C', 3), i('C', 4)], [i('C', 5), i('C', 0)],
    [i('C', 0), i('C', 6)], [i('C', 6), i('O', 1)], [i('O', 1), i('Na', 0)],
    ...[1, 2, 3, 4, 5].map((n, k) => [i('C', n), i('H', k)] as [number, number]),
  ],
  // Methyl orange: (CH3)2N-phenyl-N=N-phenyl-SO3- Na+ (v7.57.0: was
  // covalent Na-O, S-H bonds and open rings). Desired doubles first.
  C14H14N3NaO3S: (i) => [
    [i('C', 0), i('C', 1)], [i('C', 2), i('C', 3)], [i('C', 4), i('C', 5)],
    [i('C', 6), i('C', 7)], [i('C', 8), i('C', 9)], [i('C', 10), i('C', 11)],
    [i('N', 1), i('N', 2)],
    [i('C', 1), i('C', 2)], [i('C', 3), i('C', 4)], [i('C', 5), i('C', 0)],
    [i('C', 7), i('C', 8)], [i('C', 9), i('C', 10)], [i('C', 11), i('C', 6)],
    [i('C', 0), i('N', 0)], [i('N', 0), i('C', 12)], [i('N', 0), i('C', 13)],
    [i('C', 3), i('N', 1)], [i('N', 2), i('C', 6)],
    [i('C', 9), i('S', 0)],
    [i('S', 0), i('O', 0)], [i('S', 0), i('O', 1)], [i('S', 0), i('O', 2)],
    [i('O', 2), i('Na', 0)],
    ...[1, 2, 4, 5, 7, 8, 10, 11].map((n, k) => [i('C', n), i('H', k)] as [number, number]),
    ...[0, 1, 2].map((k) => [i('C', 12), i('H', 8 + k)] as [number, number]),
    ...[0, 1, 2].map((k) => [i('C', 13), i('H', 11 + k)] as [number, number]),
  ],
  // Methylene blue: phenothiazinium dye cation + Cl- (v7.57.0: was
  // C-Cl covalent with an S-H bond). Two benzene rings fused to a
  // central S/N ring, dimethylamino group on each outer ring.
  C16H18ClN3S: (i) => [
    [i('C', 1), i('C', 2)], [i('C', 3), i('C', 4)], [i('C', 5), i('C', 0)],
    [i('C', 7), i('C', 8)], [i('C', 9), i('C', 10)], [i('C', 11), i('C', 6)],
    [i('C', 0), i('C', 1)], [i('C', 2), i('C', 3)], [i('C', 4), i('C', 5)],
    [i('C', 6), i('C', 7)], [i('C', 8), i('C', 9)], [i('C', 10), i('C', 11)],
    [i('S', 0), i('C', 0)], [i('S', 0), i('C', 6)],
    [i('N', 0), i('C', 5)], [i('N', 0), i('C', 11)], [i('N', 0), i('Cl', 0)],
    [i('C', 3), i('N', 1)], [i('N', 1), i('C', 12)], [i('N', 1), i('C', 13)],
    [i('C', 9), i('N', 2)], [i('N', 2), i('C', 14)], [i('N', 2), i('C', 15)],
    ...[1, 2, 4, 7, 8, 10].map((n, k) => [i('C', n), i('H', k)] as [number, number]),
    ...[12, 13, 14, 15].flatMap((c, k) => [0, 1, 2].map((h) => [i('C', c), i('H', 6 + k * 3 + h)] as [number, number])),
  ],
}

/** Entry-specific curated connectivity where one formula is two real
 * structures (v7.57.0): glucose is a 6-membered pyranose ring (5C+O,
 * CH2OH arm), fructose a 5-membered furanose ring (4C+O, two CH2OH
 * arms, anomeric carbon with no H). Same formula C6H12O6, different
 * arrangement — the formula alone cannot tell them apart. */
const CURATED_ENTRY_BONDS: Record<string, (i: Occurrence) => [number, number][]> = {
  glucose: (i) => [
    [i('C', 0), i('C', 1)], [i('C', 1), i('C', 2)], [i('C', 2), i('C', 3)],
    [i('C', 3), i('C', 4)], [i('C', 4), i('O', 0)], [i('O', 0), i('C', 0)],
    [i('C', 4), i('C', 5)],
    [i('C', 0), i('O', 1)], [i('O', 1), i('H', 0)],
    [i('C', 1), i('O', 2)], [i('O', 2), i('H', 1)],
    [i('C', 2), i('O', 3)], [i('O', 3), i('H', 2)],
    [i('C', 3), i('O', 4)], [i('O', 4), i('H', 3)],
    [i('C', 5), i('O', 5)], [i('O', 5), i('H', 4)],
    ...[0, 1, 2, 3, 4].map((n, k) => [i('C', n), i('H', 5 + k)] as [number, number]),
    [i('C', 5), i('H', 10)], [i('C', 5), i('H', 11)],
  ],
  fructose: (i) => [
    [i('C', 0), i('C', 1)], [i('C', 1), i('C', 2)], [i('C', 2), i('C', 3)],
    [i('C', 3), i('O', 0)], [i('O', 0), i('C', 0)],
    [i('C', 0), i('C', 4)], [i('C', 3), i('C', 5)],
    [i('C', 0), i('O', 1)], [i('O', 1), i('H', 0)],
    [i('C', 1), i('O', 2)], [i('O', 2), i('H', 1)],
    [i('C', 2), i('O', 3)], [i('O', 3), i('H', 2)],
    [i('C', 4), i('O', 4)], [i('O', 4), i('H', 3)],
    [i('C', 5), i('O', 5)], [i('O', 5), i('H', 4)],
    ...[1, 2, 3].map((n, k) => [i('C', n), i('H', 5 + k)] as [number, number]),
    [i('C', 4), i('H', 8)], [i('C', 4), i('H', 9)],
    [i('C', 5), i('H', 10)], [i('C', 5), i('H', 11)],
  ],
}

export const hasCuratedBonds = (formula?: string) => !!formula && formula in CURATED_BONDS

export function schematicBonds(
  balls: AtomBall[],
  kind: ElectronInfo['kind'] = 'covalent',
  formula?: string,
  entryId?: string,
): [number, number][] {
  if (isComplexStructure(formula)) return []
  const curated = (entryId && CURATED_ENTRY_BONDS[entryId]) || (formula && CURATED_BONDS[formula])
  if (curated) {
    const occurrence: Occurrence = (symbol, n) => {
      let seen = -1
      for (let idx = 0; idx < balls.length; idx++) {
        if (balls[idx]!.symbol === symbol && ++seen === n) return idx
      }
      return -1
    }
    return curated(occurrence).filter(([a, b]) => a >= 0 && b >= 0)
  }
  const bonds: [number, number][] = []
  const seen = new Set<string>()
  const degree = balls.map(() => 0)
  const counts = new Map<string, number>()
  for (const b of balls) counts.set(b.symbol, (counts.get(b.symbol) ?? 0) + 1)
  const cap = balls.map((b) => degreeCap(b.symbol, kind, counts))
  const add = (a: number, b: number, force = false): boolean => {
    if (a === b) return false
    const key = a < b ? `${a}-${b}` : `${b}-${a}`
    if (seen.has(key)) return false
    if (!force && (degree[a]! >= cap[a]! || degree[b]! >= cap[b]!)) return false
    seen.add(key); bonds.push([a, b]); degree[a]!++; degree[b]!++
    return true
  }
  const heavy = balls.map((_, i) => i).filter((i) => balls[i]!.symbol !== 'H')
  const hydrogenCount = counts.get('H') ?? 0
  const carbonCount = counts.get('C') ?? 0
  const nitrogenCount = counts.get('N') ?? 0
  const oxygenCount = counts.get('O') ?? 0
  const isPeroxide = oxygenCount === 2 && hydrogenCount === 2 && heavy.length === 2
  const onlyHeavySymbol = heavy.length > 0 && heavy.every((i) => balls[i]!.symbol === balls[heavy[0]!]!.symbol)

  // ---- Structural groups the formula itself declares ---------------------
  // NH4OH / (NH4)2HPO4 / NH4NO3: ammonium N carries 4 H and NO heavy-atom
  // covalent bond — it is a cation next to an anion (ionic contact stick).
  // CuSO4·5H2O: the ·5H2O oxygens are water, never bonded to sulfur.
  // Quaternary ammonium hydroxides (TMAH/TBAH/choline): N bonds 4 carbons,
  // the OH oxygen is a separate hydroxide ion, never an N–O covalent bond.
  const ammoniumCount = formula
    ? (formula.match(/\(NH4\)(\d*)/)?.[1] ? Number(formula.match(/\(NH4\)(\d*)/)![1]) : formula.includes('(NH4)') ? 1 : /^NH4/.test(formula) ? 1 : 0)
    : 0
  const waterCount = formula
    ? formula.split('·').slice(1).reduce((sum, seg) => {
        const m = seg.trim().match(/^(\d+(?:\/\d+)?)H2O$/)
        if (!m) return sum
        return sum + (m[1]!.includes('/') ? Number(m[1]!.split('/')[0]) / Number(m[1]!.split('/')[1]) : Number(m[1]))
      }, 0)
    : 0
  const quaternaryHydroxide =
    nitrogenCount === 1 && carbonCount >= 4 && oxygenCount >= 1 && hydrogenCount >= 13 &&
    /hydroxide|alkali/i.test(formula ?? '') === false && kind === 'ionic'
  const nitrogenIdx = heavy.filter((i) => balls[i]!.symbol === 'N')
  const oxygenIdx = heavy.filter((i) => balls[i]!.symbol === 'O')
  const ammoniumN = new Set(nitrogenIdx.slice(0, ammoniumCount))
  const waterO = new Set(oxygenIdx.slice(Math.max(0, oxygenIdx.length - Math.round(waterCount))))
  if (waterCount === 0) waterO.clear()
  // Hydroxide oxygen of NH4OH / quaternary hydroxide: one O is OH− alone.
  const hydroxideO = new Set<number>()
  if ((ammoniumCount > 0 && /^NH4OH$/.test(formula ?? '')) || quaternaryHydroxide) {
    const free = oxygenIdx.find((i) => !waterO.has(i))
    if (free !== undefined) hydroxideO.add(free)
  }
  const reserved = new Set([...ammoniumN, ...waterO, ...hydroxideO])
  // Nitrogen heavy-degree by pattern: amine N bonds up to 3 carbons,
  // amino-acid/amide N only 1-2, aniline N 1, pyridine ring N 2.
  const halogenCount = [...counts.entries()].filter(([s]) => HALOGENS.has(s)).reduce((n, [, c]) => n + c, 0)
  const dbe = carbonCount > 0 ? carbonCount - (hydrogenCount + halogenCount) / 2 + nitrogenCount / 2 + 1 : 0
  for (const i of nitrogenIdx) {
    if (ammoniumN.has(i) || quaternaryHydroxide) cap[i] = 4
    else if (nitrogenCount === 1 && oxygenCount === 0 && dbe === 0) cap[i] = Math.min(3, Math.max(1, carbonCount))
    else if (nitrogenCount === 1 && oxygenCount >= 2 && carbonCount >= 2 && hydrogenCount >= 5) cap[i] = 1
    else if (nitrogenCount === 1 && carbonCount >= 6 && dbe >= 4) cap[i] = 1
    else if (nitrogenCount === 1 && carbonCount === 5 && dbe >= 4) cap[i] = 2
    else if (nitrogenCount === 1 && carbonCount >= 4 && dbe === 1) cap[i] = 2
  }

  // N–O covalent bonds are real only in hydroxylamine, nitro groups and
  // nitrate/nitrite. In amino acids, amides, urea, caffeine, morpholine and
  // ammonium salts there is NO N–O bond (teacher-audit class of mistake).
  const nitroLike =
    (nitrogenCount >= 1 && oxygenCount >= 2 * nitrogenCount && hydrogenCount <= 5 &&
    !(carbonCount >= 2 && nitrogenCount === 1 && hydrogenCount >= 5)) ||
    // Ammonium nitrate: the non-ammonium N is the nitrate centre.
    (ammoniumCount > 0 && nitrogenCount > ammoniumCount && oxygenCount >= 3)
  const hydroxylamine = nitrogenCount === 1 && oxygenCount === 1 && hydrogenCount === 3 && carbonCount === 0
  const allowNO = nitroLike || hydroxylamine ||
    // Nitrogen oxides NO / NO2 / N2O: N–O is the whole molecule.
    (carbonCount === 0 && hydrogenCount === 0 && nitrogenCount >= 1 && oxygenCount >= 1 && heavy.length === nitrogenCount + oxygenCount)

  const pairScore = (a: number, b: number): number => {
    const sa = balls[a]!.symbol
    const sb = balls[b]!.symbol
    // Reserved ion/water groups: no covalent heavy bonds, except water
    // oxygen coordinating a metal (CuSO4·5H2O) as an ionic contact.
    if (ammoniumN.has(a) || ammoniumN.has(b)) return 100
    if (hydroxideO.has(a) || hydroxideO.has(b)) return 100
    if (waterO.has(a) || waterO.has(b)) {
      const other = waterO.has(a) ? sb : sa
      return METALS.has(other) ? 2 : 100
    }
    if (sa === sb) {
      if (sa === 'C') return 0
      if (sa === 'Si') return 2
      if (sa === 'N' && nitrogenCount === 2 && oxygenCount === 1 && carbonCount === 0) return 0
      if (['S', 'P', 'N'].includes(sa)) return 3
      if (sa === 'O') return isPeroxide || onlyHeavySymbol ? 1 : 100
      if (HALOGENS.has(sa)) return onlyHeavySymbol ? 1 : 100
      if (METALS.has(sa)) return 80
      return 20
    }
    if (sa === 'O' || sb === 'O') {
      const other = sa === 'O' ? sb : sa
      if (METALS.has(other)) return 0
      if (other === 'N') return allowNO && !(counts.has('S') && carbonCount === 0) ? 0 : 100
      if (HALOGENS.has(other)) {
        // Cl–O only in true halogen oxyacids/hypochlorites. With carbon or
        // sulfur present the halogen bonds there instead (chloroacetic
        // acid C–Cl, chlorosulfonic acid S–Cl — never Cl–O).
        return carbonCount > 0 || counts.has('S') || counts.has('P') ? 100 : 0
      }
      // Carbonate/bicarbonate carbon is the polyatomic centre: it bonds
      // to ALL its oxygens before the metal grabs one (MgCO3 was drawn
      // with carbon bonded to only 2 of its 3 oxygens, v7.57.0).
      if (other === 'C') return carbonCount === 1 && oxygenCount >= 3 ? -1 : 2
      // Centre–O bonds form before metal···O contacts, so sulfate keeps
      // all 4 S–O bonds instead of losing one oxygen to the metal.
      if (OXY_CENTRES.has(other)) return -1
      return 100
    }
    if (HALOGENS.has(sa) || HALOGENS.has(sb)) {
      const other = HALOGENS.has(sa) ? sb : sa
      if (HALOGENS.has(other)) return 100
      if (other === 'C') return 0
      if (METALS.has(other) || OXY_CENTRES.has(other)) return 1
      return 5
    }
    if (METALS.has(sa) !== METALS.has(sb)) {
      const other = METALS.has(sa) ? sb : sa
      // Ionic metal binds the anion oxygen/halogen, never the polyatomic
      // centre (Na2CO3: Na–O, C–O; not Na–C leaving an O to fake O–O).
      if (oxygenCount > 0 && OXY_CENTRES.has(other)) return 50
      return kind === 'ionic' ? 0 : 2
    }
    if (sa === 'C' || sb === 'C') {
      const other = sa === 'C' ? sb : sa
      // Amine/amide nitrogen bonds carbon before carbon chains grow past
      // it (triethylamine N–C x3, urea C–N x2, glycine C–N).
      if (other === 'N') return 0
      return 1
    }
    if (METALS.has(sa) && METALS.has(sb)) return 80
    return 3
  }

  // Heavy skeleton: Prim growth from the centre so oxygens attach to the
  // centre (Cl/S/P/N) instead of chaining O–O among themselves.
  const skeleton = heavy.filter((i) => !reserved.has(i))
  if (skeleton.length > 1) {
    const rootScore = (i: number) => {
      const sym = balls[i]!.symbol
      const single = (counts.get(sym) ?? 0) === 1 ? 4 : 0
      const centre = OXY_CENTRES.has(sym) && sym !== 'C' ? 6 : sym === 'C' ? 3 : METALS.has(sym) ? 2 : 0
      return centre + single + cap[i]!
    }
    const root = [...skeleton].sort((a, b) => rootScore(b) - rootScore(a) || a - b)[0]!
    const inTree = new Set<number>([root])
    while (inTree.size < skeleton.length) {
      let best: { a: number; b: number; cost: number } | null = null
      for (const a of inTree) {
        for (const b of skeleton) {
          if (inTree.has(b)) continue
          const score = pairScore(a, b)
          if (score >= 100) continue
          if (degree[a]! >= cap[a]! || degree[b]! >= cap[b]!) continue
          const cost = score * 10 + (balls[a]!.symbol === 'N' ? 0 : degree[a]!) + degree[b]!
          if (!best || cost < best.cost) best = { a, b, cost }
        }
      }
      if (!best) break
      add(best.a, best.b)
      inTree.add(best.b)
    }
    // Connect any remainder rather than leaving separate groups on screen.
    for (const b of skeleton) {
      if (inTree.has(b)) continue
      const candidates = [...inTree].sort((x, y) => pairScore(x, b) - pairScore(y, b) || degree[x]! - degree[y]!)
      let joined = false
      for (const a of candidates) {
        if (pairScore(a, b) >= 100) continue
        if (add(a, b)) { joined = true; break }
      }
      if (!joined && candidates.length && pairScore(candidates[0]!, b) < 100) {
        add(candidates[0]!, b, true)
      }
      inTree.add(b)
    }
    // Ring closure only when electron need says a ring/extra bond exists
    // (glucose ring, benzene) — never O–O, never in oxyacids. Unsaturated
    // rings close C–C/C–N (phenol, pyridine); saturated sugar rings close
    // through the ring oxygen (glucose pyranose C–O).
    const needPairs = Math.round(
      balls.reduce((sum, b) => sum + (bondContributionOf(b.symbol) ?? 0), 0) / 2,
    )
    const oxy = oxyacidContext([...counts.entries()].map(([symbol, count]) => ({ symbol, count })))
    const ringDiff = needPairs - bonds.length - hydrogenCount
    const terminalOxygens = skeleton.filter((i) => balls[i]!.symbol === 'O' && degree[i] === 1).length
    const saturatedRing = ringDiff === 1 && carbonCount >= 4 && hydrogenCount >= 2 * carbonCount
    const unsaturatedRing = ringDiff >= 3 && carbonCount >= 5 && terminalOxygens <= 3
    if (!oxy && skeleton.length >= 5 && (saturatedRing || unsaturatedRing)) {
      const maxRings = Math.min(skeleton.length >= 10 ? 2 : 1, ringDiff)
      const unsaturated = hydrogenCount < 2 * carbonCount
      for (let ring = 0; ring < maxRings; ring++) {
        let best: { a: number; b: number; cost: number } | null = null
        for (let x = 0; x < skeleton.length; x++) {
          for (let y = x + 1; y < skeleton.length; y++) {
            const a = skeleton[x]!, b = skeleton[y]!
            const key = a < b ? `${a}-${b}` : `${b}-${a}`
            if (seen.has(key)) continue
            const score = pairScore(a, b)
            if (score >= 100) continue
            if (degree[a]! >= cap[a]! || degree[b]! >= cap[b]!) continue
            const pair = [balls[a]!.symbol, balls[b]!.symbol].sort().join('-')
            const ringBonus = unsaturated
              ? pair === 'C-C' || pair === 'C-N' ? -20 : pair === 'C-O' ? 20 : 0
              : pair === 'C-O' ? -20 : 0
            const cost = ringBonus + score * 10 + degree[a]! + degree[b]!
            if (!best || cost < best.cost) best = { a, b, cost }
          }
        }
        if (!best || !add(best.a, best.b)) break
      }
    }
  }

  // Ionic contact sticks between ion groups (order 0 in accounting):
  // ammonium/quaternary cation centre to anion oxygen/halogen, water
  // oxygen to its metal. These show attraction, not a shared pair.
  const contactTargets = heavy.filter((i) => !reserved.has(i) && ['O', 'Cl', 'Br', 'F', 'I'].includes(balls[i]!.symbol))
  // Polyatomic salts: the metal keeps ionic contacts to anion oxygens
  // up to its valence (MgCO3: Mg···O x2 next to a complete CO3 group;
  // the tree alone left Mg with one contact after centre-first growth).
  if (kind === 'ionic' && oxygenCount >= 3) {
    for (const m of heavy.filter((i) => METALS.has(balls[i]!.symbol))) {
      const oxygens = oxygenIdx.filter((i) => !reserved.has(i))
        .sort((x, y) => degree[x]! - degree[y]! || x - y)
      // Only metals with a known fixed valence (Na 1, Mg/Ca 2, Al 3):
      // transition-metal coordination is not invented here.
      const metalCap = VALENCE_ELECTRONS[balls[m]!.symbol] ?? 0
      for (const o of oxygens) {
        if (degree[m]! >= metalCap) break
        add(m, o, true)
      }
    }
  }
  for (const n of ammoniumN) {
    const target = contactTargets.sort((x, y) => degree[x]! - degree[y]!)[0]
    if (target !== undefined) add(n, target, true)
  }
  if (quaternaryHydroxide && nitrogenIdx.length && hydroxideO.size) {
    add(nitrogenIdx[0]!, [...hydroxideO][0]!, true)
  }
  if (ammoniumCount > 0 && hydroxideO.size && ammoniumN.size) {
    add([...ammoniumN][0]!, [...hydroxideO][0]!, true)
  }
  for (const w of waterO) {
    const metal = heavy.find((i) => METALS.has(balls[i]!.symbol))
    if (metal !== undefined) add(w, metal, true)
  }

  // ---- Hydrogen placement by valence slots -------------------------------
  // Each heavy atom can hold a fixed number of bond-order units (C 4, N 3,
  // O 2, P 5 with oxygen...). Heavy bond orders are estimated first
  // (terminal O double bonds, ring doubles), then H fills the remaining
  // slots. This is what puts acetic acid's H as 3x C–H + 1x O–H instead
  // of 2x C–H + 2x O–H, and phenol's as 5x C–H + 1x O–H.
  const hydrogenIdx = balls.map((_, i) => i).filter((i) => balls[i]!.symbol === 'H')
  if (heavy.length === 0 && hydrogenIdx.length === 2) add(hydrogenIdx[0]!, hydrogenIdx[1]!, true)
  let hCursor = 0
  const placeH = (target: number, count: number) => {
    for (let k = 0; k < count && hCursor < hydrogenIdx.length; k++) {
      add(hydrogenIdx[hCursor++]!, target, true)
    }
  }
  for (const n of ammoniumN) placeH(n, 4)
  for (const w of waterO) placeH(w, 2)
  for (const o of hydroxideO) placeH(o, 1)

  const contributionTarget = (i: number): number => {
    const sym = balls[i]!.symbol
    if (sym === 'C' || sym === 'Si') return 4
    if (sym === 'N') return 3
    if (sym === 'O') return 2
    if (sym === 'B') return 3
    if (['P', 'As', 'Sb'].includes(sym)) return oxygenCount > 0 ? 5 : 3
    if (['S', 'Se', 'Te'].includes(sym)) return oxygenCount >= 2 ? 6 : 2
    if (HALOGENS.has(sym)) return cap[i]! > 1 ? 7 : 1
    return 0
  }
  const heavyBonds = bonds.filter(([a, b]) => balls[a]!.symbol !== 'H' && balls[b]!.symbol !== 'H')
  const orderSum = balls.map(() => 0)
  for (const [a, b] of heavyBonds) { orderSum[a]!++; orderSum[b]!++ }
  if (kind === 'covalent' && hydrogenIdx.length > hCursor) {
    const valenceKnown = balls.every((b) => (VALENCE_ELECTRONS[b.symbol] ?? null) !== null)
    if (valenceKnown) {
      const need = balls.reduce(
        (sum, b) => sum + (b.symbol === 'H' ? 1 : Math.max(0, 8 - (VALENCE_ELECTRONS[b.symbol] ?? 8))),
        0,
      )
      const oxy = oxyacidContext([...counts.entries()].map(([symbol, count]) => ({ symbol, count })))
      let targetPairs = Math.round(need / 2)
      if (oxy) targetPairs = 2 * (oxy.oxygenCount - oxy.hydroxylCount) + oxy.hydroxylCount + oxy.hydrogenCount
      // Phosphate centre carries one P=O double bond beyond octet need.
      if ((counts.get('P') ?? 0) === 1 && oxygenCount >= 4 && nitrogenCount > 0) targetPairs += 1
      let extra = targetPairs - heavyBonds.length - hydrogenCount
      const extraPriority = ([a, b]: [number, number]): number => {
        const sa = balls[a]!.symbol, sb = balls[b]!.symbol
        const terminalO = (idx: number) => balls[idx]!.symbol === 'O' && degree[idx] === 1 && !reserved.has(idx)
        // Phenol OH oxygen is single-bonded; the extra pairs belong to the ring.
        const phenolLike = oxygenCount === 1 && carbonCount >= 6 && dbe >= 4
        if ((terminalO(a) || terminalO(b)) && !phenolLike) return 0
        if (sa === 'C' && sb === 'C') return 1
        if ([sa, sb].sort().join('-') === 'C-N') return 2
        return 3
      }
      // Spread extra pairs (ring doubles alternate) instead of stacking
      // them on the first bonds — pyridine/phenol H slots depend on it.
      let guard = 0
      while (extra > 0 && guard++ < 200) {
        const feasible = heavyBonds.filter(([a, b]) =>
          orderSum[a]! < contributionTarget(a) && orderSum[b]! < contributionTarget(b))
        if (!feasible.length) break
        feasible.sort((x, y) =>
          Math.max(orderSum[x[0]]!, orderSum[x[1]]!) - Math.max(orderSum[y[0]]!, orderSum[y[1]]!) ||
          extraPriority(x) - extraPriority(y))
        const [a, b] = feasible[0]!
        orderSum[a]!++; orderSum[b]!++; extra--
      }
    }
  }
  const slots = heavy
    .filter((i) => !reserved.has(i))
    .map((i) => {
      let slot = Math.max(0, contributionTarget(i) - orderSum[i]!)
      // Nitro/nitrate oxygen never carries H; oxyanion O only via slots left.
      if (balls[i]!.symbol === 'O' && bonds.some(([a, b]) =>
        (a === i && balls[b]!.symbol === 'N') || (b === i && balls[a]!.symbol === 'N'))) slot = 0
      return { i, slot }
    })
    .filter((s) => s.slot > 0)
    // Carbon slots first, then heteroatom OH/NH — when slots exceed the H
    // count (resonance cases) the carbon skeleton keeps its hydrogens.
    .sort((x, y) => {
      const rank = (sym: string) => (sym === 'C' ? 0 : sym === 'N' ? 1 : sym === 'O' ? 2 : 3)
      return rank(balls[x.i]!.symbol) - rank(balls[y.i]!.symbol) || x.i - y.i
    })
  // Oxyacid OH count: H3PO2 has 1 OH + 2 P–H, H2SO3 has 2 OH + S=O,
  // HNO2 has 1 OH, HOCl's only oxygen is the OH (v7.57.0: the old
  // centre-valence formula put H on S in sulfurous acid and on N in
  // nitrous acid).
  const oxyCtx = oxyacidContext([...counts.entries()].map(([symbol, count]) => ({ symbol, count })))
  let ohLeft = oxyCtx ? oxyCtx.hydroxylCount : Infinity
  for (const s of slots) {
    if (hCursor >= hydrogenIdx.length) break
    let n = Math.min(s.slot, hydrogenIdx.length - hCursor)
    if (oxyCtx && balls[s.i]!.symbol === 'O') { n = Math.min(n, ohLeft); ohLeft -= n }
    placeH(s.i, n)
  }
  // Fallback for anything the slot model cannot place (metal hydrides,
  // ionic hydroxides/bicarbonates): oxygen first, then nitrogen, carbon.
  if (hCursor < hydrogenIdx.length) {
    const oxy = oxyacidContext([...counts.entries()].map(([symbol, count]) => ({ symbol, count })))
    const hPriority = (i: number): number => {
      const sym = balls[i]!.symbol
      if (oxy) return sym === 'O' ? 0 : sym === oxy.centre ? 90 : 10
      if (isPeroxide) return sym === 'O' ? 0 : 10
      if (sym === 'O' || sym === 'N') return 0
      if (HALOGENS.has(sym) || sym === 'S') return 1
      if (sym === 'C') return 2
      if (OXY_CENTRES.has(sym)) return 3
      if (METALS.has(sym)) return 4
      return 5
    }
    const sorted = [...heavy].filter((i) => !reserved.has(i)).sort(
      (x, y) => hPriority(x) - hPriority(y) || degree[x]! - degree[y]! || x - y,
    )
    while (hCursor < hydrogenIdx.length && sorted.length) {
      const h = hydrogenIdx[hCursor++]!
      let placed = false
      for (const t of sorted) if (add(h, t)) { placed = true; break }
      if (!placed) add(h, sorted[0]!, true)
    }
  }
  return bonds
}

export interface ElectronAccounting {
  readonly kind: ElectronInfo['kind']
  /** False when valence is unknown / mixture / scaled — dots would be invented. */
  readonly renderable: boolean
  readonly totalValence: number | null
  /** Dots drawn in total. Equals totalValence when renderable. */
  readonly totalDots: number | null
  readonly sharedPairDots: number
  readonly loneDots: number
  readonly transferredDots: number
  readonly seaDots: number
  /** Bond order per schematic bond (1 single, 2 double, 3 triple; 0 = transfer stick). */
  readonly bondOrders: readonly number[]
  /** Per shown atom: own electrons in bonds, own lone electrons. */
  readonly perAtom: readonly { symbol: string; contributed: number; lone: number }[]
}

/**
 * Exact electron-dot accounting for the 3D model — the HCl fix.
 * Every valence electron is drawn exactly once: either in a shared pair
 * (1 from each atom), as a lone dot, as a transferred dot, or in the
 * metallic sea. HCl: 8 dots = 2 shared + 6 Cl lone + 0 extra H dots.
 * CO2: bond orders 2+2, 16 dots. Glucose: 72 dots = 48 shared + 24 lone.
 */
export function electronAccounting(
  composition: Composition | null,
  typeLabel: string,
  isMixture: boolean,
  balls: readonly AtomBall[],
  bonds: readonly [number, number][],
  scaled = false,
  entryId?: string,
): ElectronAccounting {
  const info = electronInfoOf(composition, typeLabel, isMixture, entryId)
  const empty: ElectronAccounting = {
    kind: info.kind, renderable: false, totalValence: info.totalValence,
    totalDots: null, sharedPairDots: 0, loneDots: 0, transferredDots: 0,
    seaDots: 0, bondOrders: bonds.map(() => 0), perAtom: [],
  }
  if (isMixture || !composition || scaled || info.totalValence === null) return empty
  if (balls.some((b) => (VALENCE_ELECTRONS[b.symbol] ?? null) === null)) return empty
  const valence = balls.map((b) => VALENCE_ELECTRONS[b.symbol]!)
  const contributed = balls.map(() => 0)
  const bondOrders = bonds.map(() => 0)
  let sharedPairDots = 0
  let transferredDots = 0
  let seaDots = 0

  if (info.kind === 'metallic') {
    seaDots = valence.reduce((s, v) => s + v, 0)
    balls.forEach((_, i) => { contributed[i] = valence[i]! })
  } else if (info.kind === 'ionic') {
    // Metal valence electrons transfer; non-metal internal bonds share.
    // Ion-group contact sticks (metal···anion, ammonium N···O/Cl) are
    // attraction only: order 0, no shared pair, no contributed electrons.
    const ballCount = (s: string) => balls.filter((b) => b.symbol === s).length
    balls.forEach((b, i) => {
      if (METALS.has(b.symbol)) {
        const give = ((b.symbol === 'Pb' || b.symbol === 'Sn') && ballCount(b.symbol) === 1 && ballCount('O') === 2 && ballCount('H') === 2) ? 2
          : b.symbol === 'Tl' && ballCount('Tl') === 1 && ballCount('O') === 1 && ballCount('H') === 1 ? 1
          : valence[i]!
        contributed[i] = give; transferredDots += give
      }
    })
    const neighbours = balls.map(() => [] as number[])
    for (const [a, b] of bonds) { neighbours[a]!.push(b); neighbours[b]!.push(a) }
    const isContact = (a: number, b: number): boolean => {
      if (METALS.has(balls[a]!.symbol) || METALS.has(balls[b]!.symbol)) return true
      const pair = [balls[a]!.symbol, balls[b]!.symbol].sort().join('-')
      // Cationic dye chloride (methylene blue): Cl- is a separate ion,
      // its stick to the dye cation is attraction only. A halogen bonded
      // to O inside an oxyanion (OCl-, ClO3-) stays a real shared bond.
      if (pair === 'Cl-N' || pair === 'Br-N') {
        const hal = ['Cl', 'Br'].includes(balls[a]!.symbol) ? a : b
        if (neighbours[hal]!.length === 1) return true
      }
      if (pair === 'N-O' || pair === 'Cl-N' || pair === 'Br-N') {
        const n = balls[a]!.symbol === 'N' ? a : b
        const hNeighbours = neighbours[n]!.filter((x) => balls[x]!.symbol === 'H').length
        const cNeighbours = neighbours[n]!.filter((x) => balls[x]!.symbol === 'C').length
        return hNeighbours >= 3 || cNeighbours >= 4
      }
      return false
    }
    bonds.forEach(([a, b], bi) => {
      if (!isContact(a, b)) {
        bondOrders[bi] = 1
        contributed[a]!++; contributed[b]!++; sharedPairDots += 2
      }
    })
    // Polyatomic centre double bonds (sulfate S=O x2, carbonate C=O,
    // nitrate N=O, phosphate P=O) — resonance schematic, counts exact.
    // Centre cap depends on how many neighbours it has (v7.57.0):
    // hypochlorite Cl-O is SINGLE (cap 1, bleach was drawn Cl=O),
    // chlorite cap 3, chlorate cap 5, perchlorate cap 7, sulfite S
    // cap 4 (one S=O + lone pair), sulfate cap 6.
    const centreCap = (centre: number): number => {
      const sym = balls[centre]!.symbol
      if (!['S', 'Se', 'P', 'As', 'Cl', 'Br', 'I', 'N', 'C'].includes(sym)) return 0
      const degree = neighbours[centre]!.filter((x) => !METALS.has(balls[x]!.symbol)).length
      return Math.min(valence[centre]!, Math.max(degree, 2 * degree - 2))
    }
    let guard = 0
    while (guard++ < 50) {
      let progressed = false
      bonds.forEach(([a, b], bi) => {
        if (bondOrders[bi] !== 1) return
        const oIdx = balls[a]!.symbol === 'O' ? a : balls[b]!.symbol === 'O' ? b : -1
        if (oIdx < 0) return
        const centre = oIdx === a ? b : a
        const oHasH = neighbours[oIdx]!.some((x) => balls[x]!.symbol === 'H')
        if (oHasH || contributed[oIdx]! >= 2) return
        if (contributed[centre]! < centreCap(centre)) {
          bondOrders[bi] = 2
          contributed[a]!++; contributed[b]!++; sharedPairDots += 2
          progressed = true
        }
      })
      if (!progressed) break
    }
    // Ring / azo double bonds inside an organic ion (benzoate ring,
    // methyl orange rings + N=N, methylene blue rings): curated bond
    // lists put desired doubles first, and the valence caps stop the
    // alternating singles from doubling too (v7.57.0).
    const ringCap = (idx: number): number =>
      balls[idx]!.symbol === 'C' ? 4 : balls[idx]!.symbol === 'N' ? 3 : 0
    bonds.forEach(([a, b], bi) => {
      if (bondOrders[bi] !== 1) return
      const pair = [balls[a]!.symbol, balls[b]!.symbol].sort().join('-')
      if (pair !== 'C-C' && pair !== 'C-N' && pair !== 'N-N') return
      if (contributed[a]! < ringCap(a) && contributed[b]! < ringCap(b)) {
        bondOrders[bi] = 2
        contributed[a]!++; contributed[b]!++; sharedPairDots += 2
      }
    })
  } else {
    // Covalent: one pair per stick, extra pairs (double/triple bonds) first
    // on terminal oxygens (Cl=O in HClO4, S=O in H2SO4, C=O), never by
    // making an OH oxygen double-bonded or an oxygen contribute >2.
    bonds.forEach(([a, b], bi) => {
      bondOrders[bi] = 1
      contributed[a]!++; contributed[b]!++; sharedPairDots += 2
    })
    const degree = balls.map(() => 0)
    const hasHydrogenNeighbour = balls.map(() => false)
    for (const [a, b] of bonds) {
      degree[a]!++; degree[b]!++
      if (balls[a]!.symbol === 'H') hasHydrogenNeighbour[b] = true
      if (balls[b]!.symbol === 'H') hasHydrogenNeighbour[a] = true
    }
    // Expanded-valence centres (S in triflic/dithionic/methanesulfonic
    // acid, P in glyphosate) double-bond their terminal oxygens even
    // when the octet-need estimate is lower — S=O, never S–O single
    // sticks teaching the wrong bond (v7.55.0).
    const phenolLikeAll = balls.filter((x) => x.symbol === 'O').length === 1 &&
      balls.filter((x) => x.symbol === 'C').length >= 6
    const terminalOCount = phenolLikeAll ? 0 : bonds.filter(([a, b]) => {
      const oIdx = balls[a]!.symbol === 'O' ? a : balls[b]!.symbol === 'O' ? b : -1
      return oIdx >= 0 && degree[oIdx] === 1 && !hasHydrogenNeighbour[oIdx]
    }).length
    const targetPairs = Math.max(info.sharedPairs ?? bonds.length, bonds.length + terminalOCount)
    const contributionCap = (i: number): number => {
      const sym = balls[i]!.symbol
      if (sym === 'H' || sym === 'F') return 1
      if (sym === 'O') return 2
      if (['Cl', 'Br', 'I'].includes(sym)) return degree[i]! > 1 ? 7 : 1
      if (['P', 'As', 'Sb'].includes(sym)) return 5
      if (['S', 'Se', 'Te'].includes(sym)) return 6
      if (sym === 'N') return 4
      if (['B', 'C', 'Si'].includes(sym)) return 4
      return valence[i]!
    }
    const extraPriority = (bi: number): number => {
      const [a, b] = bonds[bi]!
      const sa = balls[a]!.symbol
      const sb = balls[b]!.symbol
      if (sa === 'H' || sb === 'H') return 99
      const terminalO = (idx: number) =>
        balls[idx]!.symbol === 'O' && degree[idx] === 1 && !hasHydrogenNeighbour[idx]
      const phenolLike = balls.filter((x) => x.symbol === 'O').length === 1 &&
        balls.filter((x) => x.symbol === 'C').length >= 6
      // S=O / P=O on an expanded centre before C=O (glyphosate has both).
      const expandedO = (idx: number, other: number) =>
        terminalO(idx) && ['S', 'Se', 'Te', 'P', 'As', 'Sb', 'Cl', 'Br', 'I'].includes(balls[other]!.symbol)
      if (expandedO(a, b) || expandedO(b, a)) return -1
      if ((terminalO(a) || terminalO(b)) && !phenolLike) return 0
      if ((sa === 'O' && hasHydrogenNeighbour[a]) || (sb === 'O' && hasHydrogenNeighbour[b])) return 50
      return 1
    }
    const order = bonds.map((_, bi) => bi).sort((x, y) => extraPriority(x) - extraPriority(y) || x - y)
    let pairs = bonds.length
    let guard = 0
    while (pairs < targetPairs && guard++ < 200) {
      let progressed = false
      for (const bi of order) {
        if (pairs >= targetPairs) break
        const [a, b] = bonds[bi]!
        if (bondOrders[bi]! < 3 && contributed[a]! < contributionCap(a) && contributed[b]! < contributionCap(b)) {
          bondOrders[bi]!++; contributed[a]!++; contributed[b]!++
          sharedPairDots += 2; pairs++; progressed = true
        }
      }
      if (!progressed) break
    }
  }
  const perAtom = balls.map((b, i) => ({
    symbol: b.symbol,
    contributed: contributed[i]!,
    lone: Math.max(0, valence[i]! - contributed[i]!),
  }))
  const loneDots = perAtom.reduce((s, r) => s + r.lone, 0)
  const totalDots = sharedPairDots + loneDots + transferredDots + seaDots
  return {
    kind: info.kind,
    renderable: totalDots === info.totalValence,
    totalValence: info.totalValence,
    totalDots,
    sharedPairDots, loneDots, transferredDots, seaDots,
    bondOrders, perAtom,
  }
}
