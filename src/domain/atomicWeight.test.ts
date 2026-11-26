import { describe, expect, it } from 'vitest'
import { inInterval, parseCiaawWeight } from './atomicWeight.ts'

describe('parseCiaawWeight', () => {
  it('reads a value with its uncertainty in the last digits', () => {
    expect(parseCiaawWeight('55.845(2)')).toEqual({ kind: 'value', value: 55.845, uncertainty: 0.002 })
    expect(parseCiaawWeight('173.045(10)')).toEqual({ kind: 'value', value: 173.045, uncertainty: 0.01 })
    expect(parseCiaawWeight('9.012 1831(5)')).toEqual({ kind: 'value', value: 9.0121831, uncertainty: 5e-7 })
    expect(parseCiaawWeight('18.998 403 162(5)')).toEqual({ kind: 'value', value: 18.998403162, uncertainty: 5e-9 })
    expect(parseCiaawWeight('127.60(3)')).toEqual({ kind: 'value', value: 127.6, uncertainty: 0.03 })
  })

  it('keeps intervals as intervals', () => {
    expect(parseCiaawWeight('[6.938, 6.997]')).toEqual({ kind: 'interval', lower: 6.938, upper: 6.997 })
    expect(parseCiaawWeight('[1.007 84, 1.008 11]')).toEqual({ kind: 'interval', lower: 1.00784, upper: 1.00811 })
    expect(parseCiaawWeight('[206.14, 207.94]')).toEqual({ kind: 'interval', lower: 206.14, upper: 207.94 })
  })

  it('recognises "no standard atomic weight"', () => {
    expect(parseCiaawWeight('\u2014')).toEqual({ kind: 'none' })
  })

  it('rejects malformed input instead of guessing', () => {
    for (const bad of ['abc', '12.3', '12.3(0)', '[7, 6]', '[1.0]', '1.2.3(4)']) expect(() => parseCiaawWeight(bad), bad).toThrow()
  })

  it('tests interval membership with inclusive bounds', () => {
    const i = { lower: 6.938, upper: 6.997 }
    expect(inInterval(6.94, i)).toBe(true)
    expect(inInterval(6.938, i)).toBe(true)
    expect(inInterval(7, i)).toBe(false)
  })
})
