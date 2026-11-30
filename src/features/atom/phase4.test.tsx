import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import App from '../../App.tsx'
import { elements, getElementBySymbol } from '../../data/index.ts'
import rawIsotopes from '../../data/isotopes.json'
import { isotopesOf } from '../../data/isotopeLoader.ts'
import { IsotopeFileSchema, defaultIsotope } from '../../domain/isotopes.ts'
import { buildAtomModel } from './atomModel.ts'
import { buildAtomOrbitals, defaultSubshellId } from './orbitalOccupancy.ts'
import {
  computeShellLayout,
  evaluateShellElectronPosition,
  evaluateShellElectronPositionInto,
  type MutableVec3,
} from './shellLayout.ts'
import { AtomViewer } from './AtomViewer.tsx'
import { resetWebGL2Cache } from './webglSupport.ts'
import { parseProductionSiteUrl } from '../../lib/siteUrl.ts'

const isotopeFile = IsotopeFileSchema.parse(rawIsotopes)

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

describe('Phase 4 — All 118 elements scientific & 3D model invariants', () => {
  it('validates complete proton, neutron, electron, shell, orbital, and configurationConfirmed invariants for all 118 elements', () => {
    expect(elements).toHaveLength(118)
    const seenZ = new Set<number>()
    const seenSym = new Set<string>()

    for (const el of elements) {
      expect(seenZ.has(el.number)).toBe(false)
      expect(seenSym.has(el.symbol)).toBe(false)
      seenZ.add(el.number)
      seenSym.add(el.symbol)

      const isos = isotopesOf(isotopeFile, el.number)
      expect(isos.length).toBeGreaterThan(0)
      const defIso = defaultIsotope(isos)
      expect(defIso).not.toBeNull()

      const model = buildAtomModel(el, defIso!.a, 0)
      expect(model.nucleus.protons).toBe(el.number)
      expect(model.nucleus.neutrons).toBe(defIso!.a - el.number)
      expect(model.electrons).toBe(el.number)
      expect(model.shells.reduce((sum, count) => sum + count, 0)).toBe(el.number)

      // Superheavy elements Db (105) through Og (118) must be marked unconfirmed
      if (el.number >= 105) {
        expect(model.configurationConfirmed).toBe(false)
      } else {
        expect(model.configurationConfirmed).toBe(true)
      }

      // Shell 3D layout must produce matching total electrons and positive radii
      const layout = computeShellLayout(model.nucleus.protons, model.nucleus.neutrons, model.shells)
      expect(layout.nucleus.nucleons).toHaveLength(defIso!.a)
      expect(layout.shells.reduce((sum, s) => sum + s.electronCount, 0)).toBe(el.number)
      for (const s of layout.shells) {
        expect(s.radius).toBeGreaterThan(0)
        expect(Math.abs(s.angularVelocity)).toBeGreaterThan(0)
        expect(s.electrons).toHaveLength(s.electronCount)
      }

      // Orbital model must produce valid occupied subshells summing to Z
      const subshells = buildAtomOrbitals(model)
      expect(subshells).not.toBeNull()
      if (subshells) {
        const subshellSum = subshells.reduce((sum, sub) => sum + sub.electrons, 0)
        expect(subshellSum).toBe(el.number)
        expect(defaultSubshellId(subshells)).toBeTruthy()
      }
    }
  })

  it('evaluateShellElectronPositionInto matches evaluateShellElectronPosition with zero divergence across shells and time', () => {
    const og = getElementBySymbol('Og')!
    const ogIso = defaultIsotope(isotopesOf(isotopeFile, og.number))!
    const model = buildAtomModel(og, ogIso.a, 0)
    const layout = computeShellLayout(model.nucleus.protons, model.nucleus.neutrons, model.shells)
    const out: MutableVec3 = { x: 0, y: 0, z: 0 }

    for (const shell of layout.shells) {
      for (const t of [0, 0.37, 2.5, 11.4]) {
        for (let i = 0; i < shell.electronCount; i++) {
          const allocated = evaluateShellElectronPosition(shell, i, t)
          evaluateShellElectronPositionInto(shell, i, t, out)
          expect(out.x).toBeCloseTo(allocated.x, 12)
          expect(out.y).toBeCloseTo(allocated.y, 12)
          expect(out.z).toBeCloseTo(allocated.z, 12)
        }
      }
    }
  })
})

