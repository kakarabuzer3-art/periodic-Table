import { expect, test } from '@playwright/test'
import { backButton, collectErrors, elementButton, expectClosed, hashOf, inspector, isDocked, load, shot } from './helpers.ts'

test.describe('element navigation (real browser history, keyboard and focus)', () => {
  test('opening an element writes the URL, shows the inspector and a visible, touch-sized Back button', async ({ page }, info) => {
    const errors = collectErrors(page)
    await load(page)
    await elementButton(page, 26).click()
    await expect(inspector(page, info).getByRole('heading', { name: 'Iron', exact: true })).toBeVisible()
    expect(await hashOf(page)).toBe('#element=Fe')
    const back = backButton(page, info)
    await expect(back).toBeVisible()
    const box = (await back.boundingBox())!
    expect(box.height).toBeGreaterThanOrEqual(44)
    const vp = page.viewportSize()!
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(vp.width)
    await shot(page, info, 'inspector-open')
    expect(errors).toEqual([])
  })

  test('the Back button closes the inspector, clears the URL and returns focus to the element that opened it', async ({ page }, info) => {
    await load(page)
    await elementButton(page, 26).click()
    await backButton(page, info).click()
    await expectClosed(page, info)
    expect(await hashOf(page)).toBe('')
    await expect(elementButton(page, 26)).toBeFocused()
  })

  test('Enter opens the focused element and Escape closes it, with focus restored', async ({ page }, info) => {
    await load(page)
    await elementButton(page, 8).focus()
    await page.keyboard.press('Enter')
    await expect(inspector(page, info).getByRole('heading', { name: 'Oxygen', exact: true })).toBeVisible()
    expect(await hashOf(page)).toBe('#element=O')
    await page.keyboard.press('Escape')
    await expectClosed(page, info)
    expect(await hashOf(page)).toBe('')
    await expect(elementButton(page, 8)).toBeFocused()
  })

  test('the browser Back and Forward buttons close and reopen the element, and restore focus', async ({ page }, info) => {
    await load(page)
    await elementButton(page, 26).click()
    await page.keyboard.press('Escape') // history.back(): the URL entry is gone
    await expectClosed(page, info)
    await elementButton(page, 8).click()
    expect(await hashOf(page)).toBe('#element=O')

    await page.goBack()
    await expectClosed(page, info)
    expect(await hashOf(page)).toBe('')
    await expect(elementButton(page, 8)).toBeFocused()

    await page.goForward()
    await expect(inspector(page, info).getByRole('heading', { name: 'Oxygen', exact: true })).toBeVisible()
    expect(await hashOf(page)).toBe('#element=O')
    await page.goBack()
    await expectClosed(page, info)
  })

  test('on a docked layout each clicked element is its own history entry', async ({ page }, info) => {
    test.skip(!isDocked(info), 'the table stays usable behind the inspector only on wide screens')
    await load(page)
    await elementButton(page, 26).click()
    await elementButton(page, 8).click()
    await expect(inspector(page, info).getByRole('heading', { name: 'Oxygen', exact: true })).toBeVisible()
    await page.goBack()
    await expect(inspector(page, info).getByRole('heading', { name: 'Iron', exact: true })).toBeVisible()
    expect(await hashOf(page)).toBe('#element=Fe')
    await page.goBack()
    await expectClosed(page, info)
    await expect(elementButton(page, 26)).toBeFocused()
    await page.goForward()
    await page.goForward()
    await expect(inspector(page, info).getByRole('heading', { name: 'Oxygen', exact: true })).toBeVisible()
  })

  test('a pasted link opens the element, and Back clears the URL without leaving the site', async ({ page }, info) => {
    await load(page, '/#element=Cu')
    await expect(inspector(page, info).getByRole('heading', { name: 'Copper', exact: true })).toBeVisible()
    await backButton(page, info).click()
    await expectClosed(page, info)
    expect(await hashOf(page)).toBe('')
    expect(new URL(page.url()).pathname).toBe('/')
    await expect(page.locator('button[data-z]').first()).toBeVisible() // still on the app
  })

  test('Backspace keeps its native meaning: it edits text and never navigates', async ({ page }, info) => {
    await load(page)
    const search = page.getByRole('searchbox')
    await search.fill('abc')
    await page.keyboard.press('Backspace')
    await expect(search).toHaveValue('ab')
    expect(new URL(page.url()).pathname).toBe('/')

    await search.fill('')
    await elementButton(page, 26).click()
    await page.keyboard.press('Backspace')
    await expect(inspector(page, info).getByRole('heading', { name: 'Iron', exact: true })).toBeVisible()
    expect(await hashOf(page)).toBe('#element=Fe')
  })

  test('Enter in the search box opens the best match; Escape clears the text first (docked) and closes the inspector', async ({ page }, info) => {
    await load(page)
    const search = page.getByRole('searchbox')
    await search.fill('oxygen')
    await search.press('Enter')
    await expect(inspector(page, info).getByRole('heading', { name: 'Oxygen', exact: true })).toBeVisible()
    if (isDocked(info)) {
      await page.keyboard.press('Escape') // first Escape clears the search text
      await expect(search).toHaveValue('')
      await expect(inspector(page, info)).toBeVisible()
    }
    await page.keyboard.press('Escape')
    await expectClosed(page, info)
    await expect(search).toBeFocused()
  })

  test('Escape closes a term explanation first, then the inspector; focus returns to the term', async ({ page }, info) => {
    await load(page)
    await elementButton(page, 6).click()
    const term = inspector(page, info).getByRole('button', { name: 'Period', exact: true })
    await term.click()
    const explain = page.getByRole('dialog').filter({ hasText: 'Explain this simply' })
    await expect(explain.getByRole('heading', { name: 'Period' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(explain).toBeHidden()
    await expect(inspector(page, info).getByRole('heading', { name: 'Carbon', exact: true })).toBeVisible()
    await expect(term).toBeFocused()
    await page.keyboard.press('Escape')
    await expectClosed(page, info)
    expect(await hashOf(page)).toBe('')
  })

  test('filters and colour mode survive opening and closing an element', async ({ page }, info) => {
    await load(page)
    await page.getByLabel('State', { exact: true }).selectOption('Gas')
    await page.getByLabel('Colour the table by').selectOption('state')
    await expect(page.getByRole('status')).toContainText('11 of 118 elements match')
    await elementButton(page, 1).click()
    await expect(inspector(page, info).getByRole('heading', { name: 'Hydrogen', exact: true })).toBeVisible()
    await page.keyboard.press('Escape')
    await expectClosed(page, info)
    await expect(page.getByLabel('State', { exact: true })).toHaveValue('Gas')
    await expect(page.getByLabel('Colour the table by')).toHaveValue('state')
    await expect(page.getByRole('status')).toContainText('11 of 118 elements match')
    await expect(elementButton(page, 1)).toBeFocused()
  })
})
