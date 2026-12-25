import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import App from './App.tsx'
import { elements } from './data/index.ts'
import { APP_VERSION } from './lib/appVersion.ts'

function mockMedia({ wide, small }: { wide: boolean; small: boolean }) {
  window.matchMedia = ((query: string) => ({
    matches: query.includes('min-width: 1280px') ? wide : query.includes('max-width: 767px') ? small : false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia
}

const tiles = (c: HTMLElement) => Array.from(c.querySelectorAll<HTMLButtonElement>('button[data-z]'))
const dimmed = (c: HTMLElement) => c.querySelectorAll('.tile[data-dimmed="true"]').length
const tile = (name: string) => screen.getByRole('button', { name: new RegExp(`^\\d+ [A-Z][a-z]? ${name} `) })
const details = () => within(screen.getByRole('complementary', { name: 'Element details' }))

beforeEach(() => {
  localStorage.clear()
  history.replaceState(null, '', '/')
  mockMedia({ wide: true, small: false })
})
afterEach(() => {
  localStorage.clear()
  history.replaceState(null, '', '/')
})

describe('footer version (v7.51.0)', () => {
  it('shows the app version small in the footer', () => {
    render(<App />)
    expect(screen.getByText(`v${APP_VERSION}`)).toBeInTheDocument()
  })

  it('Study card lesson count matches the 22 lessons (v7.53.1 stale-count fix)', () => {
    render(<App />)
    expect(screen.getByText(/22 simple lessons/)).toBeInTheDocument()
    expect(screen.queryByText(/17 simple lessons/)).not.toBeInTheDocument()
  })
})

describe('colour modes', () => {
  const pickMode = async (user: ReturnType<typeof userEvent.setup>, name: string) =>
    user.selectOptions(screen.getByLabelText('Colour the table by'), name)

  it('starts on element families and explains each mode before showing it', async () => {
    const user = userEvent.setup()
    render(<App />)
    expect(screen.getByLabelText('Colour the table by')).toHaveValue('family')
    expect(screen.getByText(/grouped by how they behave chemically/)).toBeInTheDocument()
    await pickMode(user, 'Melting point')
    expect(screen.getByText(/temperature at which the solid element melts/)).toBeInTheDocument()
  })

  it('prints each value on the tile and keeps the accessible name starting with the visible text', async () => {
    const user = userEvent.setup()
    const { container } = render(<App />)
    await pickMode(user, 'Melting point')
    expect(tiles(container)).toHaveLength(118)
    const fe = container.querySelector<HTMLButtonElement>('button[data-z="26"]')!
    expect(fe.textContent).toContain('1811')
    expect(fe).toHaveAccessibleName(/^26 Fe Iron 1811, Iron, Melting point 1811 K, Transition metals/)
    // Voice-control users say what they see: the visible text is the start of the accessible name.
    // The accessible name is built from the visible text, so it starts with exactly what is on screen (WCAG 2.5.3).
    const visible = [...fe.querySelectorAll(':scope > span:not(.sr-only):not([aria-hidden])')].map((n) => n.textContent).join(' ').replace(/\s+/g, ' ').trim()
    expect(visible).toBe('26 Fe Iron 1811')
    expect(fe).toHaveAccessibleName(new RegExp(`^${visible}`))
  })

  it('draws missing values as "no value" and never as zero', async () => {
    const user = userEvent.setup()
    const { container } = render(<App />)
    await pickMode(user, 'Electronegativity')
    const he = container.querySelector<HTMLButtonElement>('button[data-z="2"]')!
    expect(he).toHaveAttribute('data-nodata', 'true')
    expect(he).not.toHaveAttribute('data-heat')
    expect(he.textContent).toContain('\u2014')
    expect(he).toHaveAccessibleName(/Electronegativity: not in dataset/)
    expect(he.textContent).not.toMatch(/\b0\b/)
  })

  it('marks estimated values with an asterisk and explains the asterisk in the key', async () => {
    const user = userEvent.setup()
    const { container } = render(<App />)
    await pickMode(user, 'Density')
    const rf = container.querySelector<HTMLButtonElement>('button[data-z="104"]')!
    expect(rf.textContent).toContain('*')
    expect(rf).toHaveAttribute('data-predicted', 'true')
    expect(rf).toHaveAccessibleName(/estimated or calculated/)
    const key = screen.getByRole('group', { name: 'Key: Density' })
    expect(within(key).getByText(/estimated, calculated or predicted, not measured/)).toBeInTheDocument()
    expect(within(key).getByText('No value')).toBeInTheDocument()
  })

  it('uses a glyph as well as colour for class modes, and lists every class in the key', async () => {
    const user = userEvent.setup()
    const { container } = render(<App />)
    await pickMode(user, 'Physical state at room temperature')
    const hg = container.querySelector<HTMLButtonElement>('button[data-z="80"]')!
    expect(hg.querySelector('.tile-glyph')).not.toBeNull()
    expect(hg).toHaveAccessibleName(/Liquid/)
    const key = screen.getByRole('group', { name: 'Key: Physical state at room temperature' })
    expect(within(key).getAllByRole('listitem').map((li) => li.textContent)).toEqual([
      expect.stringMatching(/^\S*Solid/),
      expect.stringMatching(/^\S*Liquid/),
      expect.stringMatching(/^\S*Gas/),
    ])
  })

  it('swaps the category filter for the mode key, and brings it back when you return to families', async () => {
    const user = userEvent.setup()
    render(<App />)
    expect(screen.getByRole('group', { name: 'Filter by element category' })).toBeInTheDocument()
    await pickMode(user, 'Natural and synthetic')
    expect(screen.queryByRole('group', { name: 'Filter by element category' })).toBeNull()
    expect(screen.getByRole('group', { name: 'Key: Natural and synthetic' })).toBeInTheDocument()
    await pickMode(user, 'Element families')
    expect(within(screen.getByRole('group', { name: 'Filter by element category' })).getAllByRole('button')).toHaveLength(10)
  })

  it('keeps search and filters working in every mode, and tells you when a category filter is hidden', async () => {
    const user = userEvent.setup()
    const { container } = render(<App />)
    await user.click(within(screen.getByRole('group', { name: 'Filter by element category' })).getByRole('button', { name: /Halogens/ }))
    await pickMode(user, 'First ionization energy')
    expect(dimmed(container)).toBe(112) // 6 halogens stay lit
    expect(screen.getByText(/A category filter is on/)).toBeInTheDocument()
    await user.type(screen.getByLabelText(/Search elements/), 'chlorine')
    expect(dimmed(container)).toBe(117)
  })

  it('shows the mode reading in the list view too', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'List' }))
    await pickMode(user, 'Boiling point')
    const list = screen.getByRole('list', { name: 'Elements' })
    const oxygen = within(list).getByRole('button', { name: /Oxygen/ })
    expect(oxygen).toHaveTextContent(/Boiling point 90\.19 K/) // exact reading under the name
    expect(oxygen).toHaveTextContent(/90\.2$/) // compact tag at the right
  })
})

