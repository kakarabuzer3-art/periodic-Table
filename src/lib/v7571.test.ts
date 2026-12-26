import { describe, expect, it } from 'vitest'
import { elements } from '../data/index.ts'
import { compareRows } from './compare.ts'
import { csvEscape } from './dataExport.ts'
import { balanceEquation, prettyFormula, stoichiometry } from './equationBalancer.ts'

import indexHtml from '../../index.html?raw'
import appSrc from '../App.tsx?raw'
import fullScreenSrc from '../features/detail/FullScreenDetailModal.tsx?raw'
import vaultSrc from '../features/detail/RealWorldVault.tsx?raw'
import phase2Src from '../features/explore/Phase2FullScreen.tsx?raw'
import quantumSrc from '../features/explore/QuantumPeriodicTableModal.tsx?raw'
import reactionSrc from '../features/explore/ReactionSynthesisModal.tsx?raw'
import swSrc from '../../public/sw.js?raw'
const SOURCES: Record<string, string> = {
  '../../index.html': indexHtml,
  '../App.tsx': appSrc,
  '../features/detail/FullScreenDetailModal.tsx': fullScreenSrc,
  '../features/detail/RealWorldVault.tsx': vaultSrc,
  '../features/explore/Phase2FullScreen.tsx': phase2Src,
  '../features/explore/QuantumPeriodicTableModal.tsx': quantumSrc,
  '../features/explore/ReactionSynthesisModal.tsx': reactionSrc,
  '../../public/sw.js': swSrc,
}
const read = (p: string) => SOURCES[p]!

describe('v7.57.1 ten small mistakes', () => {
  it('balancer plain charge digit is superscript, not subscript', () => {
    expect(prettyFormula('Ba2+')).toBe('Ba²⁺')
    expect(prettyFormula('Fe3+')).toBe('Fe³⁺')
    expect(prettyFormula('SO42-')).toBe('SO₄²⁻')
    expect(prettyFormula('CO32-')).toBe('CO₃²⁻')
    expect(prettyFormula('NH4+')).toBe('NH₄+')
    expect(prettyFormula('NO3-')).toBe('NO₃-')
    expect(prettyFormula('H2O')).toBe('H₂O')
  })
  it('CSV negative numbers stay numbers, text formulas stay guarded', () => {
    expect(csvEscape(-72.8)).toBe('-72.8')
    expect(csvEscape('-72.8')).toBe("'-72.8")
    expect(csvEscape('=1+1')).toBe("'=1+1")
  })
  it('index.html has canonical, og:url and pre-paint theme', () => {
    const html = read('../../index.html')
    // v7.58.0: canonical/og:url come only from the SEO plugin (no duplicate),
    // theme init is an external file so CSP script-src 'self' allows it.
    expect(html).not.toContain('rel="canonical"')
    expect(html).toContain('<script src="/theme-init.js"></script>')
  })
  it('skip link targets the one main landmark', () => {
    const app = read('../App.tsx')
    expect(app).toContain('href="#main-content"')
    expect(app).toContain('<main id="main-content"')
  })
  it('modals do not add a second h1 or main', () => {
    for (const p of [
      '../features/detail/FullScreenDetailModal.tsx',
      '../features/explore/Phase2FullScreen.tsx',
      '../features/explore/QuantumPeriodicTableModal.tsx',
      '../features/explore/ReactionSynthesisModal.tsx',
    ]) {
      const src = read(p)
      expect(src, p).not.toContain('<h1')
      expect(src, p).not.toContain('<main')
    }
  })
  it('price benchmark is labelled indicative with FX source', () => {
    const src = read('../features/detail/RealWorldVault.tsx')
    expect(src).toContain('not a live spot price')
    expect(src).toContain('currency.source')
  })
  it('compare marks predicted values', () => {
    const og = elements.find((e) => e.symbol === 'Og')!
    const fe = elements.find((e) => e.symbol === 'Fe')!
    const rows = compareRows([fe, og])
    const boiling = rows.find((r) => r.label === 'Boiling point')!
    expect(boiling.values[1]).toContain('(predicted)')
    expect(boiling.values[0]).not.toContain('(predicted)')
  })
  it('service worker precaches static chunks only and prunes old assets', () => {
    const sw = read('../../public/sw.js')
    expect(sw).toContain("const CACHE = 'periodic-table-v4'")
    expect(sw).toContain('STATIC imports')
    expect(sw).toContain('cache.delete(req)')
  })
  it('stoichiometry invents no catalyst mass', () => {
    const r = balanceEquation('H2 + O2 + Pt -> H2O + Pt', elements)
    if (!r.ok) throw new Error(r.error)
    const h2 = r.species.findIndex((s) => s.formula === 'H2')
    const pt = r.species.findIndex((s) => s.formula === 'Pt')
    const out = stoichiometry(r.species, [{ index: h2, amount: 2, unit: 'mol' }])
    if ('error' in out) throw new Error(out.error)
    expect(out.rows.some((row) => row.formula === 'Pt')).toBe(false)
    expect(stoichiometry(r.species, [{ index: pt, amount: 1, unit: 'g' }])).toHaveProperty('error')
  })
  it('reaction count buttons are 32px touch targets', () => {
    const src = read('../features/explore/ReactionSynthesisModal.tsx')
    expect(src).not.toContain('grid h-5 w-5')
    expect(src).toContain('grid h-8 w-8')
  })
})
