import { datasetMeta } from './data/index.ts'
import { ConfidenceLegend } from './features/detail/Confidence.tsx'
import { ExploreScreen } from './features/explore/ExploreScreen.tsx'
import { GlossaryProvider } from './features/learn/GlossaryProvider.tsx'

/**
 * One screen: the periodic table. Element definitions live inside the element inspector (Term buttons).
 * Selection is browser history (see useElementNavigation).
 */
export default function App() {
  return (
    <GlossaryProvider>
      <div className="mx-auto flex min-h-screen max-w-[1760px] flex-col px-3 sm:px-5">
        <header className="py-4">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Periodic Table of the Elements</h1>
          <p className="mt-1 text-sm text-muted">118 elements with properties, isotopes and the source of every value</p>
        </header>

        <main className="flex-1 pb-4">
          <ExploreScreen />
        </main>

        <footer className="mt-8 border-t border-line py-6 text-xs leading-relaxed text-muted">
          <details className="mb-4 max-w-3xl">
            <summary className="inline-flex min-h-8 cursor-pointer items-center text-sm font-semibold text-text underline decoration-dotted underline-offset-4">How to read the data labels</summary>
            <div className="mt-2 text-text"><ConfidenceLegend /></div>
          </details>
          <p className="max-w-3xl">
            Atomic weights come from CIAAW (acknowledgement above the footer). Melting and boiling points, densities and similar values are compiled from the
            CRC Handbook and NIST via the mendeleev package; physical state, appearance and electron configurations come from a community dataset that cites no
            source and are labelled unverified. Every value&rsquo;s source, confidence and reuse terms are in its element&rsquo;s details. Retrieved{' '}
            {datasetMeta.retrieved}. Nothing here has been checked element by element against the originals: check critical values against{' '}
            <a className="underline" href="https://www.nist.gov/pml/periodic-table-elements" target="_blank" rel="noreferrer noopener">NIST</a>,{' '}
            <a className="underline" href="https://ciaaw.org/atomic-weights.htm" target="_blank" rel="noreferrer noopener">CIAAW</a> or{' '}
            <a className="underline" href="https://iupac.org/what-we-do/periodic-table-of-elements/" target="_blank" rel="noreferrer noopener">IUPAC</a>.
          </p>
        </footer>
      </div>
    </GlossaryProvider>
  )
}
