import type { ElementRecord } from '../domain/schema.ts'

/**
 * Equation Balancer + Stoichiometry (v7.13.0, roadmap Step 3).
 * Pure functions, no invented chemistry:
 * - Formula parser: element symbols validated against the dataset,
 *   counts and parentheses groups, e.g. Ca(OH)2, Al2(SO4)3.
 * - Balancer: exact rational nullspace of the atom-count matrix,
 *   smallest whole-number coefficients, atom check shown per element.
 *   No solution / ambiguous systems are reported honestly, never guessed.
 * - Stoichiometry: molar masses only from dataset atomicMass.value.
 *   Yield is THEORETICAL (100% conversion) and labelled as such.
 */

export type AtomCounts = Readonly<Record<string, number>>

export interface ParsedFormula {
  formula: string
  counts: AtomCounts
  charge: number
}

export class FormulaError extends Error {}

const MAX_COUNT = 999

/** Parse one formula like Ca(OH)2. Throws FormulaError with a clear message. */
const SUBSCRIPT_DIGITS: Record<string,string> = {'₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9'}
const SUPERSCRIPT: Record<string,string> = {'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁺':'+','⁻':'-'}
export const normalizeEquationText = (t: string): string => t
  .replace(/[₀-₉]/g, (c) => SUBSCRIPT_DIGITS[c] ?? c)
  .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+[⁺⁻]/g, (m) => '^' + [...m].map((c) => SUPERSCRIPT[c] ?? c).join(''))
  .replace(/[⁺⁻]/g, (c) => SUPERSCRIPT[c] ?? c)
  .replace(/−/g, '-').replace(/⇌|↔/g, '->')

