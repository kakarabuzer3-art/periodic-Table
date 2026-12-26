/**
 * Advanced pH simulator logic (v7.57.4) — pure, testable.
 * Honest basis: aqueous solution at about 25 °C, Kw = 1.0e-14.
 * pH = -log10[H+]. The familiar 0–14 range is not a hard wall:
 * very concentrated strong acid can go below 0 and very concentrated
 * strong alkali above 14, so the input allows -1 to 15 and says so.
 */
export const PH_MIN = -1
export const PH_MAX = 15
export const KW = 1e-14

export function clampPh(ph: number): number {
  if (!Number.isFinite(ph)) return 7
  return Math.min(PH_MAX, Math.max(PH_MIN, ph))
}

export function hydrogenConcentration(ph: number): number {
  return 10 ** -clampPh(ph)
}
export function hydroxideConcentration(ph: number): number {
  return KW / hydrogenConcentration(ph)
}
export function pOH(ph: number): number {
  return 14 - clampPh(ph)
}

/** Scientific notation like 1.0 × 10⁻³ mol/L (superscript exponent). */
const SUPER: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }
export function formatSci(value: number): string {
  if (value === 0) return '0'
  const exp = Math.floor(Math.log10(value))
  const mantissa = value / 10 ** exp
  const expText = String(exp).split('').map((c) => SUPER[c] ?? c).join('')
  return `${mantissa.toFixed(1)} × 10${expText}`
}

export type PhClass = 'Very strongly acidic' | 'Strongly acidic' | 'Acidic' | 'Weakly acidic' | 'About neutral' | 'Weakly alkaline' | 'Alkaline' | 'Strongly alkaline' | 'Very strongly alkaline'
export function classifyPh(ph: number): PhClass {
  const p = clampPh(ph)
  if (p < 1) return 'Very strongly acidic'
  if (p < 3) return 'Strongly acidic'
  if (p < 5) return 'Acidic'
  if (p < 6.5) return 'Weakly acidic'
  if (p <= 7.5) return 'About neutral'
  if (p < 9) return 'Weakly alkaline'
  if (p < 11) return 'Alkaline'
  if (p < 13) return 'Strongly alkaline'
  return 'Very strongly alkaline'
}

/** How many times more/less H+ than neutral water (pH 7). */
export function factorVsNeutral(ph: number): { factor: number; direction: 'more' | 'less' | 'same' } {
  const diff = 7 - clampPh(ph)
  if (Math.abs(diff) < 0.005) return { factor: 1, direction: 'same' }
  return diff > 0
    ? { factor: 10 ** diff, direction: 'more' }
    : { factor: 10 ** -diff, direction: 'less' }
}

export interface Indicator {
  name: string
  range: [number, number]
  acidColor: string
  acidLabel: string
  baseColor: string
  baseLabel: string
}
export const INDICATORS: Indicator[] = [
  { name: 'Litmus', range: [4.5, 8.3], acidColor: '#e11d48', acidLabel: 'red', baseColor: '#2563eb', baseLabel: 'blue' },
  { name: 'Methyl orange', range: [3.1, 4.4], acidColor: '#dc2626', acidLabel: 'red', baseColor: '#facc15', baseLabel: 'yellow' },
  { name: 'Bromothymol blue', range: [6.0, 7.6], acidColor: '#facc15', acidLabel: 'yellow', baseColor: '#2563eb', baseLabel: 'blue' },
  { name: 'Phenolphthalein', range: [8.2, 10.0], acidColor: '#f8fafc', acidLabel: 'colourless', baseColor: '#ec4899', baseLabel: 'pink' },
]

