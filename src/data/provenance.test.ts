import { describe, expect, it } from 'vitest'
import { elements, datasetMeta } from './index.ts'
import { PROPERTY_KEYS, type ElementRecord, type PropertyKey } from '../domain/schema.ts'

const hasValue: Partial<Record<PropertyKey, (e: ElementRecord) => boolean>> = {
  appearance: (e) => e.appearance !== null,
  density: (e) => e.density !== null,
  meltingPoint: (e) => e.meltingPointK !== null,
  boilingPoint: (e) => e.boilingPointK !== null,
  molarHeatCapacity: (e) => e.molarHeatJPerMolK !== null,
  thermalConductivity: (e) => e.thermalConductivityWPerMK !== null,
  electronegativity: (e) => e.electronegativityPauling !== null,
  electronAffinity: (e) => e.electronAffinityKJPerMol !== null,
  ionizationEnergy1: (e) => e.ionizationEnergy1 !== null,
  namedBy: (e) => e.namedBy !== null,
  nameOrigin: (e) => e.nameOrigin !== null,
  uses: (e) => e.uses !== null,
  occurrence: (e) => e.occurrence !== null,
  abundanceCrust: (e) => e.abundanceCrustMgPerKg !== null,
  abundanceSea: (e) => e.abundanceSeaMgPerKg !== null,
}

