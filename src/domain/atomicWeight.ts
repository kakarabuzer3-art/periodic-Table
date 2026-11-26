/**
 * Parser for the notation CIAAW uses in its standard-atomic-weight table.
 *
 *   "55.845(2)"          a value with a standard uncertainty in the last digit(s): 55.845 +/- 0.002
 *   "173.045(10)"        173.045 +/- 0.010
 *   "4.002 602(2)"       thin-space digit grouping is allowed and ignored
 *   "[6.938, 6.997]"     an interval: the value varies in nature and is not one number
 *   "\u2014"             no standard atomic weight (radioactive elements without a characteristic composition)
 *
 * An interval is NEVER collapsed into an invented single decimal here. The conventional value that CIAAW
 * publishes separately (abridged table) is stored by the dataset build, not derived by this parser.
 */
export type ParsedWeight =
  | { kind: 'value'; value: number; uncertainty: number }
  | { kind: 'interval'; lower: number; upper: number }
  | { kind: 'none' }

const NUMBER = /^\d+(?:\.\d+)?$/

function plain(n: string): number {
  const compact = n.replace(/[\s\u2009\u202f]/g, '')
  if (!NUMBER.test(compact)) throw new Error(`Not a CIAAW number: "${n}"`)
  return Number(compact)
}

export function parseCiaawWeight(text: string): ParsedWeight {
  const t = text.trim()
  if (t === '\u2014' || t === '-' || t === '') return { kind: 'none' }

  const interval = /^\[([^,\]]+),\s*([^\]]+)\]$/.exec(t)
  if (interval) {
    const lower = plain(interval[1]!)
    const upper = plain(interval[2]!)
    if (!(lower < upper)) throw new Error(`Interval bounds out of order: "${text}"`)
    return { kind: 'interval', lower, upper }
  }

  const withUnc = /^(.+?)\((\d+)\)$/.exec(t)
  if (!withUnc) throw new Error(`Unrecognised CIAAW weight: "${text}"`)
  const mantissa = withUnc[1]!.replace(/[\s\u2009\u202f]/g, '')
  if (!NUMBER.test(mantissa)) throw new Error(`Not a CIAAW number: "${withUnc[1]}"`)
  const decimals = mantissa.includes('.') ? mantissa.split('.')[1]!.length : 0
  // The bracketed digits are counted in units of the last decimal place. Parsing "2e-3" as a decimal literal
  // avoids binary rounding noise such as 2 / 1000 -> 0.0020000000000000000416.
  const uncertainty = Number(`${withUnc[2]}e-${decimals}`)
  if (!(uncertainty > 0)) throw new Error(`Zero uncertainty in "${text}"`)
  return { kind: 'value', value: Number(mantissa), uncertainty }
}

/** True when `x` lies inside a CIAAW interval (bounds included). */
export const inInterval = (x: number, i: { lower: number; upper: number }): boolean => x >= i.lower && x <= i.upper
