/**
 * v7: pure SEO helpers. Used by useElementNavigation to keep document.title in step
 * with the selected element, and tested in seo.test.ts. The vite.config.ts SSG builder
 * keeps its own per-element title/description for the prerendered /elements/<slug>/
 * pages; these helpers share the same wording so the in-app title matches the SSG one.
 */

/** Title shown when no element is selected. Matches the <title> in index.html. */
export const DEFAULT_PAGE_TITLE = 'Periodic Table of the Elements | 118 Elements & 3D Atom Viewer'

export interface SeoElementLike {
  name: string
  symbol: string
  number: number
}

/** Unique per-element title, e.g. "Sodium (Na, Z=11) — Periodic Table". */
export function elementPageTitle(el: SeoElementLike): string {
  return `${el.name} (${el.symbol}, Z=${el.number}) — Periodic Table`
}

/** Unique per-element meta description in plain words. */
export function elementPageDescription(el: SeoElementLike): string {
  return `${el.name} (${el.symbol}, atomic number ${el.number}) — explore its properties, isotopes and 3D atom in the Periodic Table Explorer.`
}

/** Canonical URL for an element page, e.g. https://…/elements/sodium/ */
export function elementPageUrl(siteUrl: string, el: SeoElementLike): string {
  return `${siteUrl.replace(/\/+$/, '')}/elements/${el.name.toLowerCase()}/`
}