export function parseFormula(input: string, validSymbols: ReadonlySet<string>): ParsedFormula {
  let formula = normalizeEquationText(input.trim())
  // State symbols (aq)/(s)/(l)/(g) describe conditions, not atoms.
  formula = formula.replace(/\((?:aq|s|l|g)\)$/i, '')
  if (!formula) throw new FormulaError('Formula is empty. Type something like H2O or Ca(OH)2.')
  if (formula.length > 80) throw new FormulaError('That formula is too long for this balancer.')
  if (formula === 'e-' || formula === 'e') return { formula: 'e-', counts: {}, charge: -1 }
  // Charge suffix: Ag+, Ba2+, SO4^2-, [Fe(CN)6]4-
  let charge = 0
  // Plain sign = charge 1 (NH4+ is ammonium, not +4). Multi-charge needs
  // a caret or superscript: Ba^2+, SO4^2-, Ba²⁺. Bracket ions may write
  // the number directly: [Fe(CN)6]4-.
  // Plain multi-charge convention students actually type: Ba2+, Fe3+,
  // SO42-, CO32-, PO43-. A lone metal symbol + digit is its charge (not
  // Ba2); two trailing digits split as subscript + charge (SO4 2-).
  // NH4+/NO3- keep charge 1: single digit after a multi-element formula.
  const METAL_CATIONS = new Set(['Li','Be','Na','Mg','Al','K','Ca','Cr','Mn','Fe','Co','Ni','Cu','Zn','Sr','Ag','Cd','Sn','Ba','Pb','Hg'])
  const plainMetal = formula.match(/^([A-Z][a-z]?)(\d)([+-])$/)
  const plainPoly = formula.match(/^(.+\d)(\d)([+-])$/)
  if (plainMetal && METAL_CATIONS.has(plainMetal[1]!)) {
    formula = plainMetal[1]! + '^' + plainMetal[2]! + plainMetal[3]!
  } else if (plainPoly && /[A-Za-z]/.test(plainPoly[1]!) && !formula.includes('^')) {
    formula = plainPoly[1]! + '^' + plainPoly[2]! + plainPoly[3]!
  }
  const chargeMatch = formula.match(/\^(\d*)([+-])$/) ?? formula.match(/\](\d+)([+-])$/) ?? formula.match(/([+-])$/)
  if (chargeMatch && /[A-Za-z\])]/.test(formula.slice(0, -chargeMatch[0].length))) {
    const digits = chargeMatch.length > 2 ? chargeMatch[1] : ''
    const sign = chargeMatch[chargeMatch.length - 1]!
    charge = (digits ? Number(digits) : 1) * (sign === '+' ? 1 : -1)
    formula = formula.slice(0, -chargeMatch[0].length) + (chargeMatch[0].startsWith(']') ? ']' : '')
  }
  // Hydrate segments: CuSO4·5H2O, CaSO4·1/2H2O, Na2CO3.10H2O
  if (/[·.]/.test(formula)) {
    const total: Record<string, number> = {}
    for (const seg of formula.split(/[·.]/)) {
      const m = seg.match(/^(\d+(?:\/\d+)?)?(.+)$/)
      if (!m) throw new FormulaError(`Could not read hydrate part "${seg}".`)
      const mult = m[1] ? (m[1].includes('/') ? Number(m[1].split('/')[0]) / Number(m[1].split('/')[1]) : Number(m[1])) : 1
      const part = parseFormula(m[2]!, validSymbols)
      for (const [sym, n] of Object.entries(part.counts)) total[sym] = (total[sym] ?? 0) + n * mult
    }
    return { formula: input.trim(), counts: total, charge }
  }
  let i = 0

  const parseCount = (): number => {
    let digits = ''
    while (i < formula.length && /[0-9]/.test(formula[i]!)) digits += formula[i++]
    if (!digits) return 1
    const n = Number(digits)
    if (n === 0) throw new FormulaError(`Count 0 in "${formula}" makes no sense — remove it or use 1 or more.`)
    if (n > MAX_COUNT) throw new FormulaError(`Count ${n} in "${formula}" is too large for this balancer (max ${MAX_COUNT}).`)
    return n
  }

  const parseGroup = (depth: number): Record<string, number> => {
    const counts: Record<string, number> = {}
    let items = 0
    while (i < formula.length) {
      const ch = formula[i]!
      if (ch === ')' || ch === ']') {
        if (depth === 0) throw new FormulaError(`Extra ")" in "${formula}" — every ")" needs a "(" before it.`)
        break
      }
      if (ch === '(' || ch === '[') {
        if (depth >= 8) throw new FormulaError('Brackets are nested too deeply for this balancer (max 8 levels).')
        i++
        const inner = parseGroup(depth + 1)
        if (formula[i] !== ')' && formula[i] !== ']') throw new FormulaError(`Missing ")" in "${formula}" — close the bracket.`)
        i++
        const mult = parseCount()
        for (const [sym, n] of Object.entries(inner)) counts[sym] = (counts[sym] ?? 0) + n * mult
        items++
        continue
      }
      if (/[A-Z]/.test(ch)) {
        let sym = ch
        i++
        if (i < formula.length && /[a-z]/.test(formula[i]!)) sym += formula[i++]
        if (!validSymbols.has(sym)) {
          throw new FormulaError(`"${sym}" is not an element symbol in the periodic table. Check the spelling and capital letters (for example Na, not NA).`)
        }
        counts[sym] = (counts[sym] ?? 0) + parseCount()
        items++
        continue
      }
      if (/[a-z]/.test(ch)) throw new FormulaError(`Element symbols start with a capital letter — "${ch}" in "${formula}" should be capital.`)
      if (/[0-9]/.test(ch)) throw new FormulaError(`A number in "${formula}" must come after an element or a ")" — not at the start.`)
      throw new FormulaError(`"${ch}" is not allowed in a formula. Use element symbols, numbers and brackets only.`)
    }
    if (items === 0) throw new FormulaError(`Empty brackets or empty formula in "${formula}".`)
    return counts
  }

  const counts = parseGroup(0)
  if (i < formula.length) throw new FormulaError(`Could not read the whole formula "${formula}".`)
  const totalAtoms = Object.values(counts).reduce((a, n) => a + n, 0)
  if (totalAtoms > 10000) throw new FormulaError('That formula has too many atoms for this balancer (max 10,000).')
  return { formula: input.trim(), counts, charge }
}

export interface Species {
  formula: string
  counts: AtomCounts
  charge: number
  side: 'reactant' | 'product'
  coefficient: number
  molarMass: number
}

export interface AtomCheck {
  symbol: string
  left: number
  right: number
}

export type BalanceResult =
  | { ok: true; species: Species[]; balancedText: string; atomChecks: AtomCheck[]; chargeCheck: { left: number; right: number } | null; steps: string[] }
  | { ok: false; error: string }

// --- exact rational arithmetic (small integers, number-safe) ---
interface Frac { n: number; d: number }
const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b))
const frac = (n: number, d = 1): Frac => {
  if (n === 0) return { n: 0, d: 1 }
  const g = gcd(n, d) || 1
  const sign = d < 0 ? -1 : 1
  return { n: (sign * n) / g, d: (sign * d) / g }
}
const fAdd = (a: Frac, b: Frac): Frac => frac(a.n * b.d + b.n * a.d, a.d * b.d)
const fMul = (a: Frac, b: Frac): Frac => frac(a.n * b.n, a.d * b.d)
const fDiv = (a: Frac, b: Frac): Frac => frac(a.n * b.d, a.d * b.n)
const fNeg = (a: Frac): Frac => ({ n: -a.n, d: a.d })