describe('Phase 4 — Accessibility & Keyboard UX invariants', () => {
  it('exposes WCAG 2.5.3 compliant accessible names, group roles, and screen-reader summary on AtomViewer', async () => {
    const user = userEvent.setup()
    const fe = getElementBySymbol('Fe')!
    const fe56 = isotopesOf(isotopeFile, fe.number).find((i) => i.a === 56)!

    render(
      <AtomViewer
        element={fe}
        selectedIsotope={fe56}
        isotopesLoading={false}
        isotopesFailed={false}
      />,
    )

    // Heading separated from isotope badge so IsotopeExplorer heading remains unique
    expect(screen.getByRole('heading', { level: 3, name: 'Interactive 3D Atom' })).toBeInTheDocument()
    expect(screen.getByTestId('atom-isotope-label')).toHaveTextContent('Iron-56')

    // Accessible name starts with visible label text (WCAG 2.5.3 Label in Name)
    const infoBtn = screen.getByTestId('electron-motion-info-btn')
    expect(infoBtn.getAttribute('aria-label')?.toLowerCase().startsWith('model info')).toBe(true)

    // Proper ARIA group roles for labeled particle counts and shell occupancy
    expect(screen.getByRole('group', { name: 'Particle counts' })).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Electrons per shell' })).toBeInTheDocument()

    // Screen-reader summary reflects active model and particle counts
    const srSummary = screen.getByTestId('atom-sr-summary')
    expect(srSummary).toHaveTextContent(/Iron-56/)
    expect(srSummary).toHaveTextContent(/26 protons, 30 neutrons, 26 electrons/)
    expect(srSummary).toHaveTextContent(/Shell Model/)

    await user.click(screen.getByRole('button', { name: 'Orbital Model' }))
    expect(srSummary).toHaveTextContent(/Orbital Model/)
    expect(srSummary).toHaveTextContent(/3dxy/)
  })

  it('toggles sticky 3D view pinning cleanly without disrupting WebGL canvas', async () => {
    const user = userEvent.setup()
    const fe = getElementBySymbol('Fe')!
    const fe56 = isotopesOf(isotopeFile, fe.number).find((i) => i.a === 56)!

    render(
      <AtomViewer
        element={fe}
        selectedIsotope={fe56}
        isotopesLoading={false}
        isotopesFailed={false}
      />,
    )

    const pinBtn = screen.getByRole('button', { name: /Pin 3D atom view/i })
    expect(pinBtn).toHaveAttribute('aria-pressed', 'false')

    await user.click(pinBtn)
    expect(pinBtn).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText(/Live 3D View Pinned to Top/i)).toBeInTheDocument()

    await user.click(pinBtn)
    expect(pinBtn).toHaveAttribute('aria-pressed', 'false')
    expect(screen.queryByText(/Live 3D View Pinned to Top/i)).not.toBeInTheDocument()
  })

  it('supports Ctrl+K to focus search while never intercepting Backspace', async () => {
    const user = userEvent.setup()
    render(<App />)

    const search = screen.getByRole('searchbox', { name: /Search elements/i })
    expect(document.activeElement).not.toBe(search)

    await user.keyboard('{Control>}k{/Control}')
    expect(document.activeElement).toBe(search)

    await user.type(search, 'Fe')
    expect(search).toHaveValue('Fe')
    await user.keyboard('{Backspace}')
    expect(search).toHaveValue('F')
  })
})

describe('Phase 4 — Production SEO & canonical URL safety (VITE_SITE_URL)', () => {
  it('accepts valid HTTPS production URLs and normalizes trailing slashes', () => {
    expect(parseProductionSiteUrl('https://periodic.science.org')).toBe('https://periodic.science.org')
    expect(parseProductionSiteUrl('https://periodic.science.org/')).toBe('https://periodic.science.org')
    expect(parseProductionSiteUrl('https://periodic.science.org/table///')).toBe('https://periodic.science.org/table')
  })

  it('rejects empty, HTTP, localhost, AI Studio preview (*.run.app), placeholder domains, credentials, and query/hash strings', () => {
    expect(parseProductionSiteUrl(undefined)).toBeNull()
    expect(parseProductionSiteUrl('')).toBeNull()
    expect(parseProductionSiteUrl('http://periodic.science.org')).toBeNull()
    expect(parseProductionSiteUrl('https://localhost:3000')).toBeNull()
    expect(parseProductionSiteUrl('https://127.0.0.1')).toBeNull()
    expect(
      parseProductionSiteUrl('https://ais-dev-yhix4ndkkxstarhs3utynx-922475401833.asia-northeast1.run.app'),
    ).toBeNull()
    expect(
      parseProductionSiteUrl('https://ais-pre-yhix4ndkkxstarhs3utynx-922475401833.asia-northeast1.run.app'),
    ).toBeNull()
    expect(parseProductionSiteUrl('https://your-production-domain.example')).toBeNull()
    expect(parseProductionSiteUrl('https://user:pass@periodic.science.org')).toBeNull()
    expect(parseProductionSiteUrl('https://periodic.science.org/?ref=1')).toBeNull()
    expect(parseProductionSiteUrl('https://periodic.science.org/#element=C')).toBeNull()
  })
})

describe('Step 2-4 Upgrades — Observatory UX, Temperature Simulator, Ionization Ladder & Probability Cloud', () => {
  it('switches themes, opens curated spotlight cards, simulates extreme temperature, and renders NIST ionization ladder', async () => {
    const user = userEvent.setup()
    render(<App />)

    // Theme toggle switches between Dark and Light modes cleanly
    const themeBtn = screen.getByRole('button', { name: /Switch to Academic Light theme/i })
    await user.click(themeBtn)
    expect(document.documentElement.dataset.theme).toBe('light')
    await user.click(screen.getByRole('button', { name: /Switch to Obsidian Dark theme/i }))
    expect(document.documentElement.dataset.theme).toBe('dark')

    // Temperature simulator preset updates state summary live
    await user.click(screen.getByRole('button', { name: '6,000 K' }))
    expect(screen.getByText(/At 6,000 K:/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '298 K' }))

    // Idle docked spotlight has a quick button for Carbon (#6)
    await user.click(screen.getByRole('button', { name: /Organic & C-14/i }))
    const aside = screen.getByRole('complementary', { name: 'Element details' })
    expect(aside.querySelector('h2')).toHaveTextContent('Carbon')
    expect(aside).toHaveTextContent(/Successive ionization energies/i)
    expect(aside).toHaveTextContent(/Shell cliff at IE5/i)
  })
})