export type IndicatorState = 'acid' | 'changing' | 'base'
export function indicatorState(ind: Indicator, ph: number): IndicatorState {
  const p = clampPh(ph)
  if (p < ind.range[0]) return 'acid'
  if (p > ind.range[1]) return 'base'
  return 'changing'
}
export function indicatorResult(ind: Indicator, ph: number): string {
  if (ind.name === 'Phenolphthalein' && clampPh(ph) > 12) return 'fades back to colourless (very strong alkali)'
  const s = indicatorState(ind, ph)
  if (s === 'acid') return ind.acidLabel
  if (s === 'base') return ind.baseLabel
  return `changing (${ind.acidLabel} → ${ind.baseLabel})`
}

/** Red/blue litmus paper dip result — the classic school test. */
export function litmusDip(ph: number): { redPaper: string; bluePaper: string; verdict: string } {
  const p = clampPh(ph)
  if (p < 4.5) return { redPaper: 'stays red', bluePaper: 'turns red', verdict: 'Acidic — blue litmus turns red.' }
  if (p > 8.3) return { redPaper: 'turns blue', bluePaper: 'stays blue', verdict: 'Alkaline — red litmus turns blue.' }
  return { redPaper: 'no clear change', bluePaper: 'no clear change', verdict: 'Near neutral or weak — litmus cannot decide clearly here. Use universal indicator or a pH meter.' }
}

/** Universal indicator colour stops (approx. school chart), pH 1–14. */
const UNIVERSAL_STOPS: Array<[number, string]> = [
  [1, '#dc2626'], [2, '#ea580c'], [3, '#f97316'], [4, '#f59e0b'], [5, '#eab308'],
  [6, '#84cc16'], [7, '#22c55e'], [8, '#14b8a6'], [9, '#06b6d4'], [10, '#3b82f6'],
  [11, '#6366f1'], [12, '#8b5cf6'], [13, '#a855f7'], [14, '#7e22ce'],
]
function hexToRgb(hex: string): [number, number, number] {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]
}
export function universalColor(ph: number): string {
  const p = Math.min(14, Math.max(1, clampPh(ph)))
  for (let i = 0; i < UNIVERSAL_STOPS.length - 1; i++) {
    const [p1, c1] = UNIVERSAL_STOPS[i]!
    const [p2, c2] = UNIVERSAL_STOPS[i + 1]!
    if (p >= p1 && p <= p2) {
      const t = (p - p1) / (p2 - p1)
      const a = hexToRgb(c1); const b = hexToRgb(c2)
      const mix = a.map((v, j) => Math.round(v + (b[j]! - v) * t))
      return `rgb(${mix[0]}, ${mix[1]}, ${mix[2]})`
    }
  }
  return UNIVERSAL_STOPS[UNIVERSAL_STOPS.length - 1]![1]
}

export interface PhPreset { name: string; ph: number; note: string }
/** Approximate everyday values — real samples vary; labelled approx. */
export const PH_PRESETS: PhPreset[] = [
  { name: 'Battery acid', ph: 0.5, note: 'approx. — very corrosive' },
  { name: 'Lemon juice', ph: 2.2, note: 'approx. 2–2.5' },
  { name: 'Vinegar', ph: 2.9, note: 'approx. — household vinegar' },
  { name: 'Tomato juice', ph: 4.2, note: 'approx.' },
  { name: 'Black coffee', ph: 5.0, note: 'approx. 4.5–5.5' },
  { name: 'Milk', ph: 6.6, note: 'approx. 6.5–6.8' },
  { name: 'Pure water', ph: 7.0, note: 'at 25 °C' },
  { name: 'Blood', ph: 7.4, note: 'approx. 7.35–7.45' },
  { name: 'Seawater', ph: 8.1, note: 'approx.' },
  { name: 'Baking soda solution', ph: 8.4, note: 'approx.' },
  { name: 'Soap solution', ph: 10.0, note: 'approx. 9–10.5' },
  { name: 'Household bleach', ph: 12.5, note: 'approx. 11–13 — corrosive' },
  { name: 'Drain cleaner (NaOH)', ph: 13.5, note: 'approx. — very corrosive' },
]
