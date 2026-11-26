import { expect, test } from '@playwright/test'
import { collectErrors, elementButton, inspector, isDocked, isSmall, load, overflowX, shot } from './helpers.ts'

test.describe('single screen', () => {
  test('loads all 118 elements with no console errors and no sideways page scroll', async ({ page }, info) => {
    const errors = collectErrors(page)
    await load(page)
    if (isSmall(info)) await expect(page.getByRole('list', { name: 'Elements' }).getByRole('listitem')).toHaveCount(118)
    else await expect(page.locator('button[data-z]')).toHaveCount(118)
    expect(await overflowX(page)).toBeLessThanOrEqual(0)
    await shot(page, info, 'home', true)
    expect(errors).toEqual([])
  })

  test('there is no Start Learning, Learn Chemistry, Practice, quiz, calculator or comparison control', async ({ page }) => {
    await load(page)
    await expect(page.getByRole('navigation')).toHaveCount(0)
    for (const name of [/Start Learning/, /Learn Chemistry/, /Practice/, /quiz/i, /molar mass/i, /compare/i]) await expect(page.getByRole('button', { name })).toHaveCount(0)
  })

  test('one toolbar holds every table control, and none is repeated', async ({ page }) => {
    await load(page)
    const toolbar = page.getByRole('search', { name: 'Table controls' })
    await expect(toolbar).toHaveCount(1)
    for (const name of ['Search elements by name, symbol or atomic number', 'Colour the table by', 'Period', 'Group', 'Block', 'State']) {
      await expect(toolbar.getByLabel(name, { exact: true })).toHaveCount(1)
      await expect(page.getByLabel(name, { exact: true })).toHaveCount(1) // not duplicated anywhere else on the page
    }
    await expect(toolbar.getByRole('button', { name: 'Reset filters' })).toBeVisible()
  })

  test('filters: period, group, block and state each dim the right number of elements', async ({ page }, info) => {
    test.skip(isSmall(info), 'the list view removes non-matching elements instead of dimming them (checked below)')
    await load(page)
    const dimmed = () => page.locator('.tile[data-dimmed="true"]').count()
    await page.getByLabel('Period', { exact: true }).selectOption('7')
    expect(await dimmed()).toBe(118 - 32)
    await page.getByRole('button', { name: 'Reset filters' }).click()
    await page.getByLabel('Group', { exact: true }).selectOption('18')
    expect(await dimmed()).toBe(118 - 7)
    await page.getByRole('button', { name: 'Reset filters' }).click()
    await page.getByLabel('Block', { exact: true }).selectOption('f')
    expect(await dimmed()).toBe(118 - 28)
    await page.getByRole('button', { name: 'Reset filters' }).click()
    await page.getByLabel('State', { exact: true }).selectOption('Gas')
    expect(await dimmed()).toBe(118 - 11)
    await shot(page, info, 'state-filter')
  })

  test('on small screens the list view shows only matching elements', async ({ page }, info) => {
    test.skip(!isSmall(info), 'small screens only')
    await load(page)
    await page.getByLabel('State', { exact: true }).selectOption('Liquid')
    await expect(page.getByRole('list', { name: 'Elements' }).getByRole('listitem')).toHaveCount(3)
    await expect(page.getByRole('status')).toContainText('3 of 118 elements match')
  })

  test('the State filter status line never presents the states as verified', async ({ page }) => {
    await load(page)
    await page.getByLabel('State', { exact: true }).selectOption('Liquid')
    const status = page.getByRole('status')
    await expect(status).toContainText('2 unverified (community data), 1 predicted')
    await expect(status).toContainText('None is a verified measurement')
  })

  test('the table is the full 18-column grid with the f-block rows on wide screens', async ({ page }, info) => {
    test.skip(isSmall(info), 'table view is not the default on small screens')
    await load(page)
    await expect(page.locator('button[data-z]')).toHaveCount(118)
    const h = await elementButton(page, 1).boundingBox()
    const og = await elementButton(page, 118).boundingBox()
    expect(h!.y).toBeLessThan(og!.y) // hydrogen above oganesson
  })

  test('the CIAAW acknowledgement is on the main screen with copyright symbol, name, year and full reference', async ({ page }) => {
    await load(page)
    const note = page.getByRole('complementary', { name: 'Source acknowledgement' })
    await expect(note).toBeVisible()
    await expect(note).toContainText('\u00a9 CIAAW, 2024')
    await expect(note).toContainText('Standard Atomic Weights')
    await expect(note).toContainText('IUPAC')
    await expect(note.getByRole('link', { name: 'https://ciaaw.org/atomic-weights.htm' })).toBeVisible()
    await expect(note).toContainText('educational purposes')
    await expect(note).toContainText('commercial use, contact the CIAAW Secretariat')
  })

  test('there is no personal contact block in the footer', async ({ page }) => {
    await load(page)
    const footer = page.getByRole('contentinfo')
    await expect(footer).not.toContainText(/@gmail|WhatsApp|\+92|tel:/i)
    await expect(page.locator('a[href^="mailto:"], a[href^="tel:"], a[href*="wa.me"]')).toHaveCount(0)
  })

  test('the page title and Open Graph metadata describe a periodic table, not a learning lab', async ({ page }) => {
    await load(page)
    await expect(page).toHaveTitle(/Periodic Table of the Elements/)
    const metas = await page.evaluate(() => ({
      title: document.querySelector('meta[property="og:title"]')?.getAttribute('content'),
      description: document.querySelector('meta[name="description"]')?.getAttribute('content'),
      ogDescription: document.querySelector('meta[property="og:description"]')?.getAttribute('content'),
    }))
    for (const v of Object.values(metas)) {
      expect(v).toBeTruthy()
      expect(v).not.toMatch(/learning lab|chemistry lab/i)
    }
  })

  test('inspector confidence labels distinguish evaluated, predicted, estimated and unverified values', async ({ page }, info) => {
    await load(page)
    await elementButton(page, 118).click()
    const og = inspector(page, info)
    await expect(og.getByRole('heading', { name: 'Oganesson', exact: true })).toBeVisible()
    await expect(og.locator('[data-confidence="predicted"]').first()).toBeVisible()
    await page.keyboard.press('Escape')
    await elementButton(page, 87).click()
    await expect(inspector(page, info).locator('[data-confidence="estimated"]').first()).toBeVisible()
    await page.keyboard.press('Escape')
    await elementButton(page, 26).click()
    const fe = inspector(page, info)
    await expect(fe.locator('[data-confidence="unverified"]').first()).toBeVisible()
    await expect(fe.locator('[data-confidence="predicted"]')).toHaveCount(0)
    await fe.getByText(/Sources and reuse terms for Iron/).click()
    await expect(fe.getByText('Reuse with acknowledgement').first()).toBeVisible()
    await shot(page, info, 'confidence')
  })

  test('isotope explorer loads on demand and switches isotope', async ({ page }, info) => {
    await load(page)
    await elementButton(page, 26).click()
    const scope = inspector(page, info)
    const group = scope.getByRole('group', { name: 'Isotopes of Iron' })
    await expect(group).toBeVisible()
    await expect(scope.getByRole('heading', { name: 'Iron-56' })).toBeVisible()
    await group.getByRole('button', { name: /^Iron-54,/ }).click()
    await expect(scope.getByRole('heading', { name: 'Iron-54' })).toBeVisible()
  })

  test('keyboard: arrow keys move between tiles in the table', async ({ page }, info) => {
    test.skip(isSmall(info), 'table view only')
    await load(page)
    await elementButton(page, 1).focus()
    await page.keyboard.press('ArrowRight')
    await expect(elementButton(page, 2)).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(elementButton(page, 10)).toBeFocused()
  })

  test('docked layout only on wide screens', async ({ page }, info) => {
    await load(page)
    const docked = page.getByRole('complementary', { name: 'Element details' })
    if (isDocked(info)) await expect(docked).toBeVisible()
    else await expect(docked).toHaveCount(0)
  })
})
