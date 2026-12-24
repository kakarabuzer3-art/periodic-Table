interface Props {
  onOpen: () => void
  /** Fetch the section chunk before the click (hover/focus/touch) so opening is instant. */
  onPreload?: () => void
  variant?: 'quantum' | 'reaction'
  label?: string
  title?: string
  testId?: string
}

/**
 * Electric launch button (cyan Quantum / emerald Reaction Lab). Opens
 * instantly on click (v7.45.0: the old 320ms charging-line delay removed per
 * Abuzer — it read as a loading line). Hover/focus/touch preloads the chunk.
 */
export function QuantumLaunchButton({
  onOpen,
  onPreload,
  variant = 'quantum',
  label = 'Quantum Table',
  title = 'Open Quantum Blocks Periodic Table',
  testId = 'open-quantum-table-btn',
}: Props) {

  return (
    <div className={`qbtn-wrap ${variant === 'reaction' ? 'qbtn-reaction' : ''}`}>


      <button
        type="button"
        onClick={onOpen}
        onMouseEnter={onPreload}
        onFocus={onPreload}
        onTouchStart={onPreload}
        data-testid={testId}
        title={title}
        className="qbtn-face"
      >
        <span>{label}</span>
        <svg className="qbtn-bolt-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" overflow="visible" aria-hidden="true">
          <path pathLength={10} className="qbtn-bolt" d="M9 13H2L15 1V11H22L9 23V13Z" />
          <path pathLength={10} className="qbtn-bolt-over" d="M9 13H2L15 1V11H22L9 23V13Z" />
        </svg>
        <svg className="qbtn-outline" width={48} height={16} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 16" overflow="visible" aria-hidden="true">
          <rect x="0.65" y="0.65" width="46.7" height="14.7" rx="3.35" strokeWidth="0.4" pathLength={10} />
        </svg>
      </button>
    </div>
  )
}
