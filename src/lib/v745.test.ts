import { describe, expect, it, vi } from 'vitest'
import { elements } from '../data/index.ts'
import { createLazySection, scheduleIdlePreload } from './lazyWithRetry.tsx'
import { buildModeView, stabilizeTones } from './tableModes.ts'

describe('v7.45.0 dimmer speed + instant sections', () => {
  it('scrubbing temperature does not change per-tile tone text', () => {
    const at = (k: number) => buildModeView('state', elements, k).tone(elements[25]!)
    // Iron stays solid across this range: its tone must be identical, or all
    // 118 tiles re-render on every scrub frame (the reported hang).
    expect(at(500)).toEqual(at(900))
    expect(at(900)?.full).not.toContain('900')
  })

  it('stabilizeTones reuses unchanged tone objects', () => {
    const tones = (k: number) => {
      const view = buildModeView('state', elements, k)
      return elements.map((e) => view.tone(e))
    }
    const prev = tones(500)
    const next = stabilizeTones(prev, tones(900))
    const reused = next.filter((t, i) => t === prev[i]).length
    expect(reused).toBeGreaterThan(100)
  })

  it('preload fetches the chunk once and shares the promise', async () => {
    const loader = vi.fn(async () => ({ default: () => null }))
    const section = createLazySection(loader as never)
    await Promise.all([section.preload(), section.preload()])
    expect(loader).toHaveBeenCalledTimes(1)
  })

  it('idle preload is skipped on Save-Data', () => {
    Object.defineProperty(navigator, 'connection', {
      value: { saveData: true },
      configurable: true,
    })
    const preload = vi.fn(async () => {})
    scheduleIdlePreload([preload])
    expect(preload).not.toHaveBeenCalled()
    Object.defineProperty(navigator, 'connection', { value: undefined, configurable: true })
  })
})
