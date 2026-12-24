import { SHELL_CAPACITIES, shellStatus } from '../../lib/shellCapacity.ts'

export function ShellCapacity({ symbol, shells }: { symbol: string; shells: readonly number[] }) {
  return (
    <div className="mt-3 rounded-lg border border-line/70 bg-ink/30 p-3">
      <h4 className="text-sm font-semibold text-text">How many electrons can each shell hold?</h4>
      <p className="mt-1 text-xs leading-relaxed text-muted">
        The rule is <strong className="text-text">2n²</strong> (n = shell number). The bars show {symbol}&rsquo;s
        actual electrons in each shell. Shells do not always fill one by one &mdash; energy decides the order.
      </p>
      <ul className="mt-2.5 space-y-1.5" aria-label={`Electron shell capacity and ${symbol} electrons per shell`}>
        {SHELL_CAPACITIES.map((shell) => {
          const actual = shells[shell.n - 1] ?? 0
          const status = shellStatus(actual, shell.knownMax, shell.theoretical)
          const pct = Math.min(100, Math.round((actual / shell.knownMax) * 100))
          return (
            <li key={shell.n} className="grid grid-cols-[3.4rem_1fr_7.5rem] items-center gap-2 text-xs">
              <span className="font-medium text-text">
                {shell.ordinal} <span className="text-muted">({shell.letter})</span>
              </span>
              <span
                role="progressbar"
                aria-valuenow={actual}
                aria-valuemin={0}
                aria-valuemax={shell.knownMax}
                aria-label={`${shell.ordinal} shell ${shell.letter}: ${actual} of ${shell.knownMax} most seen in known elements, ${status}; 2n squared allows ${shell.theoretical}`}
                className="h-2 overflow-hidden rounded-full bg-line/50"
              >
                <span
                  className={`block h-full rounded-full ${status === 'Full' ? 'bg-emerald-400' : 'bg-accent'}`}
                  style={{ width: `${pct}%` }}
                />
              </span>
              <span className="text-right tabular-nums text-muted">
                <strong className="text-text">{actual}</strong> / {shell.knownMax} &middot; {status}
              </span>
            </li>
          )
        })}
      </ul>
      <p className="mt-2 text-xs leading-relaxed text-muted">
        In the 118 known elements the most seen is 32 in the 5th shell, 18 in the 6th and 8 in the 7th. The 2n²
        formula allows more (50, 72, 98), but no known element has enough electrons to fill them that far.
      </p>
    </div>
  )
}
