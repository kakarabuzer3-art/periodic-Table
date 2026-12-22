/**
 * Detail helpers for Acids, Bases & Chemicals cards (v7.27.0):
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
 * Parses an approximate pH range out of the entry's own pH text.
 * "below 1" → 0–1, "above 14 equivalent" → off-scale above,
 * "2.4–3.4" → 2.4–3.4, "pH 7 in water" → 7–7. Returns null when the
 * text gives no usable number (e.g. amino-acid zwitterion note).
 */
export function phPositionOf(phText: string | undefined): PhPosition | null {
  if (!phText) return null
  const text = phText.toLowerCase()
  if (/above 14/.test(text)) return { low: 14, high: 14, offScale: 'above' }
  const below = text.match(/below\s+(\d+(?:\.\d+)?)/)
  if (below) return { low: 0, high: Math.min(14, Number(below[1])), offScale: Number(below[1]) <= 0 ? 'below' : null }
  const above = text.match(/above\s+(\d+(?:\.\d+)?)/)
  if (above) return { low: Math.min(14, Number(above[1])), high: 14, offScale: null }
  const range = text.match(/ph[^0-9]*(\d+(?:\.\d+)?)\s*[–—-]\s*(\d+(?:\.\d+)?)/)
  if (range) {
    return { low: Math.max(0, Number(range[1])), high: Math.min(14, Number(range[2])), offScale: null }
  }
  const single = text.match(/ph\s*(?:approx\.\s*)?(\d+(?:\.\d+)?)/)
  if (single) {
    const v = Math.max(0, Math.min(14, Number(single[1])))
    return { low: v, high: v, offScale: null }
  }
  if (/near neutral/.test(text)) return { low: 6, high: 8, offScale: null }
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

/** Plain strength word from the type label first, then the pH range. */
export function strengthOf(section: string, typeLabel: string, phText?: string): Strength {
  // Only the descriptor after the group name counts: "Superacid & special ·
  // Nucleic acid polymer" is not a superacid, "Superbases · Very strong
  // base" is very strong.
  const label = typeLabel.toLowerCase().split('·').slice(1).join('·') || typeLabel.toLowerCase()
  if (label.includes('superacid')) return 'Superacid'
  if (label.includes('superbase') || label.includes('superbases')) return 'Superbase'
  if (label.includes('amphoteric')) return 'Amphoteric'
  if (label.includes('very strong')) return 'Very strong'
  if (label.includes('very weak')) return 'Very weak'
  if (label.includes('weak-to-medium') || label.includes('weak-to-moderate') || label.includes('medium') || label.includes('moderate') || label.includes('strong-ish')) return 'Normal (moderate)'
  if (label.includes('strong')) return 'Strong'
  if (label.includes('weak') || label.includes('mild')) return 'Weak'
  if (label.includes('lewis acid')) return 'Normal (moderate)'
  if (section === 'chemicals') return 'Not acid/base'
  const pos = phPositionOf(phText)
  if (pos?.offScale === 'above') return 'Very strong'
  if (pos) {
    const mid = (pos.low + pos.high) / 2
    if (section === 'acids') return mid < 2 ? 'Strong' : mid < 4.5 ? 'Normal (moderate)' : 'Weak'
    if (section === 'bases') return mid > 12 ? 'Strong' : mid > 9.5 ? 'Normal (moderate)' : 'Weak'
  }
  return section === 'acids' || section === 'bases' ? 'Weak' : 'Not acid/base'
}

/** Formula parts in written order, for "Formula ko parho" beginner text. */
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

export interface ElectronInfo {
  readonly kind: 'covalent' | 'ionic' | 'metallic' | 'mixture' | 'unknown'
  readonly totalValence: number | null
  readonly rows: readonly { symbol: string; name: string; count: number; valenceEach: number | null; valenceTotal: number | null }[]
  /** Approx. shared electron pairs (covalent) — schematic estimate. */
  readonly sharedPairs: number | null
  readonly explanation: string
}

/** Electrons shared/transferred, honestly labelled approximate. */
export function electronInfoOf(
  composition: Composition | null,
  typeLabel: string,
  isMixture: boolean,
): ElectronInfo {
  if (isMixture || !composition) {
    return { kind: 'mixture', totalValence: null, rows: [], sharedPairs: null,
      explanation: 'Mixture hai — ek molecule nahi, is liye ek fixed shared-electron count imaandari se nahi diya ja sakta. Har hisse ke apne bonds hote hain.' }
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
  if (label.includes('alloy') || label.includes('metal') && !hasNonMetal) kind = 'metallic'
  else if (hasMetal && hasNonMetal && /ionic|salt|hydroxide|oxide|carbonate|sulfate|chloride|nitrate|base/.test(label)) kind = 'ionic'
  else if (hasMetal && hasNonMetal && composition.rows.length <= 3 && !/acid|organic|amine/.test(label)) kind = 'ionic'
  let sharedPairs: number | null = null
  if (kind === 'covalent' && rows.every((r) => r.valenceEach !== null)) {
    // Octet/duet need: H needs 1 more, others need 8 - valence.
    const need = rows.reduce((sum, r) => sum + r.count * (r.symbol === 'H' ? 1 : Math.max(0, 8 - (r.valenceEach ?? 8))), 0)
    sharedPairs = Math.round(need / 2)
  }
  const explanation =
    kind === 'covalent'
      ? `Covalent bonding: atoms electrons SHARE karte hain joron (pairs) mein. Approx. ${sharedPairs ?? '—'} shared pairs (${(sharedPairs ?? 0) * 2} shared electrons) — schematic estimate octet rule se, exact structure har compound mein mukhtalif ho sakti hai.`
      : kind === 'ionic'
        ? 'Ionic bonding: electrons share nahi hote — metal atom apne outer electrons non-metal ko TRANSFER kar deta hai. Phir positive aur negative ions ek doosre ko kheench kar lattice banate hain.'
        : kind === 'metallic'
          ? 'Metallic bonding: outer electrons kisi ek atom ke paas nahi rehte — poori metal mein ek shared electron sea ki tarah ghoomte hain. Isi liye metal bijli conduct karta hai.'
          : 'Bonding type formula se pakka nahi kaha ja sakta.'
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
): ElectronegativityInfo {
  if (isMixture || !composition) {
    return { rows: [], pairs: [], explanation: 'Mixture hai — ek molecule nahi, is liye ek electronegativity pull imaandari se nahi diya ja sakta.' }
  }
  const kind = electronInfoOf(composition, typeLabel, isMixture).kind
  const rows = composition.rows
    .map((r) => ({ symbol: r.symbol, name: r.name, en: ELECTRONEGATIVITY[r.symbol] ?? null }))
    .sort((x, y) => (y.en ?? -1) - (x.en ?? -1))
  const pairs: ElectronegativityPair[] = []
  const symbols = composition.rows.map((r) => r.symbol)
  for (let i = 0; i < symbols.length; i++) {
    for (let j = i + 1; j < symbols.length; j++) {
      const a = symbols[i]!, b = symbols[j]!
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
    ? 'Ek hi element hai ya electronegativity value available nahi — pull ka muqabla nahi banta.'
    : top.kind === 'ionic'
      ? `${top.pulls} ki electronegativity zyada hai, lekin yahan electron share nahi hota — transfer hota hai (ionic). ΔEN ${top.delta.toFixed(2)} (school rule, approximate).`
      : top.deltaMinus
        ? `${top.deltaMinus} shared pair ko apni taraf zyada kheenchta hai kyunke uski electronegativity zyada hai. Is liye ${top.deltaMinus} par halka negative charge (δ−) aur ${top.deltaPlus} par halka positive charge (δ+) aata hai. ΔEN ${top.delta.toFixed(2)} → ${top.kind} (school rule, approximate).`
        : `Dono ki electronegativity qareeb hai (ΔEN ${top.delta.toFixed(2)}), shared pair taqreeban beech mein rehta hai — ${top.kind}.`
  return { rows, pairs, explanation }
}

export interface AtomElectronRow {
  readonly symbol: string
  readonly name: string
  readonly count: number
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
 * Per-atom electron detail with exact accounting: har atom ke apne outer
 * electrons = bond mein diye + lone (bachay hue). No double counting —
 * H in HCl contributes its only electron to the shared pair, lone = 0.
 * Ionic received electrons are NOT counted as the receiver's own; the role
 * text says how many arrive (KOH: O own lone 5 + 1 received = 6 around O).
 */
export function atomElectronRows(
  composition: Composition | null,
  typeLabel: string,
  isMixture: boolean,
): AtomElectronRow[] {
  if (isMixture || !composition) return []
  const info = electronInfoOf(composition, typeLabel, isMixture)
  const transferred = info.rows
    .filter((r) => METALS.has(r.symbol) && r.valenceTotal !== null)
    .reduce((sum, r) => sum + (r.valenceTotal ?? 0), 0)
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
    if (v === null) {
      role = 'outer electrons compound par depend karte hain — fixed number imaandari se nahi diya'
    } else if (info.kind === 'ionic' && METALS.has(r.symbol)) {
      contributedEach = v
      role = `har ${r.symbol} atom apna ${v} outer electron${v === 1 ? '' : 's'} deta hai (transfer)`
      charge = `${r.symbol}${v === 1 ? '+' : `${v}+`}`
    } else if (info.kind === 'ionic') {
      const received = receivedBy.get(r.symbol) ?? 0
      const receivedEach = r.count > 0 ? received / r.count : 0
      if (nonMetalRows.length === 1) {
        // NaCl: Cl puts none of its own into a shared pair; the transferred
        // electron joins its 7 lone electrons to complete the octet.
        contributedEach = 0
        role = `share nahi karta — metal se ${receivedEach} electron leta hai, jo iske ${v} lone electrons ke saath mil kar octet poora karta hai`
      } else {
        // Polyatomic group (OH in KOH): internal covalent bond still shares.
        const need = bondContributionOf(r.symbol) ?? 0
        contributedEach = Math.max(0, need - receivedEach)
        role = received > 0
          ? `group ke andar ${contributedEach} electron share karta hai aur metal se ${receivedEach} electron leta hai — kul group ${transferred} leta hai`
          : `group ke andar ${contributedEach} electron share karta hai`
      }
      if (nonMetalCount === r.count && r.count > 0 && transferred % r.count === 0) {
        const per = transferred / r.count
        charge = `${r.symbol}${per === 1 ? '−' : `${per}−`}`
      } else if (transferred > 0) {
        charge = `group par kul ${transferred === 1 ? '−' : `${transferred}−`}`
      }
    } else if (info.kind === 'metallic') {
      contributedEach = v
      role = `har ${r.symbol} atom ke ${v} outer electrons shared electron sea mein jate hain`
    } else {
      contributedEach = bondContributionOf(r.symbol)
      const lone = contributedEach === null ? null : v - contributedEach
      role = `har ${r.symbol} atom ${contributedEach} electron${contributedEach === 1 ? '' : 's'} shared pairs mein deta hai, ${lone} lone rehte hain`
      charge = '0 (neutral)'
    }
    const loneEach = v === null || contributedEach === null ? null : v - contributedEach
    return {
      symbol: r.symbol, name: r.name, count: r.count,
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

/** Deterministic schematic atom positions (formula gives counts, not structure). */
export function atomBalls(composition: Composition): { balls: AtomBall[]; scaled: boolean } {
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
  balls.forEach((ball, i) => {
    const t = n === 1 ? 0.5 : i / (n - 1)
    const phi = Math.acos(1 - 2 * t)
    const theta = Math.PI * (1 + Math.sqrt(5)) * i
    const r = n === 1 ? 0 : 0.35 + 0.65 * Math.cbrt(t)
    ball.x = r * Math.sin(phi) * Math.cos(theta)
    ball.y = r * Math.cos(phi)
    ball.z = r * Math.sin(phi) * Math.sin(theta)
  })
  return { balls, scaled }
}

/** Max schematic sticks per atom so degrees never exceed valence:
 * O max 2, C max 4, H/halogen max 1 — glucose O degree 3/4 was a mistake. */
function degreeCap(symbol: string, kind: ElectronInfo['kind']): number {
  const v = VALENCE_ELECTRONS[symbol] ?? null
  if (v === null) return 6
  if (kind === 'ionic' && METALS.has(symbol)) return Math.max(1, v)
  if (symbol === 'H') return 1
  if (['P', 'As', 'Sb'].includes(symbol)) return 5
  if (['S', 'Se', 'Te'].includes(symbol)) return 6
  if (symbol === 'I') return 7
  return Math.max(1, bondContributionOf(symbol) ?? 1)
}

/**
 * Schematic bonds with valence degree caps: H to nearest heavy atom that
 * still has bond capacity, heavy atoms nearest-first (Kruskal) plus one
 * ring-closing bond for 5+ heavy atoms. Honest schematic — formula alone
 * gives no exact structure, but degrees respect valence.
 */
export function schematicBonds(
  balls: AtomBall[],
  kind: ElectronInfo['kind'] = 'covalent',
): [number, number][] {
  const bonds: [number, number][] = []
  const seen = new Set<string>()
  const degree = balls.map(() => 0)
  const cap = balls.map((b) => degreeCap(b.symbol, kind))
  const add = (a: number, b: number, force = false): boolean => {
    if (a === b) return false
    const key = a < b ? `${a}-${b}` : `${b}-${a}`
    if (seen.has(key)) return false
    if (!force && (degree[a]! >= cap[a]! || degree[b]! >= cap[b]!)) return false
    seen.add(key); bonds.push([a, b]); degree[a]!++; degree[b]!++
    return true
  }
  const dist = (a: AtomBall, b: AtomBall) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2
  const heavy = balls.map((b, i) => ({ b, i })).filter(({ b }) => b.symbol !== 'H')
  balls.forEach((ball, i) => {
    if (ball.symbol === 'H' && heavy.length) {
      const sorted = [...heavy].sort((x, y) => dist(ball, x.b) - dist(ball, y.b))
      for (const h of sorted) if (add(i, h.i)) break
      if (degree[i] === 0) add(i, sorted[0]!.i, true)
    }
  })
  if (heavy.length > 1) {
    const pairs: { d: number; a: number; b: number }[] = []
    for (let x = 0; x < heavy.length; x++)
      for (let y = x + 1; y < heavy.length; y++)
        pairs.push({ d: dist(heavy[x]!.b, heavy[y]!.b), a: heavy[x]!.i, b: heavy[y]!.i })
    pairs.sort((p, q) => p.d - q.d)
    // Kruskal spanning forest respecting caps.
    const parent = new Map<number, number>(heavy.map((h) => [h.i, h.i]))
    const find = (x: number): number => (parent.get(x) === x ? x : (parent.set(x, find(parent.get(x)!)), parent.get(x)!))
    for (const p of pairs) {
      if (find(p.a) !== find(p.b) && add(p.a, p.b)) parent.set(find(p.a), find(p.b))
    }
    // One ring-closing bond for 5+ heavy atoms (schematic ring hint).
    if (heavy.length >= 5) {
      for (const p of pairs) if (add(p.a, p.b)) break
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
): ElectronAccounting {
  const info = electronInfoOf(composition, typeLabel, isMixture)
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
    balls.forEach((b, i) => {
      if (METALS.has(b.symbol)) { contributed[i] = valence[i]!; transferredDots += valence[i]! }
    })
    bonds.forEach(([a, b], bi) => {
      if (!METALS.has(balls[a]!.symbol) && !METALS.has(balls[b]!.symbol)) {
        bondOrders[bi] = 1
        contributed[a]!++; contributed[b]!++; sharedPairDots += 2
      }
    })
  } else {
    // Covalent: one pair per stick, extra pairs (double/triple bonds) where
    // both atoms still have lone electrons to put in.
    const targetPairs = info.sharedPairs ?? bonds.length
    bonds.forEach(([a, b], bi) => {
      bondOrders[bi] = 1
      contributed[a]!++; contributed[b]!++; sharedPairDots += 2
    })
    let pairs = bonds.length
    let guard = 0
    while (pairs < targetPairs && guard++ < 200) {
      let progressed = false
      for (let bi = 0; bi < bonds.length && pairs < targetPairs; bi++) {
        const [a, b] = bonds[bi]!
        if (contributed[a]! < valence[a]! && contributed[b]! < valence[b]!) {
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
