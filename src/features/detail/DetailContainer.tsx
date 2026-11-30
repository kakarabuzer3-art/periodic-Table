import { useCallback, useEffect, useId, useMemo, useRef, useState, type RefObject } from 'react'
import { isotopesOf, loadIsotopes } from '../../data/isotopeLoader.ts'
import { defaultIsotope, type Isotope, type IsotopeFile } from '../../domain/isotopes.ts'
import type { ElementRecord } from '../../domain/schema.ts'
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
  isotopeList: readonly Isotope[]
  selectedIsotope: Isotope | undefined
  onSelectIsotope: (massNumber: number) => void
  atomViewState: AtomViewState
  cameraSnapshotRef: RefObject<CameraSnapshot | null>
  onModeChange: (mode: AtomViewMode) => void
  onOrbitalSelectionChange: (selection: OrbitalSelection | null) => void
  onElectronMotionChange: (enabled: boolean) => void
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

  const sharedPanelProps: PanelSharedProps = {
    isotopeFile,
    isotopesFailed,
    isotopeList,
    selectedIsotope,
    onSelectIsotope: handleSelectIsotope,
    atomViewState,
    cameraSnapshotRef,
    onModeChange: setMode,
    onOrbitalSelectionChange: setOrbitalSelection,
    onElectronMotionChange: setElectronMotion,
  }

  if (docked) {
    return (
      <aside
        aria-label="Element details"
        className={`observatory-card self-start rounded-xl border border-line bg-panel ${
          element ? '' : 'sticky top-4'
        }`}
      >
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
      <div className="mx-auto mt-6 max-h-[calc(100%-3rem)] w-[min(100%-1.5rem,40rem)] overflow-y-auto rounded-xl border border-line bg-panel">
        {element && <DetailPanel element={element} onBack={onBack} headingId={headingId} {...panelProps} />}
      </div>
    </dialog>
  )
}
