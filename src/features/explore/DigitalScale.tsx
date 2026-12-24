import { useEffect, useMemo, useState } from 'react'
import { Minus, Plus, Scale } from 'lucide-react'
import type { ReactantEntry } from '../../lib/reactionEngine.ts'
import {
  MASS_UNITS,
  amountFromGrams,
  formatAmount,
  gramsForAmount,
  molarMassGPerMol,
  molarMassIsApproximate,
  molarMassNote,
  productMass,
  scaleTotals,
  type MassUnit,
  type ScaleRowInput,
} from '../../lib/scale.ts'
import { RotateZoomControls, RotatableView, isSideways, nextRotateDeg, zoomIn, zoomOut } from './RotateZoom.tsx'

/**
 * Reaction Lab v4 — Digital Scale (tarazo).
 *
 * The idea, in simple English, shown on the screen:
 *   mass = amount in mol x molar mass (g/mol)
 * 1 mol of an element weighs as many grams as its atomic weight.
 *
 * One row per selected reactant. The true amount per row is stored in
 * mol; every other unit (mmol, g, kg, mg, lb, oz) is a display
 * conversion of that same mol value, so editing in grams updates mol
 * and editing in mol updates grams. Molar mass comes only from the
 * bundled dataset (CIAAW 2024) — never typed in by hand.
 *
 * Tare / zero zeroes every amount (the old amounts are kept, so Reset
 * puts them back). Product mass follows the hard honesty rule in
 * scale.ts: only for the 50 known reactions, and only at the recipe
 * ratio — otherwise the scale says "Not known" and never invents a
 * number.
 */

const STEP_SIZES = [0.1, 1, 10] as const

interface Props {
  reactants: readonly ReactantEntry[]
  /** True only for the 50 well-known reactions (from analyzeReaction). */
  isKnown: boolean
  productFormula: string
  productName: string
}