describe('periodic table view', () => {
  it('renders all 118 elements and the 10 category filters', () => {
    const { container } = render(<App />)
    expect(tiles(container)).toHaveLength(118)
    const legend = screen.getByRole('group', { name: 'Filter by element category' })
    expect(within(legend).getAllByRole('button')).toHaveLength(10)
    expect(dimmed(container)).toBe(0)
  })

  it('puts exactly one tile in the tab order (roving tabindex)', () => {
    const { container } = render(<App />)
    expect(tiles(container).filter((t) => t.tabIndex === 0)).toHaveLength(1)
  })

  it('shows details for the clicked element', async () => {
    const user = userEvent.setup()
    render(<App />)
    expect(details().getByText('Select an element')).toBeInTheDocument()
    await user.click(tile('Iron'))
    expect(details().getByRole('heading', { name: 'Iron' })).toBeInTheDocument()

    // View Full Detail: same detail sections as the side panel, portaled to
    // body so the selected tile highlight cannot paint over it.
    await user.click(screen.getByRole('button', { name: /View Full Detail for Iron/i }))
    const full = (await screen.findByLabelText(/Full-Screen Observatory for Iron/i)) as HTMLElement
    expect(full.parentElement).toBe(document.body)
    for (const heading of ['Identity', 'Atomic structure', 'Isotopes', 'Physical properties', 'Chemical properties', 'Safety and handling']) {
      expect(within(full).getByRole('heading', { name: heading })).toBeInTheDocument()
    }
    // Jump buttons must point at real section ids inside the full view.
    expect(full.querySelector('#fs-sec-isotopes')).not.toBeNull()
    expect(full.querySelector('#fs-sec-identity')).not.toBeNull()
    await user.click(within(full).getByRole('button', { name: /Close Full View for Iron/i }))
    expect(screen.queryByLabelText(/Full-Screen Observatory for Iron/i)).not.toBeInTheDocument()
    expect(details().getByText('2, 8, 14, 2')).toBeInTheDocument()
    expect(details().getByText('[Ar] 3d6 4s2')).toBeInTheDocument()
    expect(details().queryByText(/Limited data/)).not.toBeInTheDocument()
    await user.click(details().getByRole('button', { name: 'Back to table' }))
    expect(details().getByText('Select an element')).toBeInTheDocument()
  })

  it('labels the heaviest elements as predicted and limited', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(tile('Oganesson'))
    expect(details().getByText(/Limited data/)).toBeInTheDocument()
    expect(details().getAllByText('Predicted').length).toBeGreaterThan(2)
    expect(details().getByText('[294]')).toBeInTheDocument()
  })

  it('says so when a value is missing instead of inventing one', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(tile('Iron'))
    expect(details().getAllByText('Not in dataset').length).toBeGreaterThan(0) // ancient element: namedBy honestly missing
    expect(details().queryByText(/Isotopes of vanadium/)).not.toBeInTheDocument()
  })

  it('moves focus with the arrow keys', async () => {
    const user = userEvent.setup()
    render(<App />)
    tile('Hydrogen').focus()
    await user.keyboard('{ArrowRight}')
    expect(tile('Helium')).toHaveFocus()
    await user.keyboard('{ArrowLeft}{ArrowDown}')
    expect(tile('Lithium')).toHaveFocus()
  })
})

