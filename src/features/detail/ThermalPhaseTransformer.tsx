import { useId, useMemo, useState } from 'react'
import {
  Camera,
  Flame,
  Gem,
  Pickaxe,
  Scale,
  Snowflake,
  Sparkles,
  Thermometer,
} from 'lucide-react'
import type { ElementRecord } from '../../domain/schema.ts'
import { formatChemicalFormula, type ElementSpecimen } from '../../domain/elementSpecimens.ts'
import {
  kelvinToCelsiusRounded,
  phaseAtTemperature,
  type SimulatedPhase,
} from '../../lib/temperature.ts'
import { NaturalSpecimenGraphic } from './NaturalSpecimenGraphic.tsx'
import { ElementPhotoViewer } from './ElementPhotoViewer.tsx'

interface Props {
  element: ElementRecord
  specimen: ElementSpecimen
  size?: 'normal' | 'large'
  showOresAndEconomics?: boolean
}

export function ThermalPhaseTransformer({
  element: e,
  specimen,
  size = 'normal',
  showOresAndEconomics = true,
}: Props) {
  // Default to 0 °C (273.15 K) as requested by user ("0 tempereture ya canty grade par rako")
  const [tempK, setTempK] = useState<number>(273)
  const [unit, setUnit] = useState<'C' | 'K'>('C')
  const [viewMode, setViewMode] = useState<'photo' | 'structure'>('photo')

  const sliderId = useId()
  const mp = e.meltingPointK
  const bp = e.boilingPointK
  const tempC = kelvinToCelsiusRounded(tempK)

  // Calculate live phase at current temperature
  const phaseReading = useMemo(() => {
    return phaseAtTemperature(e, tempK)
  }, [e, tempK])

  const simulatedPhase: SimulatedPhase = phaseReading.phase

  // Nanoscale / Atomic Explanation of current state
  const nanoscaleExplanation = useMemo(() => {
    if (tempK === 0) {
      return {
        title: 'Absolute Zero (0 K / -273.15 °C) — Frozen Quantum Ground State',
        detail:
          'All classical molecular and atomic thermal motions cease completely. Atoms reside strictly in their lowest quantum vibrational ground state (Zero-Point Energy E₀ = ½ħω). No thermal defects exist in the lattice.',
        latticeStatus: 'Lattice Perfect & Immobility Locked',
      }
    }

    if (simulatedPhase === 'Solid') {
      const isCryo = tempK <= 273.15
      return {
        title: isCryo
          ? `Cryogenic Solid / Freezing Point (${tempC} °C / ${tempK} K)`
          : `Crystalline Solid Phase (${tempC} °C / ${tempK} K)`,
        detail: isCryo
          ? `Thermal kinetic vibrations are strictly subdued. Atoms are locked securely into crystalline lattice coordinates, resisting shear deformation with high cohesive binding enthalpy.`
          : `Interatomic bonding energy (metallic/covalent/ionic) holds atoms rigidly in their crystal lattice sites. Atoms undergo small-amplitude harmonic thermal vibrations around equilibrium.`,
        latticeStatus: 'Rigid Crystalline Packing',
      }
    }

    if (simulatedPhase === 'Liquid') {
      const isMolten = mp !== null && mp > 500
      return {
        title: isMolten
          ? `Molten Liquid Transition (Melting Point ${mp} K / ${kelvinToCelsiusRounded(mp)} °C Exceeded)`
          : `Fluid Liquid Phase (${tempC} °C / ${tempK} K)`,
        detail:
          `Thermal energy exceeds the lattice fusion enthalpy (ΔH_fus). Long-range crystalline order breaks down into dynamic short-range coordination. Atomic clusters slide past one another under liquid surface tension and viscosity.`,
        latticeStatus: 'Fluid Dynamic Clusters · High Mobility',
      }
    }

    if (simulatedPhase === 'Gas') {
      const isExtreme = tempK >= 4500
      return {
        title: isExtreme
          ? `Thermal Plasma & Ionization Zone (${tempC} °C / ${tempK} K)`
          : `High-Kinetic Vapor Gas Phase (Boiling Point ${bp ?? 0} K Exceeded)`,
        detail: isExtreme
          ? `At hyper-thermal velocities, collisions strip outer valence electrons, generating an electrically conductive fluid of positive atomic ions and relativistic free electrons.`
          : `Enthalpy of vaporization (ΔH_vap) is completely satisfied. Interatomic metallic and cohesive bonds are severed. Individual atoms travel freely with high Root-Mean-Square velocities (v_rms ∝ √(T/M)).`,
        latticeStatus: 'Unbound High-Velocity Vapor Trajectories',
      }
    }

    return {
      title: `Thermodynamic State (${tempC} °C / ${tempK} K)`,
      detail:
        'Properties at this temperature are influenced by synthetic relativistic nuclear decay or high-pressure sublimation.',
      latticeStatus: 'Superheated / Subliming State',
    }
  }, [simulatedPhase, tempC, tempK, mp, bp])

  return (
    <div className="rounded-2xl border border-line bg-panel p-3.5 sm:p-4 shadow-lg overflow-hidden">
      {/* Header: Specimen Identity */}
      <div className="flex items-center gap-2.5 border-b border-line pb-3">
        <div className="grid h-8 w-8 flex-none place-items-center rounded-lg border border-accent/40 bg-accent/10 text-accent">
          <Pickaxe size={17} aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="text-sm font-bold text-text leading-snug">
            {specimen.specimenLabel}
          </h4>
          {specimen.hallmarkText && (
            <span className="font-mono text-[0.65rem] font-bold tracking-widest text-accent uppercase block mt-0.5">
              {specimen.hallmarkText}
            </span>
          )}
        </div>
      </div>

      {/* SECTION 1: Thermal Phase Controller (Placed right above structure visualization) */}
      <div className="mt-4 rounded-xl border border-line/80 bg-ink/40 p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/50 pb-2.5">
          <div className="flex items-center gap-2">
            {tempK <= 273.15 ? (
              <Snowflake size={16} className="text-sky-400" aria-hidden="true" />
            ) : tempK >= (bp ?? 2500) ? (
              <Flame size={16} className="text-amber-400" aria-hidden="true" />
            ) : (
              <Thermometer size={16} className="text-accent" aria-hidden="true" />
            )}
            <label htmlFor={sliderId} className="text-xs font-bold uppercase tracking-wider text-muted">
              Live Temperature Simulator
            </label>
          </div>

          <div className="flex items-center gap-2">
            {/* Live Temperature Readout */}
            <span className="rounded-lg border border-accent/40 bg-panel-2 px-2.5 py-0.5 font-mono text-xs font-bold text-accent shadow-sm tabular-nums">
              {tempK.toLocaleString('en-US')} K ({tempC === 0 ? '0' : tempC > 0 ? `+${tempC.toLocaleString('en-US')}` : tempC.toLocaleString('en-US')} &deg;C)
            </span>

            {/* Unit Switcher */}
            <div className="flex rounded-lg border border-line bg-panel p-0.5 text-xs font-bold gap-1">
              <button
                type="button"
                onClick={() => setUnit('C')}
                aria-pressed={unit === 'C'}
                className={`min-h-[28px] min-w-[32px] rounded-md px-2 py-1 text-xs font-bold transition-colors ${
                  unit === 'C' ? 'bg-accent text-[var(--on-accent)] shadow-sm' : 'text-muted hover:text-text'
                }`}
              >
                &deg;C
              </button>
              <button
                type="button"
                onClick={() => setUnit('K')}
                aria-pressed={unit === 'K'}
                className={`min-h-[28px] min-w-[32px] rounded-md px-2 py-1 text-xs font-bold transition-colors ${
                  unit === 'K' ? 'bg-accent text-[var(--on-accent)] shadow-sm' : 'text-muted hover:text-text'
                }`}
              >
                K
              </button>
            </div>
          </div>
        </div>

        {/* Range Slider */}
        <div className="mt-3 flex items-center gap-3">
          <span className="font-mono text-[0.65rem] text-muted flex-none">0 K</span>
          <input
            id={sliderId}
            type="range"
            min={0}
            max={6000}
            step={5}
            value={tempK}
            onChange={(e) => setTempK(Number(e.target.value))}
            aria-label={`Adjust temperature for ${e.name}`}
            className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-line/80 accent-accent"
          />
          <span className="font-mono text-[0.65rem] text-muted flex-none">6,000 K</span>
        </div>
      </div>

      {/* SECTION 2: Two-Option Switcher (Immediately after Range Slider) & Full-Width Stage */}
      <div className="mt-3.5">
        <div
          role="tablist"
          aria-label="Element structure view mode"
          className="grid grid-cols-2 gap-1.5 rounded-xl border border-line bg-ink/60 p-1"
        >
          <button
            role="tab"
            type="button"
            aria-selected={viewMode === 'photo'}
            onClick={() => setViewMode('photo')}
            className={`inline-flex min-h-[34px] items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              viewMode === 'photo'
                ? 'bg-accent text-[var(--on-accent)] shadow-sm'
                : 'text-muted hover:text-text hover:bg-panel/60'
            }`}
          >
            <Camera size={14} aria-hidden="true" />
            <span>Photo</span>
          </button>

          <button
            role="tab"
            type="button"
            aria-selected={viewMode === 'structure'}
            onClick={() => setViewMode('structure')}
            className={`inline-flex min-h-[34px] items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
              viewMode === 'structure'
                ? 'bg-accent text-[var(--on-accent)] shadow-sm'
                : 'text-muted hover:text-text hover:bg-panel/60'
            }`}
          >
            <Gem size={14} aria-hidden="true" />
            <span>3D Structure</span>
          </button>
        </div>

        <div className="mt-3 w-full overflow-hidden rounded-xl border border-line/80 bg-ink/60 p-3.5 sm:p-4 text-center">
          {viewMode === 'photo' ? (
            <div className="flex flex-col items-center">
              <ElementPhotoViewer element={e} size={size === 'large' ? 'large' : 'normal'} />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center">
              <NaturalSpecimenGraphic
                element={e}
                specimen={specimen}
                size={size === 'large' ? 'large' : 'normal'}
                simulatedPhase={simulatedPhase}
                tempK={tempK}
              />
              <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2 text-xs text-muted">
                <span className="inline-flex items-center gap-1 rounded-full border border-line bg-panel px-2.5 py-0.5 text-[0.7rem] font-semibold capitalize text-text">
                  <Sparkles size={11} className="text-accent" aria-hidden="true" />
                  {specimen.lusterType} luster
                </span>
                <span className="font-semibold text-text">
                  {simulatedPhase} State at {tempC === 0 ? 0 : tempC} °C
                </span>
              </div>
              <p className="mt-1.5 text-xs text-muted max-w-md mx-auto leading-relaxed">
                {simulatedPhase === 'Solid'
                  ? `At ${tempC === 0 ? 0 : tempC} °C (${tempK} K), atoms are locked in fixed crystalline lattice coordinates.`
                  : simulatedPhase === 'Liquid'
                    ? `At ${tempC === 0 ? 0 : tempC} °C (${tempK} K), metallic bonds loosen into a fluid molten pool with surface tension.`
                    : `At ${tempC === 0 ? 0 : tempC} °C (${tempK} K), thermal kinetic energy overcomes cohesion into expanding vapor.`}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* SECTION 3: Nanoscale Thermodynamic State Banner (Placed below Picture / 3D Structure) */}
      <div className="mt-3.5 rounded-xl border border-line/60 bg-ink/40 p-3 sm:p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-line/40 pb-1.5">
          <span className="font-bold text-xs text-text">{nanoscaleExplanation.title}</span>
          <div className="flex items-center gap-1.5">
            <span
              className={`rounded px-2 py-0.5 font-mono text-[0.65rem] font-black uppercase tracking-wider ${
                simulatedPhase === 'Solid'
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                  : simulatedPhase === 'Liquid'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
              }`}
            >
              {simulatedPhase}
            </span>
            <span className="text-[0.65rem] text-muted font-medium">
              ({nanoscaleExplanation.latticeStatus})
            </span>
          </div>
        </div>
        <p className="mt-1.5 text-xs text-text/85 leading-relaxed">
          {nanoscaleExplanation.detail}
        </p>
      </div>

      {/* SECTION 3: 1 kg Density & Market Economics (if enabled) */}
      {showOresAndEconomics && (
        <div className="mt-4 pt-4 border-t border-line/60">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-text">
              <Scale size={14} className="text-accent" aria-hidden="true" />
              <span>Standard 1 kg Valuation Benchmark</span>
            </span>
            <span className="font-mono font-extrabold text-accent">
              {specimen.priceBenchmark.formattedPrice}
            </span>
          </div>

          {specimen.ores.length > 0 && (
            <div className="mt-2.5">
              <span className="block text-[0.7rem] font-bold uppercase tracking-wider text-muted">
                Primary Mineral Ores &amp; Sources:
              </span>
              <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
                {specimen.ores.map((ore, idx) => (
                  <div key={idx} className="rounded-lg border border-line/70 bg-ink/40 p-2.5 text-xs shadow-sm">
                    <div className="flex flex-wrap items-baseline justify-between gap-1.5 border-b border-line/30 pb-1">
                      <span className="font-semibold text-text">{ore.name}</span>
                      <span className="inline-flex items-center rounded-full bg-accent/15 px-2 py-0.5 font-mono text-[0.7rem] font-bold text-accent border border-accent/25">
                        {formatChemicalFormula(ore.formula)}
                      </span>
                    </div>
                    {ore.role && <p className="mt-1.5 text-[0.68rem] text-muted leading-relaxed">{ore.role}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
