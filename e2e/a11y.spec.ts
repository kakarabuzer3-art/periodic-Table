import { expect, test } from '@playwright/test'
import { axe, elementButton, expectClosed, inspector, isSmall, load } from './helpers.ts'

// axe-core runs in the real browser against the rendered page. A passing run is evidence about the rules axe can check
// automatically (roughly a third of WCAG). It is NOT a claim of WCAG conformance: manual keyboard, screen-reader and zoom review is still needed.
test.describe('axe-core in a real browser (WCAG 2.0/2.1/2.2 A and AA, plus best practices)', () => {
  // axe scans a page with ~120 tiles several times; on a busy machine 30s is too tight. A slow scan is not a failed scan.
  test.setTimeout(90_000)

  test('home screen', async ({ page }, info) => {
    await load(page)
    expect(await axe(page, info, 'home')).toEqual([])
  })

  test('table view and list view', async ({ page }, info) => {
    await load(page)
    await page.getByRole('button', { name: 'Table' }).click()
    expect(await axe(page, info, 'table view')).toEqual([])
    await page.getByRole('button', { name: 'List' }).click()
    expect(await axe(page, info, 'list view')).toEqual([])
  })

  test('element inspector open, with its sources panel expanded', async ({ page }, info) => {
    await load(page)
    await elementButton(page, 79).click()
    await expect(inspector(page, info).getByRole('heading', { name: 'Gold', exact: true })).toBeVisible()
    expect(await axe(page, info, 'inspector')).toEqual([])
    await inspector(page, info).getByText(/Sources and reuse terms for Gold/).click()
    expect(await axe(page, info, 'inspector sources expanded')).toEqual([])
  })

  test('predicted and estimated inspectors (oganesson, francium)', async ({ page }, info) => {
    await load(page)
    for (const z of [118, 87]) {
      await elementButton(page, z).click()
      await expect(inspector(page, info).locator('[data-confidence]').first()).toBeVisible()
      expect(await axe(page, info, `inspector z=${z}`)).toEqual([])
      await page.keyboard.press('Escape')
      await expectClosed(page, info)
    }
  })

  test('term explanation dialog', async ({ page }, info) => {
    await load(page)
    await elementButton(page, 6).click()
    await inspector(page, info).getByRole('button', { name: 'Period', exact: true }).click()
    await expect(page.getByRole('dialog').filter({ hasText: 'Explain this simply' })).toBeVisible()
    expect(await axe(page, info, 'term dialog')).toEqual([])
  })

  test('colour modes (tile text contrast): state, density, family', async ({ page }, info) => {
    test.skip(isSmall(info), 'colour is checked in the table view on the wider widths; the list view is covered above')
    await load(page)
    for (const [, id] of [['Physical state', 'state'], ['Density', 'density'], ['Melting point', 'melting']] as const) {
      await page.getByLabel('Colour the table by').selectOption(id)
      expect(await axe(page, info, `colour mode ${id}`)).toEqual([])
    }
  })

  test('filtered state with the status line', async ({ page }, info) => {
    await load(page)
    await page.getByLabel('State', { exact: true }).selectOption('Gas')
    expect(await axe(page, info, 'state filter')).toEqual([])
  })
})

// axe reports colour contrast on coloured tiles as "incomplete" (it cannot resolve color-mix backgrounds). This check computes WCAG contrast
// itself from the browser's resolved colours for every tile in the real rendering: atomic number, symbol and (where shown) the value.
test.describe('tile text contrast, computed from resolved colours', () => {
  for (const mode of ['family', 'metal', 'block', 'state', 'origin', 'electronegativity', 'ionization', 'affinity', 'melting', 'boiling', 'density']) {
    test(`mode ${mode}`, async ({ page }, info) => {
      test.skip(info.project.name !== 'w1440', 'tile colours do not depend on the viewport; checked once at 1440px')
      await load(page)
      const ids = await page.getByLabel('Colour the table by').locator('option').evaluateAll((os) => os.map((o) => (o as HTMLOptionElement).value))
      expect(ids).toContain(mode)
      await page.getByLabel('Colour the table by').selectOption(mode)
      const worst = await page.locator('button[data-z]').evaluateAll((tiles) => {
        const toRGB = (css: string) => {
          const c = document.createElement('canvas')
          c.width = c.height = 1
          const x = c.getContext('2d')!
          x.fillStyle = css
          x.fillRect(0, 0, 1, 1)
          const d = x.getImageData(0, 0, 1, 1).data
          return [d[0]!, d[1]!, d[2]!] as const
        }
        const lum = ([r, g, b]: readonly number[]) => {
          const f = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
          return 0.2126 * f(r!) + 0.7152 * f(g!) + 0.0722 * f(b!)
        }
        const ratio = (a: readonly number[], b: readonly number[]) => {
          const [hi, lo] = [lum(a), lum(b)].sort((p, q) => q - p)
          return (hi! + 0.05) / (lo! + 0.05)
        }
        const rootStyle = getComputedStyle(document.documentElement)
        const hatchBgs = [
          toRGB(rootStyle.getPropertyValue('--color-panel').trim() || '#121b2a'),
          toRGB(rootStyle.getPropertyValue('--color-panel-2').trim() || '#1a2640'),
        ]
        let min = Infinity
        let where = ''
        for (const t of tiles) {
          const cs = getComputedStyle(t)
          const bgs =
            t.getAttribute('data-nodata') === 'true' || cs.backgroundImage !== 'none'
              ? hatchBgs
              : [toRGB(cs.backgroundColor)]
          for (const sel of ['.tile-z', '.tile-sym', '.tile-mass']) {
            const el = t.querySelector<HTMLElement>(sel)
            if (!el || getComputedStyle(el).display === 'none') continue
            const fg = toRGB(getComputedStyle(el).color)
            for (const bg of bgs) {
              const r = ratio(fg, bg)
              if (r < min) {
                min = r
                where = `z${(t as HTMLElement).dataset.z} ${sel}${t.getAttribute('data-nodata') === 'true' ? ' (hatched)' : ''}`
              }
            }
          }
        }
        return { min, where }
      })
      console.log(`contrast ${mode}: worst ${worst.min.toFixed(2)}:1 at ${worst.where}`)
      expect(worst.min, worst.where).toBeGreaterThanOrEqual(4.5)
    })
  }
})
