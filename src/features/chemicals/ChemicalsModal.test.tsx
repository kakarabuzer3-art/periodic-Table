import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ChemicalsModal } from './ChemicalsModal.tsx'

// Infinite scroll (v7.55.1): capture the sentinel observer so tests can
// fire it the way scrolling near the bottom would.
let ioCallback: ((entries: IntersectionObserverEntry[]) => void) | null = null
class MockIntersectionObserver {
  constructor(cb: (entries: IntersectionObserverEntry[]) => void) { ioCallback = cb }
  observe() {}
  unobserve() {}
  disconnect() {}
}
function mockIntersectionObserver() {
  const original = globalThis.IntersectionObserver
  globalThis.IntersectionObserver = MockIntersectionObserver as unknown as typeof IntersectionObserver
  return () => { globalThis.IntersectionObserver = original; ioCallback = null }
}
function scrollSentinelIntoView() {
  act(() => { ioCallback?.([{ isIntersecting: true } as IntersectionObserverEntry]) })
}

describe('Acids, Bases & Chemicals modal', () => {
  it('opens with three big option cards with counts and beginner meanings', () => {
    render(<ChemicalsModal isOpen onClose={() => {}} />)
    const dialog = screen.getByRole('dialog', { name: 'Acids, Bases & Chemicals' })
    expect(within(dialog).getByRole('heading', { name: /Acids, Bases & Chemicals/i })).toBeVisible()
    expect(within(dialog).getByRole('button', { name: /Acids, 122 items/i })).toBeVisible()
    expect(within(dialog).getByRole('button', { name: /Bases, 79 items/i })).toBeVisible()
    expect(within(dialog).getByRole('button', { name: /Chemicals, 198 items/i })).toBeVisible()
    expect(within(dialog).getAllByText(/Below 7 acidic/i).length).toBeGreaterThan(0)
    expect(within(dialog).getByText(/dissolves in water is called an alkali/i)).toBeVisible()
    expect(within(dialog).getByText(/Showing 24 of 122 in Acids \(122 in this section\)/i)).toBeVisible()
    expect(within(dialog).queryByRole('button', { name: /Show all/i })).not.toBeInTheDocument()
    expect(within(dialog).getByText(/Major known acids/i)).toBeVisible()
    expect(within(dialog).getByText(/thousands\s+of organic acids/i)).toBeVisible()
    expect(within(dialog).getByText(/Major known bases/i)).toBeVisible()
    expect(within(dialog).getByText(/thousands of organic bases/i)).toBeVisible()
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

  it('separate sections: default Acids only, Bases card shows only bases', async () => {
    const user = userEvent.setup()
    render(<ChemicalsModal isOpen onClose={() => {}} />)
    await user.click(screen.getByRole('button', { name: /Bases, 79 items/i }))
    expect(screen.getByText(/Sodium hydroxide/i)).toBeVisible()
    expect(screen.queryByText(/Hydrochloric acid/i)).not.toBeInTheDocument()
    expect(screen.getByText(/Showing 24 of 79 in Bases \(79 in this section\)/i)).toBeVisible()
    expect(screen.queryByText(/Hydrochloric acid/i)).not.toBeInTheDocument()
  })

  it('searches and opens detail page: petrol is honestly a mixture with no single formula', async () => {
    const user = userEvent.setup()
    render(<ChemicalsModal isOpen onClose={() => {}} />)
    await user.click(screen.getByRole('button', { name: /Chemicals, 198 items/i }))
    await user.type(screen.getByLabelText(/Search acids, bases and chemicals/i), 'gasoline')
    expect(screen.getByText(/Search results from all sections — showing 1 of 1/i)).toBeVisible()
    const card = screen.getByRole('button', { name: /Petrol \(gasoline\)/i })
    expect(within(card).getByText(/Mixture — no single formula/i)).toBeVisible()
    await user.click(card)
    expect(screen.getByRole('heading', { name: 'What it is' })).toBeVisible()
    expect(screen.getAllByText(/no single molar mass/i).length).toBeGreaterThan(0)
    expect(screen.getByRole('heading', { name: 'Example reaction' })).toBeVisible()
  })

  it('opens acid detail page with approximate pH and a reaction example', async () => {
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
    await user.click(screen.getByRole('button', { name: /Bases, 79 items/i }))
    await user.click(screen.getByRole('button', { name: 'Superbases' }))
    expect(screen.getByText(/DBU/i)).toBeVisible()
    expect(screen.queryByText(/Sodium hydroxide/i)).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Hydroxides' }))
    expect(screen.getByText(/Barium hydroxide/i)).toBeVisible()
  })

  it('filters chemicals by subgroup chips', async () => {
    const user = userEvent.setup()
    render(<ChemicalsModal isOpen onClose={() => {}} />)
    await user.click(screen.getByRole('button', { name: /Chemicals, 198 items/i }))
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

  it('detail shows composition, schematic 3D model, pH line and strength (glucose, HCl, NaOH)', async () => {
    const user = userEvent.setup()
    render(<ChemicalsModal isOpen onClose={() => {}} />)
    await user.click(screen.getByRole('button', { name: /Chemicals, 198 items/i }))
    let search = screen.getByLabelText(/Search acids, bases and chemicals/i)
    await user.type(search, 'glucose')
    await user.click(screen.getByRole('button', { name: /Glucose \(blood sugar\)/i }))
    expect(screen.getAllByText(/C · Carbon × 6/).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/H · Hydrogen × 12/).length).toBeGreaterThan(0)
    expect(screen.getByText(/40\.0% by mass/)).toBeVisible()
    expect(screen.getByText(/3D atom view — drag to rotate/i)).toBeVisible()
    expect(screen.getByRole('heading', { name: /In simple words/i })).toBeVisible()
    expect(screen.getByRole('heading', { name: /Read the formula/i })).toBeVisible()
    expect(screen.getByText(/6 Carbon atoms/i)).toBeVisible()
    expect(screen.getByText(/12 Hydrogen atoms/i)).toBeVisible()
    expect(screen.queryByRole('button', { name: /Zoom in 3D view/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Zoom out 3D view/i })).not.toBeInTheDocument()
    expect(screen.getAllByText(/Scroll\/pinch zoom · drag rotate/i).length).toBeGreaterThan(0)
    expect(screen.queryByText(/Drag ghumao/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/60–220%/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Reset 3D view/i })).not.toBeInTheDocument()
    // Motion off by default: Rotate button is not pressed until user taps it.
    const rotateBtn = screen.getByRole('button', { name: /Play auto-rotate/i })
    expect(rotateBtn).toHaveAttribute('aria-pressed', 'false')
    expect(rotateBtn).toHaveTextContent(/Rotate/i)
    expect(screen.getByText(/not the exact molecular structure/i)).toBeVisible()
    expect(screen.getByText(/No pH shown — pH belongs to a solution/i)).toBeVisible()
    expect(screen.getByLabelText(/Glucose \(blood sugar\) detail page/i)).toBeVisible()
    expect(screen.queryByLabelText(/Search acids/i)).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Back to list/i }))
    expect(screen.queryByLabelText(/Glucose.*detail page/i)).not.toBeInTheDocument()
    search = screen.getByLabelText(/Search acids/i)
    expect(search).toHaveValue('glucose')
    await user.click(screen.getByRole('button', { name: /Acids, 122 items/i }))
    search = screen.getByLabelText(/Search acids/i)
    await user.type(search, 'hydrochloric')
    const hclCard = screen.getByRole('button', { name: /Hydrochloric acid/i })
    expect(within(hclCard).getByText(/Strength: Strong/)).toBeVisible()
    await user.click(hclCard)
    expect(screen.getByText(/pH line — where it sits/i)).toBeVisible()
    expect(screen.getByText(/acid side \(left of 7\)/i)).toBeVisible()
    await user.keyboard('{Escape}')
    expect(screen.queryByLabelText(/Hydrochloric acid detail page/i)).not.toBeInTheDocument()
    search = screen.getByLabelText(/Search acids/i)
    expect(search).toHaveValue('hydrochloric')
    await user.click(screen.getByRole('button', { name: /Bases, 79 items/i }))
    search = screen.getByLabelText(/Search acids/i)
    await user.type(search, 'caustic soda')
    await user.click(screen.getByRole('button', { name: /Sodium hydroxide/i }))
    expect(screen.getByText(/base side \(right of 7\)/i)).toBeVisible()
  })

  it('petrol detail honestly has no composition and no pH', async () => {
    const user = userEvent.setup()
    render(<ChemicalsModal isOpen onClose={() => {}} />)
    await user.click(screen.getByRole('button', { name: /Chemicals, 198 items/i }))
    await user.type(screen.getByLabelText(/Search acids, bases and chemicals/i), 'gasoline')
    const card = screen.getByRole('button', { name: /Petrol \(gasoline\)/i })
    expect(within(card).getByText(/Strength: Not acid\/base/)).toBeVisible()
    await user.click(card)
    expect(screen.getByText(/no honest fixed composition/i)).toBeVisible()
    expect(screen.getByText(/No pH shown — pH belongs to a solution/i)).toBeVisible()
    expect(screen.getByText(/Inside petrol/i)).toBeVisible()
    expect(screen.getByText(/Octane \(example\)/i)).toBeVisible()
    expect(screen.getByText(/Why these parts\?/i)).toBeVisible()
    expect(screen.getAllByText(/100\+ different hydrocarbons/i).length).toBeGreaterThan(0)
    expect(screen.getByText(/octane rating/i)).toBeVisible()
    expect(screen.getByText(/What is petrol\?/i)).toBeVisible()
    expect(screen.getByText(/Why 3 pieces\?/i)).toBeVisible()
    // Order (Abuzer v7.56.1): controls directly under 3D, before chips/Why.
    const electronsBtn = screen.getByRole('button', { name: /Toggle electrons/i })
    const whyHeading = screen.getByText(/Why these parts\?/i)
    expect(electronsBtn.compareDocumentPosition(whyHeading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(screen.queryByRole('button', { name: /Zoom in 3D view/i })).not.toBeInTheDocument()
    const electrons = screen.getByRole('button', { name: /Toggle electrons/i })
    expect(electrons).toHaveTextContent(/Show electrons/i)
    await user.click(electrons)
    expect(electrons).toHaveTextContent(/Hide electrons/i)
    expect(screen.getByText(/shared pairs/i)).toBeVisible()
  })

  it('search is global: petrol found from Acids, badge shown, clear returns to Acids', async () => {
    const user = userEvent.setup()
    render(<ChemicalsModal isOpen onClose={() => {}} />)
    // Default section is Acids; petrol lives in Chemicals.
    await user.type(screen.getByLabelText(/Search acids, bases and chemicals/i), 'petrol')
    expect(screen.getByText(/Search results from all sections/i)).toBeVisible()
    const card = screen.getByRole('button', { name: /Petrol \(gasoline\) — view detail/i })
    expect(within(card).getByText('Chemicals')).toBeVisible()
    await user.click(card)
    expect(screen.getByText(/Inside petrol/i)).toBeVisible()
    await user.click(screen.getByRole('button', { name: /Back to list/i }))
    expect(screen.getByLabelText(/Search acids, bases and chemicals/i)).toHaveValue('petrol')
    await user.click(screen.getByRole('button', { name: /^Clear filters$/i }))
    expect(screen.getByText(/Showing 24 of 122 in Acids/i)).toBeVisible()
  })

  it('clears search/filters from the empty state and closes with Escape', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<ChemicalsModal isOpen onClose={onClose} />)
    await user.type(screen.getByLabelText(/Search acids, bases and chemicals/i), 'zzzznotreal')
    expect(screen.getByText(/No match in Acids, Bases or Chemicals/i)).toBeVisible()
    expect(screen.queryByRole('button', { name: /Try Bases/i })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Clear search and filters/i }))
    expect(screen.getByText(/Showing 24 of 122 in Acids/i)).toBeVisible()
    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalled()
  })
})

