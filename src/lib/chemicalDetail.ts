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

export interface AtomElectronRow {
  readonly symbol: string
  readonly name: string
  readonly count: number
  readonly valenceEach: number | null
  readonly valenceTotal: number | null
  /** Beginner role: gives / takes / shares how many electrons. */
  readonly role: string
  /** Resulting charge per atom/group where ionic and honest, else null. */
  readonly charge: string | null
}

/**
 * Per-atom electron detail: pehla atom kitne, doosra kitne, teesra kitne —
 * har element group ke liye valence, role (deta / leta / share karta hai)
 * aur ionic charge jahan imaandari se kaha ja sakta hai.
 * Example KOH: K 1 deta hai (K+), O 6, H 1, OH group kul 1 leta hai (OH-).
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
  const nonMetalCount = info.rows.filter((r) => !METALS.has(r.symbol)).reduce((s, r) => s + r.count, 0)
  return info.rows.map((r) => {
    const v = r.valenceEach
    let role: string
    let charge: string | null = null
    if (v === null) {
      role = 'outer electrons compound par depend karte hain — fixed number imaandari se nahi diya'
    } else if (info.kind === 'ionic' && METALS.has(r.symbol)) {
      role = `har ${r.symbol} atom apna ${v} outer electron${v === 1 ? '' : 's'} deta hai`
      charge = `${r.symbol}${v === 1 ? '+' : `${v}+`}`
    } else if (info.kind === 'ionic') {
      role = transferred > 0
        ? `metal se electron leta hai — poora non-metal group kul ${transferred} electron${transferred === 1 ? '' : 's'} leta hai`
        : 'metal se electron leta hai'
      // Single non-metal element (NaCl) charge is exact; polyatomic group
      // (OH in KOH) shares the group charge — say so honestly.
      if (nonMetalCount === r.count && r.count > 0 && transferred % r.count === 0) {
        const per = transferred / r.count
        charge = `${r.symbol}${per === 1 ? '−' : `${per}−`}`
      } else if (transferred > 0) {
        charge = `group par kul ${transferred === 1 ? '−' : `${transferred}−`}`
      }
    } else if (info.kind === 'metallic') {
      role = `har ${r.symbol} atom ke ${v} outer electrons shared electron sea mein jate hain`
    } else {
      const shares = r.symbol === 'H' ? 1 : Math.max(0, 8 - v)
      role = `har ${r.symbol} atom approx. ${shares} electron${shares === 1 ? '' : 's'} share karta hai (pairs mein)`
      charge = '0 (neutral)'
    }
    return { symbol: r.symbol, name: r.name, count: r.count, valenceEach: v, valenceTotal: r.valenceTotal, role, charge }
  })
}
