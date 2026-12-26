import { useEffect, useState } from 'react'

export interface CurrencyRateState {
  currencyCode: string
  countryName: string
  rateFromUsd: number
  source: 'live-api' | 'cached' | 'baseline'
  lastUpdated: string
  isDetecting: boolean
}

export const SUPPORTED_CURRENCIES: readonly { code: string; label: string }[] = [
  { code: 'PKR', label: 'PKR (Pakistani Rupee)' },
  { code: 'USD', label: 'USD (US Dollar)' },
  { code: 'EUR', label: 'EUR (Euro)' },
  { code: 'GBP', label: 'GBP (British Pound)' },
  { code: 'AED', label: 'AED (UAE Dirham)' },
  { code: 'SAR', label: 'SAR (Saudi Riyal)' },
  { code: 'INR', label: 'INR (Indian Rupee)' },
  { code: 'CAD', label: 'CAD (Canadian Dollar)' },
  { code: 'AUD', label: 'AUD (Australian Dollar)' },
  { code: 'JPY', label: 'JPY (Japanese Yen)' },
  { code: 'CNY', label: 'CNY (Chinese Yuan)' },
]

/** Baseline FX rates per 1 USD used when offline or before live API resolves. */
export const BASELINE_USD_RATES: Record<string, number> = {
  USD: 1,
  PKR: 278.5,
  EUR: 0.92,
  GBP: 0.79,
  AED: 3.6725,
  SAR: 3.75,
  INR: 84.4,
  CAD: 1.4,
  AUD: 1.53,
  JPY: 151.5,
  CNY: 7.24,
}

const TIMEZONE_TO_CURRENCY: Record<string, { code: string; country: string }> = {
  'Asia/Karachi': { code: 'PKR', country: 'Pakistan' },
  'Asia/Calcutta': { code: 'INR', country: 'India' },
  'Asia/Kolkata': { code: 'INR', country: 'India' },
  'Asia/Dubai': { code: 'AED', country: 'United Arab Emirates' },
  'Asia/Riyadh': { code: 'SAR', country: 'Saudi Arabia' },
  'Europe/London': { code: 'GBP', country: 'United Kingdom' },
  'Asia/Tokyo': { code: 'JPY', country: 'Japan' },
  'Asia/Shanghai': { code: 'CNY', country: 'China' },
  'Australia/Sydney': { code: 'AUD', country: 'Australia' },
  'America/Toronto': { code: 'CAD', country: 'Canada' },
}

const CACHE_KEY = 'pt-live-fx-v1'

interface CachedFx {
  currencyCode: string
  countryName: string
  rates: Record<string, number>
  lastUpdated: string
  fetchedAt: number
}

/** Infers default currency from browser timezone/locale before or without IP lookup. */
export function inferLocaleCurrency(): { code: string; country: string } {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
    if (tz && TIMEZONE_TO_CURRENCY[tz]) {
      return TIMEZONE_TO_CURRENCY[tz]
    }
    const EURO_ZONES = ['Europe/Berlin','Europe/Paris','Europe/Madrid','Europe/Rome','Europe/Amsterdam','Europe/Brussels','Europe/Vienna','Europe/Dublin','Europe/Lisbon','Europe/Athens','Europe/Helsinki','Europe/Bratislava','Europe/Ljubljana','Europe/Tallinn','Europe/Riga','Europe/Vilnius','Europe/Luxembourg','Europe/Malta','Europe/Nicosia','Europe/Zagreb']
    if (tz && EURO_ZONES.includes(tz)) return { code: 'EUR', country: 'Eurozone' }
    if (tz?.startsWith('Australia/')) return { code: 'AUD', country: 'Australia' }
    if (tz?.startsWith('America/Toronto') || tz?.startsWith('America/Vancouver') || tz?.startsWith('America/Winnipeg') || tz?.startsWith('America/Halifax') || tz?.startsWith('America/Edmonton') || tz?.startsWith('America/St_Johns')) return { code: 'CAD', country: 'Canada' }
    const lang = typeof navigator !== 'undefined' ? navigator.language : ''
    const US_ZONES = ['America/New_York','America/Chicago','America/Denver','America/Phoenix','America/Los_Angeles','America/Anchorage','Pacific/Honolulu','America/Detroit','America/Indiana/Indianapolis','America/Kentucky/Louisville','America/Boise','America/Juneau','America/Nome','America/Sitka','America/Yakutat','America/Menominee','America/North_Dakota/Center']
    if (tz && US_ZONES.includes(tz)) return { code: 'USD', country: 'United States' }
    if (lang.endsWith('-US')) return { code: 'USD', country: 'United States' }
    if (lang.endsWith('-PK')) return { code: 'PKR', country: 'Pakistan' }
    if (lang.endsWith('-IN')) return { code: 'INR', country: 'India' }
    if (lang.endsWith('-GB')) return { code: 'GBP', country: 'United Kingdom' }
    if (lang.endsWith('-AE')) return { code: 'AED', country: 'UAE' }
    if (lang.endsWith('-SA')) return { code: 'SAR', country: 'Saudi Arabia' }
    if (lang.endsWith('-CA')) return { code: 'CAD', country: 'Canada' }
    if (lang.endsWith('-AU')) return { code: 'AUD', country: 'Australia' }
    if (lang.endsWith('-JP')) return { code: 'JPY', country: 'Japan' }
  } catch {
    // Ignore Intl errors in restricted environments
  }
  return { code: 'USD', country: 'International' }
}

