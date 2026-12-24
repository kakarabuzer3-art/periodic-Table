import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ShellCapacity } from './ShellCapacity.tsx'
import { SHELL_CAPACITIES, shellStatus } from '../../lib/shellCapacity.ts'

describe('shell capacity', () => {
  it('capacities are 2, 8, 18, 32, 32, 18, 8 in known elements with 2n² theoretical', () => {
    expect(SHELL_CAPACITIES.map((s) => s.knownMax)).toEqual([2, 8, 18, 32, 32, 18, 8])
    expect(SHELL_CAPACITIES.map((s) => s.theoretical)).toEqual([2, 8, 18, 32, 50, 72, 98])
    expect(SHELL_CAPACITIES.map((s) => s.letter).join('')).toBe('KLMNOPQ')
  })

  it('status is full, partly filled or empty', () => {
    expect(shellStatus(2, 2)).toBe('Full')
    expect(shellStatus(14, 18)).toBe('Partly filled')
    expect(shellStatus(0, 8)).toBe('Empty')
  })

  it('shows Iron actual electrons per shell with bars', () => {
    render(<ShellCapacity symbol="Fe" shells={[2, 8, 14, 2]} />)
    expect(screen.getByText(/How many electrons can each shell hold/)).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: /1st shell K: 2 of 2 most seen in known elements, Full/ })).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: /3rd shell M: 14 of 18 most seen in known elements, Partly filled/ })).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: /7th shell Q: 0 of 8 most seen in known elements, Empty/ })).toBeInTheDocument()
    expect(screen.getByText(/50, 72, 98/)).toBeInTheDocument()
  })
})
