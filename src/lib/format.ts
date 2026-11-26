import { THEORETICAL_FROM_Z } from '../domain/canonical.ts'
import { CATEGORIES } from '../domain/classification.ts'
import type { ElementRecord } from '../domain/schema.ts'

function trim(n: number, digits: number): string {
  return String(Number(n.toFixed(digits)))
}

/** Compact mass for tiles: 55.845, or [294] for elements with no standard atomic weight. */
export function formatMassShort(el: ElementRecord): string {
  const { kind, value } = el.atomicMass
  // For an interval element the tile shows CIAAW's conventional value; the inspector shows the interval.
  return kind === 'massNumber' ? `[${value}]` : String(Number(value.toPrecision(5)))
}

/** A CIAAW interval as printed in the inspector: [6.938, 6.997]. */
export function formatInterval(i: { lower: number; upper: number }): string {
  return `[${i.lower}, ${i.upper}]`
}

export function formatKelvin(k: number): string {
  // Work in hundredths of a kelvin so that e.g. 1811 K -> 1537.85 C rounds half-up to 1537.9
  // instead of suffering floating-point error from toFixed().
  const centiCelsius = Math.round(k * 100) - 27315
  const celsius = (Math.sign(centiCelsius) * Math.round(Math.abs(centiCelsius) / 10)) / 10 // half away from zero
  return `${trim(k, 2)} K (${celsius} \u00b0C)`
}

export function formatDensity(d: NonNullable<ElementRecord['density']>): string {
  return `${d.value} ${d.unit === 'g/cm3' ? 'g/cm\u00b3' : 'g/L'}`
}

export function describeDiscovery(el: ElementRecord): string {
  const d = el.discovery
  if (d.ancient) return 'Known since antiquity (no individual discoverer)'
  const parts = [d.year !== null ? String(d.year) : null, d.discoverers, d.location ? `(${d.location})` : null].filter(Boolean)
  return parts.length ? parts.join(' ') : missingLabel(el)
}

/** Label for a missing value. Z >= 100 is "not established": nothing bulk has been measured. */
export function missingLabel(el: ElementRecord): string {
  return el.number >= THEORETICAL_FROM_Z ? 'Not established' : 'Not in dataset'
}

export function formatNeutrons(el: ElementRecord): string {
  if (el.atomicMass.kind === 'massNumber') {
    return `${el.atomicMass.value - el.number} (in the isotope with mass number ${el.atomicMass.value})`
  }
  return 'Depends on the isotope (see the isotope explorer)'
}

/**
 * Accessible name for a table tile. It STARTS with the tile's visible text, in visible
 * order (number, symbol, name, then the mass or the colour-mode tag), so voice-control users can say
 * what they see (WCAG 2.5.3 Label in Name), then adds context that is not visible.
 */
export function tileLabel(e: ElementRecord, tone: { tag: string; full: string } | null = null): string {
  const visible = `${e.number} ${e.symbol} ${e.name} ${tone ? tone.tag : formatMassShort(e)}`
  return `${visible}, ${tileContext(e, tone)}`
}

/**
 * What a screen reader hears after the tile's visible text: the full element name (which a narrow tile does not show), the colour-mode
 * reading, the family, the period and the group. The visible text itself provides the first part of the accessible name, so the name can
 * never disagree with what is on screen at any tile size (WCAG 2.5.3, found by axe in a real browser).
 */
export function tileContext(e: ElementRecord, tone: { full: string } | null = null): string {
  return [
    e.name,
    ...(tone ? [tone.full] : []),
    CATEGORIES[e.category].label + (e.classificationBasis === 'predicted' ? ' (predicted)' : ''),
    `period ${e.period}`,
    e.group === null ? 'no group' : `group ${e.group}`,
  ].join(', ')
}

/** An uncertainty as a plain decimal with two significant digits: 3.3e-7 becomes "0.00000033". */
export function formatUncertainty(u: number): string {
  return u.toLocaleString('en-US', { maximumSignificantDigits: 2, maximumFractionDigits: 20, useGrouping: false })
}
