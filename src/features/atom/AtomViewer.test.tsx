import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import App from '../../App.tsx'
import { getElementBySymbol } from '../../data/index.ts'
import rawIsotopes from '../../data/isotopes.json'
import { isotopesOf } from '../../data/isotopeLoader.ts'
import { IsotopeFileSchema, defaultIsotope } from '../../domain/isotopes.ts'
import { AtomViewer } from './AtomViewer.tsx'
import { resetWebGL2Cache } from './webglSupport.ts'

const isotopeFile = IsotopeFileSchema.parse(rawIsotopes)
const E = (sym: string) => getElementBySymbol(sym)!
const tile = (name: string) => screen.getByRole('button', { name: new RegExp(`^\\d+ [A-Z][a-z]? ${name} `) })
const details = () => within(screen.getByRole('complementary', { name: 'Element details' }))

beforeEach(() => {
  localStorage.clear()
  history.replaceState(null, '', '/')
  resetWebGL2Cache()
  window.matchMedia = ((query: string) => ({
    matches: query.includes('min-width: 1280px'),
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia
})

afterEach(() => {
  localStorage.clear()
  history.replaceState(null, '', '/')
})

describe('Phase 3 — Isotope synchronization & AtomViewer integration', () => {
  it('synchronizes Carbon-12 and Carbon-14 between IsotopeExplorer and AtomViewer, preserves across mode switches, and resets on element change', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(tile('Carbon'))
    const viewer = await details().findByTestId('atom-viewer')

    // Defaults to Carbon-12: 6 protons, 6 neutrons, 6 electrons
    expect(viewer).toHaveAttribute('data-element', 'C')
    expect(viewer).toHaveAttribute('data-isotope', '12')
    expect(within(viewer).getByTestId('atom-proton-count')).toHaveTextContent('6')
    expect(within(viewer).getByTestId('atom-neutron-count')).toHaveTextContent('6')
    expect(within(viewer).getByTestId('atom-electron-count')).toHaveTextContent('6')
    expect(within(viewer).getByTestId('shell-model-label')).toHaveTextContent(
      'Animated Bohr-Style Shell Model — Educational Approximation',
    )
    // jsdom has no WebGL 2 context, verifying graceful accessible 2D schematic fallback
    expect(within(viewer).getByTestId('atom-webgl-fallback')).toBeInTheDocument()

    // Select Carbon-14 in IsotopeExplorer -> AtomViewer nucleus updates immediately to 6 protons, 8 neutrons
    const isoGroup = await details().findByRole('group', { name: 'Isotopes of Carbon' })
    await user.click(within(isoGroup).getByRole('button', { name: /^Carbon-14,/ }))
    expect(viewer).toHaveAttribute('data-isotope', '14')
    expect(within(viewer).getByTestId('atom-proton-count')).toHaveTextContent('6')
    expect(within(viewer).getByTestId('atom-neutron-count')).toHaveTextContent('8')
    expect(within(viewer).getByTestId('atom-electron-count')).toHaveTextContent('6')

    // Switch to Orbital Model -> Carbon-14 stays selected, 2p subshell with Hund occupancy appears
    await user.click(within(viewer).getByRole('button', { name: 'Orbital Model' }))
    expect(viewer).toHaveAttribute('data-isotope', '14')
    expect(within(viewer).getByTestId('atom-neutron-count')).toHaveTextContent('8')
    expect(within(viewer).getByText(/Wavefunction phase sign, not electrical charge/)).toBeInTheDocument()
    expect(within(viewer).getByRole('group', { name: 'Orbitals in 2p' })).toBeInTheDocument()

    // Switch back to Shell Model -> Carbon-14 still preserved
    await user.click(within(viewer).getByRole('button', { name: 'Shell Model' }))
    expect(viewer).toHaveAttribute('data-isotope', '14')
    expect(within(viewer).getByTestId('atom-neutron-count')).toHaveTextContent('8')

    // Switch element to Iron -> resets to Iron-56 (26 protons, 30 neutrons)
    await user.click(tile('Iron'))
    expect(viewer).toHaveAttribute('data-element', 'Fe')
    expect(viewer).toHaveAttribute('data-isotope', '56')
    expect(within(viewer).getByTestId('atom-proton-count')).toHaveTextContent('26')
    expect(within(viewer).getByTestId('atom-neutron-count')).toHaveTextContent('30')
    expect(within(viewer).getByTestId('atom-electron-count')).toHaveTextContent('26')

    // Back once walks browser history from Iron -> Carbon (resets cleanly to default Carbon-12)
    await user.click(details().getByRole('button', { name: 'Back to table' }))
    const backToCarbon = await details().findByTestId('atom-viewer')
    expect(backToCarbon).toHaveAttribute('data-element', 'C')
    expect(backToCarbon).toHaveAttribute('data-isotope', '12')

    // Back again closes inspector completely, then reopen Carbon -> starts on Carbon-12
    await user.click(details().getByRole('button', { name: 'Back to table' }))
    expect(details().getByText('Select an element')).toBeInTheDocument()
    await user.click(tile('Carbon'))
    const reopened = await details().findByTestId('atom-viewer')
    expect(reopened).toHaveAttribute('data-isotope', '12')
  })

  it('displays Configuration unconfirmed badge and illustrative orbital warning for all 14 superheavy elements (Db through Og)', async () => {
    const user = userEvent.setup()
    const unconfirmed = ['Db', 'Sg', 'Bh', 'Hs', 'Mt', 'Ds', 'Rg', 'Cn', 'Nh', 'Fl', 'Mc', 'Lv', 'Ts', 'Og']

    for (const sym of unconfirmed) {
      const el = E(sym)
      const iso = defaultIsotope(isotopesOf(isotopeFile, el.number))!
      const { unmount } = render(
        <AtomViewer element={el} selectedIsotope={iso} isotopesLoading={false} isotopesFailed={false} />,
      )
      expect(screen.getByTestId('atom-unconfirmed-badge')).toHaveTextContent('Configuration unconfirmed')
      await user.click(screen.getByRole('button', { name: 'Orbital Model' }))
      expect(screen.getByText(/relies on a predicted neutral configuration/i)).toBeInTheDocument()
      unmount()
    }
  })

  it('withholds orbital visualization for ions while displaying approximate shell counts honestly', async () => {
    const user = userEvent.setup()
    const fe = E('Fe')
    const fe56 = isotopesOf(isotopeFile, fe.number).find((i) => i.a === 56)!

    render(
      <AtomViewer
        element={fe}
        selectedIsotope={fe56}
        isotopesLoading={false}
        isotopesFailed={false}
        charge={2}
      />,
    )

    expect(screen.getByTestId('atom-proton-count')).toHaveTextContent('26')
    expect(screen.getByTestId('atom-neutron-count')).toHaveTextContent('30')
    expect(screen.getByTestId('atom-electron-count')).toHaveTextContent('24')
    expect(screen.getByText(/Approximate ion shell distribution/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Orbital Model' }))
    expect(screen.getByTestId('ion-orbital-withheld')).toBeInTheDocument()
    expect(screen.queryByRole('group', { name: 'Occupied subshells' })).not.toBeInTheDocument()
  })

  it('handles missing isotope data honestly without inventing mass numbers or neutrons', () => {
    render(
      <AtomViewer
        element={E('C')}
        selectedIsotope={null}
        isotopesLoading={false}
        isotopesFailed={false}
      />,
    )

    expect(screen.getByText(/Nucleus details unavailable for Carbon/i)).toBeInTheDocument()
    expect(screen.getByText(/neutron counts are not invented from atomic weight/i)).toBeInTheDocument()
  })

  it('places AtomViewer immediately after the element identity header and before provenance/category descriptions', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(tile('Carbon'))
    const panel = screen.getByRole('complementary', { name: 'Element details' })
    const header = panel.querySelector('header')!
    const viewer = await within(panel).findByTestId('atom-viewer')
    const catDesc = within(panel).getByText(/H, C, N, O, P, S and Se/i)
    const identityHeading = within(panel).getByRole('heading', { name: 'Identity' })

    // DOM document order: header -> AtomViewer -> category description -> Identity section
    expect(header.compareDocumentPosition(viewer) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(viewer.compareDocumentPosition(catDesc) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(catDesc.compareDocumentPosition(identityHeading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('activates Electron Motion ON by default, exposes scientifically accurate tooltip, and safely switches elements & modes', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(tile('Carbon'))
    const viewer = await details().findByTestId('atom-viewer')

    // ON by default, educational Bohr animation active
    expect(viewer).toHaveAttribute('data-motion', 'on')
    const motionBtn = within(viewer).getByTestId('electron-motion-toggle')
    expect(motionBtn).toHaveTextContent('Electron Motion: ON')
    expect(motionBtn).toHaveAttribute('aria-pressed', 'true')
    expect(within(viewer).getByTestId('shell-model-label')).toHaveTextContent(
      'Animated Bohr-Style Shell Model — Educational Approximation',
    )

    // Accessible info tooltip explains educational approximation honestly (no gravity/electronegativity claims)
    const infoBtn = within(viewer).getByTestId('electron-motion-info-btn')
    expect(infoBtn).toHaveAttribute('aria-expanded', 'false')
    await user.click(infoBtn)
    expect(infoBtn).toHaveAttribute('aria-expanded', 'true')
    const infoNote = within(viewer).getByTestId('electron-motion-info')
    expect(infoNote).toHaveTextContent('Animated Bohr-Style Shell Model — Educational Approximation')
    expect(infoNote).toHaveTextContent(/illustrative visualization/i)
    expect(infoNote).toHaveTextContent(/does not show the exact physical trajectory/i)
    expect(infoNote).toHaveTextContent(/quantum orbitals/i)
    expect(infoNote).not.toHaveTextContent(/gravity/i)
    expect(infoNote).not.toHaveTextContent(/electronegativity/i)

    // Orbital Model remains unchanged and never shows the shell motion toggle
    await user.click(within(viewer).getByRole('button', { name: 'Orbital Model' }))
    expect(within(viewer).queryByTestId('electron-motion-toggle')).not.toBeInTheDocument()
    expect(within(viewer).getByText(/Wavefunction phase sign, not electrical charge/)).toBeInTheDocument()

    // Switching back to Shell Model restores the toggle cleanly
    await user.click(within(viewer).getByRole('button', { name: 'Shell Model' }))
    expect(within(viewer).getByTestId('electron-motion-toggle')).toBeInTheDocument()
  })
})