describe('search', () => {
  it('finds by name and selects the top hit on Enter', async () => {
    const user = userEvent.setup()
    const { container } = render(<App />)
    await user.type(screen.getByRole('searchbox'), 'gold')
    expect(dimmed(container)).toBe(117)
    expect(screen.getByRole('status')).toHaveTextContent('1 of 118 elements match')
    await user.keyboard('{Enter}')
    expect(details().getByRole('heading', { name: 'Gold' })).toBeInTheDocument()
  })

  it('finds by symbol and by atomic number', async () => {
    const user = userEvent.setup()
    const { container } = render(<App />)
    const box = screen.getByRole('searchbox')
    await user.type(box, 'Fe')
    expect(tile('Iron')).toHaveAttribute('data-dimmed', 'false')
    expect(dimmed(container)).toBe(116) // Fe and Fm (Fermium) match
    await user.clear(box)
    await user.type(box, '79')
    expect(tile('Gold')).toHaveAttribute('data-dimmed', 'false')
    expect(dimmed(container)).toBe(117)
  })

  it('does not open an element that the other filters have hidden', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: /^Halogens/ }))
    await user.type(screen.getByRole('searchbox'), 'oganesson{Enter}') // a noble gas: 0 matches with Halogens on
    expect(screen.getByRole('status')).toHaveTextContent('0 of 118 elements match')
    expect(details().getByText('Select an element')).toBeInTheDocument()
  })

  it('clears with Escape', async () => {
    const user = userEvent.setup()
    const { container } = render(<App />)
    await user.type(screen.getByRole('searchbox'), 'xyz')
    expect(dimmed(container)).toBe(118)
    await user.keyboard('{Escape}')
    expect(dimmed(container)).toBe(0)
  })
})