describe('performance paging + detail page mode', () => {
  it('renders only first 24 cards, scrolling auto-loads 24 more (no Load more button), filter resets paging', async () => {
    const restoreIO = mockIntersectionObserver()
    try {
      const user = userEvent.setup()
      render(<ChemicalsModal isOpen onClose={() => {}} />)
      expect(screen.getAllByRole('button', { name: /— view detail$/i })).toHaveLength(24)
      expect(screen.queryByRole('button', { name: /Load more/i })).not.toBeInTheDocument()
      expect(screen.getByText(/keep scrolling, more Acids load automatically/i)).toBeVisible()
      scrollSentinelIntoView()
      expect(screen.getAllByRole('button', { name: /— view detail$/i })).toHaveLength(48)
      await user.click(screen.getByRole('button', { name: /Bases, 79 items/i }))
      expect(screen.getAllByRole('button', { name: /— view detail$/i })).toHaveLength(24)
      expect(screen.getByText(/Showing 24 of 79 in Bases/i)).toBeVisible()
    } finally { restoreIO() }
  })

  it('without IntersectionObserver, scrolling near the bottom still auto-loads (fallback)', () => {
    render(<ChemicalsModal isOpen onClose={() => {}} />)
    expect(screen.getAllByRole('button', { name: /— view detail$/i })).toHaveLength(24)
    const scroller = screen.getByTestId('chemicals-scroll')
    Object.defineProperty(scroller, 'scrollHeight', { value: 5600, configurable: true })
    Object.defineProperty(scroller, 'clientHeight', { value: 800, configurable: true })
    Object.defineProperty(scroller, 'scrollTop', { value: 4500, configurable: true })
    fireEvent.scroll(scroller)
    expect(screen.getAllByRole('button', { name: /— view detail$/i })).toHaveLength(48)
  })

  it('detail page replaces grid, breadcrumb, prev/next, back preserves filter', async () => {
    const user = userEvent.setup()
    render(<ChemicalsModal isOpen onClose={() => {}} />)
    await user.click(screen.getByRole('button', { name: /Acids, 122 items/i }))
    await user.click(screen.getByRole('button', { name: /Hydrochloric acid — view detail/i }))
    const page = screen.getByLabelText(/Hydrochloric acid detail page/i)
    expect(within(page).getByRole('navigation', { name: /Breadcrumb/i })).toHaveTextContent(/Acids.*Inorganic.*Hydrochloric acid/i)
    expect(screen.queryByLabelText(/Search acids/i)).not.toBeInTheDocument()
    await user.click(within(page).getByRole('button', { name: /Next entry/i }))
    expect(screen.queryByLabelText(/Hydrochloric acid detail page/i)).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Previous entry/i }))
    expect(screen.getByLabelText(/Hydrochloric acid detail page/i)).toBeVisible()
    await user.click(screen.getByRole('button', { name: /Back to list/i }))
    expect(screen.getByText(/Showing 24 of 122 in Acids/i)).toBeVisible()
    expect(screen.getByRole('button', { name: /Hydrochloric acid — view detail/i })).toBeVisible()
  })

  it('glucose detail: no zoom buttons, wheel/keyboard/double-click zoom, bonds toggle, electrons shared panel', async () => {
    const user = userEvent.setup()
    render(<ChemicalsModal isOpen onClose={() => undefined} />)
    await user.click(screen.getByRole('button', { name: /Chemicals, 198 items/i }))
    await user.type(screen.getByLabelText(/Search acids/i), 'glucose')
    await user.click(screen.getByRole('button', { name: /Glucose \(blood sugar\) — view detail/i }))
    expect(screen.queryByRole('button', { name: /Zoom in 3D view/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Zoom out 3D view/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Reset zoom to 100 percent/i })).not.toBeInTheDocument()
    expect(screen.getAllByText(/Scroll\/pinch zoom · drag rotate/i).length).toBeGreaterThan(0)
    const canvas = screen.getByRole('img', { name: /Schematic 3D atom-count model of Glucose/i })
    fireEvent.wheel(canvas, { deltaY: -120 })
    fireEvent.wheel(canvas, { deltaY: 120 })
    canvas.focus()
    await user.keyboard('+')
    await user.keyboard('-')
    fireEvent.doubleClick(canvas)
    fireEvent.doubleClick(canvas)
    // Real photo opens a zoom lightbox with its own controls.
    await user.click(screen.getByRole('button', { name: /Zoom photo of Glucose/i }))
    expect(screen.getByRole('dialog', { name: /Photo of Glucose.*zoom view/i })).toBeVisible()
    expect(screen.queryByRole('button', { name: /Zoom in photo/i })).not.toBeInTheDocument()
    expect(screen.getByText(/Scroll or pinch to zoom · drag to move/i)).toBeVisible()
    fireEvent.doubleClick(screen.getAllByRole('img', { name: /Real-world photo of Glucose/i })[1]!)
    expect(screen.getByText(/Glucose \(blood sugar\) — 250%/i)).toBeVisible()
    await user.click(screen.getByRole('button', { name: /Close photo zoom/i }))
    expect(screen.queryByRole('dialog', { name: /zoom view/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Reset 3D view/i })).not.toBeInTheDocument()
    expect(screen.getByText(/Ball = atom/i)).toBeVisible()
    const rotate = screen.getByRole('button', { name: /Play auto-rotate/i })
    expect(rotate).toHaveAttribute('aria-pressed', 'false')
    await user.click(rotate)
    expect(screen.getByRole('button', { name: /Pause auto-rotate/i })).toHaveAttribute('aria-pressed', 'true')
    // Fullscreen button only where the browser supports element fullscreen (not iPhone Safari / jsdom).
    const bonds = screen.getByRole('button', { name: /Toggle bonds/i })
    expect(bonds).toHaveAttribute('aria-pressed', 'true')
    await user.click(bonds)
    expect(bonds).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByText(/Electrons — how many are shared/i)).toBeVisible()
    expect(screen.getAllByText(/24 shared pairs/i).length).toBeGreaterThan(0)
    // Clean default: no electron dots until Show electrons is pressed.
    const electrons = screen.getByRole('button', { name: /Toggle electrons/i })
    expect(electrons).toHaveAttribute('aria-pressed', 'false')
    expect(electrons).toHaveTextContent(/Show electrons/i)
    expect(screen.queryByText(/Yellow dot = electron/i)).not.toBeInTheDocument()
    // Legend + bond sentences in plain words.
    expect(screen.getAllByText(/single bond/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/double bond/i).length).toBeGreaterThan(0)
    expect(screen.getByRole('button', { name: /Carbon connects to 6 oxygen atoms with 7 single bonds\. Tap to highlight all 7/i })).toBeVisible()
    expect(screen.getByRole('button', { name: /Carbon connects to 7 hydrogen atoms with 7 single bonds\. Tap to highlight all 7/i })).toBeVisible()
    expect(screen.getByText(/Tap an atom or bond line to highlight/i)).toBeVisible()
    expect(screen.queryByText(/In fullscreen the bond lines below/i)).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Toggle electrons/i }).className).toContain('min-h-11')
    expect(screen.getByText(/pulls the shared pair toward itself/i)).toBeVisible()
    await user.click(electrons)
    expect(electrons).toHaveAttribute('aria-pressed', 'true')
    expect(electrons).toHaveTextContent(/Hide electrons/i)
    expect(screen.getByText(/Electrons of every atom/i)).toBeVisible()
    expect(screen.getByText(/Yellow dot = electron/i)).toBeVisible()
    expect(screen.getByText(/yellow pair on bond = shared pair/i)).toBeVisible()
    expect(screen.getByText(/yellow pair on atom = lone pair/i)).toBeVisible()
  })

  it('HCl detail: electronegativity panel says Cl pulls, δ− on Cl, H lone 0', async () => {
    const user = userEvent.setup()
    render(<ChemicalsModal isOpen onClose={() => undefined} />)
    await user.type(screen.getByLabelText(/Search acids/i), 'hydrochloric')
    await user.click(screen.getByRole('button', { name: /Hydrochloric acid — view detail/i }))
    expect(screen.getByText(/Electronegativity — who pulls/i)).toBeVisible()
    expect(screen.getByText(/Cl · Chlorine: 3\.16/i)).toBeVisible()
    expect(screen.getByText(/H · Hydrogen: 2\.20/i)).toBeVisible()
    expect(screen.getAllByText(/ΔEN 0\.96/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/polar covalent/i).length).toBeGreaterThan(0)
    expect(screen.getByText(/H δ\+ → Cl δ−/i)).toBeVisible()
    expect(screen.getAllByText(/In bonds \(each atom\)/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/Press Show electrons/i).length).toBeGreaterThan(0)
  })

  it('perchloric acid detail: Cl centre explanation, no zoom buttons', async () => {
    const user = userEvent.setup()
    render(<ChemicalsModal isOpen onClose={() => undefined} />)
    await user.type(screen.getByLabelText(/Search acids/i), 'perchloric')
    await user.click(screen.getByRole('button', { name: /Perchloric acid — view detail/i }))
    expect(screen.queryByText(/Drag ghumao/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/60–220%/i)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Zoom in 3D view/i })).not.toBeInTheDocument()
    expect(screen.getAllByText(/Cl is the centre and is bonded to every oxygen/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/no O–O bond/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/8 shared pairs/i).length).toBeGreaterThan(0)
    expect(screen.getByRole('button', { name: /Chlorine connects to 4 oxygen atoms with 3 double bonds and 1 single bond\. Tap to highlight all 4/i })).toBeVisible()
    expect(screen.getByText(/Oxygen pulls the shared pair toward itself/i)).toBeVisible()
    const scrollIntoView = vi.fn()
    Element.prototype.scrollIntoView = scrollIntoView
    const bondLine = screen.getByRole('button', { name: /Chlorine connects to 4 oxygen atoms with 3 double bonds and 1 single bond\. Tap to highlight all 4/i })
    await user.click(bondLine)
    expect(bondLine).toHaveAttribute('aria-pressed', 'true')
    expect(bondLine).toHaveTextContent(/Highlighted/i)
    expect(screen.getByText(/Highlighted in amber: Cl–O double bonds \(3\) and Cl–O single bond \(1\)/i)).toBeVisible()
    expect(scrollIntoView).toHaveBeenCalledWith(expect.objectContaining({ block: 'center' }))
    await user.click(bondLine)
    expect(bondLine).toHaveAttribute('aria-pressed', 'false')
    expect(screen.queryByText(/Highlighted in amber/i)).not.toBeInTheDocument()
    // Oxygen's 6 outer electrons explained: 2 in shared pairs + 4 lone.
    expect(screen.getByText(/Where are oxygen's 6 outer electrons/i)).toBeVisible()
    expect(screen.getByText(/2 \+ 4 = 6/i)).toBeVisible()
    expect(screen.getByText(/1 \+ 1 \+ 4 = 6/i)).toBeVisible()
    // Atom basics: Z, total electrons, outer electrons.
    expect(screen.getByText(/Atom basics/i)).toBeVisible()
    expect(screen.getByRole('button', { name: /Highlight Chlorine/i })).toHaveTextContent(/Z 17/)
    expect(screen.getByRole('button', { name: /Highlight Oxygen/i })).toHaveTextContent(/Z 8/)
    expect(screen.getAllByText(/Atomic number Z also equals/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/Z = total electrons/i).length).toBeGreaterThan(0)
    // English only on the detail page.
    expect(screen.queryByText(/Asaan alfaaz|Formula ko parho|kitne share|Peela dot/i)).not.toBeInTheDocument()
  })

  it('detail shows a real-world photo with credit, or an honest no-photo box', async () => {
    const user = userEvent.setup()
    render(<ChemicalsModal isOpen onClose={() => undefined} />)
    await user.type(screen.getByLabelText(/Search acids/i), 'hydrochloric')
    await user.click(screen.getByRole('button', { name: /Hydrochloric acid — view detail/i }))
    expect(screen.getByText(/How it looks in the real world/i)).toBeVisible()
    const img = document.querySelector('img')!
    expect(img).toHaveAttribute('src', expect.stringContaining('wikimedia.org'))
    expect(screen.getByRole('link', { name: /Source and licence/i })).toHaveAttribute(
      'href',
      expect.stringContaining('commons.wikimedia.org'),
    )
    expect(screen.getByText(/Wikimedia Commons/i)).toBeVisible()
    // Magic acid still has no verified photo: honest box, no fake image.
    await user.click(screen.getByRole('button', { name: /Back to list/i }))
    await user.clear(screen.getByLabelText(/Search acids/i))
    await user.type(screen.getByLabelText(/Search acids/i), 'magic acid')
    await user.click(screen.getByRole('button', { name: /Magic acid — view detail/i }))
    expect(screen.getAllByText(/No verified real photo yet/i).length).toBeGreaterThan(0)
    expect(document.querySelector('img')).toBeNull()
  })

  it('Learn button opens the 4 sections and example opens its entry', async () => {
    const user = userEvent.setup()
    render(<ChemicalsModal isOpen onClose={() => undefined} />)
    await user.click(screen.getByRole('button', { name: /Learn: acids, bases & chemicals/i }))
    expect(screen.getByRole('heading', { name: /Learn: acids, bases & chemicals/i })).toBeVisible()
    expect(screen.getByText(/Showing 4 of 4 sections/i)).toBeVisible()
    expect(screen.queryByText(/What is an atom/i)).not.toBeInTheDocument()
    await user.type(screen.getByLabelText(/Search Learn sections/i), 'pH')
    expect(screen.getByText(/10 times/i)).toBeVisible()
    await user.click(screen.getByRole('button', { name: /Open Acetic acid/i }))
    expect(screen.getByRole('heading', { name: /Acetic acid/i })).toBeVisible()
    // Back returns to the Learn section it came from, not a wiped list.
    await user.click(screen.getByRole('button', { name: /Back to list/i }))
    expect(screen.getByRole('heading', { name: /Learn: acids, bases & chemicals/i })).toBeVisible()
  })

  it('RbOH ionic model explains dashed line, moved electron and oxygen lone pairs', async () => {
    const user = userEvent.setup()
    render(<ChemicalsModal isOpen onClose={() => undefined} />)
    await user.click(screen.getByRole('button', { name: /Bases, 79 items/i }))
    await user.type(screen.getByLabelText(/Search acids/i), 'rubidium hydroxide')
    await user.click(screen.getByRole('button', { name: /Rubidium hydroxide — view detail/i }))
    expect(screen.getByText(/The story in one line/i)).toBeVisible()
    expect(screen.getAllByText(/gives 1 electron to oxygen/i).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/dashed line is the attraction/i).length).toBeGreaterThan(0)
    expect(screen.getByText(/Oxygen started with 6 outer electrons and receives 1/i)).toBeVisible()
    expect(screen.getByText(/3 lone pairs around it plus the O–H shared pair/i)).toBeVisible()
    expect(screen.getByText(/dashed = ionic attraction/i)).toBeVisible()
    expect(screen.getByText(/No δ\+ \/ δ− here/i)).toBeVisible()
    await user.click(screen.getByRole('button', { name: /Toggle electrons/i }))
    expect(screen.getByText(/yellow dot \+ arrow = 1 electron moved Rb → O/i)).toBeVisible()
    expect(screen.getByText(/yellow pair on atom = lone pair/i)).toBeVisible()
  })

  it('header collapses on scroll down to a slim tabs+search bar, returns on scroll up/top', () => {
    // Advance the clock past the 450ms anti-dance window on every read.
    let clock = 0
    vi.spyOn(performance, 'now').mockImplementation(() => (clock += 1000))
    render(<ChemicalsModal isOpen onClose={() => {}} />)
    const header = screen.getByTestId('chemicals-header')
    const toolbar = screen.getByTestId('chemicals-toolbar')
    const scroller = screen.getByTestId('chemicals-scroll')
    expect(header).toHaveAttribute('data-collapsed', 'false')
    expect(toolbar).toHaveAttribute('data-collapsed', 'false')
    // Scroll down past the big intro: title description + group chips hide,
    // slim section tabs appear next to search so cards get the screen.
    Object.defineProperty(scroller, 'scrollTop', { value: 900, configurable: true })
    fireEvent.scroll(scroller)
    expect(header).toHaveAttribute('data-collapsed', 'true')
    expect(toolbar).toHaveAttribute('data-collapsed', 'true')
    expect(screen.getByRole('button', { name: 'Bases section' })).toBeInTheDocument()
    expect(screen.getByLabelText(/Search acids, bases and chemicals/i)).toBeInTheDocument()
    // A small scroll up does not flap it open; a clear scroll up does.
    Object.defineProperty(scroller, 'scrollTop', { value: 880, configurable: true })
    fireEvent.scroll(scroller)
    expect(header).toHaveAttribute('data-collapsed', 'true')
    Object.defineProperty(scroller, 'scrollTop', { value: 700, configurable: true })
    fireEvent.scroll(scroller)
    expect(header).toHaveAttribute('data-collapsed', 'false')
    // Collapse again, then jumping to the top always expands.
    Object.defineProperty(scroller, 'scrollTop', { value: 1200, configurable: true })
    fireEvent.scroll(scroller)
    expect(header).toHaveAttribute('data-collapsed', 'true')
    Object.defineProperty(scroller, 'scrollTop', { value: 0, configurable: true })
    fireEvent.scroll(scroller)
    expect(header).toHaveAttribute('data-collapsed', 'false')
    vi.restoreAllMocks()
  })

  it('acids auto-scroll to the end, then both other sections offer switch cards', async () => {
    const restoreIO = mockIntersectionObserver()
    try {
      const user = userEvent.setup()
      render(<ChemicalsModal isOpen onClose={() => {}} />)
      expect(screen.queryByText(/Sodium hydroxide/i)).not.toBeInTheDocument()
      for (let i = 0; i < 5; i++) scrollSentinelIntoView()
      expect(screen.getAllByRole('button', { name: /— view detail$/i })).toHaveLength(122)
      expect(screen.getByText(/Acids finished — you have seen all 122 acids/i)).toBeVisible()
      expect(screen.getByText(/Which section do you want to see now/i)).toBeVisible()
      expect(screen.getByRole('button', { name: /Switch to Bases section \(79 entries\)/i })).toBeVisible()
      expect(screen.getByRole('button', { name: /Switch to Chemicals section \(198 entries\)/i })).toBeVisible()
      await user.click(screen.getByRole('button', { name: /Switch to Bases section \(79 entries\)/i }))
      expect(screen.getByText(/Showing 24 of 79 in Bases/i)).toBeVisible()
      expect(screen.getByText(/Sodium hydroxide/i)).toBeVisible()
      expect(screen.queryByText(/Hydrochloric acid/i)).not.toBeInTheDocument()
    } finally { restoreIO() }
  })

  it('search shows all matches with no switch cards at the end', async () => {
    const user = userEvent.setup()
    render(<ChemicalsModal isOpen onClose={() => {}} />)
    await user.type(screen.getByLabelText(/Search acids, bases and chemicals/i), 'hydrochloric')
    expect(screen.getByText(/End of search results/i)).toBeVisible()
    expect(screen.queryByRole('button', { name: /Switch to/i })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Clear search and filters/i })).toBeVisible()
  })

  it('chemicals auto-scroll to the end, then Acids and Bases switch cards show', async () => {
    const restoreIO = mockIntersectionObserver()
    try {
      const user = userEvent.setup()
      render(<ChemicalsModal isOpen onClose={() => {}} />)
      await user.click(screen.getByRole('button', { name: /Chemicals, 198 items/i }))
      for (let i = 0; i < 8; i++) scrollSentinelIntoView()
      expect(screen.getAllByRole('button', { name: /— view detail$/i })).toHaveLength(198)
      expect(screen.getByText(/Chemicals finished — you have seen all 198 chemicals/i)).toBeVisible()
      expect(screen.getByRole('button', { name: /Switch to Acids section \(122 entries\)/i })).toBeVisible()
      expect(screen.getByRole('button', { name: /Switch to Bases section \(79 entries\)/i })).toBeVisible()
    } finally { restoreIO() }
  })

  it('cards are clean; pick/drop settings live only in View Detail (v7.57.6)', async () => {
    const user = userEvent.setup()
    render(<ChemicalsModal isOpen onClose={() => {}} />)
    await user.type(screen.getByLabelText(/Search acids, bases and chemicals/i), 'hydrochloric')
    // Card: no Send to Lab, no Lab labels, not draggable.
    expect(screen.queryByRole('link', { name: /Send Hydrochloric acid to Chemistry Lab/i })).toBeNull()
    expect(screen.queryByText(/Lab ready/i)).toBeNull()
    expect(screen.queryByText(/Lab reaction not built yet/i)).toBeNull()
    const cardButton = screen.getByRole('button', { name: /Hydrochloric acid — view detail/i })
    expect(cardButton.closest('article')).not.toHaveAttribute('draggable')
    // Detail: Quantum-style settings — state, amount+unit, concentration, chip, send.
    await user.click(cardButton)
    const page = screen.getByLabelText(/Hydrochloric acid detail page/i)
    expect(within(page).getByText(/Pick \/ drop into Chemistry Lab/i)).toBeVisible()
    expect(within(page).getByText(/Lab ready · liquid/i)).toBeVisible()
    const amount = within(page).getByLabelText(/Hydrochloric acid amount for Lab/i)
    expect(amount).toHaveValue(25)
    expect(within(page).getByLabelText(/Hydrochloric acid concentration for Lab/i)).toHaveValue('0.1')
    const send = within(page).getByRole('link', { name: /Send Hydrochloric acid to Chemistry Lab/i })
    expect(send).toHaveAttribute('href', 'https://chemistry-beaker-lab.vercel.app/?fresh=1&chemical=hydrochloric-acid&amount=25&conc=0.1')
    // Changing amount + concentration updates chip and link together.
    await user.clear(amount)
    await user.type(amount, '50')
    await user.selectOptions(within(page).getByLabelText(/Hydrochloric acid concentration for Lab/i), '1')
    expect(send).toHaveAttribute('href', 'https://chemistry-beaker-lab.vercel.app/?fresh=1&chemical=hydrochloric-acid&amount=50&conc=1')
    expect(within(page).getByLabelText(/Drag specimen: Hydrochloric acid, 50 mL, 1 M, liquid/i)).toBeVisible()
  })

  it('unsupported detail shows honest label, no invented amount settings (v7.57.6)', async () => {
    const user = userEvent.setup()
    render(<ChemicalsModal isOpen onClose={() => {}} />)
    await user.type(screen.getByLabelText(/Search acids, bases and chemicals/i), 'sulfuric acid')
    expect(screen.queryByRole('link', { name: /Send Sulfuric acid to Chemistry Lab/i })).toBeNull()
    await user.click(screen.getByRole('button', { name: /^Sulfuric acid — view detail$/i }))
    const page = screen.getByLabelText(/Sulfuric acid detail page/i)
    expect(within(page).getByText(/Lab reaction not built yet/i)).toBeVisible()
    expect(within(page).queryByLabelText(/Sulfuric acid amount for Lab/i)).toBeNull()
    expect(within(page).getByRole('link', { name: /Send Sulfuric acid to Chemistry Lab/i })).toHaveAttribute(
      'href',
      'https://chemistry-beaker-lab.vercel.app/?fresh=1&chemical=sulfuric-acid',
    )
  })
})
