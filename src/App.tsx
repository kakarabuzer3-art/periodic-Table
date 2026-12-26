import { BookOpen, FlaskConical, Moon, Scale, Sun } from 'lucide-react'
import { Suspense, useEffect, useState } from 'react'
import { datasetMeta } from './data/index.ts'
import { ConfidenceLegend } from './features/detail/Confidence.tsx'
import { ExploreScreen } from './features/explore/ExploreScreen.tsx'
import { QuantumLaunchButton } from './features/explore/QuantumLaunchButton.tsx'
import { GlossaryProvider } from './features/learn/GlossaryProvider.tsx'
import { APP_VERSION } from './lib/appVersion.ts'
import { loadJson, saveJson } from './lib/storage.ts'
import { createLazySection, scheduleIdlePreload, SectionErrorBoundary, SectionLoadingFallback } from './lib/lazyWithRetry.tsx'

// Heavy sections stay out of the first bundle (fast first paint), but their
// chunks preload on hover/focus/touch and during idle time, so clicking a
// section button opens instantly — no loading spinner or line (v7.45.0).
const quantumSection = createLazySection(() =>
  import('./features/explore/QuantumPeriodicTableModal.tsx').then((m) => ({ default: m.QuantumPeriodicTableModal })),
)
const reactionSection = createLazySection(() =>
  import('./features/explore/ReactionSynthesisModal.tsx').then((m) => ({ default: m.ReactionSynthesisModal })),
)
const compareSection = createLazySection(() =>
  import('./features/explore/CompareExportModal.tsx').then((m) => ({ default: m.CompareExportModal })),
)
const chemicalsSection = createLazySection(() =>
  import('./features/chemicals/ChemicalsModal.tsx').then((m) => ({ default: m.ChemicalsModal })),
)
const QuantumPeriodicTableModal = quantumSection.Component
const ReactionSynthesisModal = reactionSection.Component
const CompareExportModal = compareSection.Component
const ChemicalsModal = chemicalsSection.Component
const studySection = createLazySection(() =>
  import('./features/study/StudyModal.tsx').then((m) => ({ default: m.StudyModal })),
)
const StudyModal = studySection.Component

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
  const [isQuantumTableOpen, setIsQuantumTableOpen] = useState(
    () => new URLSearchParams(window.location.search).get('quantum') === '1',
  )
  const [isReactionLabOpen, setIsReactionLabOpen] = useState(false)
  const [isCompareOpen, setIsCompareOpen] = useState(false)
  const [isChemicalsOpen, setIsChemicalsOpen] = useState(false)
  const [isStudyOpen, setIsStudyOpen] = useState(false)
  // Main-table heat dimmer value: Quantum opens at this temperature
  // instead of always resetting to 298 K (Kakar live finding v7.51.0).
  const [mainTempK, setMainTempK] = useState(298)

  // Once opened, a section stays mounted (hidden) so reopening is instant
  // and its place/state is kept.
  const [everOpened, setEverOpened] = useState<ReadonlySet<string>>(new Set())
  const markOpened = (key: string) =>
    setEverOpened((prev) => (prev.has(key) ? prev : new Set(prev).add(key)))

  useEffect(
    () =>
      scheduleIdlePreload([
        chemicalsSection.preload,
        quantumSection.preload,
        reactionSection.preload,
        compareSection.preload,
        studySection.preload,
      ]),
    [],
  )

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    saveJson(THEME_STORAGE_KEY, theme)
  }, [theme])

  return (
    <GlossaryProvider>
      <div className="mx-auto flex min-h-screen max-w-[1760px] flex-col px-3 sm:px-5">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-panel focus:px-3 focus:py-2 focus:text-sm focus:font-bold focus:text-accent"
        >
          Skip to periodic table
        </a>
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
          <button
            type="button"
            onClick={() => { markOpened('chemicals'); setIsChemicalsOpen(true) }}
            onMouseEnter={() => void chemicalsSection.preload()}
            onFocus={() => void chemicalsSection.preload()}
            onTouchStart={() => void chemicalsSection.preload()}
            title="Open Acids, Bases & Chemicals — real chemicals in simple words"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-accent/70 bg-accent/15 px-3.5 text-sm font-bold text-accent shadow-sm transition-colors hover:border-accent hover:bg-accent/25"
          >
            <FlaskConical size={18} aria-hidden="true" />
            <span>Acids, Bases &amp; Chemicals</span>
          </button>
        </header>

        <main id="main-content" tabIndex={-1} className="flex-1 pb-4 outline-none">
          <ExploreScreen
            onTempChange={setMainTempK}
            filterRightSlot={
              <>
                <button
                  type="button"
                  onClick={() => { markOpened('compare'); setIsCompareOpen(true) }}
                  onMouseEnter={() => void compareSection.preload()}
                  onFocus={() => void compareSection.preload()}
                  onTouchStart={() => void compareSection.preload()}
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
            <div className="flex w-full flex-wrap items-center gap-3">
              <span className="mr-auto text-xs font-semibold uppercase tracking-wider text-muted">Open a section</span>
              <QuantumLaunchButton onOpen={() => { markOpened('quantum'); setIsQuantumTableOpen(true) }} onPreload={() => void quantumSection.preload()} />
              <QuantumLaunchButton
                variant="reaction"
                label="Reaction Lab"
                title="Open Multi-Element Bonding & Reaction Lab"
                testId="open-reaction-lab-btn"
                onOpen={() => { markOpened('reaction'); setIsReactionLabOpen(true) }}
                onPreload={() => void reactionSection.preload()}
              />
            </div>
          }
          />
        </main>

        <footer className="mt-10 rounded-2xl border border-line/80 bg-panel/70 p-5 sm:p-6 text-xs leading-relaxed text-muted shadow-lg backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/60 pb-4">
            <div>
              <h2 className="text-sm font-bold tracking-wide text-text uppercase">
                Periodic Table Explorer &middot; Interactive Chemistry Platform{' '}
                <span className="font-mono text-[0.65rem] font-semibold normal-case tracking-normal text-muted">v{APP_VERSION}</span>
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
              onClick={() => { markOpened('quantum'); setIsQuantumTableOpen(true) }}
              onMouseEnter={() => void quantumSection.preload()}
              onFocus={() => void quantumSection.preload()}
              className="group rounded-xl border border-line/70 bg-ink/40 p-3.5 text-left motion-safe:transition hover:border-accent/50 hover:bg-ink/70"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[0.7rem] font-bold uppercase tracking-wider text-accent">
                  3D Quantum Observatory
                </span>
                <span className="text-[0.65rem] text-muted group-hover:text-accent">Open &rarr;</span>
              </div>
              <p className="mt-1 font-semibold text-text">Live 3D Shells &amp; |&psi;|&sup2; Orbitals</p>
              <p className="mt-0.5 text-[0.7rem] text-muted">
                Click any element on our periodic table to rotate 3D electron clouds, ionization ladders, and nuclear isotopes.
              </p>
            </button>


            <button
              type="button"
              onClick={() => { markOpened('chemicals'); setIsChemicalsOpen(true) }}
              onMouseEnter={() => void chemicalsSection.preload()}
              onFocus={() => void chemicalsSection.preload()}
              className="group rounded-xl border border-line/70 bg-ink/40 p-3.5 text-left motion-safe:transition hover:border-accent/50 hover:bg-ink/70"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[0.7rem] font-bold uppercase tracking-wider text-accent">
                  Acids, Bases &amp; Chemicals
                </span>
                <span className="text-[0.65rem] text-muted group-hover:text-accent">Open &rarr;</span>
              </div>
              <p className="mt-1 font-semibold text-text">399 Real Chemicals, Learn in Simple Words</p>
              <p className="mt-0.5 text-[0.7rem] text-muted">
                Real photos, pH, 3D bond models and a Learn section on acids, bases and chemicals in daily life.
              </p>
            </button>
            <button
              type="button"
              onClick={() => { markOpened('study'); setIsStudyOpen(true) }}
              onMouseEnter={() => void studySection.preload()}
              onFocus={() => void studySection.preload()}
              onTouchStart={() => void studySection.preload()}
              title="Open Chemistry Study: periodic table, reactions and bonding, acids bases and salts, methane methyl alkyl — simple words with 3D examples"
              className="group rounded-xl border border-accent/60 bg-accent/10 p-3.5 text-left motion-safe:transition hover:border-accent hover:bg-accent/20"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-[0.7rem] font-bold uppercase tracking-wider text-accent">
                  <BookOpen size={13} aria-hidden="true" /> Study
                </span>
                <span className="text-[0.65rem] text-muted group-hover:text-accent">Open &rarr;</span>
              </div>
              <p className="mt-1 font-semibold text-text">Chemistry Study — 5 Chapters, Step by Step</p>
              <p className="mt-0.5 text-[0.7rem] text-muted">
                Chapter 1 Chemistry Basics, then Periodic Table, Chemical Reactions and Bonding,
                Acids, Bases and Salts, and Organic Basics — 22 simple lessons, each with its own 3D example.
              </p>
            </button>
          </div>
        </footer>

        {(isQuantumTableOpen || everOpened.has('quantum')) && (
          <SectionErrorBoundary label="Quantum Table" onClose={() => setIsQuantumTableOpen(false)}><Suspense fallback={<SectionLoadingFallback label="Quantum Table" />}>
            <QuantumPeriodicTableModal
              isOpen={isQuantumTableOpen}
              carryTempK={mainTempK}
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
          </Suspense></SectionErrorBoundary>
        )}
        {everOpened.has('compare') && (
          <SectionErrorBoundary label="Compare & Export" onClose={() => setIsCompareOpen(false)}><Suspense fallback={<SectionLoadingFallback label="Compare & Export" />}>
            <CompareExportModal isOpen={isCompareOpen} onClose={() => setIsCompareOpen(false)} />
          </Suspense></SectionErrorBoundary>
        )}
        {everOpened.has('chemicals') && (
          <SectionErrorBoundary label="Acids, Bases & Chemicals" onClose={() => setIsChemicalsOpen(false)}><Suspense fallback={<SectionLoadingFallback label="Acids, Bases & Chemicals" />}>
            <ChemicalsModal isOpen={isChemicalsOpen} onClose={() => setIsChemicalsOpen(false)} />
          </Suspense></SectionErrorBoundary>
        )}
        {everOpened.has('study') && (
          <SectionErrorBoundary label="Chemistry Study" onClose={() => setIsStudyOpen(false)}><Suspense fallback={<SectionLoadingFallback label="Chemistry Study" />}>
            <StudyModal isOpen={isStudyOpen} onClose={() => setIsStudyOpen(false)} />
          </Suspense></SectionErrorBoundary>
        )}
        {everOpened.has('reaction') && (
          <SectionErrorBoundary label="Reaction Lab" onClose={() => setIsReactionLabOpen(false)}><Suspense fallback={<SectionLoadingFallback label="Reaction Lab" />}>
            <ReactionSynthesisModal isOpen={isReactionLabOpen} onClose={() => setIsReactionLabOpen(false)} />
          </Suspense></SectionErrorBoundary>
        )}
      </div>
    </GlossaryProvider>
  )
}
