/**
 * URL <-> selection rules for the element inspector. Pure, so they can be tested without a browser.
 *
 * Opening an element PUSHES a history entry (#element=Fe) so the browser's Back and Forward buttons walk through the
 * elements the person looked at. Entries pushed by this app carry `history.state = { ptNav: true, z }`; an entry reached by
 * pasting a link has no such state, which is how "Back" knows it must not leave the site.
 */
export const NAV_KEY = 'ptNav'

export interface NavEntryState {
  [NAV_KEY]: true
  z: number
}

export const elementHash = (symbol: string): string => `#element=${symbol}`

/** Symbol in `#element=Fe`, or null for any other hash. */
export function parseElementHash(hash: string): string | null {
  const m = /^#element=([A-Za-z]{1,2})$/.exec(hash)
  return m?.[1] ?? null
}

export const isNavEntry = (state: unknown): state is NavEntryState =>
  typeof state === 'object' && state !== null && (state as Record<string, unknown>)[NAV_KEY] === true
