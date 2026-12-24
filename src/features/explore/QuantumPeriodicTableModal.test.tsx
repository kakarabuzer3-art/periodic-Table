import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { QuantumPeriodicTableModal } from './QuantumPeriodicTableModal.tsx'

describe('Quantum Table Lab Measure (audit fixes)', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/')
  })
  it('iron keeps the same sample mass when heated from solid to liquid', async () => {
    const user = userEvent.setup()
    render(<QuantumPeriodicTableModal isOpen onClose={() => {}} />)

    await user.click(screen.getByRole('button', { name: /Iron, solid/i }))
    await user.click(screen.getByRole('tab', { name: /Lab Measure/i }))
    // Default solid sample: 10 g.
    expect(screen.getByLabelText(/Measure element/i)).toHaveValue(10)

    const tempBox = screen.getAllByLabelText(/Exact temperature in kelvin/i).at(-1)!
    await user.clear(tempBox)
    await user.type(tempBox, '2000{Enter}')

    // Liquid now, amount converted to mL, mass still 10 g (not 78.7 g).
    expect(screen.getByText(/Liquid at 2,000 K/i)).toBeInTheDocument()
    expect(screen.getByText('~10.0 g')).toBeInTheDocument()
    expect(screen.getByLabelText(/Measure element/i)).not.toHaveValue(10)
  })

  it('invalid amount is flagged and there is no paste payload section', async () => {
    const user = userEvent.setup()
    render(<QuantumPeriodicTableModal isOpen onClose={() => {}} />)

    await user.click(screen.getByRole('button', { name: /Radon, gas/i }))
    await user.click(screen.getByRole('tab', { name: /Lab Measure/i }))

    const amount = screen.getByLabelText(/Measure element/i)
    await user.clear(amount)
    await user.type(amount, '0')
    expect(screen.getByRole('alert')).toHaveTextContent(/greater than 0/i)
    // The 3D Lab Paste Payload section was removed at Abuzer's direction.
    expect(screen.queryByText(/Paste Payload/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Copy Element/i })).not.toBeInTheDocument()
    // One scroll only: Quantum page behind the element modal must be locked.
    const outer = document.querySelector('[aria-labelledby]') as HTMLElement
    expect(outer.className).toContain('overflow-hidden')
    expect(outer.className).not.toContain('overflow-y-auto')
    // Radon is radioactive: the safety note must be visible.
    expect(screen.getAllByText(/Safety: Radon is radioactive/i).length).toBeGreaterThan(0)
  })

  it('unit switch converts instead of keeping the number (10 g -> 0.01 kg)', async () => {
    const user = userEvent.setup()
    render(<QuantumPeriodicTableModal isOpen onClose={() => {}} />)
    await user.click(screen.getByRole('button', { name: /Iron, solid/i }))
    await user.click(screen.getByRole('tab', { name: /Lab Measure/i }))
    await user.selectOptions(screen.getByLabelText(/Measurement unit/i), 'kg')
    expect(screen.getByLabelText(/Measure element/i)).toHaveValue(0.01)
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

  it('measured element is a draggable specimen that drops into the tray', async () => {
    const user = userEvent.setup()
    render(<QuantumPeriodicTableModal isOpen onClose={() => {}} />)

    await user.click(screen.getByRole('button', { name: /Iron, solid/i }))
    await user.click(screen.getByRole('tab', { name: /Lab Measure/i }))

    const specimen = screen.getByRole('button', { name: /Drag Iron specimen/i })
    expect(specimen).toHaveAttribute('draggable', 'true')
    expect(screen.getByText(/Drag me into the tray/i)).toBeInTheDocument()

    // Real drag data path: dragStart writes the specimen payload, drop reads it.
    const store = new Map<string, string>()
    const dataTransfer = {
      effectAllowed: '',
      dropEffect: '',
      types: ['application/x-periodic-element+json'],
      setData: (type: string, value: string) => store.set(type, value),
      getData: (type: string) => store.get(type) ?? '',
    }
    fireEvent.dragStart(specimen, { dataTransfer })
    const payload = JSON.parse(store.get('application/x-periodic-element+json') ?? '{}') as {
      symbol?: string
      selectedAmount?: number
      selectedUnit?: string
    }
    expect(payload.symbol).toBe('Fe')
    expect(payload.selectedUnit).toBe('g')

    const tray = screen.getByLabelText('Lab drop tray')
    fireEvent.dragOver(tray, { dataTransfer })
    fireEvent.drop(tray, { dataTransfer })
    expect(within(tray).getByText(/Solid/)).toBeInTheDocument()
    expect(within(tray).getByRole('button', { name: /Remove Iron from tray/i })).toBeInTheDocument()
  })

  it('opens at the main-table temperature, not always 298 K (v7.51.0)', () => {
    const { rerender } = render(<QuantumPeriodicTableModal isOpen onClose={() => {}} carryTempK={4525} />)
    expect(screen.getAllByLabelText(/Exact temperature in kelvin/i)[0]).toHaveValue(4525)
    // Close, main table cooled to 1000 K, reopen: carried in again.
    rerender(<QuantumPeriodicTableModal isOpen={false} onClose={() => {}} carryTempK={1000} />)
    rerender(<QuantumPeriodicTableModal isOpen onClose={() => {}} carryTempK={1000} />)
    expect(screen.getAllByLabelText(/Exact temperature in kelvin/i)[0]).toHaveValue(1000)
  })
})