export function molarMassOf(counts: AtomCounts, massBySymbol: ReadonlyMap<string, number>): number {
  let total = 0
  for (const [sym, n] of Object.entries(counts)) total += (massBySymbol.get(sym) ?? 0) * n
  return total
}

const SUB: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' }
const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻' }
export const prettyFormula = (f: string): string => {
  // Plain typed charges first, or the subscript pass turns the charge digit
  // into a subscript (Ba2+ -> Ba\u2082+, SO42- -> SO\u2084\u2082-). Same convention as
  // the parser: lone element + digit + sign = charge (Ba2+, Fe3+); two
  // trailing digits split subscript + charge (SO42-, CO32-); a single digit
  // after a multi-element formula stays a subscript (NH4+, NO3-).
  let charge = ''
  let body = f
  const plain = f.match(/^([A-Z][a-z]?)(\d)([+-])$/) ?? f.match(/^(.*\D)(\d)(\d)([+-])$/)
  if (plain && !f.includes('^') && !f.includes(']')) {
    if (plain.length === 4) { body = plain[1]!; charge = (SUP[plain[2]!] ?? '') + (SUP[plain[3]!] ?? '') }
    else { body = plain[1]! + plain[2]!; charge = (SUP[plain[3]!] ?? '') + (SUP[plain[4]!] ?? '') }
  }
  return (body + charge)
    .replace(/\](\d+)([+-])$/, (_m, d: string, sign: string) => ']' + [...d].map((c) => SUP[c] ?? c).join('') + (SUP[sign] ?? sign))
    .replace(/\^(\d*)([+-])$/, (_m, d: string, sign: string) => [...d].map((c) => SUP[c] ?? c).join('') + (SUP[sign] ?? sign))
    .replace(/([A-Za-z)\]])(\d+)/g, (_m, pre: string, d: string) => pre + [...d].map((c) => SUB[c] ?? c).join(''))
}

/**
 * Balance "H2 + O2 -> H2O" (also accepts →, =, + separators).
 * Coefficients already typed by the user are ignored and recomputed,
 * so "2H2 + O2 -> 2H2O" and "H2 + O2 -> H2O" give the same answer.
 */
