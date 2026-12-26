import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

const container = document.getElementById('root')!
const root = createRoot(container)

// App is loaded dynamically so that a dataset that fails validation produces a
// clear error screen instead of a blank page.
import('./App.tsx')
  .then(({ default: App }) => root.render(<StrictMode><App /></StrictMode>))
  .catch((error: unknown) => {
    console.error(error)
    root.render(
      <main role="alert" className="mx-auto mt-16 max-w-xl rounded-xl border border-line bg-panel p-6">
        <h1 className="text-xl font-bold">The app could not be loaded</h1>
        <p className="mt-2 text-sm text-muted">
          A file may have failed to download, or a new version was deployed while this tab was open. Reloading usually fixes it.
        </p>
        <button type="button" onClick={() => window.location.reload()} className="mt-4 min-h-11 rounded-xl bg-accent px-5 py-3 font-semibold text-[var(--on-accent)]">Reload</button>
      </main>,
    )
  })

// Offline cache: after the first visit the table and its preloaded sections
// open with no network at all. Production only, so dev/preview never go stale.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Offline support is a bonus; the app must work without it.
    })
  })
}
