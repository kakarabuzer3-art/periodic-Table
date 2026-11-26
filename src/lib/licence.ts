import type { LICENCE_STATUSES } from '../domain/schema.ts'

type LicenceStatus = (typeof LICENCE_STATUSES)[number]

/**
 * Reuse terms of a SOURCE. Kept apart from scientific confidence on purpose: this says what you may do with the data,
 * not whether the data is right. Nothing here is legal advice.
 */
export const LICENCE_LABELS: Readonly<Record<LicenceStatus, string>> = {
  open: 'Open',
  'attribution-required': 'Reuse with acknowledgement',
  'share-alike': 'Share-alike (CC BY-SA)',
  unlicensed: 'No licence',
  unverified: 'Reuse terms not verified',
}
