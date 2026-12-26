import { ArrowLeft, Atom, Maximize2 } from 'lucide-react'
import { useState, type ReactNode, type RefObject } from 'react'
import { datasetMeta } from '../../data/index.ts'
import { CATEGORIES } from '../../domain/classification.ts'
import type { Isotope, IsotopeFile } from '../../domain/isotopes.ts'
import { PROPERTY_KEYS, type ElementRecord, type PropertyKey } from '../../domain/schema.ts'
import { confidenceOf } from '../../lib/confidence.ts'
import { describeDiscovery, formatDensity, formatInterval, formatKelvin, formatNeutrons, formatUncertainty, missingLabel } from '../../lib/format.ts'
import { PROPERTY_LABELS } from '../../lib/provenance.ts'
import { safetyFor, type SafetyKind } from '../../lib/safety.ts'
import { AtomViewer, type AtomViewState, type OrbitalSelection } from '../atom/AtomViewer.tsx'
import type { AtomViewMode, CameraSnapshot } from '../atom/AtomScene.tsx'
import { ConfidenceChip, ConfidenceSummary, LicenceChip, Marker } from './Confidence.tsx'
import { Term } from '../learn/Term.tsx'
import { IonizationLadder } from './IonizationLadder.tsx'
import { IsotopeExplorer } from './IsotopeExplorer.tsx'
import { RealWorldVault } from './RealWorldVault.tsx'
import { ShellCapacity } from './ShellCapacity.tsx'
import { FullScreenDetailModal } from './FullScreenDetailModal.tsx'

function Missing({ el }: { el: ElementRecord }) {
  return <span className="italic text-muted">{missingLabel(el)}</span>
}

function Row({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[9.5rem_1fr] gap-x-3 border-b border-line/60 py-1.5 text-sm last:border-b-0">
      <dt className="text-muted">{label}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  )
}

function Section({ id, title, children, prose = false }: { id?: string; title: string; children: ReactNode; prose?: boolean }) {
  return (
    <section id={id} className="mt-5 scroll-mt-24">
      <h3 className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted">{title}</h3>
      {/* <dl> may only contain term/description groups, so free text sections use a plain div. */}
      {prose ? <div>{children}</div> : <dl>{children}</dl>}
    </section>
  )
}

/** Value followed by its confidence marker when THIS element's value is predicted, estimated or unverified (see its provenance). */
function Num({ el, prop, value, children }: { el: ElementRecord; prop: PropertyKey; value: unknown; children: ReactNode }) {
  if (value === null || value === undefined) return <Missing el={el} />
  return (
    <>
      {children}
      <Marker el={el} prop={prop} />
    </>
  )
}


/** Abundance as mg/kg plus a beginner-readable percent / ppm. */
function formatAbundance(mgPerKg: number): string {
  const pct = mgPerKg / 10000
  const pctLabel = pct >= 0.01 ? ` (${pct.toPrecision(3)}%)` : ` (${mgPerKg.toPrecision(3)} ppm)`
  return `${mgPerKg.toLocaleString('en-US')} mg/kg${pctLabel}`
}

/** Render chemical formulas in prose with subscript numbers: KClO3 -> KClO\u2083 style. */
function ChemText({ text }: { text: string }) {
  const parts = text.split(/(\b[A-Z][a-z]?(?:\d+)(?:[A-Z][a-z]?\d*)*\b|\b[A-Z][a-z]?(?:[A-Z][a-z]?\d+)+\b)/g)
  return (
    <>
      {parts.map((part, i) =>
        /^[A-Z][a-z]?(?:\d+)(?:[A-Z][a-z]?\d*)*$|^[A-Z][a-z]?(?:[A-Z][a-z]?\d+)+$/.test(part) && /\d/.test(part) ? (
          <span key={i} className="font-mono text-[0.92em]">
            {part.split(/(\d+)/g).map((seg, j) => (/^\d+$/.test(seg) ? <sub key={j}>{seg}</sub> : seg))}
          </span>
        ) : (
          part
        ),
      )}
    </>
  )
}

