import { Atom, Camera, Sparkles } from 'lucide-react'
import { CATEGORIES } from '../../domain/classification.ts'
import type { ElementRecord } from '../../domain/schema.ts'
import { formatMassShort } from '../../lib/format.ts'
import { getElementSpecimen } from '../../data/elementSpecimensData.ts'
import { ElementPhotoViewer } from './ElementPhotoViewer.tsx'

interface Props {
  hoveredElement: ElementRecord | null
  onSelectElement: (z: number) => void
}

const SPOTLIGHTS: readonly { z: number; name: string; tag: string; hook: string }[] = [
  { z: 6, name: 'Carbon', tag: 'Organic & C-14', hook: 'Backbone of life and radiocarbon dating' },
  { z: 26, name: 'Iron', tag: 'd-Block Core', hook: '3d⁶ 4s² magnetism and stellar fusion limit' },
  { z: 79, name: 'Gold', tag: 'Relativistic', hook: '6s contraction creates its signature gold hue' },
  { z: 118, name: 'Oganesson', tag: 'Z = 118', hook: 'Predicted relativistic shell, [294] mass number' },
]

function MiniBohrSvg({ shells, symbol }: { shells: readonly number[]; symbol: string }) {
  const count = shells.length
  const maxR = 46
  const minR = 16
  const step = count > 1 ? (maxR - minR) / (count - 1) : 0

  return (
    <svg viewBox="-56 -56 112 112" className="h-24 w-24 flex-none" aria-hidden="true">
      {shells.map((electronCount, idx) => {
        const r = minR + idx * step
        return (
          <g key={idx}>
            <circle
              cx={0}
              cy={0}
              r={r}
              fill="none"
              stroke="currentColor"
              strokeOpacity={idx === count - 1 ? 0.55 : 0.25}
              strokeWidth={idx === count - 1 ? 1.4 : 1}
            />
            {Array.from({ length: electronCount }, (_, eIdx) => {
              const angle = -Math.PI / 2 + (eIdx * 2 * Math.PI) / Math.max(1, electronCount)
              return (
                <circle
                  key={eIdx}
                  cx={r * Math.cos(angle)}
                  cy={r * Math.sin(angle)}
                  r={electronCount > 18 ? 1.7 : 2.3}
                  fill="#38bdf8"
                />
              )
            })}
          </g>
        )
      })}
      <circle cx={0} cy={0} r={10} fill="var(--cat, #38bdf8)" fillOpacity={0.25} stroke="var(--cat, #38bdf8)" strokeWidth={1.5} />
      <text x={0} y={3.5} textAnchor="middle" fill="currentColor" fontSize="9.5" fontWeight="700">
        {symbol}
      </text>
    </svg>
  )
}

/**
 * Curiosity-driven idle & live-hover preview inside the docked desktop panel when no element is locked open.
 * Uses strictly <div>/<section> (never <article>) so closed-inspector semantics remain unambiguous.
 */
export function ElementSpotlight({ hoveredElement, onSelectElement }: Props) {
  if (hoveredElement) {
    const cat = CATEGORIES[hoveredElement.category]
    return (
      <div className="p-5" data-cat={hoveredElement.category}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">Select an element</h2>
          <span className="rounded-full border border-line bg-panel-2 px-2 py-0.5 font-mono text-[0.68rem] text-muted tabular-nums">
            Z = {hoveredElement.number}
          </span>
        </div>

        <div className="mt-4 rounded-xl border border-line bg-ink/45 p-4">
          <div className="flex items-center gap-3">
            <MiniBohrSvg shells={hoveredElement.shells} symbol={hoveredElement.symbol} />
            <div className="min-w-0 flex-1">
              <p className="text-xl font-bold leading-tight text-text">{hoveredElement.name}</p>
              <p className="mt-0.5 text-xs font-medium" style={{ color: 'var(--cat, var(--color-accent))' }}>
                {cat.label}
              </p>
              <p className="mt-1 font-mono text-xs text-muted tabular-nums">
                {hoveredElement.electronConfigurationShort}
              </p>
            </div>
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-line/60 pt-3 text-xs">
            <div>
              <dt className="text-muted">Atomic weight</dt>
              <dd className="font-mono font-semibold text-text tabular-nums">{formatMassShort(hoveredElement)} u</dd>
            </div>
            <div>
              <dt className="text-muted">298 K state</dt>
              <dd className="font-semibold text-text">{hoveredElement.phase ?? 'Unknown'}</dd>
            </div>
            <div>
              <dt className="text-muted">Melting point</dt>
              <dd className="font-mono text-text tabular-nums">
                {hoveredElement.meltingPointK !== null ? `${hoveredElement.meltingPointK} K` : 'Not established'}
              </dd>
            </div>
            <div>
              <dt className="text-muted">Electronegativity</dt>
              <dd className="font-mono text-text tabular-nums">
                {hoveredElement.electronegativityPauling !== null ? `${hoveredElement.electronegativityPauling} Pauling` : '—'}
              </dd>
            </div>
          </dl>

          {(() => {
            const spec = getElementSpecimen(hoveredElement.number)
            if (!spec) return null
            return (
              <div className="mt-3 rounded-xl border border-line/70 bg-ink/50 p-3 text-xs shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-1 border-b border-line/50 pb-2">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-text">
                    <Camera size={13} className="text-accent flex-none" aria-hidden="true" />
                    <span>{spec.specimenLabel}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-line bg-panel px-2 py-0.5 text-[0.65rem] capitalize text-text">
                    <Sparkles size={10} className="text-accent" aria-hidden="true" />
                    {spec.lusterType} luster
                  </span>
                </div>

                <div className="mt-2.5 w-full">
                  <ElementPhotoViewer element={hoveredElement} size="spotlight" showCaption={false} />
                </div>
              </div>
            )
          })()}

          <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-accent">
            <Atom size={14} aria-hidden="true" />
            <span>Click tile or press Enter to open 3D Atom &amp; isotopes</span>
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-text">Select an element</h2>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-accent">
          <Sparkles size={13} aria-hidden="true" />
          Live 3D ready
        </span>
      </div>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">
        Hover any tile for an instant quantum shell preview, or choose one to explore its 3D nucleus, orbitals, ionization jumps, and isotopes. Values the data does not cover are marked as missing, not guessed.
      </p>

      <div className="mt-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">Curated discoveries</p>
        <div className="grid grid-cols-2 gap-2">
          {SPOTLIGHTS.map((item) => (
            <button
              key={item.z}
              type="button"
              onClick={() => onSelectElement(item.z)}
              aria-label={`Open ${item.name}, atomic number ${item.z}`}
              className="group rounded-lg border border-line bg-ink/40 p-2.5 text-left transition hover:border-accent hover:bg-panel-2"
            >
              <div className="flex items-baseline justify-between gap-1">
                <span className="font-mono text-xs font-semibold text-accent">{item.tag}</span>
                <span className="font-mono text-[0.65rem] text-muted tabular-nums">#{item.z}</span>
              </div>
              <p className="mt-1 text-xs leading-snug text-muted group-hover:text-text">{item.hook}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 rounded-lg border border-line/70 bg-ink/30 p-3 text-xs leading-relaxed text-muted">
        <p className="font-semibold text-text">Scientific transparency built in</p>
        <ul className="mt-1.5 space-y-1">
          <li>&bull; CIAAW 2024 weights (70 standard, 14 natural intervals, 34 mass numbers)</li>
          <li>&bull; 3,557 NUBASE2020 isotopes loaded lazily on inspection</li>
          <li>&bull; Every property carries confidence &amp; reuse terms</li>
        </ul>
      </div>
    </div>
  )
}