describe('filters', () => {
  it('filters by category and resets', async () => {
    const user = userEvent.setup()
    const { container } = render(<App />)
    const reset = screen.getByRole('button', { name: 'Reset filters' })
    expect(reset).toBeDisabled()
    await user.click(screen.getByRole('button', { name: /^Halogens/ }))
    expect(screen.getByRole('button', { name: /^Halogens/ })).toHaveAttribute('aria-pressed', 'true')
    expect(dimmed(container)).toBe(112)
    expect(screen.getByRole('status')).toHaveTextContent('6 of 118 elements match')
    await user.click(screen.getByRole('button', { name: /^Noble gases/ }))
    expect(dimmed(container)).toBe(105) // 13 match
    await user.click(reset)
    expect(dimmed(container)).toBe(0)
  })

  it('filters by period, group and block', async () => {
    const user = userEvent.setup()
    const { container } = render(<App />)
    await user.selectOptions(screen.getByLabelText('Period'), '7')
    expect(dimmed(container)).toBe(118 - 32)
    await user.selectOptions(screen.getByLabelText('Period'), '')
    await user.selectOptions(screen.getByLabelText('Block'), 'f')
    expect(dimmed(container)).toBe(118 - 28)
    await user.selectOptions(screen.getByLabelText('Block'), '')
    await user.selectOptions(screen.getByLabelText('Group'), '18')
    expect(dimmed(container)).toBe(118 - 7)
  })

  it('filters by physical state at 298.15 K and combines with the other filters', async () => {
    const user = userEvent.setup()
    const { container } = render(<App />)
    const state = screen.getByLabelText('State')
    const count = (p: string) => elements.filter((e) => e.phase === p).length
    expect(count('Gas')).toBe(11)
    expect(count('Liquid')).toBe(3) // bromine, mercury and (predicted) copernicium
    await user.selectOptions(state, 'Gas')
    expect(dimmed(container)).toBe(118 - 11)
    await user.selectOptions(state, 'Liquid')
    expect(dimmed(container)).toBe(118 - 3)
    expect(screen.getByRole('status')).toHaveTextContent('3 of 118 elements match')
    expect(screen.getByRole('status')).toHaveTextContent('1 predicted') // copernicium
    expect(screen.getByRole('status')).toHaveTextContent('None is a verified measurement')
    await user.selectOptions(state, 'Gas')
    expect(screen.getByRole('status')).not.toHaveTextContent('predicted')
    expect(screen.getByRole('status')).toHaveTextContent('11 unverified (community data)')
    await user.selectOptions(state, 'Solid')
    expect(dimmed(container)).toBe(118 - count('Solid'))
    // Francium, astatine and the solid-state predictions for fermium onwards are matched but flagged.
    expect(screen.getByRole('status')).toHaveTextContent('2 estimated')
    expect(screen.getByRole('status')).toHaveTextContent('18 predicted')
    await user.selectOptions(screen.getByLabelText('Group'), '17') // halogens: F, Cl gas; Br liquid; I, At, Ts solid
    expect(dimmed(container)).toBe(118 - elements.filter((e) => e.group === 17 && e.phase === 'Solid').length)
    await user.click(screen.getByRole('button', { name: 'Reset filters' }))
    expect(state).toHaveValue('')
    expect(dimmed(container)).toBe(0)
  })
})

describe('list view', () => {
  it('lists every element and respects filters', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'List' }))
    const list = screen.getByRole('list', { name: 'Elements' })
    expect(within(list).getAllByRole('listitem')).toHaveLength(118)
    await user.click(screen.getByRole('button', { name: /^Halogens/ }))
    expect(within(screen.getByRole('list', { name: 'Elements' })).getAllByRole('listitem')).toHaveLength(6)
    await user.click(screen.getByRole('button', { name: 'Reset filters' }))
    await user.type(screen.getByRole('searchbox'), 'ium')
    expect(within(screen.getByRole('list', { name: 'Elements' })).getAllByRole('listitem').length).toBeGreaterThan(30)
    await user.type(screen.getByRole('searchbox'), 'zzz')
    expect(screen.getByText(/No elements match/)).toBeInTheDocument()
  })

  it('defaults to list view on small screens', () => {
    mockMedia({ wide: false, small: true })
    render(<App />)
    expect(screen.getByRole('list', { name: 'Elements' })).toBeInTheDocument()
  })
})

describe('selection, URL and layout', () => {
  it('reads the selected element from the URL hash, and Back walks back through history before clearing the URL', async () => {
    history.replaceState(null, '', '/#element=Cu')
    const user = userEvent.setup()
    render(<App />)
    expect(details().getByRole('heading', { name: 'Copper' })).toBeInTheDocument()
    await user.click(tile('Hydrogen'))
    expect(window.location.hash).toBe('#element=H')
    await user.click(details().getByRole('button', { name: 'Back to table' }))
    // Hydrogen was pushed on top of the pasted Copper link, so Back returns to Copper first.
    await waitFor(() => expect(window.location.hash).toBe('#element=Cu'))
    expect(details().getByRole('heading', { name: 'Copper' })).toBeInTheDocument()
    // Copper was reached by a pasted link: Back clears the URL instead of leaving the site.
    await user.click(details().getByRole('button', { name: 'Back to table' }))
    expect(window.location.hash).toBe('')
    expect(details().queryByRole('heading', { name: 'Copper' })).not.toBeInTheDocument()
  })

  it('opens a modal sheet instead of a docked panel on narrower screens', async () => {
    mockMedia({ wide: false, small: false })
    const user = userEvent.setup()
    const { container } = render(<App />)
    expect(container.querySelector('dialog[open]')).toBeNull()
    await user.click(tile('Carbon'))
    const dialog = container.querySelector('dialog')!
    expect(dialog).toHaveAttribute('open')
    expect(within(dialog).getByRole('heading', { name: 'Carbon' })).toBeInTheDocument()
  })
})


