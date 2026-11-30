import type { AtomViewMode } from './AtomScene.tsx'

interface Props {
  protons: number
  neutrons: number | null
  electrons: number
  mode: AtomViewMode
  hasNegativePhase: boolean
}

/**
 * Particle legend with exact counts (never relying on the 3D canvas alone)
 * plus wavefunction-phase colour key in Orbital mode.
 */
export function AtomLegend({ protons, neutrons, electrons, mode, hasNegativePhase }: Props) {
  return (
    <div className="mt-2.5 space-y-1.5 rounded-lg border border-line/70 bg-ink/40 px-3 py-2 text-xs">
      <div role="group" className="flex flex-wrap items-center gap-x-4 gap-y-1.5" aria-label="Particle counts">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#e05858]" aria-hidden="true" />
          <span className="text-muted">Protons:</span>
          <strong className="font-mono text-text" data-testid="atom-proton-count">{protons}</strong>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#889db8]" aria-hidden="true" />
          <span className="text-muted">Neutrons:</span>
          <strong className="font-mono text-text" data-testid="atom-neutron-count">
            {neutrons !== null ? neutrons : 'Unknown'}
          </strong>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#38bdf8]" aria-hidden="true" />
          <span className="text-muted">Electrons:</span>
          <strong className="font-mono text-text" data-testid="atom-electron-count">{electrons}</strong>
        </span>
      </div>

      {mode === 'orbital' ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line/50 pt-1.5 text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#3b82f6]" aria-hidden="true" />
            <span>+ phase</span>
          </span>
          {hasNegativePhase && (
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#f59e0b]" aria-hidden="true" />
              <span>&minus; phase</span>
            </span>
          )}
          <span>Wavefunction phase sign, not electrical charge.</span>
        </div>
      ) : (
        <p className="text-muted">
          Nucleus is not shown to physical scale relative to the atom.
        </p>
      )}
    </div>
  )
}
