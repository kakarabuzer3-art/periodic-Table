import { useState } from 'react'
import type { ElementRecord } from '../../domain/schema.ts'

interface Props {
  element: ElementRecord
}

/**
 * Interactive logarithmic chart of NIST ASD successive ionization energies (IE1..IE12).
 * Uses a purely visual SVG chart paired with accessible HTML stage selector buttons so
 * there are no nested interactive controls inside SVG and every label matches WCAG 2.5.3.
 */
export function IonizationLadder({ element }: Props) {
  const stages = element.ionizationEnergies
  const [selectedStage, setSelectedStage] = useState<number | null>(null)

  if (stages.length < 2) return null

  const maxEV = Math.max(...stages.map((s) => s.eV))
  const minEV = Math.min(...stages.map((s) => s.eV))
  const logMin = Math.log10(Math.max(1, minEV * 0.7))
  const logMax = Math.log10(maxEV * 1.15)
  const logSpan = Math.max(0.5, logMax - logMin)

  // Identify the biggest multiplicative shell-break jump (e.g. Na IE1 -> IE2 is ~9.2x)
  let maxJumpIdx = -1
  let maxJumpRatio = 0
  for (let i = 1; i < stages.length; i++) {
    const ratio = stages[i]!.eV / stages[i - 1]!.eV
    if (ratio > maxJumpRatio) {
      maxJumpRatio = ratio
      maxJumpIdx = i
    }
  }

  const active =
    stages.find((s) => s.stage === selectedStage) ??
    (maxJumpIdx > 0 ? stages[maxJumpIdx]! : stages[0]!)

  const w = 340
  const h = 96
  const padL = 8
  const padR = 8
  const padT = 10
  const padB = 8
  const innerW = w - padL - padR
  const innerH = h - padT - padB
  const step = innerW / stages.length
  const barW = Math.max(10, Math.min(22, step * 0.68))

  return (
    <div className="mt-3 rounded-lg border border-line bg-ink/40 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-text">
          Successive ionization energies (IE<sub>1</sub>&ndash;IE<sub>{stages.length}</sub>)
        </p>
        {maxJumpIdx > 0 && maxJumpRatio >= 2.2 && (
          <span className="rounded border border-sky-400/50 bg-sky-400/10 px-2 py-0.5 font-mono text-[0.68rem] font-semibold text-accent tabular-nums">
            Shell cliff at IE{stages[maxJumpIdx]!.stage}: &times;{maxJumpRatio.toFixed(1)}
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="mt-2 h-24 w-full select-none"
        aria-hidden="true"
      >
        {stages.map((s, idx) => {
          const norm = (Math.log10(s.eV) - logMin) / logSpan
          const barH = Math.max(6, norm * innerH)
          const x = padL + idx * step + (step - barW) / 2
          const y = padT + (innerH - barH)
          const isJump = idx === maxJumpIdx && maxJumpRatio >= 2.2
          const isSelected = s.stage === active.stage
          return (
            <rect
              key={s.stage}
              x={x}
              y={y}
              width={barW}
              height={barH}
              rx={3}
              fill={isJump ? '#f59e0b' : isSelected ? '#38bdf8' : '#4f93e6'}
              fillOpacity={isSelected ? 1 : 0.72}
              stroke={isSelected ? 'currentColor' : 'none'}
              strokeWidth={isSelected ? 1.4 : 0}
              onClick={() => setSelectedStage(s.stage)}
              onMouseEnter={() => setSelectedStage(s.stage)}
              className="cursor-pointer"
            />
          )
        })}
      </svg>

      <div role="group" aria-label={`Ionization stages for ${element.name}`} className="mt-1.5 flex flex-wrap gap-1">
        {stages.map((s) => {
          const isSelected = s.stage === active.stage
          return (
            <button
              key={s.stage}
              type="button"
              aria-pressed={isSelected}
              aria-label={`IE${s.stage}, ${s.eV} eV (${s.kJPerMol} kJ/mol)`}
              onClick={() => setSelectedStage(s.stage)}
              className={`min-h-8 min-w-9 rounded border px-1.5 font-mono text-[0.7rem] tabular-nums transition ${
                isSelected
                  ? 'border-accent bg-panel-2 font-bold text-text'
                  : 'border-line bg-panel text-muted hover:border-text hover:text-text'
              }`}
            >
              IE{s.stage}
            </button>
          )
        })}
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-line/50 pt-2 text-xs">
        <span className="font-mono text-text tabular-nums">
          IE<sub>{active.stage}</sub>: <strong>{active.eV} eV</strong>{' '}
          <span className="text-muted">({active.kJPerMol.toLocaleString('en-US')} kJ/mol)</span>
        </span>
        <span className="text-[0.7rem] text-muted">NIST ASD ({active.basis}) &middot; log scale</span>
      </div>
    </div>
  )
}