describe('single screen', () => {
  it('is only the periodic table: no Start Learning, Learn Chemistry or Practice destinations', () => {
    render(<App />)
    expect(screen.queryByRole('navigation', { name: 'Main' })).not.toBeInTheDocument()
    for (const name of ['Start Learning', 'Learn Chemistry', 'Practice & Test']) expect(screen.queryByRole('button', { name })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Periodic Table of the Elements' })).toBeInTheDocument()
    expect(screen.queryByRole('searchbox', { name: 'Search the glossary' })).not.toBeInTheDocument()
  })

  it('ignores old destination links and still opens an element from the URL', () => {
    history.replaceState(null, '', '/#learn')
    const { container } = render(<App />)
    expect(tiles(container)).toHaveLength(118)
  })
})

describe('glossary', () => {
  it('explains the new weight notation from inside the inspector', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(tile('Lithium'))
    await user.click(details().getByRole('button', { name: 'atomic weight interval' }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('heading', { name: 'Atomic weight interval' })).toBeInTheDocument()
    expect(dialog).toHaveTextContent(/natural variation/)
  })

  it('explains a term from the element panel in a dialog, with related terms', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(tile('Iron'))
    await user.click(details().getAllByRole('button', { name: 'Atomic number' })[0]!)
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('heading', { name: 'Atomic number' })).toBeInTheDocument()
    expect(dialog).toHaveTextContent('The number of protons in an atom')
    await user.click(within(dialog).getByRole('button', { name: 'Proton' }))
    expect(within(screen.getByRole('dialog')).getByRole('heading', { name: 'Proton' })).toBeInTheDocument()
  })
})

describe('isotope explorer', () => {
  it('computes neutrons from the CHOSEN isotope, never from the element alone', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(tile('Iron'))
    const group = await within(screen.getByRole('complementary', { name: 'Element details' })).findByRole('group', { name: 'Isotopes of Iron' })
    expect(within(details().getByRole('heading', { name: 'Iron-56' }).closest('div')!).getByText('30')).toBeInTheDocument()
    await user.click(within(group).getByRole('button', { name: /^Iron-54,/ }))
    const card = details().getByRole('heading', { name: 'Iron-54' }).closest('div')!
    expect(within(card).getByText('28')).toBeInTheDocument()
    expect(card).toHaveTextContent('54 \u2212 26')
    expect(card).toHaveTextContent('5.845 %')
    expect(card).not.toHaveTextContent(/e-\d/) // no scientific notation in uncertainties
    await user.click(within(group).getByRole('button', { name: /^Iron-55,/ }))
    expect(details().getByRole('heading', { name: 'Iron-55' }).closest('div')).toHaveTextContent(/radioactive/i)
    expect(details().getByRole('heading', { name: 'Iron-55' }).closest('div')).toHaveTextContent('electron capture')
  })

  it('shows how the standard atomic weight comes from the isotopes', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(tile('Iron'))
    await details().findByRole('group', { name: 'Isotopes of Iron' })
    expect(details().getByText(/abundances above give/).textContent).toMatch(/55\.84\d+ u.*55\.845 u/)
  })

  it('explains why lithium differs, and why Tc has no standard weight', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(tile('Lithium'))
    await details().findByRole('group', { name: 'Isotopes of Lithium' })
    expect(details().getByText(/CIAAW publishes the interval/)).toBeInTheDocument()
    expect(details().getByText(/lies inside that interval/)).toBeInTheDocument()
    await user.click(tile('Technetium'))
    await details().findByRole('group', { name: 'Isotopes of Technetium' })
    expect(details().getByText(/no characteristic natural mixture of isotopes/)).toBeInTheDocument()
    expect(details().getAllByText(/every known isotope is radioactive|All isotopes of this element are radioactive/).length).toBeGreaterThanOrEqual(2) // isotope row and safety note
  })

  it('handles bismuth honestly: no strictly stable isotope, yet effectively stable', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(tile('Bismuth'))
    await details().findByRole('group', { name: 'Isotopes of Bismuth' })
    expect(details().getByText(/Strictly, bismuth has no stable isotope/)).toBeInTheDocument()
    expect(details().getByText(/negligible in practice/)).toBeInTheDocument()
    expect(details().queryByText(/must only be handled by trained people/)).not.toBeInTheDocument() // no alarmist radiation warning
  })

  it('does not call particle-unbound nuclides stable', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(tile('Lithium'))
    const group = await details().findByRole('group', { name: 'Isotopes of Lithium' })
    await user.click(within(group).getByRole('button', { name: /^Lithium-12,/ }))
    const card = details().getByRole('heading', { name: 'Lithium-12' }).closest('div')!
    expect(card).toHaveTextContent('Not established')
    expect(card).not.toHaveTextContent('Stable (no decay')
  })
})