/** Formats a USD amount into a clean currency string for the target currency code. */
export function formatCurrencyAmount(usdAmount: number, currencyCode: string, rateFromUsd: number): string {
  const converted = usdAmount * rateFromUsd
  const maxFrac = converted >= 100 ? 0 : converted >= 1 ? 2 : 4
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode,
      maximumFractionDigits: maxFrac,
    }).format(converted)
  } catch {
    return `${currencyCode} ${converted.toLocaleString('en-US', { maximumFractionDigits: maxFrac })}`
  }
}

/** Keep only supported, finite, positive rates — API/cache data is untrusted. */
export function sanitizeRates(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== 'object') return {}
  const out: Record<string, number> = {}
  for (const { code } of SUPPORTED_CURRENCIES) {
    const v = (raw as Record<string, unknown>)[code]
    if (typeof v === 'number' && Number.isFinite(v) && v > 0 && v < 1e7) out[code] = v
  }
  return out
}

function readCachedFx(): CachedFx | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as CachedFx
    // Reuse cache for 30 minutes
    const age = Date.now() - parsed.fetchedAt
    const rates = sanitizeRates(parsed.rates)
    const codeOk = SUPPORTED_CURRENCIES.some((c) => c.code === parsed.currencyCode)
    if (age >= 0 && age < 30 * 60 * 1000 && codeOk && Object.keys(rates).length > 0) {
      return { ...parsed, rates, countryName: String(parsed.countryName ?? '').slice(0, 60), lastUpdated: typeof parsed.lastUpdated === 'string' ? parsed.lastUpdated.slice(0, 80) : 'Baseline Market Reference' }
    }
  } catch {
    // Ignore storage errors
  }
  return null
}

/**
 * React hook that detects the visitor's locale currency (timezone/language only, no IP lookup) and fetches
 * live global USD exchange rates (falling back gracefully to baseline rates when offline).
 */
export function useLiveCurrencyPricing(overrideCurrency?: string) {
  const [cachedInitial] = useState<CachedFx | null>(() => readCachedFx())
  const initialLocale = inferLocaleCurrency()
  const [detectedCode, setDetectedCode] = useState<string>(() => cachedInitial?.currencyCode ?? initialLocale.code)
  const [countryName, setCountryName] = useState<string>(() => cachedInitial?.countryName ?? initialLocale.country)
  const [rates, setRates] = useState<Record<string, number>>(() =>
    cachedInitial ? { ...BASELINE_USD_RATES, ...cachedInitial.rates } : BASELINE_USD_RATES,
  )
  const [source, setSource] = useState<'live-api' | 'cached' | 'baseline'>(() =>
    cachedInitial ? 'cached' : 'baseline',
  )
  const [lastUpdated, setLastUpdated] = useState<string>(() =>
    cachedInitial?.lastUpdated ?? 'Baseline Market Reference',
  )
  const [isDetecting, setIsDetecting] = useState<boolean>(false)

  useEffect(() => {
    if (cachedInitial) {
      return
    }

    // Skip external network calls inside headless/automated WebDriver runs unless online
    if (typeof navigator !== 'undefined' && navigator.webdriver) {
      return
    }

    let active = true
    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), 3000)

    async function loadLivePricing() {
      setIsDetecting(true)
      let nextCurrency = initialLocale.code
      let nextCountry = initialLocale.country

      let nextRates = { ...BASELINE_USD_RATES }
      let nextSource: 'live-api' | 'baseline' = 'baseline'
      let nextUpdated = 'Baseline Market Reference'

      try {
        const fxRes = await fetch('https://open.er-api.com/v6/latest/USD', { signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer' })
        if (fxRes.ok) {
          const fxData = (await fxRes.json()) as {
            rates?: Record<string, number>
            time_last_update_utc?: string
          }
          if (fxData.rates) {
            const clean = sanitizeRates(fxData.rates)
            if (Object.keys(clean).length === 0) throw new Error('no valid rates')
            nextRates = { ...BASELINE_USD_RATES, ...clean }
            nextSource = 'live-api'
            nextUpdated = fxData.time_last_update_utc
              ? fxData.time_last_update_utc.replace(' +0000', ' UTC')
              : 'Live World FX'
          }
        }
      } catch {
        // Keep baseline FX rates if network unavailable
      }

      if (!active) return
      setDetectedCode(nextCurrency)
      setCountryName(nextCountry)
      setRates(nextRates)
      setSource(nextSource)
      setLastUpdated(nextUpdated)
      setIsDetecting(false)

      if (nextSource !== 'live-api') return
      try {
        const toCache: CachedFx = {
          currencyCode: nextCurrency,
          countryName: nextCountry,
          rates: nextRates,
          lastUpdated: nextUpdated,
          fetchedAt: Date.now(),
        }
        sessionStorage.setItem(CACHE_KEY, JSON.stringify(toCache))
      } catch {
        // Ignore storage quota errors
      }
    }

    loadLivePricing().finally(() => {
      window.clearTimeout(timer)
      if (active) setIsDetecting(false)
    })

    return () => {
      active = false
      controller.abort()
      window.clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const activeCode = overrideCurrency && overrideCurrency !== 'AUTO' ? overrideCurrency : detectedCode
  const rateFromUsd = rates[activeCode] ?? 1

  const state: CurrencyRateState = {
    currencyCode: activeCode,
    countryName,
    rateFromUsd,
    source,
    lastUpdated,
    isDetecting,
  }

  return {
    ...state,
    detectedCode,
    rates,
  }
}
