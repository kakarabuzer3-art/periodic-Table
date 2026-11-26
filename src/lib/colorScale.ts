/**
 * A 9-step sequential scale (viridis-like: perceptually even and colour-blind safe), dark to light.
 * Each step is paired with whichever of white or the page ink gives the better text contrast; the tests
 * check that every step reaches 4.5:1 (WCAG AA for small text).
 */
export const INK = '#0b121d'
export const WHITE = '#ffffff'

export interface HeatStep {
  bg: string
  fg: string
}

const RAMP = ['#440154', '#472d7b', '#3b528b', '#2c728e', '#21918c', '#28ae80', '#5ec962', '#addc30', '#fde725'] as const

function channel(c: number): number {
  const s = c / 255
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}

export function luminance(hex: string): number {
  const n = Number.parseInt(hex.slice(1), 16)
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255)
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

export const HEAT_STEPS: readonly HeatStep[] = RAMP.map((bg) => ({
  bg,
  fg: contrast(bg, WHITE) >= contrast(bg, INK) ? WHITE : INK,
}))

export const BIN_COUNT = HEAT_STEPS.length

export interface Scale {
  kind: 'linear' | 'log'
  /** BIN_COUNT + 1 boundaries, ascending. Bin i covers [edges[i], edges[i+1]); the last bin includes its upper edge. */
  edges: number[]
}

/** Equal-width bins on the chosen axis, from the smallest to the largest value present. Needs at least one value. */
export function makeScale(values: readonly number[], kind: Scale['kind']): Scale {
  if (values.length === 0) throw new RangeError('A scale needs at least one value')
  if (kind === 'log' && values.some((v) => v <= 0)) throw new RangeError('A log scale needs positive values')
  const f = kind === 'log' ? Math.log10 : (v: number) => v
  const g = kind === 'log' ? (v: number) => 10 ** v : (v: number) => v
  const min = Math.min(...values)
  const max = Math.max(...values)
  const lo = f(min)
  const hi = f(max)
  const edges = Array.from({ length: BIN_COUNT + 1 }, (_, i) => g(lo + ((hi - lo) * i) / BIN_COUNT))
  // 10 ** log10(x) is not exactly x, so pin the ends to the real extremes.
  edges[0] = min
  edges[BIN_COUNT] = max
  return { kind, edges }
}

/** Bin index 0..BIN_COUNT-1 for a value inside the scale's range. */
export function binOf(scale: Scale, v: number): number {
  const first = scale.edges[0] as number
  const last = scale.edges[BIN_COUNT] as number
  if (v < first || v > last) throw new RangeError(`${v} is outside the scale`)
  for (let i = BIN_COUNT - 1; i > 0; i--) if (v >= (scale.edges[i] as number)) return i
  return 0
}
