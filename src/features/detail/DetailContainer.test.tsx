import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../../App.tsx'
import { getElementBySymbol } from '../../data/index.ts'
import type { AtomCanvasProps } from '../atom/AtomCanvas.tsx'
import { resetWebGL2Cache } from '../atom/webglSupport.ts'
import { DetailContainer } from './DetailContainer.tsx'

vi.mock('../atom/AtomCanvas.tsx', () => ({
  default: (props: AtomCanvasProps) => (
    <div
      data-testid="mock-atom-canvas"
      data-element={props.model.symbol}
      data-isotope={props.model.nucleus.massNumber}
      data-mode={props.mode}
      data-orbital-n={props.orbitalN}
      data-orbital-shape={props.orbitalShape}
      data-animate={props.animateElectrons ? 'true' : 'false'}
    />
  ),
}))

vi.mock('../atom/webglSupport.ts', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../atom/webglSupport.ts')>()
  return {
    ...actual,
    detectWebGL2: () => ({ supported: true, isSoftwareGl: false, renderer: 'Mock GPU' }),
  }
})

interface MediaController {
  setViewport: (next: { wide: boolean; small: boolean }) => void
}

function createDynamicMatchMedia(initial: { wide: boolean; small: boolean }): MediaController {
  let state = { ...initial }
  const entries: Array<{ query: string; listeners: Set<(event: MediaQueryListEvent) => void> }> = []

  const evaluate = (query: string): boolean => {
    if (query.includes('min-width: 1280px')) return state.wide
    if (query.includes('max-width: 767px')) return state.small
    return false
  }

  window.matchMedia = ((query: string) => {
    const entry = { query, listeners: new Set<(event: MediaQueryListEvent) => void>() }
    entries.push(entry)
    return {
      get matches() {
        return evaluate(query)
      },
      media: query,
      onchange: null,
      addEventListener: (_type: string, listener: EventListenerOrEventListenerObject) => {
        if (typeof listener === 'function') entry.listeners.add(listener as (e: MediaQueryListEvent) => void)
      },
      removeEventListener: (_type: string, listener: EventListenerOrEventListenerObject) => {
        if (typeof listener === 'function') entry.listeners.delete(listener as (e: MediaQueryListEvent) => void)
      },
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    } as MediaQueryList
  }) as typeof window.matchMedia

  return {
    setViewport(next) {
      state = { ...next }
      for (const entry of entries) {
        const matches = evaluate(entry.query)
        const event = { matches, media: entry.query } as MediaQueryListEvent
        for (const listener of entry.listeners) listener(event)
      }
    },
  }
}

const E = (sym: string) => getElementBySymbol(sym)!

