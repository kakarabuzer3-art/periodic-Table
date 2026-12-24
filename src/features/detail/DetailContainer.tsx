import { useCallback, useEffect, useId, useMemo, useRef, useState, type RefObject } from 'react'
import { isotopesOf, loadIsotopes } from '../../data/isotopeLoader.ts'
import { defaultIsotope, type Isotope, type IsotopeFile } from '../../domain/isotopes.ts'
import type { ElementRecord } from '../../domain/schema.ts'
import { resolvePanelScrollTop, sectionScrollTop } from '../../lib/panelScroll.ts'
import type { AtomViewMode, CameraSnapshot } from '../atom/AtomScene.tsx'
import type { AtomViewState, OrbitalSelection } from '../atom/AtomViewer.tsx'
import { DetailPanel } from './DetailPanel.tsx'
import { ElementSpotlight } from './ElementSpotlight.tsx'

interface Props {
  element: ElementRecord | null
  hoveredElement?: ElementRecord | null
  onSelectElement?: (z: number) => void
  /** True on wide screens: panel is docked beside the table. Otherwise it is a modal sheet. */
  docked: boolean
  /** Goes back one step in browser history (or clears a pasted link). Same action as Escape and the browser Back button. */
  onBack: () => void
}

interface PanelSharedProps {
  isotopeFile: IsotopeFile | null
  isotopesFailed: boolean
  onRetryIsotopes: () => void
  isotopeList: readonly Isotope[]
  selectedIsotope: Isotope | undefined
  onSelectIsotope: (massNumber: number) => void
  atomViewState: AtomViewState
  cameraSnapshotRef: RefObject<CameraSnapshot | null>
  onModeChange: (mode: AtomViewMode) => void
  onOrbitalSelectionChange: (selection: OrbitalSelection | null) => void
  onElectronMotionChange: (enabled: boolean) => void
  /**
   * v7: scrolls to a section INSIDE the docked panel's own scroll container.
   * Only provided for the docked panel; the modal sheet uses the panel's fallback.
   */
  onJumpToSection?: (sectionId: string) => void
}

function defaultMotionEnabled() {
  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return false
  }
  return true
}

