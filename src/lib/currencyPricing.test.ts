import { describe, expect, it } from 'vitest'
import { BASELINE_USD_RATES, formatCurrencyAmount, inferLocaleCurrency } from './currencyPricing.ts'

describe('currencyPricing', () => {
  it('formats USD and local currency amounts cleanly', () => {
    expect(formatCurrencyAmount(85000, 'USD', 1)).toBe('$85,000')
    const pkr = formatCurrencyAmount(100, 'PKR', BASELINE_USD_RATES.PKR!)
    expect(pkr).toContain('27,850')
    const eur = formatCurrencyAmount(100, 'EUR', BASELINE_USD_RATES.EUR!)
    expect(eur).toContain('92')
  })

  it('infers a valid fallback currency code without throwing', () => {
    const inferred = inferLocaleCurrency()
    expect(inferred.code).toMatch(/^[A-Z]{3}$/)
    expect(inferred.country.length).toBeGreaterThan(0)
  })
})
