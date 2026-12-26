import { Component, lazy, useEffect, useState, type ComponentType, type ErrorInfo, type ReactNode } from 'react'

/**
 * Dynamic import with one automatic retry.
 * Root cause of blank first-load section: Suspense fallback was null and a
 * failed/stale chunk (old index.html after deploy) threw with no error
 * boundary, leaving a blank screen until manual reload.
 */
export async function importWithRetry<T>(loader: () => Promise<T>, retries = 1): Promise<T> {
  let lastError: unknown
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await loader()
    } catch (error) {
      lastError = error
      if (attempt < retries) await new Promise((r) => setTimeout(r, 400))
    }
  }
  throw lastError
}

export function lazyWithRetry<T extends ComponentType<any>>(
  loader: () => Promise<{ default: T }>,
) {
  return lazy(() => importWithRetry(loader))
}

export function SectionLoadingFallback({ label }: { label: string }) {
  // Delayed: with idle/hover preload the section normally opens instantly;
  // a spinner that flashes for one frame reads as a loading line (Abuzer).
  const [show, setShow] = useState(false)
  useEffect(() => {
    const t = window.setTimeout(() => setShow(true), 350)
    return () => window.clearTimeout(t)
  }, [])
  if (!show) return null
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[70] grid place-items-center bg-ink/95 p-6 text-center"
    >
      <div>
        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-line border-t-accent" />
        <p className="font-semibold text-text">Loading {label}…</p>
        <p className="mt-1 text-sm text-muted">Please wait a moment — the section is opening.</p>
      </div>
    </div>
  )
}

interface BoundaryProps {
  label: string
  onClose?: () => void
  children: ReactNode
}
interface BoundaryState {
  hasError: boolean
}

export class SectionErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { hasError: false }
  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true }
  }
  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(`[${this.props.label}]`, error, info.componentStack)
  }
  render() {
    if (!this.state.hasError) return this.props.children
    return (
      <div role="alert" className="fixed inset-0 z-[70] grid place-items-center bg-ink/95 p-6 text-center">
        <div className="max-w-md rounded-2xl border border-line bg-panel p-6">
          <p className="text-lg font-bold text-text">{this.props.label} could not load</p>
          <p className="mt-2 text-sm text-muted">
            A new version may have been deployed while an old file is still in the cache. Reloading should fix it.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-11 rounded-xl bg-accent px-5 py-3 font-semibold text-[var(--on-accent)]"
            >
              Reload
            </button>
            {this.props.onClose && (
              <button
                type="button"
                onClick={() => { this.setState({ hasError: false }); this.props.onClose?.() }}
                className="rounded-xl border border-line px-5 py-3 font-semibold text-text"
              >
                Close
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }
}

/**
 * A lazy section with an explicit preload handle (v7.45.0, Abuzer: clicking
 * Quantum/Reaction/Chemicals showed a loading screen). The chunk is fetched
 * on hover/focus/touch and during idle time after first paint, so the click
 * itself opens instantly with no loading line or spinner. Code-splitting is
 * kept: nothing heavy is in the first bundle, it just arrives before the tap.
 */
export interface LazySection<T extends ComponentType<any>> {
  Component: ReturnType<typeof lazy<T>>
  preload: () => Promise<void>
}

export function createLazySection<T extends ComponentType<any>>(
  loader: () => Promise<{ default: T }>,
): LazySection<T> {
  let promise: Promise<void> | null = null
  const preload = () => {
    promise ??= importWithRetry(loader).then(
      () => undefined,
      () => { promise = null }, // a failed preload may retry on click/hover
    )
    return promise
  }
  return { Component: lazy(() => importWithRetry(loader)), preload }
}

/** Preload during idle time; skipped on Save-Data / slow connections (hover still preloads). */
export function scheduleIdlePreload(preloads: readonly (() => Promise<void>)[]): () => void {
  const conn = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection
  if (conn?.saveData || conn?.effectiveType === 'slow-2g' || conn?.effectiveType === '2g' || conn?.effectiveType === '3g') return () => {}
  let cancelled = false
  const timers: number[] = []
  preloads.forEach((preload, i) => {
    // Stagger so the four section chunks never fight the first paint or each other.
    const run = () => { if (!cancelled) void preload() }
    const ric = (window as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback
    if (ric) timers.push(ric(run, { timeout: 2500 + i * 1200 }))
    else timers.push(window.setTimeout(run, 1200 + i * 1200))
  })
  return () => { cancelled = true; const cic = (window as { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback; timers.forEach((t) => { if (cic) cic(t); window.clearTimeout(t) }) }
}
