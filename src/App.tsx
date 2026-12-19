import { FlaskConical, Moon, Scale, Sun } from 'lucide-react'
import { Suspense, lazy, useEffect, useState } from 'react'
import { datasetMeta } from './data/index.ts'
import { ConfidenceLegend } from './features/detail/Confidence.tsx'
import { ExploreScreen } from './features/explore/ExploreScreen.tsx'
import { QuantumLaunchButton } from './features/explore/QuantumLaunchButton.tsx'
import { GlossaryProvider } from './features/learn/GlossaryProvider.tsx'
import { loadJson, saveJson } from './lib/storage.ts'

// Heavy modals load only when opened, not in the first bundle.
const QuantumPeriodicTableModal = lazy(() =>
  import('./features/explore/QuantumPeriodicTableModal.tsx').then((m) => ({ default: m.QuantumPeriodicTableModal })),
)
const ReactionSynthesisModal = lazy(() =>
  import('./features/explore/ReactionSynthesisModal.tsx').then((m) => ({ default: m.ReactionSynthesisModal })),
)
const FormulasObservatoryModal = lazy(() =>
  import('./features/formulas/FormulasObservatoryModal.tsx').then((m) => ({ default: m.FormulasObservatoryModal })),
)
const CompareExportModal = lazy(() =>
  import('./features/explore/CompareExportModal.tsx').then((m) => ({ default: m.CompareExportModal })),
)

type ThemeMode = 'dark' | 'light'

const THEME_STORAGE_KEY = 'pt-theme-v1'
const isThemeMode = (v: unknown): v is ThemeMode => v === 'dark' || v === 'light'

function AtomMark() {
  return (
    <svg viewBox="0 0 64 64" className="h-9 w-9 flex-none sm:h-10 sm:w-10" aria-hidden="true" fill="none">
      <rect width="64" height="64" rx="14" className="fill-panel stroke-line" strokeWidth="2.5" />
      <g className="stroke-accent" strokeWidth="2.6" strokeLinecap="round" opacity="0.9">
        <ellipse cx="32" cy="32" rx="21" ry="8.5" transform="rotate(-32 32 32)" />
        <ellipse cx="32" cy="32" rx="21" ry="8.5" transform="rotate(32 32 32)" />
        <ellipse cx="32" cy="32" rx="8.5" ry="21" opacity="0.6" />
      </g>
      <circle cx="32" cy="32" r="5.2" fill="#f59e0b" />
      <circle cx="50" cy="21" r="2.8" className="fill-accent" />
      <circle cx="14" cy="43" r="2.8" className="fill-accent" />
    </svg>
  )
}

/**
 * One screen: the periodic table. Element definitions live inside the element inspector (Term buttons).
 * Selection is browser history (see useElementNavigation).
 */
