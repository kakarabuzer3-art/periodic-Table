import AxeBuilder from '@axe-core/playwright'
import { appendFileSync, mkdirSync } from 'node:fs'
import { expect, type Locator, type Page, type TestInfo } from '@playwright/test'

/** The app switches layout at these widths (see useMediaQuery in ExploreScreen). */
export const DOCKED_FROM = 1280
export const SMALL_BELOW = 768

export const widthOf = (info: TestInfo) => info.project.use.viewport!.width
export const isDocked = (info: TestInfo) => widthOf(info) >= DOCKED_FROM
export const isSmall = (info: TestInfo) => widthOf(info) < SMALL_BELOW

export const shot = async (page: Page, info: TestInfo, name: string, fullPage = false) => {
  mkdirSync('e2e/screenshots', { recursive: true })
  await page.screenshot({ path: `e2e/screenshots/${info.project.name}-${name}.png`, fullPage })
}

/** The button for an element in whichever view is showing (table tile or list row). */
export const elementButton = (page: Page, z: number): Locator => page.locator(`button[data-z="${z}"]`)

/** Where the inspector is: a docked panel on wide screens, a modal sheet otherwise. */
export const inspector = (page: Page, info: TestInfo): Locator =>
  isDocked(info) ? page.getByRole('complementary', { name: 'Element details' }) : page.locator('dialog[open]').filter({ has: page.getByRole('button', { name: 'Back to table' }) })

export const backButton = (page: Page, info: TestInfo) => inspector(page, info).getByRole('button', { name: 'Back to table' })

export const hashOf = (page: Page) => page.evaluate(() => window.location.hash)

export async function load(page: Page, path = '/') {
  await page.goto(path)
  // The app renders after a dynamic import; wait for the first element button of either view.
  await expect(page.locator('button[data-z]').first()).toBeVisible()
}

export function collectErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`)
  })
  return errors
}

export const overflowX = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

/** Runs axe (WCAG 2.0/2.1/2.2 A and AA rules plus best practices), appends every finding to a report and returns serious/critical ones. */
export async function axe(page: Page, info: TestInfo, label: string): Promise<string[]> {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()
  mkdirSync('e2e/reports', { recursive: true })
  appendFileSync(
    'e2e/reports/axe.jsonl',
    JSON.stringify({
      project: info.project.name,
      label,
      passes: results.passes.length,
      violations: results.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help, targets: v.nodes.slice(0, 3).map((n) => n.target.join(' ')) })),
      incomplete: results.incomplete.map((v) => ({ id: v.id, nodes: v.nodes.length })),
    }) + '\n',
  )
  return results.violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id} (${v.impact}): ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)
}

/**
 * The inspector is closed. A docked panel stays on screen as an empty "select an element" placeholder, so closed means
 * "no element shown in it"; a modal sheet is closed when no dialog is open.
 */
export async function expectClosed(page: Page, info: TestInfo) {
  if (isDocked(info)) await expect(page.getByRole('complementary', { name: 'Element details' }).locator('article')).toHaveCount(0)
  else await expect(page.locator('dialog[open]')).toHaveCount(0)
}