export function DigitalScale({ reactants, isKnown, productFormula, productName }: Props) {
  const [amountsMol, setAmountsMol] = useState<Record<number, number>>(() => {
    const init: Record<number, number> = {}
    for (const r of reactants) init[r.element.number] = r.count
    return init
  })
  const [units, setUnits] = useState<Record<number, MassUnit>>({})
  const [step, setStep] = useState<number>(1)
  const [displayUnit, setDisplayUnit] = useState<MassUnit>('g')
  const [tareSnapshot, setTareSnapshot] = useState<Record<number, number> | null>(null)
  const [drafts, setDrafts] = useState<Record<number, string>>({})
  const [rotateDeg, setRotateDeg] = useState(0)
  const [zoom, setZoom] = useState(1)

  // Keep the scale in step with the picker: new elements join at their
  // recipe amount (count mol), removed elements leave the scale.
  // Amounts the user already set are never overwritten.
  useEffect(() => {
    setAmountsMol((prev) => {
      const next: Record<number, number> = {}
      for (const r of reactants) {
        next[r.element.number] = prev[r.element.number] ?? r.count
      }
      return next
    })
  }, [reactants])

  const rows: ScaleRowInput[] = useMemo(
    () =>
      reactants.map((r) => ({
        element: r.element,
        count: r.count,
        mol: Math.max(0, amountsMol[r.element.number] ?? r.count),
      })),
    [reactants, amountsMol],
  )

  const totals = useMemo(() => scaleTotals(rows), [rows])
  const product = useMemo(() => productMass(rows, isKnown), [rows, isKnown])

  const setMol = (elementNumber: number, mol: number) => {
    const safe = Number.isFinite(mol) ? Math.min(1_000_000, Math.max(0, mol)) : 0
    setAmountsMol((prev) => ({ ...prev, [elementNumber]: safe }))
    setTareSnapshot(null)
  }

  const handleTare = () => {
    setTareSnapshot(amountsMol)
    const zeroed: Record<number, number> = {}
    for (const r of reactants) zeroed[r.element.number] = 0
    setAmountsMol(zeroed)
  }

  const handleResetAmounts = () => {
    if (tareSnapshot) {
      setAmountsMol(tareSnapshot)
      setTareSnapshot(null)
      return
    }
    const recipe: Record<number, number> = {}
    for (const r of reactants) recipe[r.element.number] = r.count
    setAmountsMol(recipe)
  }

  const bigReadout =
    displayUnit === 'mol'
      ? `${formatAmount(totals.totalMoles)} mol`
      : displayUnit === 'mmol'
        ? `${formatAmount(totals.totalMoles * 1000)} mmol`
        : `${formatAmount(amountFromGrams(totals.totalGrams, displayUnit, 1))} ${displayUnit}`

  return (
    <div className="rounded-xl border border-line bg-panel p-3">
      <h3 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted">
        <Scale size={14} className="text-emerald-400" aria-hidden="true" />
        <span>Digital Scale — weigh what you picked</span>
      </h3>
      <p className="mt-1 text-xs leading-relaxed text-muted">
        A scale (tarazo) for the burner. <strong className="text-text">mass = amount in mol × molar mass (g/mol).</strong> 1
        mol of an element weighs as many grams as its atomic weight — so 1 mol of sodium weighs about 22.99 g. Change the
        amount, the mass changes. Change the unit, the number changes but the amount stays the same.
      </p>

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <RotateZoomControls
          label="Scale view"
          rotateDeg={rotateDeg}
          zoom={zoom}
          onRotate={() => setRotateDeg((d) => nextRotateDeg(d))}
          onZoomIn={() => setZoom((z) => zoomIn(z))}
          onZoomOut={() => setZoom((z) => zoomOut(z))}
          onReset={() => {
            setRotateDeg(0)
            setZoom(1)
          }}
        />
        <label className="ml-auto inline-flex items-center gap-1.5 text-xs text-muted">
          Step
          <select
            value={step}
            onChange={(e) => setStep(Number(e.target.value))}
            aria-label="Stepper step size in mol"
            className="min-h-8 rounded-lg border border-line bg-panel-2 px-2 text-xs font-semibold text-text"
          >
            {STEP_SIZES.map((s) => (
              <option key={s} value={s}>
                {s} mol
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={handleTare}
          className="inline-flex min-h-8 items-center rounded-lg border border-line bg-panel-2 px-2.5 text-xs font-semibold text-text hover:border-emerald-400"
        >
          Tare / Zero
        </button>
        <button
          type="button"
          onClick={handleResetAmounts}
          className="inline-flex min-h-8 items-center rounded-lg border border-line bg-panel-2 px-2.5 text-xs font-semibold text-text hover:border-emerald-400"
        >
          Reset amounts
        </button>
      </div>

      {/* v4.1: RotatableView reserves the rotated height, so a 90° scale
          can never paint over the controls above it (the v4 bug). */}
      <RotatableView rotateDeg={rotateDeg} zoom={zoom} label="Digital scale display" className="mt-2">
        {/* Big digital readout */}
        <div className="rounded-xl border border-emerald-500/40 bg-ink p-3 text-center">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="font-mono text-3xl font-black tracking-wider text-emerald-300" aria-live="polite">
              {bigReadout}
            </span>
            <select
              value={displayUnit}
              onChange={(e) => setDisplayUnit(e.target.value as MassUnit)}
              aria-label="Big readout unit"
              className="min-h-8 rounded-lg border border-line bg-panel-2 px-2 text-xs font-semibold text-text"
            >
              {MASS_UNITS.map((u) => (
                <option key={u.id} value={u.id} title={u.simple}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>
          <p className="mt-1 text-xs text-muted">
            Total mass: {formatAmount(totals.totalGrams)} g · Total amount: {formatAmount(totals.totalMoles)} mol
            {tareSnapshot !== null && totals.totalMoles === 0 ? ' · Scale is tared (zeroed) — press Reset amounts to put the recipe back.' : ''}
          </p>
          <p className="mt-0.5 text-[0.65rem] text-muted">
            Rotate and zoom only turn this display — they never change the amounts or any number.
          </p>
        </div>

        {/* One row per selected reactant */}
        <div className="mt-2 space-y-1.5">
          {rows.map((row) => {
            const m = molarMassGPerMol(row.element)
            const unit = units[row.element.number] ?? 'mol'
            const shown = amountFromGrams(row.mol * m, unit, m)
            const note = molarMassNote(row.element)
            return (
              <div key={row.element.number} className="rounded-lg bg-panel-2 px-2.5 py-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="min-w-16 font-mono font-extrabold text-text">
                    {row.element.symbol} · {row.element.name}
                  </span>
                  <span className="font-mono text-[0.65rem] text-muted">Molar mass {formatAmount(m)} g/mol</span>
                  {molarMassIsApproximate(row.element) && (
                    <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[0.62rem] font-bold text-amber-300">approx.</span>
                  )}
                  <span className="ml-auto flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setMol(row.element.number, row.mol - step)}
                      aria-label={`Decrease ${row.element.name} by ${step} mol`}
                      className="grid h-8 w-8 place-items-center rounded-lg border border-line bg-panel text-text hover:border-emerald-400"
                    >
                      <Minus size={14} aria-hidden="true" />
                    </button>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={drafts[row.element.number] ?? String(Math.round(shown * 1000) / 1000)}
                      onChange={(e) => {
                        // Keep the raw draft so clearing the field and typing
                        // "0.5" works; only a parseable number updates mol.
                        setDrafts((prev) => ({ ...prev, [row.element.number]: e.target.value }))
                        const v = e.target.valueAsNumber
                        if (Number.isNaN(v)) return
                        setMol(row.element.number, gramsForAmount(v, unit, m) / m)
                      }}
                      onBlur={() =>
                        setDrafts((prev) => {
                          const next = { ...prev }
                          delete next[row.element.number]
                          return next
                        })
                      }
                      aria-label={`Amount of ${row.element.name} in ${unit}`}
                      className="h-8 w-24 rounded-lg border border-line bg-panel px-2 text-right font-mono text-sm font-bold text-text"
                    />
                    <select
                      value={unit}
                      onChange={(e) => {
                          setDrafts((prev) => {
                            const next = { ...prev }
                            delete next[row.element.number]
                            return next
                          })
                          setUnits((prev) => ({ ...prev, [row.element.number]: e.target.value as MassUnit }))
                        }}
                      aria-label={`Unit for ${row.element.name}`}
                      className="h-8 rounded-lg border border-line bg-panel px-1.5 text-xs font-semibold text-text"
                    >
                      {MASS_UNITS.map((u) => (
                        <option key={u.id} value={u.id} title={u.simple}>
                          {u.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setMol(row.element.number, row.mol + step)}
                      aria-label={`Increase ${row.element.name} by ${step} mol`}
                      className="grid h-8 w-8 place-items-center rounded-lg border border-line bg-panel text-text hover:border-emerald-400"
                    >
                      <Plus size={14} aria-hidden="true" />
                    </button>
                  </span>
                </div>
                <p className="mt-1 font-mono text-[0.68rem] leading-relaxed text-muted">
                  {row.element.symbol}: {formatAmount(row.mol)} mol × {formatAmount(m)} g/mol ={' '}
                  {formatAmount(row.mol * m)} g
                </p>
                {note && <p className="mt-0.5 text-[0.65rem] text-amber-300">{note}</p>}
              </div>
            )
          })}
          {rows.length === 0 && <p className="text-xs text-muted">Pick 2 or more elements first, then weigh them here.</p>}
        </div>

        {/* Product mass — only for known reactions, at the recipe ratio */}
        <div className="mt-2 rounded-lg border border-line bg-panel-2 px-2.5 py-2 text-xs">
          <span className="font-bold text-text">Product on the scale: </span>
          {product.status === 'known' && (
            <span className="text-text">
              {productFormula} ({productName}) — about {formatAmount(product.productMoles)} mol,{' '}
              <span className="font-mono font-bold">{formatAmount(product.productGrams)} g</span>. This is the
              theoretical mass if the reaction fully reacts (100% conversion) — a real reaction may make less.
            </span>
          )}
          {product.status === 'tared' && (
            <span className="text-muted">0 g — the scale is tared. Press Reset amounts to weigh the recipe again.</span>
          )}
          {product.status === 'not-in-ratio' && <span className="text-amber-300">{product.reason}</span>}
          {product.status === 'not-known' && <span className="text-muted">{product.reason}</span>}
        </div>
      </RotatableView>

      {/* Second Reset, below the view: reachable even if the top controls
          were ever covered again, and it explains the sideways reading. */}
      {isSideways(rotateDeg) && (
        <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-amber-300">
          <span>The scale is sideways at {rotateDeg}° — the numbers read sideways.</span>
          <button
            type="button"
            onClick={() => {
              setRotateDeg(0)
              setZoom(1)
            }}
            className="inline-flex min-h-8 items-center rounded-lg border border-line bg-panel-2 px-2.5 text-xs font-semibold text-text hover:border-emerald-400"
          >
            Reset view
          </button>
        </p>
      )}
    </div>
  )
}