export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => loadJson(THEME_STORAGE_KEY, isThemeMode, 'dark'))
  const [isFormulasOpen, setIsFormulasOpen] = useState(false)
  const [isQuantumTableOpen, setIsQuantumTableOpen] = useState(
    () => new URLSearchParams(window.location.search).get('quantum') === '1',
  )
  const [isReactionLabOpen, setIsReactionLabOpen] = useState(false)
  const [isCompareOpen, setIsCompareOpen] = useState(false)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    saveJson(THEME_STORAGE_KEY, theme)
  }, [theme])

  return (
    <GlossaryProvider>
      <div className="mx-auto flex min-h-screen max-w-[1760px] flex-col px-3 sm:px-5">
        <header className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <AtomMark />
            <div className="min-w-0">
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Periodic Table of the Elements</h1>
              <p className="mt-0.5 text-sm text-muted">
                118 elements &middot; CIAAW 2024 weights &middot; 3,557 isotopes &middot; 3D shell &amp; quantum orbital explorer
              </p>
            </div>
          </div>
        </header>

        <main className="flex-1 pb-4">
          <ExploreScreen
            filterRightSlot={
              <>
                <button
                  type="button"
                  onClick={() => setIsFormulasOpen(true)}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-accent/70 bg-accent/15 px-3.5 text-xs font-bold text-accent shadow-sm hover:bg-accent/25 hover:border-accent transition-colors"
                >
                  <FlaskConical size={16} aria-hidden="true" />
                  <span>Everyday Chemistry &amp; Reactions Lab</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsCompareOpen(true)}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-accent/70 bg-accent/15 px-3.5 text-xs font-bold text-accent shadow-sm hover:bg-accent/25 hover:border-accent transition-colors"
                >
                  <Scale size={16} aria-hidden="true" />
                  <span>Compare &amp; Export</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
                  aria-label={theme === 'dark' ? 'Switch to Academic Light theme' : 'Switch to Obsidian Dark theme'}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-panel px-3 text-xs font-medium text-text hover:bg-panel-2"
                >
                  {theme === 'dark' ? <Sun size={15} aria-hidden="true" /> : <Moon size={15} aria-hidden="true" />}
                  <span>{theme === 'dark' ? 'Light theme' : 'Dark theme'}</span>
                </button>
              </>
            }
            tempRightSlot={
            <div className="flex flex-wrap items-center gap-3">
              <QuantumLaunchButton onOpen={() => setIsQuantumTableOpen(true)} />
              <QuantumLaunchButton
                variant="reaction"
                label="Reaction Lab"
                title="Open Multi-Element Bonding & Reaction Lab"
                testId="open-reaction-lab-btn"
                onOpen={() => setIsReactionLabOpen(true)}
              />
            </div>
          }
          />
        </main>

        <footer className="mt-10 rounded-2xl border border-line/80 bg-panel/70 p-5 sm:p-6 text-xs leading-relaxed text-muted shadow-lg backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/60 pb-4">
            <div>
              <h2 className="text-sm font-bold tracking-wide text-text uppercase">
                Periodic Table Explorer &middot; Interactive Chemistry Platform
              </h2>
              <p className="mt-0.5 text-xs text-muted">
                All 118 elements with live 3D quantum orbitals, Full HD real-world specimen photography, thermal phase simulation, and 3,557 verified isotopes (data verified {datasetMeta.retrieved}).
              </p>
            </div>
            <details className="group">
              <summary className="inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-lg border border-accent/30 bg-accent/10 px-3 py-1.5 text-xs font-semibold text-accent motion-safe:transition hover:bg-accent/20">
                <span>How to read the data labels</span>
              </summary>
              <div className="mt-3 rounded-xl border border-line bg-ink/80 p-4 text-text shadow-md">
                <ConfidenceLegend />
              </div>
            </details>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="group rounded-xl border border-line/70 bg-ink/40 p-3.5 text-left motion-safe:transition hover:border-accent/50 hover:bg-ink/70"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[0.7rem] font-bold uppercase tracking-wider text-accent">
                  3D Quantum Observatory
                </span>
                <span className="text-[0.65rem] text-muted group-hover:text-accent">&uarr; Explore</span>
              </div>
              <p className="mt-1 font-semibold text-text">Live 3D Shells &amp; |&psi;|&sup2; Orbitals</p>
              <p className="mt-0.5 text-[0.7rem] text-muted">
                Click any element on our periodic table to rotate 3D electron clouds, ionization ladders, and nuclear isotopes.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setIsFormulasOpen(true)}
              className="group rounded-xl border border-line/70 bg-ink/40 p-3.5 text-left motion-safe:transition hover:border-accent/50 hover:bg-ink/70"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[0.7rem] font-bold uppercase tracking-wider text-accent">
                  Everyday Chemistry Lab
                </span>
                <span className="text-[0.65rem] text-muted group-hover:text-accent">Open &rarr;</span>
              </div>
              <p className="mt-1 font-semibold text-text">Daily Formulas &amp; Safety Warnings</p>
              <p className="mt-0.5 text-[0.7rem] text-muted">
                Explore H&#x2082;O, NaCl, balanced chemical reactions, 3D ball-and-stick molecules, and household mixing hazards.
              </p>
            </button>

            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="group rounded-xl border border-line/70 bg-ink/40 p-3.5 text-left motion-safe:transition hover:border-accent/50 hover:bg-ink/70"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[0.7rem] font-bold uppercase tracking-wider text-accent">
                  118-Element Specimen Vault
                </span>
                <span className="text-[0.65rem] text-muted group-hover:text-accent">&uarr; Inspect</span>
              </div>
              <p className="mt-1 font-semibold text-text">HD Photos, Ores &amp; Thermal Morphing</p>
              <p className="mt-0.5 text-[0.7rem] text-muted">
                Hover for instant real-world photos or slide temperatures from 0 K to 6,000 K to watch solid-liquid-gas transitions.
              </p>
            </button>
          </div>
        </footer>

        {isFormulasOpen && (
          <Suspense fallback={null}>
            <FormulasObservatoryModal isOpen={isFormulasOpen} onClose={() => setIsFormulasOpen(false)} />
          </Suspense>
        )}
        {isQuantumTableOpen && (
          <Suspense fallback={null}>
            <QuantumPeriodicTableModal
              isOpen={isQuantumTableOpen}
              onClose={() => {
                setIsQuantumTableOpen(false)
                const params = new URLSearchParams(window.location.search)
                for (const k of ['quantum', 'element', 'temp', 'section', 'amount', 'unit', 'pressure'])
                  params.delete(k)
                const qs = params.toString()
                window.history.replaceState(
                  null,
                  '',
                  `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`,
                )
              }}
            />
          </Suspense>
        )}
        {isCompareOpen && (
          <Suspense fallback={null}>
            <CompareExportModal isOpen={isCompareOpen} onClose={() => setIsCompareOpen(false)} />
          </Suspense>
        )}
        {isReactionLabOpen && (
          <Suspense fallback={null}>
            <ReactionSynthesisModal isOpen={isReactionLabOpen} onClose={() => setIsReactionLabOpen(false)} />
          </Suspense>
        )}
      </div>
    </GlossaryProvider>
  )
}
