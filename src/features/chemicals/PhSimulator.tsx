import { useMemo, useState } from 'react'
import {
  INDICATORS, PH_MAX, PH_MIN, PH_PRESETS, clampPh, classifyPh, factorVsNeutral,
  formatSci, hydrogenConcentration, hydroxideConcentration, indicatorResult,
  indicatorState, litmusDip, pOH, universalColor,
} from '../../lib/phSimulator.ts'

/**
 * Advanced pH simulator (v7.57.4) — replaces the static pH scale strip.
 * Beginner first: one slider, one colour, one plain sentence.
 * Advanced details (concentrations, log factor, indicator ranges) are
 * behind a toggle so the first view never overwhelms.
 */
export function PhSimulator() {
  const [ph, setPh] = useState(7)
  const [advanced, setAdvanced] = useState(false)
  const [presetName, setPresetName] = useState<string | null>('Pure water')
  const color = universalColor(ph)
  const dip = useMemo(() => litmusDip(ph), [ph])
  const factor = factorVsNeutral(ph)
  const set = (value: number, preset: string | null = null) => {
    setPh(clampPh(value))
    setPresetName(preset)
  }

  return (
    <section className="mt-4 rounded-xl border border-line bg-panel p-3.5 sm:p-4" aria-label="Advanced pH simulator">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-text">pH simulator — slide, dip, see</h3>
          <p className="mt-0.5 text-xs leading-relaxed text-muted">
            For a solution in water at about 25 °C. Below 7 acidic, about 7 neutral, above 7 alkaline.
            Exact pH depends on concentration and temperature; concentration is not the same as strength.
          </p>
        </div>
        <button
          type="button"
          aria-pressed={advanced}
          onClick={() => setAdvanced((v) => !v)}
          className="min-h-11 rounded-full border border-accent/60 bg-accent/10 px-3.5 text-xs font-bold text-accent transition-colors hover:bg-accent/15 focus-visible:outline-2 focus-visible:outline-accent"
        >
          {advanced ? 'Simple view' : 'Advanced details'}
        </button>
      </div>

      {/* Readout + beaker */}
      <div className="mt-3 flex items-center gap-4">
        <div
          className="relative h-24 w-20 flex-none overflow-hidden rounded-b-2xl rounded-t-md border-2 border-line bg-ink/40"
          aria-hidden="true"
        >
          <div className="absolute inset-x-0 bottom-0 transition-all duration-300" style={{ height: '72%', background: color, opacity: 0.85 }} />
          <div className="absolute inset-x-2 top-2 h-1 rounded bg-white/20" />
        </div>
        <div className="min-w-0">
          <p className="text-4xl font-black tabular-nums text-text" aria-live="polite">
            pH {ph.toFixed(1)}
          </p>
          <p className="text-sm font-bold" style={{ color }}>{classifyPh(ph)}</p>
          <p className="mt-0.5 text-xs text-muted">
            {presetName ? `${presetName} — ` : ''}{dip.verdict}
          </p>
          {(ph < 0 || ph > 14) && (
            <p className="mt-0.5 text-xs font-semibold text-amber-300">
              Beyond the usual 0–14 chart — only very concentrated strong acid/alkali goes here.
            </p>
          )}
        </div>
      </div>

      {/* Slider + number */}
      <div className="mt-3 flex items-center gap-3">
        <label className="sr-only" htmlFor="ph-slider">pH value</label>
        <input
          id="ph-slider"
          type="range"
          min={0}
          max={14}
          step={0.1}
          value={Math.min(14, Math.max(0, ph))}
          onChange={(e) => set(Number(e.target.value))}
          className="h-11 min-w-0 flex-1 accent-emerald-400"
        />
        <label className="sr-only" htmlFor="ph-number">Exact pH, minus 1 to 15</label>
        <input
          id="ph-number"
          type="number"
          min={PH_MIN}
          max={PH_MAX}
          step={0.1}
          value={Number(ph.toFixed(1))}
          onChange={(e) => set(Number(e.target.value))}
          className="min-h-11 w-20 rounded-lg border border-line bg-ink/50 px-2 text-center text-base font-bold text-text focus-visible:outline-2 focus-visible:outline-accent"
        />
      </div>
      <div
        className="relative h-3 rounded-full"
        style={{ background: 'linear-gradient(to right, #dc2626 0%, #f97316 21%, #eab308 36%, #22c55e 50%, #06b6d4 64%, #3b82f6 71%, #8b5cf6 86%, #7e22ce 100%)' }}
        aria-hidden="true"
      >
        <div
          className="absolute top-1/2 h-5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded bg-white shadow"
          style={{ left: `${(Math.min(14, Math.max(0, ph)) / 14) * 100}%` }}
        />
      </div>
      <div className="mt-1 flex justify-between text-[0.7rem] font-bold text-muted">
        <span>0 · Very acidic</span><span>7 · About neutral</span><span>14 · Very alkaline</span>
      </div>

      {/* Presets */}
      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Everyday substances, approximate pH">
        {PH_PRESETS.map((preset) => (
          <button
            key={preset.name}
            type="button"
            aria-pressed={presetName === preset.name}
            title={`${preset.name}: pH ${preset.ph} (${preset.note})`}
            onClick={() => set(preset.ph, preset.name)}
            className={`min-h-11 rounded-full border px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
              presetName === preset.name
                ? 'border-accent bg-accent/15 text-text'
                : 'border-line bg-ink/40 text-muted hover:border-accent/60 hover:text-text'
            }`}
          >
            {preset.name} · {preset.ph.toFixed(1)}
          </button>
        ))}
      </div>
      <p className="mt-1 text-[0.7rem] text-muted">Everyday values are approximate — real samples vary with concentration and temperature.</p>

      {/* Litmus dip */}
      <div className="mt-3 grid grid-cols-2 gap-2" aria-label="Litmus paper dip result">
        <div className="rounded-lg border border-line bg-ink/40 p-2.5">
          <div className="flex items-center gap-2">
            <span className="h-8 w-3 rounded-sm transition-colors duration-300" style={{ background: ph > 8.3 ? '#2563eb' : '#e11d48' }} aria-hidden="true" />
            <span className="text-xs font-bold text-text">Red litmus paper</span>
          </div>
          <p className="mt-1 text-xs text-muted">{dip.redPaper}</p>
        </div>
        <div className="rounded-lg border border-line bg-ink/40 p-2.5">
          <div className="flex items-center gap-2">
            <span className="h-8 w-3 rounded-sm transition-colors duration-300" style={{ background: ph < 4.5 ? '#e11d48' : '#2563eb' }} aria-hidden="true" />
            <span className="text-xs font-bold text-text">Blue litmus paper</span>
          </div>
          <p className="mt-1 text-xs text-muted">{dip.bluePaper}</p>
        </div>
      </div>

      {advanced && (
        <div className="mt-3 space-y-3">
          <div className="grid gap-2 sm:grid-cols-3">
            <div className="rounded-lg border border-line bg-ink/40 p-2.5">
              <p className="text-[0.7rem] font-bold uppercase tracking-wide text-muted">Hydrogen ions [H⁺]</p>
              <p className="mt-0.5 text-sm font-bold text-text">{formatSci(hydrogenConcentration(ph))} mol/L</p>
              <p className="text-[0.7rem] text-muted">[H⁺] = 10⁻ᵖᴴ</p>
            </div>
            <div className="rounded-lg border border-line bg-ink/40 p-2.5">
              <p className="text-[0.7rem] font-bold uppercase tracking-wide text-muted">Hydroxide ions [OH⁻]</p>
              <p className="mt-0.5 text-sm font-bold text-text">{formatSci(hydroxideConcentration(ph))} mol/L</p>
              <p className="text-[0.7rem] text-muted">[OH⁻] = Kw ÷ [H⁺], Kw = 1.0 × 10⁻¹⁴ at 25 °C</p>
            </div>
            <div className="rounded-lg border border-line bg-ink/40 p-2.5">
              <p className="text-[0.7rem] font-bold uppercase tracking-wide text-muted">pOH · log scale</p>
              <p className="mt-0.5 text-sm font-bold text-text">pOH {pOH(ph).toFixed(1)}</p>
              <p className="text-[0.7rem] text-muted">
                {factor.direction === 'same'
                  ? 'Same [H⁺] as neutral water.'
                  : `${formatSci(factor.factor)}× ${factor.direction} H⁺ than neutral water. Each 1 pH step = 10×.`}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-line">
            <table className="w-full min-w-[420px] text-left text-xs">
              <caption className="px-2.5 pt-2 text-left text-xs font-bold text-text">Indicators at pH {ph.toFixed(1)}</caption>
              <thead>
                <tr className="text-muted">
                  <th className="px-2.5 py-1.5 font-semibold">Indicator</th>
                  <th className="px-2.5 py-1.5 font-semibold">Changes between</th>
                  <th className="px-2.5 py-1.5 font-semibold">Colour now</th>
                </tr>
              </thead>
              <tbody>
                {INDICATORS.map((ind) => {
                  const state = indicatorState(ind, ph)
                  const swatch = state === 'acid' ? ind.acidColor : state === 'base' ? ind.baseColor : `linear-gradient(to right, ${ind.acidColor}, ${ind.baseColor})`
                  return (
                    <tr key={ind.name} className="border-t border-line/60">
                      <td className="px-2.5 py-1.5 font-semibold text-text">{ind.name}</td>
                      <td className="px-2.5 py-1.5 text-muted">pH {ind.range[0]}–{ind.range[1]}</td>
                      <td className="px-2.5 py-1.5 text-muted">
                        <span className="mr-1.5 inline-block h-3.5 w-3.5 rounded-sm border border-line align-middle" style={{ background: swatch }} aria-hidden="true" />
                        {indicatorResult(ind, ph)}
                      </td>
                    </tr>
                  )
                })}
                <tr className="border-t border-line/60">
                  <td className="px-2.5 py-1.5 font-semibold text-text">Universal indicator</td>
                  <td className="px-2.5 py-1.5 text-muted">pH 1–14, full rainbow</td>
                  <td className="px-2.5 py-1.5 text-muted">
                    <span className="mr-1.5 inline-block h-3.5 w-3.5 rounded-sm border border-line align-middle" style={{ background: color }} aria-hidden="true" />
                    matches the beaker colour above
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-[0.7rem] leading-relaxed text-muted">
            Honest limits: indicator colours change gradually across their range, not at one exact pH.
            This simulator shows the idea — a real measurement needs a calibrated pH meter, and strong
            acids/alkalis are corrosive: never taste or touch to test.
          </p>
        </div>
      )}
    </section>
  )
}
