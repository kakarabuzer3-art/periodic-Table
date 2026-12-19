import { useMemo, useState } from 'react'
import { Factory, Gauge, GraduationCap, Layers } from 'lucide-react'
import {
  REAL_WORLD,
  equilibriumShift,
  productPhaseAt,
  tutorFeedback,
} from '../../lib/reactionConditions.ts'

/**
 * v7.11.0 — Real-world reaction panel.
 * Concepts adapted from modern German lab technology (executable
 * digital twins, multiscale modelling, tutor feedback) — honestly
 * labelled as concepts. This is a rule-based learning model, not
 * BASF/Siemens/Fraunhofer technology and not a real plant twin.
 */
export function RealWorldPanel({
  knownKey,
  formula,
  exothermic,
}: {
  knownKey: string | null
  formula: string
  exothermic: boolean
}) {
  const cond = knownKey ? (REAL_WORLD[knownKey] ?? null) : null
  const [tempK, setTempK] = useState(298)
  const [pressureAtm, setPressureAtm] = useState(1)
  const [level, setLevel] = useState<'molecular' | 'micro' | 'macro'>('molecular')

  const phase = useMemo(() => (cond ? productPhaseAt(cond, tempK) : null), [cond, tempK])
  const shift = useMemo(
    () => (cond ? equilibriumShift(cond, tempK, pressureAtm, exothermic) : null),
    [cond, tempK, pressureAtm, exothermic],
  )
  const tutor = useMemo(
    () => tutorFeedback(cond, tempK, pressureAtm, exothermic),
    [cond, tempK, pressureAtm, exothermic],
  )

  return (
    <div className="rounded-xl border border-sky-500/35 bg-sky-950/20 p-3">
      <h3 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-300">
        <Factory size={14} aria-hidden="true" />
        <span>Real World — how this reaction really happens</span>
      </h3>
      <p className="mt-1 text-[0.68rem] leading-relaxed text-muted">
        Digital-twin style learning model (concept inspired by modern German lab technology): change temperature and
        pressure and predict what changes before acting. Rule-based model — not a real plant, not BASF/Siemens
        technology. All values typical/approximate.
      </p>

      {!cond ? (
        <p className="mt-2 text-xs leading-relaxed text-text">
          Not verified — this mix is not a well-known reaction in this lab, so no real-world equation, conditions,
          phase or yield is claimed at any temperature or pressure. Do not try it.
        </p>
      ) : (
        <>
          <p className="mt-2 font-mono text-sm font-bold text-text">{cond.equation}</p>
          <p className="mt-1 text-xs leading-relaxed text-muted">{cond.context}</p>
          <div className="mt-2 grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-3">
            <div className="rounded-lg bg-panel-2 px-2.5 py-2">
              <span className="font-bold text-text">Typical temperature</span>
              <span className="block text-muted">{cond.typicalTemp}</span>
            </div>
            <div className="rounded-lg bg-panel-2 px-2.5 py-2">
              <span className="font-bold text-text">Typical pressure</span>
              <span className="block text-muted">{cond.typicalPressure}</span>
            </div>
            <div className="rounded-lg bg-panel-2 px-2.5 py-2">
              <span className="font-bold text-text">Catalyst</span>
              <span className="block text-muted">{cond.catalyst}</span>
            </div>
          </div>
          {cond.equilibrium && (
            <p className="mt-2 text-xs leading-relaxed text-text">
              <span className="font-semibold">Equilibrium: </span>
              {cond.equilibrium}
            </p>
          )}

          {/* Digital-twin style controls + live readouts */}
          <div className="mt-3 rounded-lg border border-line bg-panel p-2.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-text">
              <Gauge size={13} className="text-sky-300" aria-hidden="true" />
              Twin controls — predict before you act
            </p>
            <label htmlFor="twin-temp" className="mt-2 block text-xs font-semibold text-text">
              Temperature: {tempK} K ({Math.round(tempK - 273.15)} °C)
            </label>
            <input
              id="twin-temp"
              type="range"
              min={50}
              max={2000}
              step={10}
              value={tempK}
              onChange={(e) => setTempK(Number(e.target.value))}
              className="mt-1 w-full"
              aria-label="Twin temperature in kelvin"
            />
            <label htmlFor="twin-pressure" className="mt-1 block text-xs font-semibold text-text">
              Pressure: {pressureAtm} atm
            </label>
            <input
              id="twin-pressure"
              type="range"
              min={1}
              max={300}
              step={1}
              value={pressureAtm}
              onChange={(e) => setPressureAtm(Number(e.target.value))}
              className="mt-1 w-full"
              aria-label="Twin pressure in atmospheres"
            />
            <div className="mt-2 space-y-1 text-xs leading-relaxed">
              <p className="text-text">
                <span className="font-semibold">Readout — product phase at {tempK} K (1 atm basis): </span>
                {phase ? `${formula} ${phase.phase}. ${phase.note}` : 'Not known.'}
                {cond.phaseNote ? ` ${cond.phaseNote}` : ''}
              </p>
              {shift && (
                <p className="text-text">
                  <span className="font-semibold">Readout — equilibrium shift: </span>
                  {shift}
                </p>
              )}
              <p className="text-muted">
                Readout — rate (qualitative):{' '}
                {tempK >= 800
                  ? 'much faster collisions — reaction generally much faster, but side reactions and danger rise too.'
                  : tempK <= 273
                    ? 'slow molecular motion — most reactions crawl.'
                    : 'moderate; a catalyst or spark is often still needed.'}
              </p>
            </div>
          </div>

          {/* Energy profile — schematic */}
          <div className="mt-3 rounded-lg border border-line bg-panel p-2.5">
            <p className="text-xs font-bold text-text">
              Energy profile ({exothermic ? 'exothermic' : 'endothermic'}) — schematic, not measured
            </p>
            <svg viewBox="0 0 320 130" className="mt-1 w-full" role="img" aria-label={`Schematic energy profile: reactants, activation barrier, products ${exothermic ? 'lower' : 'higher'} than reactants`}>
              <line x1="25" y1="115" x2="310" y2="115" stroke="currentColor" strokeOpacity="0.4" />
              <line x1="25" y1="115" x2="25" y2="10" stroke="currentColor" strokeOpacity="0.4" />
              <path
                d={exothermic ? 'M40 55 L110 55 Q160 5 205 70 L215 92 L290 92' : 'M40 92 L110 92 Q160 10 205 45 L215 40 L290 40'}
                fill="none"
                stroke="#34d399"
                strokeWidth="2.5"
              />
              <text x="40" y="48" fontSize="10" fill="currentColor">Reactants</text>
              <text x="128" y="18" fontSize="10" fill="currentColor">Activation barrier</text>
              <text x="222" y={exothermic ? 86 : 34} fontSize="10" fill="currentColor">Products</text>
              <text x="30" y="126" fontSize="9" fill="currentColor">Reaction progress →</text>
            </svg>
            <p className="text-xs text-muted">
              {cond.deltaHKjPerMol !== null
                ? `ΔH = ${cond.deltaHKjPerMol} kJ/mol (well-established value for ${formula}). The barrier height in the drawing is schematic only.`
                : `Direction only: products are ${exothermic ? 'lower' : 'higher'} in energy. No ΔH number is claimed here, and the barrier height is schematic, not measured.`}
            </p>
          </div>

          {/* Multiscale levels */}
          <div className="mt-3 rounded-lg border border-line bg-panel p-2.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-text">
              <Layers size={13} className="text-sky-300" aria-hidden="true" />
              Same reaction, three levels
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Explanation level">
              {(['molecular', 'micro', 'macro'] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  aria-pressed={level === l}
                  onClick={() => setLevel(l)}
                  className={`min-h-8 rounded-lg border px-2.5 py-1 text-xs font-semibold capitalize ${
                    level === l ? 'border-sky-400 bg-sky-500/25 text-sky-200' : 'border-line bg-panel-2 text-text'
                  }`}
                >
                  {l === 'molecular' ? 'Molecular (atoms)' : l === 'micro' ? 'Micro (particles)' : 'Macro (you see)'}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted">{cond.levels[level]}</p>
          </div>
        </>
      )}

      <p className="mt-3 inline-flex items-start gap-1.5 text-xs leading-relaxed text-amber-200">
        <GraduationCap size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
        <span>{tutor}</span>
      </p>
    </div>
  )
}