const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `\u2212${Math.abs(n)}` : '0')

interface Props {
  element: ElementRecord
  /** Goes back one step in history. The same action as Escape and the browser's Back button. */
  onBack: () => void
  headingId: string
  isotopeFile: IsotopeFile | null
  isotopesFailed: boolean
  onRetryIsotopes?: () => void
  isotopeList: readonly Isotope[]
  selectedIsotope: Isotope | undefined
  onSelectIsotope: (massNumber: number) => void
  atomViewState: AtomViewState
  cameraSnapshotRef: RefObject<CameraSnapshot | null>
  onModeChange: (mode: AtomViewMode) => void
  onOrbitalSelectionChange: (selection: OrbitalSelection | null) => void
  onElectronMotionChange: (enabled: boolean) => void
  /**
   * v7: scrolls to a section INSIDE the detail panel's own scroll container.
   * When omitted (e.g. the full-screen modal), falls back to document scrollIntoView.
   */
  onJumpToSection?: (sectionId: string) => void
  /**
   * 'fullscreen' renders the SAME detail sections inside View Full Detail
   * (no duplicate summary system), without the panel buttons/header/atom
   * that the full-screen hero already provides.
   */
  variant?: 'panel' | 'fullscreen'
}

export function DetailPanel({
  element: e,
  onBack,
  headingId,
  isotopeFile,
  isotopesFailed,
  onRetryIsotopes,
  isotopeList,
  selectedIsotope,
  onSelectIsotope,
  atomViewState,
  cameraSnapshotRef,
  onModeChange,
  onOrbitalSelectionChange,
  onElectronMotionChange,
  onJumpToSection,
  variant = 'panel',
}: Props) {
  const [isFullScreenOpen, setIsFullScreenOpen] = useState(false)
  const idPrefix = variant === 'fullscreen' ? 'fs-' : ''
  const cat = CATEGORIES[e.category]
  const mass = e.atomicMass
  const ie1 = e.ionizationEnergy1
  const sourceName = (id: string) => datasetMeta.sources.find((s) => s.id === id)?.name ?? id

  return (
    <article data-cat={e.category} aria-labelledby={variant === 'panel' ? headingId : undefined} aria-label={variant === 'panel' ? undefined : e.name} className="p-3.5 sm:p-4">
      {variant === 'panel' && (
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-11 items-center gap-2 rounded-lg border border-line bg-panel px-3 text-sm font-medium hover:bg-panel-2"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to table
        </button>
        <button
          type="button"
          onClick={() => setIsFullScreenOpen(true)}
          aria-label={`View Full Detail for ${e.name}`}
          className="inline-flex h-11 items-center gap-2 rounded-lg border border-accent/70 bg-accent/15 px-3.5 text-xs font-bold text-accent shadow-sm hover:bg-accent/25 hover:border-accent"
        >
          <Maximize2 size={15} aria-hidden="true" />
          <span>View Full Detail</span>
        </button>
      </div>
      )}
      {variant === 'panel' && (
      <header className="flex items-start gap-3">
        <div
          className="grid h-14 w-14 flex-none place-items-center rounded-lg border-t-4 text-2xl font-bold sm:h-16 sm:w-16 sm:text-3xl"
          style={{ borderColor: 'var(--cat, #8da2c4)', background: 'color-mix(in oklab, var(--cat, #8da2c4) 20%, var(--color-panel))' }}
          aria-hidden="true"
        >
          {e.symbol}
        </div>
        <div className="min-w-0 flex-1">
          <h2 id={headingId} className="text-xl font-bold leading-tight sm:text-2xl">{e.name}</h2>
          <p className="mt-0.5 text-sm text-muted">
            <Term id="atomic-number">Atomic number</Term> {e.number} &middot; {cat.label}
            {e.classificationBasis === 'predicted' && <ConfidenceChip id="predicted" className="ml-2" />}
          </p>
        </div>
      </header>
      )}

      {variant === 'panel' && (
      <div id="sec-atom-top">
        {!isFullScreenOpen ? (
          <AtomViewer
            element={e}
            selectedIsotope={selectedIsotope ?? null}
            isotopesLoading={!isotopeFile && !isotopesFailed}
            isotopesFailed={isotopesFailed}
            viewState={atomViewState}
            cameraSnapshotRef={cameraSnapshotRef}
            onModeChange={onModeChange}
            onOrbitalSelectionChange={onOrbitalSelectionChange}
            onElectronMotionChange={onElectronMotionChange}
          />
        ) : (
          <div className="h-44 rounded-xl border border-dashed border-accent/40 bg-accent/5 flex flex-col items-center justify-center p-4 text-center text-xs text-muted">
            <Atom size={28} className="text-accent animate-pulse mb-1" aria-hidden="true" />
            <p className="font-semibold text-text">3D Quantum Laboratory Active in Full Screen</p>
            <p className="mt-0.5">WebGL canvas transferred to full-screen view</p>
          </div>
        )}
      </div>
      )}

      <ConfidenceSummary el={e} />

      <p className="mt-3 text-sm text-muted">{cat.description}</p>
      {e.classificationNote && (
        <p className="mt-2 rounded-md border border-warn/40 bg-warn/10 p-2.5 text-xs leading-relaxed">
          <strong className="font-semibold">Classification note: </strong>
          {e.classificationNote}
        </p>
      )}
      {e.propertiesTheoretical && (
        <p className="mt-2 rounded-md border border-warn/40 bg-warn/10 p-2.5 text-xs leading-relaxed">
          <strong className="font-semibold">Limited data: </strong>
          Bulk properties of this element have not been measured. Numeric values below are estimates or theoretical predictions.
        </p>
      )}

      <div role="group" aria-label="Jump to section" className="mt-4 flex flex-wrap gap-1.5 border-y border-line/60 py-2">
        {([
          [`${idPrefix}sec-atom-top`, '3D Atom'],
          [`${idPrefix}sec-identity`, 'Identity'],
          [`${idPrefix}sec-structure`, 'Structure'],
          [`${idPrefix}sec-isotopes`, 'Isotopes'],
          [`${idPrefix}sec-physical`, 'Physical'],
          [`${idPrefix}sec-chemical`, 'Chemical'],
          [`${idPrefix}sec-specimen`, 'Real-World & Ores'],
          [`${idPrefix}sec-sources`, 'Sources'],
        ] as const).map(([targetId, label]) => (
          <button
            key={targetId}
            type="button"
            onClick={() =>
              onJumpToSection
                ? onJumpToSection(targetId)
                : document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
            className="inline-flex min-h-9 items-center rounded-full border border-line bg-ink/40 px-2.5 text-xs font-medium text-muted hover:border-accent hover:text-text"
          >
            {label}
          </button>
        ))}
      </div>

      <Section id={`${idPrefix}sec-identity`} title="Identity">
        <Row label={<Term id="atomic-number">Atomic number</Term>}>{e.number}</Row>
        <Row label="Symbol">{e.symbol}</Row>
        <Row label={mass.kind === 'massNumber' ? <Term id="mass-number">Mass number</Term> : <Term id="atomic-weight">Atomic weight</Term>}>
          {mass.kind === 'standard' ? (
            <>
              {mass.value} u
              <span className="text-muted"> &plusmn; <Term id="uncertainty">{formatUncertainty(mass.uncertainty)}</Term></span>
              <span className="mt-0.5 block text-xs text-muted">&copy; CIAAW, 2024 &middot; IUPAC</span>
            </>
          ) : mass.kind === 'interval' ? (
            <>
              <span className="font-mono">{formatInterval(mass)} u</span>
              <span className="mt-0.5 block text-xs text-muted">
                An <Term id="atomic-weight-interval">atomic weight interval</Term>: the value varies in nature. The{' '}
                <Term id="conventional-atomic-weight">conventional value</Term> is {mass.value} u.
              </span>
              <span className="block text-xs text-muted">&copy; CIAAW, 2024 &middot; IUPAC</span>
            </>
          ) : (
            <>
              [{mass.value}]
              <span className="ml-2 text-xs text-muted">
                No standard atomic weight. The bracketed number is the mass number of a long-lived isotope (CIAAW, &copy; 2024 &middot; IUPAC).
              </span>
            </>
          )}
        </Row>
        <Row label={<Term id="period">Period</Term>}>{e.period}</Row>
        <Row label={<Term id="group">Group</Term>}>
          {e.group === null ? <span className="text-muted">None assigned (f-block)</span> : e.group}
        </Row>
        <Row label={<Term id="block">Block</Term>}>{e.block}-block</Row>
      </Section>

      <Section id={`${idPrefix}sec-structure`} title="Atomic structure" prose>
        <dl>
        <Row label={<Term id="proton">Protons</Term>}>{e.number}</Row>
        <Row label={<Term id="electron">Electrons (neutral)</Term>}>{e.number}</Row>
        <Row label={<Term id="neutron">Neutrons</Term>}>{formatNeutrons(e)}</Row>
        <Row label={<Term id="electron-shell">Shell distribution</Term>}>{e.shells.join(', ')}</Row>
        <Row label={<Term id="electron-configuration">Configuration</Term>}>
          <span className="font-mono text-[0.8rem]">{e.electronConfigurationShort}</span>
          <Marker el={e} prop="electronConfiguration" />
          <span className="mt-0.5 block font-mono text-xs text-muted">{e.electronConfiguration}</span>
        </Row>
        </dl>
        <ShellCapacity symbol={e.symbol} shells={e.shells} />
      </Section>

      <Section id={`${idPrefix}sec-isotopes`} title="Isotopes" prose>
        <IsotopeExplorer
          element={e}
          file={isotopeFile}
          failed={isotopesFailed}
          list={isotopeList}
          selected={selectedIsotope}
          onSelect={onSelectIsotope}
          onRetry={onRetryIsotopes}
        />
      </Section>

      <Section id={`${idPrefix}sec-physical`} title="Physical properties">
        <Row label="State at 298 K, 1 atm">
          {e.phase ?? <Missing el={e} />}
          {e.phase && <Marker el={e} prop="phase" />}
        </Row>
        <Row label="Appearance">
          {e.appearance ?? <Missing el={e} />}
          {e.appearance && <Marker el={e} prop="appearance" />}
        </Row>
        <Row label="Density">
          <Num el={e} prop="density" value={e.density}>{e.density && formatDensity(e.density)}</Num>
          {e.density?.unit === 'g/L' && <span className="ml-2 text-xs text-muted">(gas, near 295 K and 1 atm)</span>}
        </Row>
        <Row label="Melting point">
          <Num el={e} prop="meltingPoint" value={e.meltingPointK}>{e.meltingPointK !== null && formatKelvin(e.meltingPointK)}</Num>
          {(e.number === 6 || e.number === 33) && <span className="ml-2 text-xs text-muted">(sublimes at 1 atm; triple-point value)</span>}
        </Row>
        <Row label="Boiling point">
          <Num el={e} prop="boilingPoint" value={e.boilingPointK}>{e.boilingPointK !== null && formatKelvin(e.boilingPointK)}</Num>
        </Row>
        <Row label="Molar heat capacity">
          <Num el={e} prop="molarHeatCapacity" value={e.molarHeatJPerMolK}>{e.molarHeatJPerMolK} J/(mol&middot;K)</Num>
        </Row>
        <Row label="Thermal conductivity">
          <Num el={e} prop="thermalConductivity" value={e.thermalConductivityWPerMK}>{e.thermalConductivityWPerMK} W/(m&middot;K) at 25 &deg;C</Num>
        </Row>
        <Row label="Electrical conductivity"><span className="italic text-muted">Not in dataset yet</span></Row>
      </Section>

      <Section id={`${idPrefix}sec-chemical`} title="Chemical properties">
        <Row label={<Term id="electronegativity">Electronegativity</Term>}>
          <Num el={e} prop="electronegativity" value={e.electronegativityPauling}>{e.electronegativityPauling} (Pauling)</Num>
        </Row>
        <Row label={<><Term id="ionization-energy">1st ionization energy</Term></>}>
          {ie1 ? (
            <>
              {ie1.kJPerMol} kJ/mol <span className="text-muted">({ie1.eV} eV)</span>
              <Marker el={e} prop="ionizationEnergy1" />
              <span className="block text-xs text-muted">
                {e.provenance.ionizationEnergy1.sourceId === 'nist-asd' ? 'NIST Atomic Spectra Database' : 'Community dataset'} ({ie1.basis})
              </span>
            </>
          ) : <Missing el={e} />}
        </Row>
        <Row label="Electron affinity">
          <Num el={e} prop="electronAffinity" value={e.electronAffinityKJPerMol}>{e.electronAffinityKJPerMol} kJ/mol</Num>
        </Row>
        <Row label={<Term id="oxidation-state">Oxidation states</Term>}>
          {e.oxidationStates.common.length + e.oxidationStates.other.length === 0 ? (
            <Missing el={e} />
          ) : (
            <>
              {e.oxidationStates.common.length > 0 && <span className="block"><strong>Most common:</strong> {e.oxidationStates.common.map(signed).join(', ')}</span>}
              {e.oxidationStates.other.length > 0 && <span className="block text-muted">Also reported: {e.oxidationStates.other.map(signed).join(', ')}</span>}
              <span className="mt-0.5 block text-xs text-muted">From a Wikipedia-derived table. &ldquo;Most common&rdquo; is that table&rsquo;s emphasis; other states can be just as important.</span>
            </>
          )}
        </Row>
        <Row label="Reactivity and bonding"><span className="italic text-muted">Not in dataset yet</span></Row>
      </Section>

      <IonizationLadder element={e} />

      <RealWorldVault element={e} idPrefix={idPrefix} />

      <Section title="Scientific background">
        <Row label="Discovery">{describeDiscovery(e)}</Row>
        <Row label="Name origin">{e.nameOrigin ?? <Missing el={e} />}</Row>
        <Row label="Named by">
          {e.namedBy ?? <Missing el={e} />}
          {e.namedBy && <Marker el={e} prop="namedBy" />}
        </Row>
        <Row label="In Earth&rsquo;s crust">
          {e.abundanceCrustMgPerKg !== null ? formatAbundance(e.abundanceCrustMgPerKg) : <Missing el={e} />}
        </Row>
        <Row label="In seawater">
          {e.abundanceSeaMgPerKg !== null ? formatAbundance(e.abundanceSeaMgPerKg) : <Missing el={e} />}
        </Row>
      </Section>

      <Section title="Where it is found and what it is used for" prose>
        {e.occurrence && <p className="py-1 text-sm leading-relaxed"><strong className="font-semibold">Found: </strong><ChemText text={e.occurrence} /></p>}
        {e.uses && <p className="py-1 text-sm leading-relaxed"><strong className="font-semibold">Uses: </strong><ChemText text={e.uses} /></p>}
        {!e.occurrence && !e.uses && <p className="py-1 text-sm italic text-muted">No source text available for this element.</p>}
        <p className="mt-1 text-xs text-muted">
          Compiled from a secondary source that does not state its own references. Read each use carefully: it may refer to the pure
          element, a compound or an alloy.
        </p>
      </Section>

      <Section title="Safety and handling" prose>
        {(() => {
          const safety = safetyFor(e)
          const chip: Record<SafetyKind, string> = {
            toxic: 'border-red-500/60 bg-red-500/15 text-red-200',
            reactive: 'border-orange-500/60 bg-orange-500/15 text-orange-200',
            flammable: 'border-amber-500/60 bg-amber-500/15 text-amber-200',
            oxidizer: 'border-yellow-500/60 bg-yellow-500/15 text-yellow-200',
            radioactive: 'border-purple-500/60 bg-purple-500/15 text-purple-200',
            inert: 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200',
            unknown: 'border-line bg-ink/40 text-muted',
            general: 'border-line bg-ink/40 text-muted',
          }
          return (
            <div className="py-1.5">
              <div className="flex flex-wrap gap-1.5" aria-label="Safety labels (general guidance)">
                {safety.labels.map((l) => (
                  <span key={l.kind + l.label} className={`inline-flex min-h-8 items-center rounded-md border px-2.5 text-xs font-bold ${chip[l.kind]}`}>
                    {l.label}
                  </span>
                ))}
              </div>
              {safety.labels.map((l) => (
                <p key={l.kind + l.label} className="mt-2 text-sm leading-relaxed">{l.note}</p>
              ))}
              <p className="mt-2 text-xs leading-relaxed text-muted">{safety.disclaimer}</p>
            </div>
          )
        })()}
      </Section>

      <details id={`${idPrefix}sec-sources`} className="mt-5 scroll-mt-24 rounded-lg border border-line p-3 text-xs leading-relaxed">
        <summary className="cursor-pointer text-sm font-semibold">Sources and reuse terms for {e.name}</summary>
        <p className="mt-2 text-muted">
          Each property shows <strong>how far to trust it</strong> (confidence) and, separately, <strong>what the source allows</strong> (reuse terms).
          The two are independent: a well-evaluated value can carry conditions, and an unverified one can be unlicensed.
        </p>
        <ul className="mt-2 space-y-3">
          {PROPERTY_KEYS.map((k) => {
            const p = e.provenance[k]
            const conf = confidenceOf(p.status)
            return (
              <li key={k} className="border-t border-line/60 pt-2">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <strong className="text-sm">{PROPERTY_LABELS[k]}</strong>
                  <ConfidenceChip id={conf.id} />
                </div>
                {p.note && <p className="mt-1 text-muted">{p.note}</p>}
                <p className="mt-1">
                  Source: {sourceName(p.sourceId)} <span className="ml-1 text-muted">Reuse terms:</span> <LicenceChip sourceId={p.sourceId} />
                </p>
              </li>
            )
          })}
        </ul>
        <p className="mt-3 text-muted">
          Retrieved {datasetMeta.retrieved}. This app has not been verified element by element against IUPAC or NIST; the cross-checks it ran are listed in the
          repository README.
        </p>
      </details>

      {isFullScreenOpen && (
        <FullScreenDetailModal
          element={e}
          isOpen={isFullScreenOpen}
          onClose={() => setIsFullScreenOpen(false)}
          selectedIsotope={selectedIsotope}
          isotopeFile={isotopeFile}
          isotopesFailed={isotopesFailed}
          atomViewState={atomViewState}
          cameraSnapshotRef={cameraSnapshotRef}
          onModeChange={onModeChange}
          onOrbitalSelectionChange={onOrbitalSelectionChange}
          onElectronMotionChange={onElectronMotionChange}
          detailContent={
            <DetailPanel
              element={e}
              onBack={() => setIsFullScreenOpen(false)}
              headingId={`${headingId}-fs`}
              isotopeFile={isotopeFile}
              isotopesFailed={isotopesFailed}
              isotopeList={isotopeList}
              selectedIsotope={selectedIsotope}
              onSelectIsotope={onSelectIsotope}
              atomViewState={atomViewState}
              cameraSnapshotRef={cameraSnapshotRef}
              onModeChange={onModeChange}
              onOrbitalSelectionChange={onOrbitalSelectionChange}
              onElectronMotionChange={onElectronMotionChange}
              variant="fullscreen"
            />
          }
        />
      )}
    </article>
  )
}
