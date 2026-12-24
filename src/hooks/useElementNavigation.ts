import { useCallback, useEffect, useRef } from 'react'
import { elements, getElementBySlug, getElementBySymbol } from '../data/index.ts'
import { DEFAULT_PAGE_TITLE, elementPageTitle } from '../lib/seo.ts'
import { NAV_KEY, elementHash, isNavEntry, parseElementHash } from '../state/navigation.ts'

const fromLocation = (): number | null => {
  const symbol = parseElementHash(window.location.hash)
  if (symbol) return getElementBySymbol(symbol)?.number ?? null
  const match = /^\/elements\/([a-z-]+)\/?$/i.exec(window.location.pathname)
  return (match?.[1] && getElementBySlug(match[1])?.number) || null
}

interface Options {
  /** Atomic number currently shown in the inspector, or null. */
  selected: number | null
  /** Called whenever navigation changes the selection (a click, Back, Forward, Escape, a pasted link). */
  onChange: (z: number | null) => void
}

/**
 * Element selection as real browser history:
 *  - open(z) PUSHES an entry (#element=Fe), so Back and Forward walk through what the person looked at;
 *  - back() goes back one entry when this app pushed it, and otherwise (a pasted link) replaces the URL with the clean one
 *    instead of leaving the site;
 *  - popstate and hashchange keep the inspector in step with the URL;
 *  - Escape closes the inspector unless a dialog (a term explanation) is open: the dialog closes first;
 *  - when the inspector closes, focus returns to the control that opened it.
 * Backspace is deliberately not handled anywhere: it keeps its native meaning in text fields.
 */
export function useElementNavigation({ selected, onChange }: Options) {
  const selectedRef = useRef(selected)
  const opener = useRef<{ el: HTMLElement | null; z: number } | null>(null)
  const lastShown = useRef<number | null>(selected)
  const onChangeRef = useRef(onChange)
  useEffect(() => {
    onChangeRef.current = onChange
  })

  const restoreFocus = useCallback(() => {
    const o = opener.current
    // After a native <dialog> closes the browser also restores focus; running after it keeps a single, predictable target.
    window.setTimeout(() => {
      const byZ = (z: number | null) => (z === null ? null : document.querySelector<HTMLElement>(`[data-z="${z}"]`))
      const target = o?.el && o.el.isConnected && !o.el.hasAttribute('disabled') ? o.el : byZ(o?.z ?? lastShown.current)
      target?.focus()
    }, 0)
  }, [])

  const apply = useCallback((z: number | null) => {
    if (z === selectedRef.current) return
    const wasOpen = selectedRef.current !== null
    selectedRef.current = z
    if (z !== null) lastShown.current = z
    onChangeRef.current(z)
    if (z === null && wasOpen) restoreFocus()
  }, [restoreFocus])

  const open = useCallback(
    (z: number, from?: HTMLElement | null) => {
      const el = elements[z - 1]
      if (!el || selectedRef.current === z) return
      if (selectedRef.current === null) {
        const active = document.activeElement
        opener.current = { el: from ?? (active instanceof HTMLElement && active !== document.body ? active : null), z }
      }
      history.pushState({ [NAV_KEY]: true, z }, '', elementHash(el.symbol))
      apply(z)
    },
    [apply],
  )

  const back = useCallback(() => {
    if (selectedRef.current === null) return
    if (isNavEntry(history.state)) {
      history.back() // popstate will update the selection
    } else {
      // Arrived by a pasted link or direct /elements/<slug> route: return cleanly to root without leaving the site.
      const nextPath = /^\/elements\//i.test(window.location.pathname) ? '/' : window.location.pathname
      history.replaceState(null, '', nextPath + window.location.search)
      apply(null)
    }
  }, [apply])

  useEffect(() => {
    selectedRef.current = selected
    if (selected !== null) lastShown.current = selected
  }, [selected])

  // v7: every element view gets its own page title (the SSG pages already have unique
  // titles for direct loads; this keeps the in-app hash navigation in step too).
  useEffect(() => {
    if (selected === null) {
      document.title = DEFAULT_PAGE_TITLE
      return
    }
    const el = elements[selected - 1]
    if (el) document.title = elementPageTitle(el)
  }, [selected])

  useEffect(() => {
    const sync = () => apply(fromLocation())
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', sync)
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || selectedRef.current === null) return
      if (document.querySelector('dialog[open]')) return // a dialog handles its own Escape first
      if (document.querySelector('[aria-modal="true"]')) return // top modal closes first; element stays
      e.preventDefault()
      back()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener('hashchange', sync)
      document.removeEventListener('keydown', onKey)
    }
  }, [apply, back])

  return { open, back }
}
