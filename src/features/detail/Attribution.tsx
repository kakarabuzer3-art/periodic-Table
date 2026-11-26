import { datasetMeta } from '../../data/index.ts'

/**
 * The acknowledgement CIAAW asks for (https://ciaaw.org/impressum.htm): full reference to the source, the copyright symbol, the name
 * IUPAC or CIAAW, and the year of publication, prominently visible. It is shown on the main screen, not hidden in a footer.
 * Wording of the terms follows the Impressum; this is a summary, not legal advice.
 */
export function Attribution({ className = '' }: { className?: string }) {
  return (
    <aside aria-label="Source acknowledgement" className={`rounded-lg border border-line bg-panel p-4 text-sm leading-relaxed ${className}`}>
      <p>
        <strong className="font-semibold">Atomic weights: &copy; CIAAW, 2024.</strong>{' '}
        <cite>Standard Atomic Weights</cite>. Commission on Isotopic Abundances and Atomic Weights (CIAAW), International Union of Pure and Applied
        Chemistry (IUPAC).{' '}
        <a className="underline" href="https://ciaaw.org/atomic-weights.htm" target="_blank" rel="noreferrer noopener">https://ciaaw.org/atomic-weights.htm</a>
        . Retrieved {datasetMeta.retrieved}. Mass numbers shown in brackets: CIAAW, <cite>Radioactive Elements</cite>.
      </p>
      <p className="mt-1.5 text-xs text-muted">
        CIAAW and IUPAC jointly hold the copyright and, per CIAAW&rsquo;s{' '}
        <a className="underline" href="https://ciaaw.org/impressum.htm" target="_blank" rel="noreferrer noopener">site notice</a>, allow the content to be
        freely used for educational purposes and reproduced with this acknowledgement. A translation needs prior approval from the relevant IUPAC
        National Adhering Organization. For commercial use, contact the CIAAW Secretariat.
      </p>
    </aside>
  )
}
