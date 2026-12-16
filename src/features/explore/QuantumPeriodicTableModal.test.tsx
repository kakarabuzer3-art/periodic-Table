import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { QuantumPeriodicTableModal } from './QuantumPeriodicTableModal.tsx'

describe('Quantum Table Lab Measure & Copy (audit fixes)', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/')
  })
  it('iron keeps the same sample mass when heated from solid to liquid', async () => {
    const user = userEvent.setup()
    render(<QuantumPeriodicTableModal isOpen onClose={() => {}} />)

    await user.click(screen.getByRole('button', { name: /Iron, solid/i }))
    await user.click(screen.getByRole('tab', { name: /Lab Measure/i }))
    // Default solid sample: 10 g.
    expect(screen.getByLabelText(/Measure Reagent/i)).toHaveValue(10)

    const tempBox = screen.getAllByLabelText(/Exact temperature in kelvin/i).at(-1)!
    await user.clear(tempBox)
    await user.type(tempBox, '2000{Enter}')

    // Liquid now, amount converted to mL, mass still 10 g (not 78.7 g).
    expect(screen.getByText(/Liquid at 2,000 K/i)).toBeInTheDocument()
    expect(screen.getByText('10.00 g')).toBeInTheDocument()
    expect(screen.getByLabelText(/Measure Reagent/i)).not.toHaveValue(10)
  })

  it('invalid amount blocks copy and copy failure is reported honestly', async () => {
    const user = userEvent.setup()
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) },
      configurable: true,
    })
    render(<QuantumPeriodicTableModal isOpen onClose={() => {}} />)

    await user.click(screen.getByRole('button', { name: /Radon, gas/i }))
    await user.click(screen.getByRole('tab', { name: /Lab Measure/i }))

    const amount = screen.getByLabelText(/Measure Reagent/i)
    await user.clear(amount)
    await user.type(amount, '0')
    expect(screen.getByRole('alert')).toHaveTextContent(/greater than 0/i)
    expect(screen.getByRole('button', { name: /Copy Element/i })).toBeDisabled()

    await user.clear(amount)
    await user.type(amount, '1')
    await user.click(screen.getByRole('button', { name: /Copy Element/i }))
    expect(await screen.findByText(/Copy failed/i)).toBeInTheDocument()
    expect(screen.queryByText(/Copied for 3D Lab/i)).not.toBeInTheDocument()
    // Radon is radioactive: the safety note must be visible.
    expect(screen.getAllByText(/Safety: Radon is radioactive/i).length).toBeGreaterThan(0)
  })

  it('unit switch converts instead of keeping the number (10 g -> 0.01 kg)', async () => {
    const user = userEvent.setup()
    render(<QuantumPeriodicTableModal isOpen onClose={() => {}} />)
    await user.click(screen.getByRole('button', { name: /Iron, solid/i }))
    await user.click(screen.getByRole('tab', { name: /Lab Measure/i }))
    await user.selectOptions(screen.getByLabelText(/Measurement unit/i), 'kg')
    expect(screen.getByLabelText(/Measure Reagent/i)).toHaveValue(0.01)
  })
})

describe('Heat Dimmer setting', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/')
  })

  it('typing an exact temperature does not jump through 2 K, 20 K, 200 K', async () => {
    const user = userEvent.setup()
    render(<QuantumPeriodicTableModal isOpen onClose={() => {}} />)
    await user.click(screen.getByRole('button', { name: /Iron, solid/i }))
    await user.click(screen.getByRole('tab', { name: /Lab Measure/i }))
    const tempBox = screen.getAllByLabelText(/Exact temperature in kelvin/i).at(-1)!
    await user.clear(tempBox)
    await user.type(tempBox, '200')
    // Not committed yet: still solid at room temperature.
    expect(screen.getByText(/Solid at 298 K/i)).toBeInTheDocument()
    await user.type(tempBox, '0{Enter}')
    expect(screen.getByText(/Liquid at 2,000 K/i)).toBeInTheDocument()
  })

  it('fine buttons set exact real-world temperatures step by step', async () => {
    const user = userEvent.setup()
    render(<QuantumPeriodicTableModal isOpen onClose={() => {}} />)
    await user.click(screen.getByRole('button', { name: /Radon, gas/i }))
    await user.click(screen.getByRole('tab', { name: /Lab Measure/i }))
    await user.click(screen.getByRole('button', { name: /Room 298 K/i }))
    await user.click(screen.getByRole('button', { name: /Temperature minus 100 kelvin/i }))
    expect(screen.getByText(/Solid at 198 K/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Temperature plus 10 kelvin/i }))
    // 208 K is inside radon's narrow liquid band 202-211 K.
    expect(screen.getByText(/Liquid at 208 K/i)).toBeInTheDocument()
  })
})
