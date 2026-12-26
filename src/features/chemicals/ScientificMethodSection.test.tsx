import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ACID_BASE_CHEMICALS } from '../../data/acidBaseChemicals.ts'
import { CompoundScienceTabs, ScientificMethodSection } from './ScientificMethodSection.tsx'

describe('Scientific Method section (v7.57.3)', () => {
  it('shows all 7 steps and switches interactively', () => {
    render(<ScientificMethodSection onBack={vi.fn()} />)
    for (const label of ['Observation', 'Question', 'Hypothesis', 'Prediction', 'Experiment', 'Analysis', 'Conclusion']) {
      expect(screen.getByRole('tab', { name: new RegExp(label) })).toBeTruthy()
    }
    expect(screen.getByText(/Look first/)).toBeTruthy()
    fireEvent.click(screen.getByRole('tab', { name: /Experiment/ }))
    expect(screen.getByText(/Test small first/)).toBeTruthy()
  })

  it('shows honest pH predictions', () => {
    render(<ScientificMethodSection onBack={vi.fn()} />)
    expect(screen.getByText(/Expected: pH 1\.00/)).toBeTruthy()
    expect(screen.getByText(/Expected: about pH 7\.00/)).toBeTruthy()
    expect(screen.getByText(/Expected: pH 13\.00/)).toBeTruthy()
    expect(screen.getByText(/Expected: about pH 2\.88/)).toBeTruthy()
  })

  it('compound tabs default to Observation and label missing lab data honestly', () => {
    const petrol = ACID_BASE_CHEMICALS.find((e) => e.id === 'petrol') ?? ACID_BASE_CHEMICALS[0]!
    render(<CompoundScienceTabs entry={petrol} hasPhoto={false} strength="Not applicable" />)
    expect(screen.getByRole('tab', { name: /Observation/ }).getAttribute('aria-selected')).toBe('true')
    expect(screen.getByText(/No verified real photo yet/)).toBeTruthy()
    fireEvent.click(screen.getByRole('tab', { name: /Experiment/ }))
    expect(screen.getByText(/No Lab prediction yet|Lab prediction:/)).toBeTruthy()
    expect(screen.getByText(/Safety first:/)).toBeTruthy()
  })
})