describe('per-element, per-property provenance', () => {
  it('gives every element a record for every property, citing a registered source', () => {
    const ids = new Set(datasetMeta.sources.map((s) => s.id))
    expect(PROPERTY_KEYS).toHaveLength(21)
    for (const e of elements) {
      expect(Object.keys(e.provenance).sort(), e.symbol).toEqual([...PROPERTY_KEYS].sort())
      for (const k of PROPERTY_KEYS) expect(ids.has(e.provenance[k].sourceId), `${e.symbol}.${k}`).toBe(true)
    }
  })

  it('marks a property "unknown" exactly when the element has no value for it', () => {
    for (const e of elements) {
      for (const [k, has] of Object.entries(hasValue) as [PropertyKey, (e: ElementRecord) => boolean][]) {
        expect(e.provenance[k].status === 'unknown', `${e.symbol}.${k}`).toBe(!has(e))
      }
    }
  })

  it('keeps theoretical predictions (Z >= 100) apart from estimates (francium, astatine) and from established values', () => {
    const props: PropertyKey[] = ['phase', 'density', 'meltingPoint', 'boilingPoint', 'electronegativity', 'electronAffinity', 'molarHeatCapacity']
    for (const e of elements.filter((x) => x.number >= 100)) {
      for (const k of props) if (e.provenance[k].status !== 'unknown') expect(e.provenance[k].status, `${e.symbol}.${k}`).toBe('predicted')
    }
    for (const s of ['Fr', 'At']) {
      const el = elements.find((e) => e.symbol === s)!
      for (const k of props) if (el.provenance[k].status !== 'unknown') expect(el.provenance[k].status, `${s}.${k}`).toBe('estimated')
    }
    // An ordinary element is neither predicted nor estimated.
    const fe = elements.find((e) => e.symbol === 'Fe')!
    for (const k of props) expect(['predicted', 'estimated'], `Fe.${k}`).not.toContain(fe.provenance[k].status)
  })

  it('flags density estimates even below element 100, as estimated', () => {
    for (const s of ['At', 'Fr', 'Es']) expect(elements.find((e) => e.symbol === s)!.provenance.density.status, s).toBe('estimated')
    expect(elements.find((e) => e.symbol === 'Og')!.provenance.density.status).toBe('predicted')
  })

  it('labels every community-only value as unverified, estimated or predicted: never as evaluated or compiled', () => {
    let seen = 0
    for (const e of elements) {
      for (const k of PROPERTY_KEYS) {
        const p = e.provenance[k]
        if (p.sourceId !== 'community' || p.status === 'unknown') continue
        seen++
        expect(['unverified', 'estimated', 'predicted'], `${e.symbol}.${k}`).toContain(p.status)
      }
    }
    expect(seen).toBeGreaterThan(400)
    // The state of ordinary elements is unverified; only the never-measured ones are estimated or predicted.
    const states = new Set(elements.filter((e) => e.number < 100 && !['Fr', 'At'].includes(e.symbol)).map((e) => e.provenance.phase.status))
    expect([...states]).toEqual(['unverified'])
  })

  it('distinguishes the status of predicted and estimated physical states in the data', () => {
    const phaseStatus = (s: string) => elements.find((e) => e.symbol === s)!.provenance.phase.status
    expect([phaseStatus('Fe'), phaseStatus('Fr'), phaseStatus('Og')]).toEqual(['unverified', 'estimated', 'predicted'])
    expect(elements.filter((e) => e.provenance.phase.status === 'estimated').map((e) => e.symbol)).toEqual(['At', 'Fr'])
    expect(elements.filter((e) => e.provenance.phase.status === 'predicted')).toHaveLength(19)
  })

  it('ties the atomic-weight source to its kind', () => {
    for (const e of elements) {
      expect(e.provenance.atomicMass.sourceId, e.symbol).toBe(e.atomicMass.kind === 'massNumber' ? 'ciaaw-radioactive' : 'ciaaw-2024')
      expect(e.provenance.atomicMass.status).toBe('critically-evaluated')
    }
    expect(elements.find((e) => e.symbol === 'Li')!.provenance.atomicMass.note).toMatch(/interval/)
  })

  it('records unconfirmed electron configurations as predicted', () => {
    const unconfirmed = elements.filter((e) => !e.electronConfigurationConfirmed)
    expect(unconfirmed).toHaveLength(14)
    for (const e of unconfirmed) expect(e.provenance.electronConfiguration.status, e.symbol).toBe('predicted')
  })

  it('counts, in the dataset metadata, how many values still come from the unlicensed community file', () => {
    const fromCommunity = (k: PropertyKey) => elements.filter((e) => e.provenance[k].sourceId === 'community' && e.provenance[k].status !== 'unknown').length
    const c = datasetMeta.licensing.communityOnlyValues
    expect(c.phase).toBe(fromCommunity('phase'))
    expect(c.appearance).toBe(fromCommunity('appearance'))
    expect(c.electronConfiguration).toBe(fromCommunity('electronConfiguration'))
    expect(c.namedBy).toBe(fromCommunity('namedBy'))
    for (const [meta, prop] of [['density', 'density'], ['meltingPoint', 'meltingPoint'], ['boilingPoint', 'boilingPoint'], ['molarHeatCapacity', 'molarHeatCapacity'], ['electronegativity', 'electronegativity'], ['electronAffinity', 'electronAffinity']] as const) {
      expect(c[meta], meta).toBe(fromCommunity(prop))
    }
  })

  it('does not claim that any source has been cleared for reuse', () => {
    const byId = Object.fromEntries(datasetMeta.sources.map((s) => [s.id, s.licence.status]))
    expect(byId.community).toBe('unlicensed')
    expect(byId['wikipedia-ox']).toBe('share-alike')
    // CIAAW's notice allows reproduction with acknowledgement; commercial use needs its Secretariat. That is a condition, not a clearance.
    expect(byId['ciaaw-2024']).toBe('attribution-required')
    expect(byId['ciaaw-radioactive']).toBe('attribution-required')
    const note = datasetMeta.sources.find((s) => s.id === 'ciaaw-2024')!.licence.note
    expect(note).toMatch(/freely used for educational purposes/)
    expect(note).toMatch(/prominently visible/)
    expect(note).toMatch(/translation needs prior approval/)
    expect(note).toMatch(/commercial use contact the CIAAW Secretariat/)
    expect(byId.crc).toBe('unverified')
    expect(byId['nist-asd']).toBe('unverified')
    // Only the app's own rules and the (code-only) mendeleev package are "open".
    expect(Object.entries(byId).filter(([, s]) => s === 'open').map(([id]) => id).sort()).toEqual(['app-rules', 'mendeleev'])
  })

  it('no longer ships Wikipedia summary text or upstream page links', () => {
    for (const e of elements) {
      expect(e as Record<string, unknown>).not.toHaveProperty('summary')
      expect(e as Record<string, unknown>).not.toHaveProperty('sourceUrl')
    }
  })
})
