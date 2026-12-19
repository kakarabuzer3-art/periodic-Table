import type { ElementRecord } from '../domain/schema.ts'
import { hazardNoteFor } from './labMeasurement.ts'

export type SafetyKind = 'toxic' | 'reactive' | 'flammable' | 'oxidizer' | 'radioactive' | 'inert' | 'unknown' | 'general'

export interface SafetyLabel {
  kind: SafetyKind
  /** Short GHS-style label. This is general guidance, NOT an official GHS classification. */
  label: string
  note: string
}

export interface ElementSafety {
  labels: SafetyLabel[]
  summary: string
  /** Existing dataset/lab hazard note, when one applies. */
  hazardNote: string | null
  disclaimer: string
}

export const SAFETY_DISCLAIMER =
  'General guidance only — this is not an SDS (Safety Data Sheet) and not an official GHS classification. Check the official SDS for the exact form and amount before handling anything.'

// Well-known hazards only. Anything not listed and not covered by a rule below
// gets an honest "no specific label here", never an invented classification.
const TOXIC = new Set(['Be', 'As', 'Cd', 'Hg', 'Tl', 'Pb', 'Sb', 'Se', 'Cr', 'Os'])
const TOXIC_GAS = new Set(['F', 'Cl', 'Br'])
const REACTIVE_WATER = new Set(['Li', 'Na', 'K', 'Rb', 'Cs', 'Fr', 'Ca', 'Sr', 'Ba'])
const FLAMMABLE = new Set(['H', 'P', 'S', 'Mg', 'Ti', 'Zr'])
const OXIDIZER = new Set(['O', 'F', 'Cl', 'Br', 'I'])

export function safetyFor(el: ElementRecord): ElementSafety {
  const labels: SafetyLabel[] = []
  const hazardNote = hazardNoteFor(el, el.phase ?? 'Unknown')

  // Superheavy / never-isolated in bulk: hazard in practice is not known.
  if (el.propertiesTheoretical || el.number >= 104) {
    if (el.noStableIsotope) {
      labels.push({
        kind: 'radioactive',
        label: 'Radioactive',
        note: 'All known isotopes are radioactive and made only a few atoms at a time. Bulk hazard is not known.',
      })
    } else {
      labels.push({ kind: 'unknown', label: 'Not known', note: 'Bulk properties and hazard are not known.' })
    }
    return { labels, summary: `${el.name}: hazard not known in bulk — only a few atoms have ever been made.`, hazardNote, disclaimer: SAFETY_DISCLAIMER }
  }

  if (el.symbol === 'Bi') {
    // Bismuth-209 half-life >> age of universe: negligible in practice (existing DetailPanel note).
    labels.push({ kind: 'general', label: 'Low hazard (general)', note: 'Bismuth-209 is radioactive in principle, but its half-life is more than a billion times the age of the universe, so its radioactivity is negligible in practice. Still handle chemicals only with training.' })
  } else if (el.noStableIsotope) {
    labels.push({
      kind: 'radioactive',
      label: 'Radioactive',
      note: 'All isotopes of this element are radioactive. Trained people and regulatory controls only; radiation and chemical toxicity both apply.',
    })
  }

  if (TOXIC.has(el.symbol)) {
    labels.push({ kind: 'toxic', label: 'Toxic', note: `${el.name} and many of its compounds are poisonous. Do not breathe dust/vapour, touch, or ingest.` })
  }
  if (TOXIC_GAS.has(el.symbol)) {
    labels.push({ kind: 'toxic', label: 'Toxic / corrosive gas', note: `${el.name} gas/vapour attacks lungs and eyes. Trained handling only.` })
  }
  if (REACTIVE_WATER.has(el.symbol)) {
    labels.push({
      kind: 'reactive',
      label: 'Reacts with water/air',
      note: `${el.name} reacts violently with water and can catch fire in air. Keep away from water; trained handling only.`,
    })
  }
  if (FLAMMABLE.has(el.symbol)) {
    labels.push({
      kind: 'flammable',
      label: 'Flammable',
      note:
        el.symbol === 'H'
          ? 'Hydrogen gas burns and can explode mixed with air. No flames or sparks.'
          : `${el.name} can burn (powder/fine form especially). Keep away from flames and sparks.`,
    })
  }
  if (OXIDIZER.has(el.symbol)) {
    labels.push({
      kind: 'oxidizer',
      label: 'Oxidizer',
      note: `${el.name} makes other things burn more easily/fiercely. Keep away from fuels and flammable materials.`,
    })
  }
  if (el.category === 'noble-gas' && !el.noStableIsotope) {
    labels.push({
      kind: 'inert',
      label: 'Inert (noble gas)',
      note: 'Chemically inert under normal conditions. Main risk: a lot of gas in a closed space can displace air and suffocate.',
    })
  }
  if (el.phase === 'Gas' && el.category !== 'noble-gas' && !TOXIC_GAS.has(el.symbol) && el.symbol !== 'H' && el.symbol !== 'O') {
    labels.push({ kind: 'general', label: 'Gas — closed-space risk', note: 'Gas can displace air and suffocate in a closed space.' })
  }

  if (labels.length === 0) {
    labels.push({
      kind: 'general',
      label: 'No specific label here',
      note: 'No well-known element-specific hazard label is shown in this app. That does not mean safe — form matters (powder, compounds). Check the official SDS.',
    })
  }

  const summary = `${el.name}: ${labels.map((l) => l.label).join(' · ')}.`
  return { labels, summary, hazardNote, disclaimer: SAFETY_DISCLAIMER }
}
