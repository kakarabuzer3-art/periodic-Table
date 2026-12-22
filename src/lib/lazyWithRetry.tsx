import { Component, lazy, type ComponentType, type ErrorInfo, type ReactNode } from 'react'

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
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[70] grid place-items-center bg-bg/95 p-6 text-center"
    >
      <div>
        <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-line border-t-accent" />
        <p className="font-semibold text-text">{label} load ho raha hai…</p>
        <p className="mt-1 text-sm text-muted">Ek lamha rukain, section khul raha hai.</p>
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
  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Visible fallback below is the recovery path; no silent blank screen.
  }
  render() {
    if (!this.state.hasError) return this.props.children
    return (
      <div role="alert" className="fixed inset-0 z-[70] grid place-items-center bg-bg/95 p-6 text-center">
        <div className="max-w-md rounded-2xl border border-line bg-panel p-6">
          <p className="text-lg font-bold text-text">{this.props.label} load nahi ho saka</p>
          <p className="mt-2 text-sm text-muted">
            Shayad naya version deploy hua hai aur purani file cache mein hai. Reload karne se theek ho jayega.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-xl bg-accent px-5 py-3 font-semibold text-white"
            >
              Reload karo
            </button>
            {this.props.onClose && (
              <button
                type="button"
                onClick={this.props.onClose}
                className="rounded-xl border border-line px-5 py-3 font-semibold text-text"
              >
                Band karo
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }
}
