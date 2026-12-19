import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FormulasObservatoryModal } from './FormulasObservatoryModal.tsx'

describe('FormulasObservatoryModal Component', () => {
  it('renders modal dialog when isOpen is true with complete search, category filters, and safety banner', () => {
    const onClose = vi.fn()
    render(<FormulasObservatoryModal isOpen={true} onClose={onClose} />)

    const dialog = screen.getByRole('dialog', { name: 'Real World Chemistry' })
    expect(dialog).toBeInTheDocument()

    // Heading & search bar
    expect(
      screen.getByRole('heading', { name: /Real World Chemistry/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByPlaceholderText(/Search compounds, formulas, hazards, reactions/i),
    ).toBeInTheDocument()

    // Safety Banner
    expect(screen.getByText(/Critical Household Mixing Warnings/i)).toBeInTheDocument()
    expect(screen.getByText(/Bleach \+ Ammonia/i)).toBeInTheDocument()

    // Category filters
    expect(screen.getByRole('button', { name: /^Kitchen & Food$/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Health & Medicine$/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Cleaning & Household$/i })).toBeInTheDocument()
  })

  it('filters compounds dynamically using the search bar (Water, Table Salt, Bleach)', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<FormulasObservatoryModal isOpen={true} onClose={onClose} />)

    const searchInput = screen.getByPlaceholderText(/Search compounds, formulas, hazards, reactions/i)

    // Search for "H2O"
    await user.type(searchInput, 'H2O')
    expect(screen.getByRole('heading', { name: /Water \(The Universal Solvent of Life\)/i })).toBeVisible()
    expect(screen.queryByRole('heading', { name: /Table Salt/i })).not.toBeInTheDocument()

    // Clear search
    await user.clear(searchInput)
    await user.type(searchInput, 'salt')
    expect(screen.getByRole('heading', { name: /Table Salt \(Sodium Chloride\)/i })).toBeVisible()
    expect(screen.getByRole('heading', { name: /Epsom Salt/i })).toBeVisible()
  })

  it('filters by category pills and handles reset', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<FormulasObservatoryModal isOpen={true} onClose={onClose} />)

    // Click Kitchen & Food category
    const foodBtn = screen.getByRole('button', { name: /^Kitchen & Food$/i })
    await user.click(foodBtn)
    expect(screen.getByRole('heading', { name: /Table Salt/i })).toBeVisible()
    expect(screen.getByRole('heading', { name: /Vinegar/i })).toBeVisible()
    expect(screen.queryByRole('heading', { name: /Car Battery Acid/i })).not.toBeInTheDocument()

    // Reset filters
    await user.click(screen.getByRole('button', { name: /Reset filters/i }))
    expect(screen.getByRole('heading', { name: /Car Battery Acid/i })).toBeVisible()
  })

  it('displays chemical hazards and dangerous mixing advisory for hazardous household chemicals', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<FormulasObservatoryModal isOpen={true} onClose={onClose} />)

    const searchInput = screen.getByPlaceholderText(/Search compounds, formulas, hazards, reactions/i)
    await user.type(searchInput, 'bleach')

    expect(screen.getByRole('heading', { name: /Household Bleach/i })).toBeVisible()
    expect(screen.getAllByText(/Chemical Safety & Dangerous Mixing Hazards/i)[0]).toBeVisible()
    expect(screen.getAllByText(/Deadly Chloramine Gas/i)[0]).toBeVisible()
    expect(screen.getAllByText(/Mechanism of Harm:/i)[0]).toBeVisible()
  })

  it('toggles reaction expansion and displays balanced equations with everyday relevance', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<FormulasObservatoryModal isOpen={true} onClose={onClose} />)

    const waterHeading = screen.getByRole('heading', { name: /Water \(The Universal Solvent of Life\)/i })
    const waterArticle = waterHeading.closest('article')!

    // Water starts with reactions expanded
    expect(within(waterArticle).getByText(/Hydrogen Rocket Combustion \(Clean Energy Formation\)/i)).toBeVisible()
    expect(within(waterArticle).getByText('2H₂ + O₂ → 2H₂O + Energy (571.6 kJ for 2 mol H₂O; 285.8 kJ per mol H₂O)')).toBeVisible()
    expect(within(waterArticle).getByText(/Powers the NASA SLS moon rocket/i)).toBeVisible()

    // Collapse Water reactions
    const hideBtn = within(waterArticle).getByRole('button', { name: /Hide reactions/i })
    await user.click(hideBtn)
    expect(within(waterArticle).queryByText('2H₂ + O₂ → 2H₂O + Energy (571.6 kJ for 2 mol H₂O; 285.8 kJ per mol H₂O)')).not.toBeInTheDocument()
  })

  it('closes on Close Observatory button click and on Escape key press', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<FormulasObservatoryModal isOpen={true} onClose={onClose} />)

    // Click close button
    const closeBtn = screen.getByRole('button', { name: 'Close Observatory' })
    await user.click(closeBtn)
    expect(onClose).toHaveBeenCalledTimes(1)

    // Press Escape
    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('renders nothing when isOpen is false', () => {
    const onClose = vi.fn()
    const { container } = render(<FormulasObservatoryModal isOpen={false} onClose={onClose} />)
    expect(container.firstChild).toBeNull()
  })

  it('shows Real World Chemistry sections and filters fuels as mixtures', async () => {
    const user = userEvent.setup()
    render(<FormulasObservatoryModal isOpen={true} onClose={vi.fn()} />)
    expect(screen.getByRole('heading', { name: /Real World Chemistry/i })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: /Everyday/i })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Section: Acids/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Section: Bases & Alkalis/i })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Section: Fuels & Energy/i }))
    expect(screen.getByRole('heading', { name: /Petrol \(Gasoline\)/i })).toBeVisible()
    expect(screen.getAllByText(/Mixture — no single formula/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/molar mass not applicable/i).length).toBeGreaterThan(0)
    expect(screen.queryByRole('heading', { name: /Table Salt/i })).not.toBeInTheDocument()
  })
})
