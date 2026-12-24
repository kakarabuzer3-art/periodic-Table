import { useMemo, useState } from 'react'
import { elements } from '../../data/index.ts'
import { balanceEquation, prettyFormula, stoichiometry } from '../../lib/equationBalancer.ts'

/**
 * Equation Balancer + Stoichiometry (v7.13.0, roadmap Step 3).
 * Beginner-clear: type formulas, get smallest whole-number coefficients,
 * an atom check, and theoretical amounts. Errors are plain English.
 */

const PRESETS = [
  { label: 'H₂ + O₂ → H₂O', eq: 'H2 + O2 -> H2O' },
  { label: 'CH₄ + O₂ → CO₂ + H₂O', eq: 'CH4 + O2 -> CO2 + H2O' },
  { label: 'Ca(OH)₂ + HCl → CaCl₂ + H₂O', eq: 'Ca(OH)2 + HCl -> CaCl2 + H2O' },
] as const

const fmt = (n: number): string => (n >= 100 ? n.toFixed(1) : n >= 1 ? n.toFixed(3).replace(/0+$/, '').replace(/\.$/, '') : n.toPrecision(3))

export function EquationBalancerPanel() {
  const [input, setInput] = useState<string>(PRESETS[0].eq)
  const [givenIndex, setGivenIndex] = useState(0)
  const [givenAmount, setGivenAmount] = useState('4')
  const [givenUnit, setGivenUnit] = useState<'g' | 'mol'>('g')
  const [secondAmount, setSecondAmount] = useState('')
  const [secondIndex, setSecondIndex] = useState(1)

  const result = useMemo(() => balanceEquation(input, elements), [input])
  const stoich = useMemo(() => {
    if (!result.ok) return null
    const given = [{ index: Math.min(givenIndex, result.species.length - 1), amount: Number(givenAmount), unit: givenUnit }]
    if (secondAmount.trim() !== '' && secondIndex !== given[0]!.index) {
      given.push({ index: Math.min(secondIndex, result.species.length - 1), amount: Number(secondAmount), unit: 'g' as const })
    }
    return stoichiometry(result.species, given)
  }, [result, givenIndex, givenAmount, givenUnit, secondAmount, secondIndex])

  const inputCls = 'min-h-10 rounded-lg border border-line bg-panel-2 px-2.5 py-1.5 text-sm text-text focus:border-emerald-400 focus:outline-none'

  return (
    <section aria-label="Equation Balancer" className="rounded-xl border border-emerald-500/35 bg-panel p-3.5">
      <h3 className="text-sm font-bold text-text">Equation Balancer &amp; Stoichiometry</h3>
      <p className="mt-1 text-xs leading-relaxed text-muted">
        Type formulas with + and an arrow. Brackets, ions (Ag+ + Cl-), hydrates (CuSO4·5H2O) and states (aq) work too. The balancer finds the smallest
        whole-number coefficients — atoms are never created or destroyed.
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Example equations">
        {PRESETS.map((p) => (
          <button
            key={p.eq}
            type="button"
            onClick={() => setInput(p.eq)}
            className="min-h-8 rounded-lg border border-emerald-500/30 bg-emerald-950/25 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-200 hover:border-emerald-400"
          >
            {p.label}
          </button>
        ))}
      </div>
      <label className="mt-2 block text-xs font-semibold text-muted">
        Equation
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          aria-label="Equation to balance"
          spellCheck={false}
          className={`${inputCls} mt-1 w-full font-mono`}
          placeholder="H2 + O2 -> H2O"
        />
      </label>

      {!result.ok && (
        <p role="alert" className="mt-2 rounded-lg border border-rose-500/40 bg-rose-950/25 p-2.5 text-xs leading-relaxed text-rose-200">
          {result.error}
        </p>
      )}

      {result.ok && (
        <div className="mt-3 space-y-3">
          <p className="rounded-lg bg-emerald-950/30 p-2.5 text-center font-mono text-base font-bold text-emerald-200">{result.balancedText}</p>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted">Atom check — both sides must match</p>
            <ul className="mt-1 flex flex-wrap gap-1.5">
              {result.atomChecks.map((c) => (
                <li key={c.symbol} className="rounded-md border border-line bg-panel-2 px-2 py-1 font-mono text-xs text-text">
                  {c.symbol}: {c.left} {c.left === c.right ? '=' : '≠'} {c.right} {c.left === c.right ? '✓' : '✗'}
                </li>
              ))}
              {result.chargeCheck && (
                <li className="rounded-md border border-line bg-panel-2 px-2 py-1 font-mono text-xs text-text">
                  charge: {result.chargeCheck.left} {result.chargeCheck.left === result.chargeCheck.right ? '=' : '≠'} {result.chargeCheck.right} {result.chargeCheck.left === result.chargeCheck.right ? '✓' : '✗'}
                </li>
              )}
            </ul>
          </div>
          <ol className="space-y-1 text-xs leading-relaxed text-muted">
            {result.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>

          <div className="border-t border-line pt-3">
            <p className="text-xs font-bold uppercase tracking-wider text-muted">How much is made? (stoichiometry)</p>
            <div className="mt-2 flex flex-wrap items-end gap-2">
              <label className="text-xs font-semibold text-muted">
                I have
                <input value={givenAmount} onChange={(e) => setGivenAmount(e.target.value)} inputMode="decimal" aria-label="Amount you have" className={`${inputCls} mt-1 block w-24`} />
              </label>
              <label className="text-xs font-semibold text-muted">
                Unit
                <select value={givenUnit} onChange={(e) => setGivenUnit(e.target.value as 'g' | 'mol')} aria-label="Unit" className={`${inputCls} mt-1 block`}>
                  <option value="g">grams (g)</option>
                  <option value="mol">moles (mol)</option>
                </select>
              </label>
              <label className="text-xs font-semibold text-muted">
                Of
                <select value={Math.min(givenIndex, result.species.length - 1)} onChange={(e) => setGivenIndex(Number(e.target.value))} aria-label="Substance you have" className={`${inputCls} mt-1 block`}>
                  {result.species.map((s, idx) => (
                    <option key={`${s.side}-${s.formula}`} value={idx}>{prettyFormula(s.formula)} ({s.side})</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="mt-2 flex flex-wrap items-end gap-2">
              <label className="text-xs font-semibold text-muted">
                Optional second reactant (grams) — for limiting reagent
                <input value={secondAmount} onChange={(e) => setSecondAmount(e.target.value)} inputMode="decimal" aria-label="Second reactant grams" placeholder="leave empty if none" className={`${inputCls} mt-1 block w-36`} />
              </label>
              <label className="text-xs font-semibold text-muted">
                Of
                <select value={secondIndex} onChange={(e) => setSecondIndex(Number(e.target.value))} aria-label="Second reactant" className={`${inputCls} mt-1 block`}>
                  {result.species.map((s, idx) => s.side === 'reactant' ? (
                    <option key={`second-${s.side}-${s.formula}`} value={idx}>{prettyFormula(s.formula)} ({s.side})</option>
                  ) : null)}
                </select>
              </label>
            </div>

            {stoich && 'error' in stoich && <p role="alert" className="mt-2 text-xs text-rose-300">{stoich.error}</p>}
            {stoich && !('error' in stoich) && (
              <div className="mt-2 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-muted">
                      <th className="py-1 pr-2">Substance</th><th className="py-1 pr-2">Coeff.</th><th className="py-1 pr-2">Molar mass</th><th className="py-1 pr-2">Moles</th><th className="py-1">Mass</th>
                    </tr>
                  </thead>
                  <tbody className="font-mono text-text">
                    {stoich.rows.map((row) => (
                      <tr key={`${row.side}-${row.formula}`} className="border-t border-line/60">
                        <td className="py-1 pr-2">{prettyFormula(row.formula)} <span className="text-muted">({row.side})</span></td>
                        <td className="py-1 pr-2">{row.coefficient}</td>
                        <td className="py-1 pr-2">{fmt(row.molarMass)} g/mol</td>
                        <td className="py-1 pr-2">{fmt(row.moles)} mol</td>
                        <td className="py-1">{fmt(row.massG)} g</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {stoich.limitingFormula && (
                  <p className="mt-2 text-xs leading-relaxed text-text">
                    Limiting reagent: <strong>{prettyFormula(stoich.limitingFormula)}</strong> — it runs out first, so it decides how much product is made.
                    {stoich.excess.map((e) => (
                      <span key={e.formula}> {prettyFormula(e.formula)} left over: about {fmt(e.leftoverMassG)} g.</span>
                    ))}
                  </p>
                )}
                <p className="mt-1 text-xs leading-relaxed text-muted">{stoich.note} Molar masses come from the dataset atomic weights.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