describe('DetailContainer — responsive state persistence across docked/modal boundary', () => {
  let media: MediaController

  beforeEach(() => {
    localStorage.clear()
    history.replaceState(null, '', '/')
    resetWebGL2Cache()
    media = createDynamicMatchMedia({ wide: true, small: false })
  })

  afterEach(() => {
    localStorage.clear()
    history.replaceState(null, '', '/')
  })

  it('preserves Carbon-14, Orbital Model (2p), and Shell Electron Motion across 1440px -> 390px -> 1440px, then resolves Iron-56 on element switch', async () => {
    const user = userEvent.setup()
    const onBack = vi.fn()

    // 1. Desktop docked (1440px): open Carbon
    const { container, rerender } = render(
      <DetailContainer element={E('C')} docked={true} onBack={onBack} />,
    )

    // Wait for isotopes to load and select Carbon-14 in Shell Model
    const isoGroup = await screen.findByRole('group', { name: 'Isotopes of Carbon' }, { timeout: 10000 })
    await user.click(within(isoGroup).getByRole('button', { name: /^Carbon-14,/ }))

    let viewer = screen.getByTestId('atom-viewer')
    let canvas = await screen.findByTestId('mock-atom-canvas')
    expect(viewer).toHaveAttribute('data-element', 'C')
    expect(viewer).toHaveAttribute('data-isotope', '14')
    expect(viewer).toHaveAttribute('data-mode', 'shell')
    expect(viewer).toHaveAttribute('data-motion', 'on')
    expect(canvas).toHaveAttribute('data-isotope', '14')
    expect(canvas).toHaveAttribute('data-animate', 'true')

    // 2. Switch to Orbital Model and explicitly select 2p -> 2p_y
    await user.click(screen.getByRole('button', { name: 'Orbital Model' }))
    const subshellGroup = screen.getByRole('group', { name: 'Occupied subshells' })
    await user.click(within(subshellGroup).getByRole('button', { name: /^2p/ }))
    const orbitalGroup = screen.getByRole('group', { name: 'Orbitals in 2p' })
    await user.click(within(orbitalGroup).getByRole('button', { name: /2 p y orbital/i }))

    canvas = screen.getByTestId('mock-atom-canvas')
    expect(screen.getByTestId('atom-viewer')).toHaveAttribute('data-mode', 'orbital')
    expect(screen.getByTestId('atom-viewer')).toHaveAttribute('data-motion', 'off')
    expect(canvas).toHaveAttribute('data-mode', 'orbital')
    expect(canvas).toHaveAttribute('data-orbital-n', '2')
    expect(canvas).toHaveAttribute('data-orbital-shape', 'py')
    expect(canvas).toHaveAttribute('data-animate', 'false')

    // 3. Resize desktop -> mobile modal (390px: docked=false)
    rerender(<DetailContainer element={E('C')} docked={false} onBack={onBack} />)
    expect(container.querySelector('dialog[open]')).not.toBeNull()
    expect(container.querySelector('aside')).toBeNull()

    viewer = screen.getByTestId('atom-viewer')
    canvas = await screen.findByTestId('mock-atom-canvas')
    expect(viewer).toHaveAttribute('data-element', 'C')
    expect(viewer).toHaveAttribute('data-isotope', '14')
    expect(viewer).toHaveAttribute('data-mode', 'orbital')
    expect(viewer).toHaveAttribute('data-motion', 'off')
    expect(canvas).toHaveAttribute('data-isotope', '14')
    expect(canvas).toHaveAttribute('data-mode', 'orbital')
    expect(canvas).toHaveAttribute('data-orbital-n', '2')
    expect(canvas).toHaveAttribute('data-orbital-shape', 'py')
    expect(canvas).toHaveAttribute('data-animate', 'false')

    // 4. Resize mobile -> desktop docked (1440px: docked=true)
    rerender(<DetailContainer element={E('C')} docked={true} onBack={onBack} />)
    expect(container.querySelector('aside')).not.toBeNull()
    expect(container.querySelector('dialog')).toBeNull()

    viewer = screen.getByTestId('atom-viewer')
    canvas = await screen.findByTestId('mock-atom-canvas')
    expect(viewer).toHaveAttribute('data-element', 'C')
    expect(viewer).toHaveAttribute('data-isotope', '14')
    expect(viewer).toHaveAttribute('data-mode', 'orbital')
    expect(viewer).toHaveAttribute('data-motion', 'off')
    expect(canvas).toHaveAttribute('data-orbital-shape', 'py')
    expect(canvas).toHaveAttribute('data-animate', 'false')

    // 5. Return to Shell Model (Electron Motion remains ON) and resize desktop -> mobile -> desktop
    await user.click(screen.getByRole('button', { name: 'Shell Model' }))
    expect(screen.getByTestId('electron-motion-toggle')).toHaveTextContent('Electron Motion: ON')
    expect(screen.getByTestId('atom-viewer')).toHaveAttribute('data-motion', 'on')
    expect(screen.getByTestId('mock-atom-canvas')).toHaveAttribute('data-animate', 'true')

    rerender(<DetailContainer element={E('C')} docked={false} onBack={onBack} />)
    expect(screen.getByTestId('atom-viewer')).toHaveAttribute('data-isotope', '14')
    expect(screen.getByTestId('atom-viewer')).toHaveAttribute('data-mode', 'shell')
    expect(screen.getByTestId('atom-viewer')).toHaveAttribute('data-motion', 'on')
    expect(screen.getByTestId('electron-motion-toggle')).toHaveTextContent('Electron Motion: ON')
    expect(await screen.findByTestId('mock-atom-canvas')).toHaveAttribute('data-animate', 'true')

    rerender(<DetailContainer element={E('C')} docked={true} onBack={onBack} />)
    expect(screen.getByTestId('atom-viewer')).toHaveAttribute('data-isotope', '14')
    expect(screen.getByTestId('atom-viewer')).toHaveAttribute('data-mode', 'shell')
    expect(screen.getByTestId('atom-viewer')).toHaveAttribute('data-motion', 'on')
    expect(await screen.findByTestId('mock-atom-canvas')).toHaveAttribute('data-animate', 'true')

    // 6. Verify Orbital Mode NEVER activates shell-only electron animation even when Electron Motion was ON
    await user.click(screen.getByRole('button', { name: 'Orbital Model' }))
    expect(screen.getByTestId('atom-viewer')).toHaveAttribute('data-mode', 'orbital')
    expect(screen.getByTestId('atom-viewer')).toHaveAttribute('data-motion', 'off')
    expect(screen.getByTestId('mock-atom-canvas')).toHaveAttribute('data-animate', 'false')

    // Cross breakpoint again while Orbital is active and motion preference was ON -> still never animates in Orbital
    rerender(<DetailContainer element={E('C')} docked={false} onBack={onBack} />)
    expect(screen.getByTestId('atom-viewer')).toHaveAttribute('data-mode', 'orbital')
    expect(screen.getByTestId('atom-viewer')).toHaveAttribute('data-motion', 'off')
    expect(await screen.findByTestId('mock-atom-canvas')).toHaveAttribute('data-animate', 'false')

    // 7. Switch from Carbon to Iron -> must resolve Iron's default isotope (Iron-56), never Carbon's 14
    rerender(<DetailContainer element={E('Fe')} docked={true} onBack={onBack} />)
    viewer = screen.getByTestId('atom-viewer')
    canvas = await screen.findByTestId('mock-atom-canvas')
    expect(viewer).toHaveAttribute('data-element', 'Fe')
    expect(viewer).toHaveAttribute('data-isotope', '56')
    expect(canvas).toHaveAttribute('data-element', 'Fe')
    expect(canvas).toHaveAttribute('data-isotope', '56')
    expect(canvas).toHaveAttribute('data-orbital-n', '3')
    expect(canvas).toHaveAttribute('data-animate', 'false')
    expect(onBack).not.toHaveBeenCalled()
  })

  it('resets cleanly to defaults when the inspector is fully closed and reopened', async () => {
    const user = userEvent.setup()
    const onBack = vi.fn()
    const { rerender } = render(<DetailContainer element={E('C')} docked={true} onBack={onBack} />)

    const isoGroup = await screen.findByRole('group', { name: 'Isotopes of Carbon' })
    await user.click(within(isoGroup).getByRole('button', { name: /^Carbon-14,/ }))
    await user.click(screen.getByTestId('electron-motion-toggle'))
    await user.click(screen.getByRole('button', { name: 'Orbital Model' }))

    // Close inspector completely
    rerender(<DetailContainer element={null} docked={true} onBack={onBack} />)
    expect(screen.queryByTestId('atom-viewer')).toBeNull()

    // Reopen Carbon -> fresh default Carbon-12, Shell Model, Electron Motion ON
    rerender(<DetailContainer element={E('C')} docked={true} onBack={onBack} />)
    const viewer = await screen.findByTestId('atom-viewer')
    expect(viewer).toHaveAttribute('data-isotope', '12')
    expect(viewer).toHaveAttribute('data-mode', 'shell')
    expect(viewer).toHaveAttribute('data-motion', 'on')
  })

  it('preserves full App inspector state when matchMedia crosses desktop <-> mobile breakpoint', async () => {
    const user = userEvent.setup()
    const { container } = render(<App />)

    // Select Carbon from the periodic table on desktop (wide: true)
    await user.click(screen.getByRole('button', { name: /^6 C Carbon / }))
    const aside = screen.getByRole('complementary', { name: 'Element details' })
    const isoGroup = await within(aside).findByRole('group', { name: 'Isotopes of Carbon' })
    await user.click(within(isoGroup).getByRole('button', { name: /^Carbon-14,/ }))
    await user.click(within(aside).getByRole('button', { name: 'Orbital Model' }))

    const subGroup = within(aside).getByRole('group', { name: 'Occupied subshells' })
    await user.click(within(subGroup).getByRole('button', { name: /^2p/ }))

    // Cross breakpoint to mobile (390px: wide: false, small: true)
    act(() => {
      media.setViewport({ wide: false, small: true })
    })

    const dialog = container.querySelector('dialog[open]')
    expect(dialog).not.toBeNull()
    expect(within(dialog as HTMLElement).getByTestId('atom-viewer')).toHaveAttribute('data-element', 'C')
    expect(within(dialog as HTMLElement).getByTestId('atom-viewer')).toHaveAttribute('data-isotope', '14')
    expect(within(dialog as HTMLElement).getByTestId('atom-viewer')).toHaveAttribute('data-mode', 'orbital')
    expect(within(dialog as HTMLElement).getByTestId('atom-viewer')).toHaveAttribute('data-motion', 'off')

    // Cross breakpoint back to desktop (1440px: wide: true, small: false)
    act(() => {
      media.setViewport({ wide: true, small: false })
    })

    const restoredAside = screen.getByRole('complementary', { name: 'Element details' })
    expect(within(restoredAside).getByTestId('atom-viewer')).toHaveAttribute('data-element', 'C')
    expect(within(restoredAside).getByTestId('atom-viewer')).toHaveAttribute('data-isotope', '14')
    expect(within(restoredAside).getByTestId('atom-viewer')).toHaveAttribute('data-mode', 'orbital')
    expect(within(restoredAside).getByTestId('atom-viewer')).toHaveAttribute('data-motion', 'off')
  })
})