describe('atomic weight and provenance in the inspector', () => {
  it('shows an interval with its conventional value, and an uncertainty for the others', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(tile('Hydrogen'))
    expect(details().getAllByText('[1.00784, 1.00811] u').length).toBeGreaterThanOrEqual(1)
    expect(details().getAllByText(/1\.008 u/).length).toBeGreaterThan(0) // the conventional value
    await user.click(tile('Zirconium'))
    expect(details().getAllByText(/91\.222 u/).length).toBeGreaterThan(0) // CIAAW 2024 revision of 91.224
    expect(details().queryAllByText(/91\.224/)).toHaveLength(0)
  })

  it('lists a source, a confidence and the reuse terms for every property, as separate things', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(tile('Iron'))
    const box = details().getByText(/Sources and reuse terms for Iron/).closest('details')!
    const items = within(box).getAllByRole('listitem')
    expect(items).toHaveLength(21)
    const weight = items[0]!
    expect(weight).toHaveTextContent('Atomic weight')
    expect(weight).toHaveTextContent('Critically evaluated') // confidence
    expect(weight).toHaveTextContent('CIAAW Standard Atomic Weights 2024') // source
    expect(weight).toHaveTextContent('Reuse with acknowledgement') // licence: a different concept from confidence
  })

  it('badges only values that are not directly measured, and says whether they are predicted or estimated', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(tile('Iron'))
    expect(details().queryAllByText('Predicted')).toHaveLength(0)
    expect(details().queryAllByText('Estimated')).toHaveLength(0)
    await user.click(tile('Francium')) // never isolated: estimated, not theoretical
    expect(details().getAllByText('Estimated').length).toBeGreaterThan(0)
    expect(details().queryAllByText('Predicted')).toHaveLength(0)
    await user.click(tile('Oganesson')) // Z >= 100: predicted
    expect(details().getAllByText('Predicted').length).toBeGreaterThan(0)
  })

  it('labels community-only values as unverified, with their own licence status', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(tile('Iron'))
    const box = details().getByText(/Sources and reuse terms for Iron/).closest('details')!
    const state = within(box).getAllByRole('listitem').find((li) => li.textContent?.startsWith('Physical state'))!
    expect(state).toHaveTextContent('Unverified')
    expect(state).toHaveTextContent('No licence')
    const melt = within(box).getAllByRole('listitem').find((li) => li.textContent?.startsWith('Melting point'))!
    expect(melt).toHaveTextContent('Compiled from a secondary source')
    expect(melt).toHaveTextContent('Reuse terms not verified')
    // The same marker appears next to the value itself, so it is not hidden in a collapsed list.
    expect(details().getAllByText('Unverified').length).toBeGreaterThan(0)
  })

})

describe('Acids, Bases & Chemicals section', () => {
  it('opens from the header button and closes again', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getAllByRole('button', { name: /Acids, Bases & Chemicals/i })[0]!)
    const dialog = await screen.findByRole(
      'dialog',
      { name: 'Acids, Bases & Chemicals' },
      { timeout: 10000 },
    )
    expect(within(dialog).getByRole('button', { name: /Acids, 122 items/i })).toBeVisible()
    expect(within(dialog).getByRole('button', { name: /Bases, 79 items/i })).toBeVisible()
    expect(within(dialog).getByRole('button', { name: /Chemicals, 198 items/i })).toBeVisible()
    await user.click(within(dialog).getByRole('button', { name: /Close Acids, Bases & Chemicals/i }))
    expect(screen.queryByRole('dialog', { name: 'Acids, Bases & Chemicals' })).not.toBeInTheDocument()
  })
})