export function DetailContainer({ element, hoveredElement = null, onSelectElement, docked, onBack }: Props) {
  const headingId = useId()

  // Single source of truth owned above the responsive docked/modal boundary so crossing the
  // viewport breakpoint preserves element, isotope, Shell/Orbital mode, subshell/orbital, and Electron Motion.
  const [isotopeFile, setIsotopeFile] = useState<IsotopeFile | null>(null)
  const [isotopesFailed, setIsotopesFailed] = useState(false)
  const [prevElementNumber, setPrevElementNumber] = useState<number | null>(element?.number ?? null)
  const [chosenIsotopeA, setChosenIsotopeA] = useState<number | null>(null)
  const [mode, setMode] = useState<AtomViewMode>('shell')
  const [orbitalSelection, setOrbitalSelection] = useState<OrbitalSelection | null>(null)
  const [electronMotion, setElectronMotion] = useState(defaultMotionEnabled)
  const cameraSnapshotRef = useRef<CameraSnapshot | null>(null)

  // v7: the docked panel is its own scroll container (see the <aside> below). These own
  // its scroll position so picking a new element from the table never moves the table.
  const asideRef = useRef<HTMLElement | null>(null)
  const [showBackToTop, setShowBackToTop] = useState(false)

  const currentElementNumber = element?.number ?? null
  if (prevElementNumber !== currentElementNumber) {
    setPrevElementNumber(currentElementNumber)
    // Always resolve the new element's default isotope and default subshell when switching elements or closing.
    setChosenIsotopeA(null)
    setOrbitalSelection(null)
    if (currentElementNumber === null) {
      // Inspector fully closed: start fresh on next element open.
      setMode('shell')
      setElectronMotion(defaultMotionEnabled())
    }
  }

  useEffect(() => {
    cameraSnapshotRef.current = null
    // v7: when a new element is picked, KEEP the panel scroll where it stopped — the
    // new element's properties show from that same scroll position. Only clamp the
    // position if the new (shorter) content cannot hold it. Never scroll to top here.
    const aside = asideRef.current
    if (aside) {
      const next = resolvePanelScrollTop(aside.scrollTop, aside.scrollHeight - aside.clientHeight)
      if (next !== aside.scrollTop) aside.scrollTop = next
    }
  }, [currentElementNumber])

  // Keep isotope loading strictly on-demand (triggered only when an element is actually inspected).
  useEffect(() => {
    if (!element || isotopeFile || isotopesFailed) return
    let alive = true
    loadIsotopes()
      .then((f) => {
        if (alive) setIsotopeFile(f)
      })
      .catch(() => {
        if (alive) setIsotopesFailed(true)
      })
    return () => {
      alive = false
    }
  }, [element, isotopeFile, isotopesFailed])

  const isotopeList = useMemo(
    () => (isotopeFile && element ? isotopesOf(isotopeFile, element.number) : []),
    [isotopeFile, element],
  )

  const selectedIsotope = useMemo(
    () => isotopeList.find((i) => i.a === chosenIsotopeA) ?? defaultIsotope(isotopeList),
    [isotopeList, chosenIsotopeA],
  )

  const handleSelectIsotope = useCallback((massNumber: number) => {
    setChosenIsotopeA(massNumber)
  }, [])

  const atomViewState = useMemo<AtomViewState>(
    () => ({ mode, orbitalSelection, electronMotion }),
    [mode, orbitalSelection, electronMotion],
  )

  // v7: jump-to-section scrolls INSIDE the aside, never the document, so the periodic
  // table does not move when a section button is pressed.
  const handleJumpToSection = useCallback((sectionId: string) => {
    const aside = asideRef.current
    if (!aside) return
    const target = aside.querySelector<HTMLElement>(`#${CSS.escape(sectionId)}`)
    if (!target) return
    aside.scrollTo({
      top: sectionScrollTop(
        aside.getBoundingClientRect().top,
        target.getBoundingClientRect().top,
        aside.scrollTop,
      ),
      behavior: 'smooth',
    })
  }, [])

  const handleAsideScroll = useCallback(() => {
    const aside = asideRef.current
    if (aside) setShowBackToTop(aside.scrollTop > 200)
  }, [])

  const handleBackToTop = useCallback(() => {
    asideRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const sharedPanelProps: PanelSharedProps = {
    isotopeFile,
    isotopesFailed,
    onRetryIsotopes: () => setIsotopesFailed(false),
    isotopeList,
    selectedIsotope,
    onSelectIsotope: handleSelectIsotope,
    atomViewState,
    cameraSnapshotRef,
    onModeChange: setMode,
    onOrbitalSelectionChange: setOrbitalSelection,
    onElectronMotionChange: setElectronMotion,
    onJumpToSection: handleJumpToSection,
  }

  if (docked) {
    return (
      <aside
        ref={asideRef}
        onScroll={handleAsideScroll}
        aria-label="Element details"
        // v7: the docked panel is its OWN scroll container — sticky beside the table,
        // capped to the viewport height, with scroll chaining contained. Scrolling the
        // panel never scrolls the page, so the periodic table stays where it is.
        className="observatory-card panel-scroll sticky top-4 max-h-[calc(100vh-2rem)] self-start overflow-y-auto overscroll-contain rounded-xl border border-line bg-panel"
      >
        {/* v7: Back to top lives inside the panel (it only appears once scrolled down). */}
        <div className="pointer-events-none sticky top-0 z-10 flex h-0 justify-end">
          {showBackToTop && (
            <button
              type="button"
              onClick={handleBackToTop}
              className="pointer-events-auto mt-2 mr-2 inline-flex min-h-9 items-center rounded-full border border-line bg-panel/95 px-3 text-xs font-semibold text-text shadow-md hover:border-accent hover:text-accent"
            >
              Back to top ↑
            </button>
          )}
        </div>
        {element ? (
          <DetailPanel element={element} onBack={onBack} headingId={headingId} {...sharedPanelProps} />
        ) : (
          <ElementSpotlight
            hoveredElement={hoveredElement}
            onSelectElement={onSelectElement ?? (() => {})}
          />
        )}
      </aside>
    )
  }
  return <ModalSheet element={element} onBack={onBack} headingId={headingId} panelProps={sharedPanelProps} />
}

function ModalSheet({
  element,
  onBack,
  headingId,
  panelProps,
}: {
  element: ElementRecord | null
  onBack: () => void
  headingId: string
  panelProps: PanelSharedProps
}) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (element && !dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal()
      else dialog.setAttribute('open', '')
    }
    if (!element && dialog.open) {
      if (typeof dialog.close === 'function') dialog.close()
      else dialog.removeAttribute('open')
    }
  }, [element])

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby={headingId}
      onCancel={(ev) => {
        ev.preventDefault()
        onBack()
      }}
      onClose={onBack} // fires after programmatic close or fallback; the navigation hook ignores it when the selection is already cleared
      onClick={(ev) => {
        if (ev.target === ev.currentTarget) onBack() // click on the backdrop
      }}
    >
      {/* v7: overscroll-contain stops the sheet from scroll-chaining to the page behind it. */}
      <div className="mx-auto mt-6 max-h-[calc(100%-3rem)] w-[min(100%-1.5rem,40rem)] overflow-y-auto overscroll-contain rounded-xl border border-line bg-panel">
        {/* No onJumpToSection here: there is no docked aside in sheet mode, so the panel
            falls back to scrollIntoView (its pre-v7 behaviour inside the modal sheet). */}
        {element && (
          <DetailPanel element={element} onBack={onBack} headingId={headingId} {...panelProps} onJumpToSection={undefined} />
        )}
      </div>
    </dialog>
  )
}
