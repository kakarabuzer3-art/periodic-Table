import { useEffect, useId, useRef, useState } from 'react'

interface Props {
  onOpen: () => void
  variant?: 'quantum' | 'reaction'
  label?: string
  title?: string
  testId?: string
}

/**
 * Animated electric launch button adapted to the Periodic Table's cyan-sky (Quantum)
 * or emerald-teal (Reaction Lab) palette. Triggers a brief 320ms energy-surge animation before opening.
 */
export function QuantumLaunchButton({
  onOpen,
  variant = 'quantum',
  label = 'Quantum Table',
  title = 'Open Quantum Blocks Periodic Table',
  testId = 'open-quantum-table-btn',
}: Props) {
  const [charging, setCharging] = useState(false)
  const timerRef = useRef<number | null>(null)
  const uid = useId()

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
      }
    }
  }, [])

  const handleClick = () => {
    if (charging) return
    const reduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduced) {
      onOpen()
      return
    }

    setCharging(true)
    timerRef.current = window.setTimeout(() => {
      setCharging(false)
      onOpen()
    }, 320)
  }

  const g1Id = `qbtn-g1-${uid}`
  const g2Id = `qbtn-g2-${uid}`
  const c1 = variant === 'reaction' ? '#10b981' : '#38bdf8'
  const c2 = variant === 'reaction' ? '#6ee7b7' : '#7dd3fc'

  return (
    <div className={`qbtn-wrap ${variant === 'reaction' ? 'qbtn-reaction' : ''} ${charging ? 'is-charging' : ''}`}>
      <div className="qbtn-hlines" aria-hidden="true">
        <div className="qbtn-line qbtn-short" />
        <div className="qbtn-line" />
        <div className="qbtn-line" />
      </div>

      <svg className="qbtn-blines" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" aria-hidden="true">
        <defs>
          <linearGradient id={g1Id} gradientUnits="userSpaceOnUse" gradientTransform="rotate(90)">
            <stop offset="0%" stopColor={c1} />
            <stop offset="100%" stopColor={`${c1}00`} />
          </linearGradient>
          <linearGradient id={g2Id} gradientUnits="userSpaceOnUse" gradientTransform="rotate(90)">
            <stop offset="40%" stopColor={c2} />
            <stop offset="100%" stopColor={`${c1}00`} />
          </linearGradient>
        </defs>
        <path d="M0 0V8L-8 12v8M4 0V20M8 0v20M12 0v8l-4 4v8M16 0V10l4 2v8M20 0V6h4V20" stroke={`url(#${g1Id})`} />
        <path className="qbtn-underlay" pathLength={10} d="M0 0V8L-8 12v8" stroke={`url(#${g2Id})`} />
        <path className="qbtn-underlay" pathLength={10} d="M4 0L4 20" stroke={`url(#${g2Id})`} />
        <path className="qbtn-underlay" pathLength={10} d="M8 0L8 20" stroke={`url(#${g2Id})`} />
        <path className="qbtn-underlay" pathLength={10} d="M12 0v8l-4 4v8" stroke={`url(#${g2Id})`} />
        <path className="qbtn-underlay" pathLength={10} d="M16 0V10l4 2v8" stroke={`url(#${g2Id})`} />
        <path className="qbtn-underlay" pathLength={10} d="M20 0V6h4V20" stroke={`url(#${g2Id})`} />
      </svg>

      <button
        type="button"
        onClick={handleClick}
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
