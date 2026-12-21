import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ChemicalsModal } from './ChemicalsModal.tsx'

describe('Acids, Bases & Chemicals modal', () => {
  it('opens with three big option cards with counts and beginner meanings', () => {
    render(<ChemicalsModal isOpen onClose={() => {}} />)
    const dialog = screen.getByRole('dialog', { name: 'Acids, Bases & Chemicals' })
    expect(within(dialog).getByRole('heading', { name: /Acids, Bases & Chemicals/i })).toBeVisible()
    expect(within(dialog).getByRole('button', { name: /Acids, 122 items/i })).toBeVisible()
    expect(within(dialog).getByRole('button', { name: /Bases, 80 items/i })).toBeVisible()
    expect(within(dialog).getByRole('button', { name: /Chemicals, 197 items/i })).toBeVisible()
    expect(within(dialog).getAllByText(/pH below 7/i).length).toBeGreaterThan(0)
    expect(within(dialog).getByText(/dissolves in water is called an alkali/i)).toBeVisible()
    expect(within(dialog).getByText(/Showing 399 of 399/i)).toBeVisible()
    expect(within(dialog).getByText(/Major known acids/i)).toBeVisible()
    expect(within(dialog).getByText(/hazaron organic acids/i)).toBeVisible()
    expect(within(dialog).getByText(/Major known bases/i)).toBeVisible()
    expect(within(dialog).getByText(/hazaron organic bases/i)).toBeVisible()
    expect(within(dialog).getByText(/Major known chemicals/i)).toBeVisible()
    expect(within(dialog).getByText(/119 million compounds/i)).toBeVisible()
    // The removed section name must not come back.
    expect(within(dialog).queryByText(/Everyday Chemistry/i)).not.toBeInTheDocument()
    // Full-screen like Reaction Lab / Quantum Table, close focused, body locked.
    expect(dialog).toHaveAttribute('data-fullscreen', 'true')
    expect(dialog.className).toContain('fixed inset-0')
    expect(within(dialog).getByRole('button', { name: /Close Acids/i })).toHaveFocus()
    expect(document.body.style.overflow).toBe('hidden')
  })

  it('filters by section card: Bases shows NaOH and hides HCl, tapping again shows all', async () => {
    const user = userEvent.setup()
    render(<ChemicalsModal isOpen onClose={() => {}} />)
    await user.click(screen.getByRole('button', { name: /Bases, 80 items/i }))
    expect(screen.getByText(/Sodium hydroxide/i)).toBeVisible()
    expect(screen.queryByText(/Hydrochloric acid/i)).not.toBeInTheDocument()
    expect(screen.getByText(/Showing 80 of 399 in Bases/i)).toBeVisible()
    await user.click(screen.getByRole('button', { name: /Bases, 80 items/i }))
    expect(screen.getByText(/Showing 399 of 399/i)).toBeVisible()
    expect(screen.getByText(/Hydrochloric acid/i)).toBeVisible()
  })

  it('searches and expands a card: petrol is honestly a mixture with no single formula', async () => {
    const user = userEvent.setup()
    render(<ChemicalsModal isOpen onClose={() => {}} />)
    await user.type(screen.getByLabelText(/Search acids, bases and chemicals/i), 'gasoline')
    expect(screen.getByText(/Showing 1 of 399/i)).toBeVisible()
    const card = screen.getByRole('button', { name: /Petrol \(gasoline\)/i })
    expect(within(card).getByText(/Mixture — no single formula/i)).toBeVisible()
    await user.click(card)
    expect(screen.getByText(/What it is:/i)).toBeVisible()
    expect(screen.getByText(/no single molar mass/i)).toBeVisible()
    expect(screen.getByText(/Example reaction:/i)).toBeVisible()
  })

  it('expands an acid card with approximate pH and a reaction example', async () => {
    const user = userEvent.setup()
    render(<ChemicalsModal isOpen onClose={() => {}} />)
    await user.click(screen.getByRole('button', { name: /Acids, 122 items/i }))
    await user.click(screen.getByRole('button', { name: /Hydrochloric acid/i }))
    expect(screen.getByText(/Approx\. pH below 1 when concentrated/i)).toBeVisible()
    expect(screen.getByText(/acid \+ base make salt \+ water/i)).toBeVisible()
  })

  it('filters acids by subgroup chips', async () => {
    const user = userEvent.setup()
    render(<ChemicalsModal isOpen onClose={() => {}} />)
    await user.click(screen.getByRole('button', { name: /Acids, 122 items/i }))
    await user.click(screen.getByRole('button', { name: 'Amino acid' }))
    expect(screen.getByText(/Glycine/i)).toBeVisible()
    expect(screen.queryByText(/Hydrochloric acid/i)).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Superacid & special' }))
    expect(screen.getByText(/Fluoroantimonic acid/i)).toBeVisible()
  })

  it('filters bases by subgroup chips', async () => {
    const user = userEvent.setup()
    render(<ChemicalsModal isOpen onClose={() => {}} />)
    await user.click(screen.getByRole('button', { name: /Bases, 80 items/i }))
    await user.click(screen.getByRole('button', { name: 'Superbases' }))
    expect(screen.getByText(/DBU/i)).toBeVisible()
    expect(screen.queryByText(/Sodium hydroxide/i)).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Hydroxides' }))
    expect(screen.getByText(/Barium hydroxide/i)).toBeVisible()
  })

  it('filters chemicals by subgroup chips', async () => {
    const user = userEvent.setup()
    render(<ChemicalsModal isOpen onClose={() => {}} />)
    await user.click(screen.getByRole('button', { name: /Chemicals, 197 items/i }))
    await user.click(screen.getByRole('button', { name: 'Plastics & polymers' }))
    expect(screen.getByText(/PVC \(polyvinyl chloride\)/i)).toBeVisible()
    expect(screen.queryByText(/Hydrochloric acid/i)).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Medicine & health' }))
    expect(screen.getByText(/Paracetamol/i)).toBeVisible()
  })

  it('closes with the close button and with Escape', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<ChemicalsModal isOpen onClose={onClose} />)
    await user.click(screen.getByRole('button', { name: /Close Acids, Bases & Chemicals/i }))
    expect(onClose).toHaveBeenCalledTimes(1)
    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('renders nothing when closed', () => {
    render(<ChemicalsModal isOpen={false} onClose={() => {}} />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('clears search/filters from the empty state and closes with Escape', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<ChemicalsModal isOpen onClose={onClose} />)
    await user.type(screen.getByLabelText(/Search acids, bases and chemicals/i), 'zzzznotreal')
    expect(screen.getByText(/Nothing matches your search/i)).toBeVisible()
    await user.click(screen.getByRole('button', { name: /Clear search and filters/i }))
    expect(screen.getByText(/Showing 399 of 399/i)).toBeVisible()
    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalled()
  })
})
