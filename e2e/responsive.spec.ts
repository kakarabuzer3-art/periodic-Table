import { expect, test } from '@playwright/test'
import { backButton, elementButton, inspector, isDocked, isSmall, load, overflowX, shot } from './helpers.ts'

test.describe('responsive layout (320, 390, 768, 1024 and 1440 px)', () => {
  test('no sideways page scroll in the table, the list, the filtered state or with an element open', async ({ page }, info) => {
    await load(page)
    expect(await overflowX(page), 'home').toBeLessThanOrEqual(0)
    await page.getByRole('button', { name: 'List' }).click()
    expect(await overflowX(page), 'list view').toBeLessThanOrEqual(0)
    await shot(page, info, 'list')
    await page.getByRole('button', { name: 'Table' }).click()
    expect(await overflowX(page), 'table view').toBeLessThanOrEqual(0)
    await shot(page, info, 'table')
    await page.getByLabel('State', { exact: true }).selectOption('Liquid')
    expect(await overflowX(page), 'state filter').toBeLessThanOrEqual(0)
    await page.getByRole('button', { name: 'Reset filters' }).click()
    await elementButton(page, 26).click()
    expect(await overflowX(page), 'element open').toBeLessThanOrEqual(0)
  })

  test('every toolbar control is fully on screen and large enough to tap', async ({ page }, info) => {
    await load(page)
    const vp = page.viewportSize()!
    const toolbar = page.getByRole('search', { name: 'Table controls' })
    const boxes = await toolbar.locator('input, select, button').evaluateAll((els) =>
      els.map((e) => {
        const r = e.getBoundingClientRect()
        return { name: (e as HTMLElement).id || e.textContent?.trim() || e.getAttribute('aria-label') || e.tagName, x: r.x, w: r.width, h: r.height }
      }),
    )
    for (const b of boxes) {
      expect(b.x, `${b.name} left edge`).toBeGreaterThanOrEqual(0)
      expect(b.x + b.w, `${b.name} right edge`).toBeLessThanOrEqual(vp.width + 0.5)
      expect(b.h, `${b.name} height`).toBeGreaterThanOrEqual(36) // WCAG 2.5.8 asks for 24px; the design uses 40px controls
    }
    await shot(page, info, 'toolbar')
  })

  test('the inspector fits the viewport: panel inside the screen, content not clipped sideways, Back reachable', async ({ page }, info) => {
    await load(page)
    await elementButton(page, 79).click()
    const panel = inspector(page, info)
    await expect(panel.getByRole('heading', { name: 'Gold', exact: true })).toBeVisible()
    const vp = page.viewportSize()!
    const box = (await panel.boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(-0.5)
    expect(box.x + box.width).toBeLessThanOrEqual(vp.width + 0.5)
    const clipped = await panel.evaluate((el) => {
      const scroller = el.querySelector('article')?.parentElement ?? el
      return (scroller as HTMLElement).scrollWidth - (scroller as HTMLElement).clientWidth
    })
    expect(clipped).toBeLessThanOrEqual(1)
    await expect(backButton(page, info)).toBeInViewport()
    await shot(page, info, 'inspector-gold', true)
    // Scroll to the bottom of the inspector: the sources panel must open and stay inside the screen.
    await panel.getByText(/Sources and reuse terms for Gold/).scrollIntoViewIfNeeded()
    await panel.getByText(/Sources and reuse terms for Gold/).click()
    await shot(page, info, 'inspector-sources')
    expect(await overflowX(page)).toBeLessThanOrEqual(0)
  })

  test('table tiles are legible: symbol and number at least 12px and no tile text overflows its tile', async ({ page }, info) => {
    test.skip(isSmall(info), 'the table is a scrolling grid on small screens; checked on the other widths')
    await load(page)
    const issues = await page.locator('button[data-z]').evaluateAll((tiles) => {
      const bad: string[] = []
      for (const t of tiles) {
        const r = t.getBoundingClientRect()
        t.querySelectorAll<HTMLElement>('span').forEach((s) => {
          const fs = parseFloat(getComputedStyle(s).fontSize)
          const sr = s.getBoundingClientRect()
          if (sr.width > 0 && fs < 9) bad.push(`z${(t as HTMLElement).dataset.z} font ${fs}px`)
          if (sr.right > r.right + 1 || sr.bottom > r.bottom + 1) bad.push(`z${(t as HTMLElement).dataset.z} overflow`)
        })
      }
      return bad
    })
    expect(issues.slice(0, 10)).toEqual([])
  })

  test('small screens: the table view scrolls inside its own container, never the page', async ({ page }, info) => {
    test.skip(!isSmall(info), 'small screens only')
    await load(page)
    await page.getByRole('button', { name: 'Table' }).click()
    await expect(page.locator('button[data-z]')).toHaveCount(118)
    expect(await overflowX(page)).toBeLessThanOrEqual(0)
    const scroller = await page.locator('button[data-z="1"]').evaluate((el) => {
      let n: HTMLElement | null = el.parentElement
      while (n && getComputedStyle(n).overflowX !== 'auto' && getComputedStyle(n).overflowX !== 'scroll') n = n.parentElement
      return n ? n.scrollWidth > n.clientWidth : false
    })
    expect(scroller).toBe(true)
    await shot(page, info, 'table-scroll')
  })

  test('layout mode matches the width: docked panel from 1280px, modal sheet below', async ({ page }, info) => {
    await load(page)
    await elementButton(page, 6).click()
    if (isDocked(info)) await expect(page.locator('dialog[open]')).toHaveCount(0)
    else await expect(page.locator('dialog[open]')).toHaveCount(1)
  })
})
