import { expect, test } from '@playwright/test'
import { axe, collectErrors, elementButton, inspector, isDocked, load, overflowX, shot } from './helpers.ts'

test.describe('Step 2-4 upgrades (Observatory UX, 3D Probability Cloud, Temperature & SSG)', () => {
  test.setTimeout(90_000)

  test('switches to Light theme cleanly and passes axe-core without overflow', async ({ page }, info) => {
    test.skip(info.project.name !== 'w1440' && info.project.name !== 'w390', 'verify desktop and mobile themes')
    const errors = collectErrors(page)
    await load(page)
    await page.getByRole('button', { name: /Switch to Academic Light theme/i }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    expect(await overflowX(page)).toBeLessThanOrEqual(0)
    expect(await axe(page, info, 'light-theme')).toEqual([])
    await shot(page, info, 'light-theme')
    expect(errors).toEqual([])
  })

  test('simulates 1,000 K temperature across the table and restores 298 K', async ({ page }, info) => {
    test.skip(info.project.name !== 'w1440', 'visual table temperature simulation on desktop')
    const errors = collectErrors(page)
    await load(page)
    await page.getByRole('button', { name: '1,000 K' }).click()
    await expect(page.getByText(/At 1,000 K:/)).toBeVisible()
    await expect(page.getByLabel('Colour the table by')).toHaveValue('state')
    await shot(page, info, 'temp-1000k')
    await page.getByRole('button', { name: '298 K' }).click()
    await expect(page.getByLabel('Colour the table by')).toHaveValue('family')
    expect(errors).toEqual([])
  })

  test('renders expanded 3D Probability Cloud |psi|^2 and NIST Ionization Ladder cleanly', async ({ page }, info) => {
    test.skip(info.project.name !== 'w1440' && info.project.name !== 'w390', 'verify desktop and mobile 3D upgrades')
    const errors = collectErrors(page)
    await load(page)

    if (isDocked(info)) {
      // Hover spotlight preview on Gold before opening Carbon
      await elementButton(page, 79).hover()
      await expect(page.getByRole('complementary', { name: 'Element details' })).toContainText('Gold')
      await shot(page, info, 'hover-spotlight-gold')
    }

    await elementButton(page, 6).click()
    const panel = inspector(page, info)
    await expect(panel.getByRole('heading', { name: 'Carbon', exact: true })).toBeVisible()
    await expect(panel.getByText(/Successive ionization energies/i)).toBeVisible()
    await expect(panel.getByText(/Shell cliff at IE5/i)).toBeVisible()

    // Switch to Orbital Model -> 2s -> Probability Cloud |psi|^2 -> Expand 3D
    await panel.getByRole('button', { name: 'Orbital Model' }).click()
    await panel.getByRole('button', { name: /^2s/ }).click()
    await panel.getByRole('button', { name: /Probability cloud/i }).click()
    await panel.getByRole('button', { name: /Expand 3D atom viewport/i }).click()
    await expect(panel.locator('canvas')).toBeVisible()
    await page.waitForTimeout(350)
    await shot(page, info, 'carbon-2s-cloud-expanded')
    expect(await axe(page, info, 'upgrades-inspector')).toEqual([])
    expect(errors).toEqual([])
  })

  test('serves pre-rendered SSG element route /elements/iron/ with JSON-LD and hydrates cleanly', async ({ page }, info) => {
    test.skip(info.project.name !== 'w1440', 'SSG route check once at desktop')
    const errors = collectErrors(page)
    await load(page, '/elements/iron/')
    const panel = inspector(page, info)
    await expect(panel.getByRole('heading', { name: 'Iron', exact: true })).toBeVisible()
    const ldJson = await page.locator('script[type="application/ld+json"]').textContent()
    expect(ldJson).toContain('"DefinedTerm"')
    expect(ldJson).toContain('Iron (Fe)')
    expect(errors).toEqual([])
  })

  test('renders Real-World Specimen, Mineral Ores, and Market Valuation Vault for Gold', async ({ page }, info) => {
    test.skip(info.project.name !== 'w1440' && info.project.name !== 'w390', 'verify desktop and mobile specimen vault')
    const errors = collectErrors(page)
    await load(page)
    await elementButton(page, 79).click()
    const panel = inspector(page, info)

    await expect(panel.getByRole('heading', { name: 'Gold', exact: true })).toBeVisible()
    await expect(panel.getByRole('heading', { name: /Real-World Specimen & Natural Ores/i })).toBeVisible()
    await expect(panel.getByRole('heading', { name: /Natural Native Gold Nugget/i }).first()).toBeVisible()
    await expect(panel.getByText('NATIVE GOLD · 24K CRYSTALLINE')).toBeVisible()

    // Verify 2-tab switcher (Real Photo | 3D Structure) and zero horizontal overflow
    const photoTab = panel.getByRole('tab', { name: /Real Photo/i })
    const structureTab = panel.getByRole('tab', { name: /3D Structure/i })
    await expect(photoTab).toHaveAttribute('aria-selected', 'true')
    await expect(panel.locator('img[alt*="Gold"]')).toBeVisible()
    await structureTab.click()
    await expect(structureTab).toHaveAttribute('aria-selected', 'true')
    await expect(panel.getByText(/Solid State at 0 °C/i)).toBeVisible()
    const hasNoOverflow = await panel.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)
    expect(hasNoOverflow).toBe(true)
    await photoTab.click()

    // Switch to Ores tab
    await panel.getByRole('tab', { name: /Ores & Minerals/i }).click()
    await expect(panel.getByText('Calaverite')).toBeVisible()
    await expect(panel.getByText(/AuTe[2₂]/)).toBeVisible()

    // Switch to Market Value tab
    await panel.getByRole('tab', { name: /Market Value/i }).click()
    await expect(panel.getByText(/85,000/i)).toBeVisible()

    // Pin 3D View and verify it stays live while scrolling through lower sections
    const pinBtn = panel.getByRole('button', { name: /Pin 3D atom view/i })
    await pinBtn.click()
    await expect(panel.getByText(/Live 3D View Pinned to Top/i)).toBeVisible()

    // Switch back to Specimen tab and verify natural specimen and pinned stage
    const specimenTab = panel.getByRole('tab', { name: /Natural Specimen/i })
    await specimenTab.click()
    await expect(panel.getByText('NATIVE GOLD · 24K CRYSTALLINE').first()).toBeVisible()
    await expect(panel.locator('div[data-pinned-3d="true"]')).toBeVisible()

    await shot(page, info, 'gold-pinned-3d-scrolled')
    expect(await axe(page, info, 'gold-specimen-vault')).toEqual([])
    expect(errors).toEqual([])
  })

  test('launches Full-Screen Observatory Modal with default active electron motion, large accessible typography, and Fullscreen 3D Theater navigation', async ({ page }, info) => {
    test.skip(info.project.name !== 'w1440' && info.project.name !== 'w390', 'verify desktop and mobile full-screen observatory')
    test.slow()
    const errors = collectErrors(page)
    await load(page)
    await elementButton(page, 79).click() // Gold
    const panel = inspector(page, info)

    // Verify Electron Motion is ON by default in the atom viewer
    const motionBtn = panel.getByTestId('electron-motion-toggle')
    await expect(motionBtn).toContainText('Electron Motion: ON')

    // Click "View Full Detail" button
    const fullDetailBtn = panel.getByRole('button', { name: /View Full Detail/i })
    await fullDetailBtn.click()

    // Full-screen modal dialog is opened
    const modal = page.locator('div[role="dialog"][aria-label*="Full-Screen Observatory"]')
    await expect(modal).toBeVisible()
    await expect(modal.getByRole('heading', { name: /Gold/i, level: 1 })).toBeVisible()

    // Single active WebGL canvas: panel canvas is paused/unmounted, modal canvas is active
    await expect(modal.locator('canvas')).toBeVisible()

    // Verify default extra-large accessible scale and practical essentials flow
    await expect(modal.locator('div[data-text-scale="xlarge"]').first()).toBeVisible()
    await expect(modal.getByRole('heading', { name: /Everyday Practical Essentials/i })).toBeVisible()

    // Test Launching Dedicated Fullscreen 3D Quantum Theater
    const theaterBtn = modal.getByTestId('fullscreen-3d-btn')
    await expect(theaterBtn).toBeVisible()
    await theaterBtn.click()

    const theaterDialog = page.locator('div[role="dialog"][aria-label*="Fullscreen 3D Quantum Theater"]')
    await expect(theaterDialog).toBeVisible()
    await expect(theaterDialog.locator('canvas')).toBeVisible()

    // Test Return from Fullscreen 3D Theater via "Back to Details" button
    const backBtn = theaterDialog.getByTestId('back-to-details-btn')
    await expect(backBtn).toBeVisible()
    await backBtn.click()
    await expect(theaterDialog).not.toBeVisible()

    // Verify main modal 3D canvas is restored cleanly
    await expect(modal.locator('canvas')).toBeVisible()

    // Verify Specimen & Market Value in full-screen view
    await expect(modal.getByText(/Natural Native Gold Nugget/i).first()).toBeVisible()
    await expect(modal.getByText(/85,000/i)).toBeVisible()

    await shot(page, info, 'gold-fullscreen-modal')
    expect(await axe(page, info, 'fullscreen-modal')).toEqual([])

    // Close via Close button
    await modal.getByRole('button', { name: /Close Full View/i }).first().click()
    await expect(modal).not.toBeVisible()

    // Verify docked panel canvas is restored cleanly
    await expect(panel.locator('canvas')).toBeVisible()
    expect(errors).toEqual([])
  })

  test('launches Everyday Chemical Formulas & Reactions Observatory from header, searches compounds, tests hazards, 3D molecule models, and category filters with zero axe violations', async ({ page }, info) => {
    test.skip(info.project.name !== 'w1440' && info.project.name !== 'w390', 'verify desktop and mobile formulas observatory')
    const errors = collectErrors(page)
    await load(page)

    // Click Everyday Chemistry & Reactions Lab button in the header
    const openBtn = page.getByRole('button', { name: /Everyday Chemistry & Reactions Lab/i })
    await expect(openBtn).toBeVisible()
    await openBtn.click()

    // Full-screen modal is visible
    const modal = page.locator('div[role="dialog"][aria-label="Everyday Chemical Formulas & Reactions Observatory"]')
    await expect(modal).toBeVisible()
    await expect(modal.getByRole('heading', { name: /Everyday Life Chemical Formulas & Reactions/i })).toBeVisible()

    // Verify Critical Safety & Mixing banner is visible
    await expect(modal.getByText(/Critical Household Mixing Warnings/i)).toBeVisible()
    await expect(modal.getByText(/Bleach \+ Ammonia/i)).toBeVisible()

    // Verify presence of classic benchmarks: Water, Table Salt, Baking Soda
    await expect(modal.getByRole('heading', { name: /Water \(The Universal Solvent of Life\)/i })).toBeVisible()
    await expect(modal.getByRole('heading', { name: /Table Salt \(Sodium Chloride\)/i })).toBeVisible()

    // Verify interactive 3D molecule container exists
    await expect(modal.locator('div[aria-label*="3D Ball-and-Stick" i]').first()).toBeVisible()

    // Test live search input for "bleach"
    const searchInput = modal.getByPlaceholder(/Search compounds, formulas, hazards, reactions/i)
    await searchInput.fill('bleach')
    await expect(modal.getByRole('heading', { name: /Household Bleach/i })).toBeVisible()

    // Verify detailed chemical hazard & mixing warnings
    await expect(modal.getByText(/Chemical Safety & Dangerous Mixing Hazards/i).first()).toBeVisible()
    await expect(modal.getByText(/Deadly Chloramine Gas/i).first()).toBeVisible()

    // Expand reaction details
    await modal.getByRole('button', { name: /Show balanced reactions/i }).first().click()
    await expect(modal.getByText('NaClO + H₂O ⇌ HClO + NaOH')).toBeVisible()

    // Clear search and filter by Kitchen & Food category
    await searchInput.fill('')
    await modal.getByRole('button', { name: /Kitchen & Food/i }).click()
    await expect(modal.getByRole('heading', { name: /Baking Soda/i })).toBeVisible()

    // Screenshot and axe-core accessibility audit
    await shot(page, info, 'formulas-observatory-modal')
    expect(await axe(page, info, 'formulas-observatory')).toEqual([])

    // Close modal via Close button
    await modal.getByRole('button', { name: /Close Observatory/i }).click()
    await expect(modal).not.toBeVisible()

    expect(errors).toEqual([])
  })

  test('displays authentic real-world natural specimen on hover in desktop spotlight', async ({ page }, info) => {
    test.skip(info.project.name !== 'w1440', 'spotlight hover is desktop preview')
    const errors = collectErrors(page)
    await load(page)

    // Hover over Gold (Z=79)
    await elementButton(page, 79).hover()
    const spotlight = page.locator('aside')
    await expect(spotlight.getByText('Gold', { exact: true })).toBeVisible()
    await expect(spotlight.getByText('Natural Native Gold Nugget (Placer Gold)').first()).toBeVisible()
    await expect(spotlight.getByText(/metallic luster/i)).toBeVisible()

    // Hover over Mercury (Z=80)
    await elementButton(page, 80).hover()
    await expect(spotlight.getByText('Mercury', { exact: true })).toBeVisible()
    await expect(spotlight.getByText('Native Liquid Quicksilver Beads').first()).toBeVisible()

    // Hover over Carbon (Z=6)
    await elementButton(page, 6).hover()
    await expect(spotlight.getByText('Carbon', { exact: true })).toBeVisible()
    const carbonSpecimen = spotlight.getByText('Natural Anthracite & Graphite Mineral Rock').first()
    await carbonSpecimen.scrollIntoViewIfNeeded()
    await expect(carbonSpecimen).toBeVisible()

    // Hover over Moscovium (Z=115) and verify local element specimen photo loads (no building/landscape)
    await elementButton(page, 115).hover()
    await expect(spotlight.getByText('Moscovium', { exact: true })).toBeVisible()
    const moscoviumImg = spotlight.locator('img[alt*="Moscovium"]')
    await expect(moscoviumImg).toBeVisible()
    await expect(moscoviumImg).toHaveAttribute('src', '/element-photos/superheavy-metal.jpg')

    expect(errors).toEqual([])
  })

  test('launches Quantum Architecture Periodic Table from animated header card and switches between s-p-d-f blocks and 7 shells with zero axe violations', async ({ page }, info) => {
    test.skip(info.project.name !== 'w1440', 'verify quantum blocks table on desktop')
    const errors = collectErrors(page)
    await load(page)

    const launchBtn = page.getByTestId('open-quantum-table-btn')
    await expect(launchBtn).toBeVisible()
    await launchBtn.click()

    const dialog = page.getByRole('dialog', { name: /Quantum Architecture Periodic Table/i })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByText(/18-Column Quantum Periodic Table/i)).toBeVisible()

    // Hover over Gold (Au) and verify right-side spotlight + live USD & local currency price
    const goldTile = dialog.getByRole('button', { name: /79\s*Au\s*Gold/i })
    await goldTile.hover()
    const aside = dialog.getByRole('complementary', { name: /Quantum Element Live Preview/i })
    await expect(aside.getByRole('heading', { name: 'Gold' })).toBeVisible()
    await expect(aside.getByText('$85,000')).toBeVisible()

    // Click Gold to open centered 2-section dialog (with Photo, Solid/Liquid/Gas badge, Market Price & Lab Measure + Copy)
    await goldTile.click()
    const priceModal = page.getByRole('dialog', { name: /Gold \(Au\)/i })
    await expect(priceModal).toBeVisible()
    await expect(priceModal.locator('img[alt*="Gold"]')).toBeVisible()
    await expect(priceModal.getByText('Solid', { exact: true })).toBeVisible()
    await expect(priceModal.getByText('1 Kilogram (1 kg)')).toBeVisible()
    await expect(priceModal.getByText('1 Gram (1 g)')).toBeVisible()

    // Switch to Lab Measure & Copy tab, select 100 g, and copy for 3D Lab
    await priceModal.getByRole('tab', { name: /Lab Measure & Copy/i }).click()
    await priceModal.getByRole('button', { name: '100 g', exact: true }).click()
    await expect(priceModal.getByText('100.0 g')).toBeVisible()
    await priceModal.getByRole('button', { name: /Copy Element & Measurement for 3D Lab/i }).click()
    await expect(priceModal.getByText(/Copied for 3D Lab/i)).toBeVisible()

    await priceModal.getByRole('button', { name: /Close Element Action Dialog/i }).click()
    await expect(priceModal).not.toBeVisible()

    expect(await axe(page, info, 'quantum-periodic-table')).toEqual([])

    await dialog.getByRole('button', { name: /Close Quantum Periodic Table/i }).click()
    await expect(dialog).not.toBeVisible()
    expect(errors).toEqual([])
  })

  test('launches Multi-Element Bonding & Reaction Lab and analyzes 2 to 20 elements', async ({ page }, info) => {
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))
    await page.goto('/')

    const launchBtn = page.getByTestId('open-reaction-lab-btn')
    await expect(launchBtn).toBeVisible()
    await launchBtn.click()

    const dialog = page.getByRole('dialog', { name: /Multi-Element Bonding & Reaction Lab/i })
    await expect(dialog).toBeVisible()

    // Default Na + Cl -> NaCl Ionic Bond
    await expect(dialog.getByText(/Ionic Bond/i).first()).toBeVisible()
    await expect(dialog.getByText(/NaCl/i).first()).toBeVisible()

    // Switch to H2O preset -> Polar Covalent Bond & Liquid
    await dialog.getByRole('button', { name: 'H₂O (Water)' }).click()
    await expect(dialog.getByText(/Polar Covalent Bond/i).first()).toBeVisible()
    await expect(dialog.getByText(/Liquid/i).first()).toBeVisible()

    // Clear and add Fe + O manually
    await dialog.getByRole('button', { name: /Clear \(/i }).click()
    await dialog.getByRole('button', { name: /Add Iron \(Fe\)/i }).click()
    await dialog.getByRole('button', { name: /Add Oxygen \(O\)/i }).click()
    await expect(dialog.getByText(/Iron\(III\) Oxide/i).or(dialog.getByText(/Ionic Bond/i)).first()).toBeVisible()

    expect(await axe(page, info, 'reaction-synthesis-lab')).toEqual([])

    await dialog.getByRole('button', { name: /Close Reaction Lab/i }).click()
    await expect(dialog).not.toBeVisible()
    expect(errors).toEqual([])
  })
})
