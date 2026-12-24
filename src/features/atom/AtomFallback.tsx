import type { AtomModel } from './atomModel.ts'
import type { AtomViewMode } from './AtomScene.tsx'
import type { OrbitalShapeId } from './orbitalOccupancy.ts'

interface Props {
  model: AtomModel
  mode: AtomViewMode
  orbitalLabel?: string
  orbitalShape?: OrbitalShapeId
  reason: 'unsupported' | 'context-lost' | 'error'
  onRetry?: () => void
}

const REASON_TEXT: Record<Props['reason'], string> = {
  unsupported:
    'Interactive 3D view requires WebGL 2, which is unavailable in this browser. Showing an accessible 2D scientific schematic instead.',
  'context-lost':
    'The graphics context was interrupted. Showing an accessible 2D schematic while the rest of the inspector remains available.',
  error:
    'The 3D renderer could not start on this device. Showing an accessible 2D scientific schematic instead.',
}

/**
 * Accessible static SVG schematic fallback preserving accurate particle counts, shell layout,
 * and orbital phase semantics when WebGL 2 is unavailable or fails.
 */
export function AtomFallback({ model, mode, orbitalLabel, orbitalShape, reason, onRetry }: Props) {
  const shellCount = model.shells.length
  const maxRadius = 82
  const innerRadius = 24
  const step = shellCount > 1 ? (maxRadius - innerRadius) / (shellCount - 1) : 0

  return (
    <div
      data-testid="atom-webgl-fallback"
      className="flex h-full w-full flex-col items-center justify-center bg-ink/80 p-3 text-center"
    >
      <svg
        viewBox="-100 -100 200 200"
        className="h-44 w-44 max-w-full"
        role="img"
        aria-label={
          mode === 'shell'
            ? `2D schematic of ${model.symbol}-${model.nucleus.massNumber}: ${model.nucleus.protons} protons, ${model.nucleus.neutrons} neutrons, ${model.electrons} electrons across ${shellCount} shells`
            : `2D schematic of ${orbitalLabel ?? 'orbital'} for ${model.symbol}`
        }
      >
        {mode === 'shell' ? (
          <>
            {model.shells.map((count, idx) => {
              const r = innerRadius + idx * step
              return (
                <g key={idx}>
                  <circle
                    cx={0}
                    cy={0}
                    r={r}
                    fill="none"
                    stroke="#4b6282"
                    strokeWidth={idx === shellCount - 1 ? 1.5 : 1}
                    strokeOpacity={0.75}
                  />
                  {Array.from({ length: count }, (_, eIdx) => {
                    const angle = -Math.PI / 2 + (eIdx * 2 * Math.PI) / Math.max(1, count)
                    return (
                      <circle
                        key={eIdx}
                        cx={r * Math.cos(angle)}
                        cy={r * Math.sin(angle)}
                        r={count > 18 ? 2.4 : 3.2}
                        fill="#38bdf8"
                      />
                    )
                  })}
                </g>
              )
            })}
            <circle cx={0} cy={0} r={14} fill="#e05858" fillOpacity={0.85} stroke="#889db8" strokeWidth={2.5} />
            <text
              x={0}
              y={4}
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="10"
              fontWeight="700"
              fontFamily="ui-sans-serif, system-ui, sans-serif"
            >
              {model.symbol}
            </text>
          </>
        ) : (
          <>
            <line x1={-88} y1={0} x2={88} y2={0} stroke="#3c506b" strokeWidth={1} />
            <line x1={0} y1={-88} x2={0} y2={88} stroke="#3c506b" strokeWidth={1} />
            {orbitalShape === 's' ? (
              <circle cx={0} cy={0} r={52} fill="#3b82f6" fillOpacity={0.55} stroke="#60a5fa" strokeWidth={1.5} />
            ) : orbitalShape === 'px' || orbitalShape === 'py' || orbitalShape === 'pz' ? (
              <>
                <ellipse cx={0} cy={-36} rx={24} ry={34} fill="#3b82f6" fillOpacity={0.6} stroke="#60a5fa" strokeWidth={1.5} />
                <ellipse cx={0} cy={36} rx={24} ry={34} fill="#f59e0b" fillOpacity={0.6} stroke="#fbbf24" strokeWidth={1.5} />
              </>
            ) : (
              <>
                <ellipse cx={30} cy={-30} rx={20} ry={32} transform="rotate(45 30 -30)" fill="#3b82f6" fillOpacity={0.6} />
                <ellipse cx={-30} cy={30} rx={20} ry={32} transform="rotate(45 -30 30)" fill="#3b82f6" fillOpacity={0.6} />
                <ellipse cx={-30} cy={-30} rx={20} ry={32} transform="rotate(-45 -30 -30)" fill="#f59e0b" fillOpacity={0.6} />
                <ellipse cx={30} cy={30} rx={20} ry={32} transform="rotate(-45 30 30)" fill="#f59e0b" fillOpacity={0.6} />
              </>
            )}
            <circle cx={0} cy={0} r={5} fill="#e8eef7" />
          </>
        )}
      </svg>
      <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted">{REASON_TEXT[reason]}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="mt-2 min-h-9 rounded-lg border border-line bg-panel-2 px-3 text-xs font-semibold text-text hover:border-accent">
          Retry 3D
        </button>
      )}
    </div>
  )
}