export function balanceEquation(input: string, elements: readonly ElementRecord[]): BalanceResult {
  const validSymbols = new Set(elements.map((e) => e.symbol))
  const massBySymbol = new Map(elements.map((e) => [e.symbol, e.atomicMass.value]))
  const text = normalizeEquationText(input.trim())
  if (text.length > 300) return { ok: false, error: 'That equation is too long for this balancer.' }
  if (!text) return { ok: false, error: 'Type an equation first, for example H2 + O2 -> H2O.' }

  const sides = text.split(/\s*(?:->|→|=>|=)\s*/)
  if (sides.length !== 2 || !sides[0] || !sides[1]) {
    return { ok: false, error: 'Use one arrow between reactants and products, for example H2 + O2 -> H2O.' }
  }
  const parseSide = (side: string, which: 'reactant' | 'product'): { formula: string; counts: AtomCounts; charge: number; side: typeof which }[] =>
    // Split on separator + only (spaced, or before a capital/e-), so ion
    // charges like Ag+ and Ba2+ stay attached to their species.
    side.split(/\s+\+\s+|\+(?=[A-Z(\[])|\s\+(?=e-)/).map((raw) => {
      const cleaned = raw.trim().replace(/^(?:\d+(?:\.\d+)?|\d+\/\d+)\s*/, '') // ignore typed coefficients
      if (!cleaned) throw new FormulaError('There is an empty formula next to a "+" sign.')
      const parsed = parseFormula(cleaned, validSymbols)
      return { formula: parsed.formula, counts: parsed.counts, charge: parsed.charge, side: which }
    })

  let rawSpecies: ReturnType<typeof parseSide>
  try {
    rawSpecies = [...parseSide(sides[0], 'reactant'), ...parseSide(sides[1], 'product')]
  } catch (err) {
    return { ok: false, error: err instanceof FormulaError ? err.message : 'Could not read that equation.' }
  }
  if (rawSpecies.length < 2) return { ok: false, error: 'An equation needs at least one reactant and one product.' }
  if (rawSpecies.length > 12) return { ok: false, error: 'Too many formulas for this balancer (max 12). Split the reaction into steps.' }
  const seen = new Set<string>()
  for (const s of rawSpecies) {
    const key = `${s.side}:${s.formula}`
    if (seen.has(key)) return { ok: false, error: `"${s.formula}" appears twice on the same side — write it once, the coefficient will count it.` }
    seen.add(key)
  }

  // Catalyst/spectator shown on both sides cancels before solving.
  const cancelled: typeof rawSpecies = []
  for (const s of [...rawSpecies]) {
    if (s.side !== 'reactant') continue
    const j = rawSpecies.findIndex((x) => x.side === 'product' && x.formula === s.formula)
    if (j >= 0) { cancelled.push(s, rawSpecies[j]!); rawSpecies.splice(j, 1); rawSpecies.splice(rawSpecies.indexOf(s), 1) }
  }
  if (rawSpecies.length < 2) return { ok: false, error: 'Everything cancelled — that is not a reaction, the same formulas are on both sides.' }
  const elementList = [...new Set(rawSpecies.flatMap((s) => Object.keys(s.counts)))].sort()
  // Matrix: rows = elements, cols = species; reactants +, products -
  const matrix: Frac[][] = elementList.map((sym) =>
    rawSpecies.map((s) => frac((s.counts[sym] ?? 0) * (s.side === 'reactant' ? 1 : -1))),
  )
  if (rawSpecies.some((s) => s.charge !== 0)) {
    matrix.push(rawSpecies.map((s) => frac(s.charge * (s.side === 'reactant' ? 1 : -1))))
  }
  const rows = matrix.length
  const cols = rawSpecies.length

  // Reduced row echelon form over rationals
  const pivotColOfRow: number[] = []
  let r = 0
  for (let c = 0; c < cols && r < rows; c++) {
    const pivot = matrix.findIndex((row, idx) => idx >= r && row[c]!.n !== 0)
    if (pivot === -1) continue
    ;[matrix[r], matrix[pivot]] = [matrix[pivot]!, matrix[r]!]
    const pv = matrix[r]![c]!
    matrix[r] = matrix[r]!.map((v) => fDiv(v, pv))
    for (let i2 = 0; i2 < rows; i2++) {
      if (i2 !== r && matrix[i2]![c]!.n !== 0) {
        const factor = matrix[i2]![c]!
        matrix[i2] = matrix[i2]!.map((v, j) => fAdd(v, fNeg(fMul(factor, matrix[r]![j]!))))
      }
    }
    pivotColOfRow[r] = c
    r++
  }
  const pivotCols = new Set(pivotColOfRow)
  const freeCols = [...Array(cols).keys()].filter((c) => !pivotCols.has(c))
  if (freeCols.length === 0) {
    return { ok: false, error: 'No solution: these formulas cannot balance. Check that every element on the left also appears on the right (atoms are not created or destroyed).' }
  }
  if (freeCols.length > 1) {
    return { ok: false, error: 'Ambiguous: more than one independent balancing fits these formulas (it may be two reactions mixed together). Split it into separate equations — this balancer will not guess.' }
  }
  const free = freeCols[0]!
  const solution: Frac[] = Array.from({ length: cols }, () => frac(0))
  solution[free] = frac(1)
  pivotColOfRow.forEach((c, row) => {
    solution[c] = fNeg(matrix[row]![free]!)
  })
  if (solution.some((v) => v.n === 0)) {
    return { ok: false, error: 'No solution with every formula taking part: one formula would need coefficient 0. Remove it or check the equation.' }
  }
  if (solution.some((v) => v.n < 0)) {
    return { ok: false, error: 'No positive solution: a formula is probably on the wrong side of the arrow. Check reactants vs products.' }
  }
  // Scale to smallest whole numbers
  const lcm = solution.reduce((acc, v) => (acc * v.d) / (gcd(acc, v.d) || 1), 1)
  let coeffs = solution.map((v) => (v.n * lcm) / v.d)
  const gAll = coeffs.reduce((acc, v) => gcd(acc, v), 0) || 1
  coeffs = coeffs.map((v) => v / gAll)

  const species: Species[] = [
    ...rawSpecies.map((s, idx) => ({ ...s, coefficient: coeffs[idx]!, molarMass: molarMassOf(s.counts, massBySymbol) })),
    ...cancelled.map((s) => ({ ...s, coefficient: 1, molarMass: molarMassOf(s.counts, massBySymbol) })),
  ]
  const atomChecks: AtomCheck[] = elementList.map((sym) => ({
    symbol: sym,
    left: species.filter((s) => s.side === 'reactant').reduce((a, s) => a + s.coefficient * (s.counts[sym] ?? 0), 0),
    right: species.filter((s) => s.side === 'product').reduce((a, s) => a + s.coefficient * (s.counts[sym] ?? 0), 0),
  }))
  const sideText = (side: 'reactant' | 'product') =>
    species.filter((s) => s.side === side).map((s) => `${s.coefficient > 1 ? s.coefficient : ''}${prettyFormula(s.formula)}`).join(' + ')
  const balancedText = `${sideText('reactant')} → ${sideText('product')}`
  const steps = [
    'Step 1: Count atoms in each formula (brackets multiply everything inside).',
    `Step 2: Coefficients ${coeffs.join(', ')} make every element equal on both sides — see the atom check.`,
    'Step 3: Coefficients are the smallest whole numbers. They show the mole ratio: for example coefficient 2 means 2 mol.',
  ]
  const chargeCheck = species.some((s) => s.charge !== 0) ? {
    left: species.filter((s) => s.side === 'reactant').reduce((a, s) => a + s.coefficient * s.charge, 0),
    right: species.filter((s) => s.side === 'product').reduce((a, s) => a + s.coefficient * s.charge, 0),
  } : null
  if (atomChecks.some((c) => Math.abs(c.left - c.right) > 1e-9) || (chargeCheck && chargeCheck.left !== chargeCheck.right)) {
    return { ok: false, error: 'No solution: atoms or charge cannot balance with these formulas. Check charges and sides.' }
  }
  return { ok: true, species, balancedText, atomChecks, chargeCheck, steps }
}

export interface StoichRow {
  formula: string
  side: 'reactant' | 'product'
  coefficient: number
  molarMass: number
  moles: number
  massG: number
}

export interface StoichResult {
  rows: StoichRow[]
  extentMol: number
  limitingFormula: string | null
  excess: { formula: string; leftoverMassG: number }[]
  note: string
}

/**
 * Stoichiometry from one known amount, or two reactant masses
 * (limiting reagent). Yield is theoretical: 100% conversion assumed.
 */
export function stoichiometry(
  species: readonly Species[],
  given: readonly { index: number; amount: number; unit: 'g' | 'mol' }[],
): StoichResult | { error: string } {
  if (given.length === 0) return { error: 'Give the mass or moles of at least one substance.' }
  if (given.some((g) => !Number.isFinite(g.amount) || g.amount <= 0)) return { error: 'Amounts must be numbers bigger than 0.' }
  if (given.some((g) => g.index < 0 || g.index >= species.length)) return { error: 'Choose a substance from the balanced equation.' }
  if (new Set(given.map((g) => g.index)).size !== given.length) return { error: 'The same substance was given twice — give each substance once.' }

  // Catalyst/spectator formulas sit on both sides and cancel: their amount
  // is not set by the reaction, so inventing a mass for them is wrong.
  const bothSides = new Set(
    species.filter((s) => s.side === 'reactant' && species.some((x) => x.side === 'product' && x.formula === s.formula)).map((s) => s.formula),
  )
  if (given.some((g) => bothSides.has(species[g.index]!.formula)))
    return { error: 'That substance is on both sides (catalyst or spectator): it is not used up, so its amount cannot set the reaction amounts.' }
  const extents = given.map((g) => {
    const s = species[g.index]!
    const moles = g.unit === 'mol' ? g.amount : g.amount / s.molarMass
    return { ...g, species: s, extent: moles / s.coefficient }
  })
  const limiting = extents.reduce((a, b) => (b.extent < a.extent ? b : a))
  const extent = limiting.extent
  const rows: StoichRow[] = species.filter((s) => !bothSides.has(s.formula)).map((s) => {
    const moles = extent * s.coefficient
    return { formula: s.formula, side: s.side, coefficient: s.coefficient, molarMass: s.molarMass, moles, massG: moles * s.molarMass }
  })
  const excess = extents
    .filter((e) => e !== limiting && e.species.side === 'reactant')
    .map((e) => {
      const usedG = extent * e.species.coefficient * e.species.molarMass
      const givenG = e.unit === 'g' ? e.amount : e.amount * e.species.molarMass
      return { formula: e.species.formula, leftoverMassG: Math.max(0, givenG - usedG) }
    })
  if (rows.some((r) => !Number.isFinite(r.moles) || !Number.isFinite(r.massG))) return { error: 'That amount is too large to calculate honestly.' }
  return {
    rows,
    extentMol: extent,
    limitingFormula: extents.filter((e) => e.species.side === 'reactant').length > 1 ? limiting.species.formula : null,
    excess,
    note: 'Theoretical amounts: this assumes the reaction goes 100% to completion with no side reactions. A real reaction usually makes less.',
  }
}
