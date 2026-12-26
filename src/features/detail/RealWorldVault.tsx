import { useId, useMemo, useState } from 'react'
import type { ElementRecord } from '../../domain/schema.ts'
import { formatChemicalFormula, type ElementSpecimen, type MineralOre } from '../../domain/elementSpecimens.ts'
import { getElementSpecimen } from '../../data/elementSpecimensData.ts'
import { Coins, Flame, Gem, Globe2, Layers, Pickaxe, Scale } from 'lucide-react'
import { formatCurrencyAmount, useLiveCurrencyPricing } from '../../lib/currencyPricing.ts'
import { ThermalPhaseTransformer } from './ThermalPhaseTransformer.tsx'

interface Props {
  element: ElementRecord
  idPrefix?: string
}

export function RealWorldVault({ element: e, idPrefix = '' }: Props) {
  const currency = useLiveCurrencyPricing()
  const specimen: ElementSpecimen = useMemo(() => {
    return (
      getElementSpecimen(e.number) ?? {
        number: e.number,
        symbol: e.symbol,
        name: e.name,
        occurrenceCategory: 'oxide-ore',
        occurrenceCategoryLabel: 'Natural Crustal Ore',
        visualDescription: e.appearance ?? 'Silvery metallic appearance in solid form.',
        specimenType: 'metallic-ingot',
        specimenLabel: `Refined Specimen (${e.name})`,
        colors: { primary: '#94a3b8', secondary: '#cbd5e1', shadow: '#334155', specular: '#ffffff', textOnPrimary: '#0f172a' },
        lusterType: 'metallic',
        hallmarkText: `${e.symbol.toUpperCase()} · 99.9% PURE`,
        ores: [],
        primaryExtraction: e.occurrence ?? 'Refined from mineral concentrates via standard metallurgical processing.',
        majorProducers: ['Global Refining Facilities'],
        crustalAbundanceCategory: 'trace',
        commercialStatus: 'major-commodity',
        commercialStatusLabel: 'Industrial Element',
        priceBenchmark: {
          formattedPrice: 'Market benchmark varies',
          standardTradeUnit: '1 kg ingots',
          marketNote: 'Standard industrial trade'
        }
      }
    )
  }, [e])

  const [activeTab, setActiveTab] = useState<'specimen' | 'ores' | 'economics'>('specimen')
  const headingId = useId()

  // Calculate 1 kg physical volume in cm³ from density (if density exists in g/cm3)
  const volumeCm3 = useMemo(() => {
    if (!e.density || e.density.unit !== 'g/cm3' || e.density.value <= 0) return null
    return 1000 / e.density.value
  }, [e.density])

  // Approximate physical dimensions for a rectangular bar of 1 kg with aspect ratio 1 : 0.65 : 0.4
  const barDimensions = useMemo(() => {
    if (!volumeCm3) return null
    // V = L * W * H = L * (0.65L) * (0.4L) = 0.26 * L^3
    const lengthCm = Math.cbrt(volumeCm3 / 0.26)
    const widthCm = lengthCm * 0.65
    const heightCm = lengthCm * 0.4
    return {
      length: lengthCm.toFixed(1),
      width: widthCm.toFixed(1),
      height: heightCm.toFixed(1),
      volume: volumeCm3.toFixed(1),
    }
  }, [volumeCm3])

  const { colors } = specimen

  return (
    <section
      id={`${idPrefix}sec-specimen`}
      aria-labelledby={headingId}
      className="mt-6 rounded-xl border border-line bg-panel p-4 shadow-sm"
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
        <div className="flex items-center gap-2">
          <div
            className="grid h-8 w-8 place-items-center rounded-lg border border-line/60 bg-ink/60 text-accent"
            aria-hidden="true"
          >
            <Pickaxe size={18} />
          </div>
          <div>
            <h3 id={headingId} className="text-base font-bold text-text">
              Real-World Specimen &amp; Natural Ores
            </h3>
            <p className="text-xs text-muted">
              Tangible bulk appearance, geological mineralogy, and market economics
            </p>
          </div>
        </div>

        <div role="tablist" aria-label="Specimen views" className="flex items-center gap-1 rounded-lg border border-line bg-ink/40 p-1">
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'specimen'}
            onClick={() => setActiveTab('specimen')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              activeTab === 'specimen'
                ? 'bg-panel-2 font-semibold text-text shadow-sm'
                : 'text-muted hover:text-text'
            }`}
          >
            <Gem size={13} aria-hidden="true" />
            Natural Specimen
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'ores'}
            onClick={() => setActiveTab('ores')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              activeTab === 'ores'
                ? 'bg-panel-2 font-semibold text-text shadow-sm'
                : 'text-muted hover:text-text'
            }`}
          >
            <Layers size={13} aria-hidden="true" />
            Ores &amp; Minerals
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'economics'}
            onClick={() => setActiveTab('economics')}
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
              activeTab === 'economics'
                ? 'bg-panel-2 font-semibold text-text shadow-sm'
                : 'text-muted hover:text-text'
            }`}
          >
            <Coins size={13} aria-hidden="true" />
            Market Value
          </button>
        </div>
      </header>

      {/* TAB 1: Real Photo, 3D Specimen & Thermal Phase Transformer with 1 KG Physical Size */}
      {activeTab === 'specimen' && (
        <div className="mt-4 space-y-4">
          <ThermalPhaseTransformer element={e} specimen={specimen} size="large" showOresAndEconomics={false} />

          {/* Real-World 1 kg Density & Dimensions Box */}
          <div className="rounded-lg border border-line bg-ink/30 p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-text">
                <Scale size={14} className="text-accent" aria-hidden="true" />
                Physical Volume of 1 kg ({e.name})
              </span>
              <span className="font-mono text-muted">
                &rho; = {e.density ? `${e.density.value} ${e.density.unit}` : 'Unmeasured'}
              </span>
            </div>

            {barDimensions ? (
              <div className="mt-2 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                <div className="rounded border border-line/50 bg-panel/60 p-2">
                  <span className="block text-[0.65rem] text-muted">Total Volume</span>
                  <span className="font-mono font-bold text-text">{barDimensions.volume} cm&sup3;</span>
                </div>
                <div className="rounded border border-line/50 bg-panel/60 p-2">
                  <span className="block text-[0.65rem] text-muted">Bar Length</span>
                  <span className="font-mono font-bold text-text">~{barDimensions.length} cm</span>
                </div>
                <div className="rounded border border-line/50 bg-panel/60 p-2">
                  <span className="block text-[0.65rem] text-muted">Bar Width</span>
                  <span className="font-mono font-bold text-text">~{barDimensions.width} cm</span>
                </div>
                <div className="rounded border border-line/50 bg-panel/60 p-2">
                  <span className="block text-[0.65rem] text-muted">Bar Height</span>
                  <span className="font-mono font-bold text-text">~{barDimensions.height} cm</span>
                </div>
              </div>
            ) : (
              <p className="mt-1.5 text-xs text-muted">
                {e.phase === 'Gas'
                  ? 'Gaseous at standard room temperature; standard commercial trade operates via high-pressure 200 bar steel cylinders or cryogenic liquid dewars.'
                  : 'Bulk density has not been measured experimentally due to extreme radioactive decay or single-atom synthesis.'}
              </p>
            )}

            {/* Volume Size Comparison Bar */}
            {volumeCm3 && volumeCm3 > 0 && (
              <div className="mt-3 border-t border-line/40 pt-2 text-[0.7rem] text-muted">
                <div className="flex justify-between pb-1">
                  <span>Relative 1 kg volume size:</span>
                  <span className="font-semibold text-text">
                    {volumeCm3 < 60
                      ? 'Extremely dense (Palm-sized block)'
                      : volumeCm3 < 200
                        ? 'High-density metallic bar'
                        : volumeCm3 < 500
                          ? 'Moderate lightweight volume'
                          : 'Ultra-low density expanded block'}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-ink/80">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, Math.max(5, (volumeCm3 / 1000) * 100))}%`,
                      background: `linear-gradient(90deg, ${colors.primary}, ${colors.secondary})`,
                    }}
                  />
                </div>
                <div className="mt-1 flex justify-between text-[0.65rem] text-muted/80">
                  <span>Gold: 51.8 cm&sup3;</span>
                  <span>Iron: 127 cm&sup3;</span>
                  <span>Aluminum: 370 cm&sup3;</span>
                  <span>Water: 1,000 cm&sup3;</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Ores & Natural Mineral Occurrence */}
      {activeTab === 'ores' && (
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 text-xs font-semibold text-accent">
              {specimen.occurrenceCategoryLabel}
            </span>
            <span className="text-xs text-muted">
              Crustal Abundance: <strong className="text-text">{specimen.crustalAbundanceCategory}</strong>
            </span>
          </div>

          {/* Primary Mineral Ores List */}
          <div>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">
              Primary Mineral Ores &amp; Sources
            </h4>
            {specimen.ores.length > 0 ? (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {specimen.ores.map((ore: MineralOre, i: number) => (
                  <div
                    key={i}
                    className="flex flex-col justify-between rounded-xl border border-line/80 bg-ink/40 p-3 shadow-sm hover:border-accent/40 transition-colors"
                  >
                    <div>
                      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line/40 pb-2">
                        <span className="font-semibold text-text text-sm tracking-tight">{ore.name}</span>
                        <span className="inline-flex items-center rounded-full bg-accent/15 px-2.5 py-0.5 font-mono text-xs font-bold text-accent border border-accent/30 shadow-sm">
                          {formatChemicalFormula(ore.formula)}
                        </span>
                      </div>
                      {ore.role && (
                        <p className="mt-2 text-xs text-muted leading-relaxed">{ore.role}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-lg border border-line/60 bg-ink/20 p-3 text-xs text-muted">
                {e.noStableIsotope
                  ? 'No natural mineral ores exist on Earth. This element is produced exclusively in nuclear reactors or high-energy heavy-ion particle accelerators.'
                  : e.occurrence ?? 'Dispersed as trace solid-solution ions in host silicate and sulfide rocks.'}
              </p>
            )}
          </div>

          {/* Extraction Process */}
          <div className="rounded-lg border border-line bg-ink/30 p-3">
            <h4 className="flex items-center gap-1.5 text-xs font-semibold text-text">
              <Flame size={14} className="text-accent" aria-hidden="true" />
              Industrial Extraction &amp; Refining
            </h4>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              {specimen.primaryExtraction}
            </p>
          </div>

          {/* Major Global Mining Hubs / Producers */}
          <div>
            <h4 className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-muted">
              <Globe2 size={14} aria-hidden="true" />
              Major Global Mining &amp; Production Regions
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {specimen.majorProducers.map((prod: string, i: number) => (
                <span
                  key={i}
                  className="rounded-md border border-line bg-panel px-2 py-1 text-xs text-text"
                >
                  {prod}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Commodity Economics & Market Valuation */}
      {activeTab === 'economics' && (
        <div className="mt-4 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-line bg-gradient-to-br from-ink/80 to-ink/40 p-3.5">
              <span className="block text-xs font-medium text-muted">Benchmark Market Price (indicative, not a live spot price)</span>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="font-mono text-lg font-extrabold text-accent sm:text-xl">
                  {specimen.priceBenchmark.formattedPrice}
                </span>
              </div>
              {specimen.priceBenchmark.usdPerKg && (
                <div className="mt-2 rounded-lg border border-accent/30 bg-accent/10 px-2.5 py-1.5 text-xs">
                  <span className="text-muted">Local ({currency.currencyCode} &middot; {currency.countryName}): </span>
                  <strong className="font-mono text-accent">
                    {formatCurrencyAmount(
                      specimen.priceBenchmark.usdPerKg,
                      currency.currencyCode,
                      currency.rateFromUsd,
                    )}{' '}
                    / kg
                  </strong>
                  <span className="block text-muted">
                    Benchmark is a static indicative value; only the currency conversion is{' '}
                    {currency.source === 'live-api' ? 'from a live exchange rate' : currency.source === 'cached' ? 'from a cached exchange rate' : 'from a baseline exchange rate'}.
                  </span>
                </div>
              )}
              <p className="mt-1.5 text-[0.7rem] text-muted">
                {specimen.priceBenchmark.marketNote}
              </p>
            </div>

            <div className="rounded-xl border border-line bg-gradient-to-br from-ink/80 to-ink/40 p-3.5">
              <span className="block text-xs font-medium text-muted">Market Classification</span>
              <span className="mt-1 inline-block rounded-md border border-line/60 bg-panel px-2.5 py-1 text-xs font-semibold text-text">
                {specimen.commercialStatusLabel}
              </span>
              <div className="mt-2 text-xs text-muted">
                <span className="text-muted/80">Standard Wholesale Unit: </span>
                <span className="font-mono font-medium text-text">
                  {specimen.priceBenchmark.standardTradeUnit}
                </span>
              </div>
            </div>
          </div>

          {/* Historical / Industrial Applications Context */}
          <div className="rounded-lg border border-line bg-ink/30 p-3 text-xs leading-relaxed text-muted">
            <strong className="text-text">Primary Commercial Applications: </strong>
            {e.uses ?? 'Industrial alloying, chemical precursors, high-tech devices, and scientific research.'}
          </div>

          <p className="text-[0.68rem] text-muted/70">
            * Benchmark market values reflect indicative global commodity, bulk contract, and institutional catalog pricing. Spot prices fluctuate with London Metal Exchange (LME), LBMA, and critical minerals indices. Radioactive and accelerator isotopes are strictly regulated under non-proliferation treaties.
          </p>
        </div>
      )}
    </section>
  )
}
