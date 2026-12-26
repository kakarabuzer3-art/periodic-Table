import { describe, expect, it } from 'vitest'
import { ACID_BASE_CHEMICALS } from '../data/acidBaseChemicals.ts'
import {
  LAB_CHEMICAL_MIME,
  LAB_SUPPORTED,
  isLabReady,
  labChemicalPayload,
  labSendUrl,
  labSupportOf,
  setLabChemicalDragData,
} from './labChemical.ts'

const byId = (id: string) => {
  const entry = ACID_BASE_CHEMICALS.find((e) => e.id === id)
  if (!entry) throw new Error(`missing entry ${id}`)
  return entry
}

describe('send chemical to Lab from View Detail (v7.57.6)', () => {
  it('maps exactly the Lab-supported chemicals, all real entry ids', () => {
    expect(Object.keys(LAB_SUPPORTED).sort()).toEqual([
      'acetic-acid',
      'hydrochloric-acid',
      'oxygen',
      'sodium-chloride',
      'sodium-hydroxide',
      'water',
    ])
    for (const id of Object.keys(LAB_SUPPORTED)) expect(byId(id)).toBeTruthy()
  })

  it('measuring matches real state: liquid mL, solid g, gas mol', () => {
    expect(labSupportOf('hydrochloric-acid')).toMatchObject({ labId: 'hcl', state: 'liquid', unit: 'mL', defaultAmount: 25, concentration: 0.1 })
    expect(labSupportOf('acetic-acid')).toMatchObject({ labId: 'acetic', unit: 'mL' })
    expect(labSupportOf('sodium-hydroxide')).toMatchObject({ labId: 'naoh-pellets', state: 'solid', unit: 'g' })
    expect(labSupportOf('sodium-chloride')).toMatchObject({ labId: 'nacl', unit: 'g' })
    expect(labSupportOf('oxygen')).toMatchObject({ labId: 'oxygen', state: 'gas', unit: 'mol' })
    expect(labSupportOf('water')).toMatchObject({ labId: 'water', unit: 'mL', defaultAmount: 100 })
  })

  it('unsupported chemicals are honestly not lab-ready, never faked', () => {
    expect(isLabReady('sulfuric-acid')).toBe(false)
    expect(labSupportOf('sulfuric-acid')).toBeNull()
    const payload = labChemicalPayload(byId('sulfuric-acid'))
    expect(payload.labReady).toBe(false)
    expect(payload.labId).toBeNull()
    expect(payload.defaultAmount).toBeNull()
  })

  it('deep link is the fresh Lab bench with chemical, chosen amount and conc', () => {
    expect(labSendUrl('hydrochloric-acid')).toBe(
      'https://chemistry-beaker-lab.vercel.app/?fresh=1&chemical=hydrochloric-acid',
    )
    expect(labSendUrl('hydrochloric-acid', { amount: 50, concentration: 1 })).toBe(
      'https://chemistry-beaker-lab.vercel.app/?fresh=1&chemical=hydrochloric-acid&amount=50&conc=1',
    )
    // Invalid amounts never ride along.
    expect(labSendUrl('hydrochloric-acid', { amount: 0, concentration: -1 })).toBe(
      'https://chemistry-beaker-lab.vercel.app/?fresh=1&chemical=hydrochloric-acid',
    )
    expect(labSupportOf('hydrochloric-acid')?.concentrationOptions).toEqual([0.1, 1])
    expect(labSupportOf('sodium-hydroxide')?.concentrationOptions).toBeUndefined()
  })

  it('drag payload carries the chemical MIME plus a URL fallback', () => {
    const store = new Map<string, string>()
    const dt = {
      setData: (type: string, value: string) => store.set(type, value),
      effectAllowed: 'none',
    } as unknown as DataTransfer
    setLabChemicalDragData(dt, byId('hydrochloric-acid'), { amount: 50, concentration: 1 })
    const payload = JSON.parse(store.get(LAB_CHEMICAL_MIME) ?? '{}') as Record<string, unknown>
    expect(payload).toMatchObject({
      schema: 1,
      kind: 'periodic-chemical',
      id: 'hydrochloric-acid',
      labReady: true,
      labId: 'hcl',
      unit: 'mL',
      amount: 50,
      concentration: 1,
    })
    expect(store.get('text/plain')).toContain('chemical=hydrochloric-acid&amount=50&conc=1')
    expect(dt.effectAllowed).toBe('copy')
  })
})
