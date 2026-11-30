import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getElementBySymbol } from '../../data/index.ts'
import rawIsotopes from '../../data/isotopes.json'
import { isotopesOf } from '../../data/isotopeLoader.ts'
import { IsotopeFileSchema, defaultIsotope } from '../../domain/isotopes.ts'
import type { AtomCanvasProps } from './AtomCanvas.tsx'
import { AtomViewer } from './AtomViewer.tsx'
import { resetWebGL2Cache } from './webglSupport.ts'

// Capture props passed to lazy AtomCanvas so we verify exact frameloop/motion gating in unit tests.
const capturedCanvasProps: AtomCanvasProps[] = []

vi.mock('./AtomCanvas.tsx', () => ({
  default: (props: AtomCanvasProps) => {
    capturedCanvasProps.push(props)
    return (
      <div
        data-testid="mock-atom-canvas"
        data-animate={props.animateElectrons ? 'true' : 'false'}
        data-mode={props.mode}
        data-element={props.model.symbol}
      />
    )
  },
}))

vi.mock('./webglSupport.ts', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./webglSupport.ts')>()
  return {
    ...actual,
    detectWebGL2: () => ({ supported: true, isSoftwareGl: false, renderer: 'Mock GPU' }),
  }
})

const isotopeFile = IsotopeFileSchema.parse(rawIsotopes)
const E = (sym: string) => getElementBySymbol(sym)!
const defaultIso = (sym: string) => defaultIsotope(isotopesOf(isotopeFile, E(sym).number))!

let ioCallback: ((entries: IntersectionObserverEntry[]) => void) | null = null

class MockIntersectionObserver {
  constructor(cb: (entries: IntersectionObserverEntry[]) => void) {
    ioCallback = cb
  }
  observe() {}
  disconnect() {}
  unobserve() {}
}

describe('Electron Motion toggle — ON/OFF, visibility pause, mode isolation & element switching', () => {
  const originalIO = globalThis.IntersectionObserver

  beforeEach(() => {
    capturedCanvasProps.length = 0
    ioCallback = null
    resetWebGL2Cache()
    globalThis.IntersectionObserver = MockIntersectionObserver as unknown as typeof IntersectionObserver
    window.matchMedia = ((query: string) => ({
      matches: false,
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
    globalThis.IntersectionObserver = originalIO
  })

  it('toggles Electron Motion ON/OFF, switches labels, pauses in Orbital mode and off-screen, and preserves safely across elements', async () => {
    const user = userEvent.setup()
    const { rerender } = render(
      <AtomViewer
        element={E('C')}
        selectedIsotope={defaultIso('C')}
        isotopesLoading={false}
        isotopesFailed={false}
      />,
    )

    const canvas = await screen.findByTestId('mock-atom-canvas')
    const toggle = screen.getByTestId('electron-motion-toggle')

    // ON by default -> active electron animation with educational approximation label
    expect(toggle).toBeEnabled()
    expect(toggle).toHaveTextContent('Electron Motion: ON')
    expect(toggle).toHaveAttribute('aria-pressed', 'true')
    expect(canvas).toHaveAttribute('data-animate', 'true')
    expect(screen.getByTestId('shell-model-label')).toHaveTextContent(
      'Animated Bohr-Style Shell Model — Educational Approximation',
    )

    // Turn OFF -> static shell model label preserved
    await user.click(toggle)
    expect(toggle).toHaveTextContent('Electron Motion: OFF')
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    expect(canvas).toHaveAttribute('data-animate', 'false')
    expect(screen.getByTestId('shell-model-label')).toHaveTextContent(
      'Educational shell model — a simplified representation, not literal electron orbits.',
    )

    // Turn back ON -> single animation loop active
    await user.click(toggle)
    expect(toggle).toHaveTextContent('Electron Motion: ON')
    expect(toggle).toHaveAttribute('aria-pressed', 'true')
    expect(canvas).toHaveAttribute('data-animate', 'true')

    // Switch elements (Carbon -> Iron -> Oganesson) -> motion safely preserved for new element
    for (const sym of ['Fe', 'Cu', 'Au', 'U', 'Og'] as const) {
      rerender(
        <AtomViewer
          element={E(sym)}
          selectedIsotope={defaultIso(sym)}
          isotopesLoading={false}
          isotopesFailed={false}
        />,
      )
      expect(screen.getByTestId('mock-atom-canvas')).toHaveAttribute('data-element', sym)
      expect(screen.getByTestId('mock-atom-canvas')).toHaveAttribute('data-animate', 'true')
    }

    // Scroll out of viewport -> automatically pauses animation (animateElectrons = false)
    act(() => {
      ioCallback?.([{ isIntersecting: false } as IntersectionObserverEntry])
    })
    expect(screen.getByTestId('mock-atom-canvas')).toHaveAttribute('data-animate', 'false')

    // Scroll back into viewport -> resumes cleanly
    act(() => {
      ioCallback?.([{ isIntersecting: true } as IntersectionObserverEntry])
    })
    expect(screen.getByTestId('mock-atom-canvas')).toHaveAttribute('data-animate', 'true')

    // Switch to Orbital Model -> stops shell animation (demand mode) & keeps Orbital Model unchanged
    await user.click(screen.getByRole('button', { name: 'Orbital Model' }))
    expect(screen.getByTestId('mock-atom-canvas')).toHaveAttribute('data-mode', 'orbital')
    expect(screen.getByTestId('mock-atom-canvas')).toHaveAttribute('data-animate', 'false')

    // Switch back to Shell Model -> resumes ON state, then turn OFF -> restores static label & demand mode
    await user.click(screen.getByRole('button', { name: 'Shell Model' }))
    expect(screen.getByTestId('mock-atom-canvas')).toHaveAttribute('data-animate', 'true')
    await user.click(screen.getByTestId('electron-motion-toggle'))
    expect(screen.getByTestId('electron-motion-toggle')).toHaveTextContent('Electron Motion: OFF')
    expect(screen.getByTestId('mock-atom-canvas')).toHaveAttribute('data-animate', 'false')
    expect(screen.getByTestId('shell-model-label')).toHaveTextContent(
      'Educational shell model — a simplified representation, not literal electron orbits.',
    )
  })
})
