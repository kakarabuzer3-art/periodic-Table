export interface ShellCapacity {
  n: number
  ordinal: string
  letter: string
  /** Most electrons seen in this shell among the 118 known elements. */
  knownMax: number
  /** 2n² theoretical capacity. */
  theoretical: number
}

export const SHELL_CAPACITIES: readonly ShellCapacity[] = [
  { n: 1, ordinal: '1st', letter: 'K', knownMax: 2, theoretical: 2 },
  { n: 2, ordinal: '2nd', letter: 'L', knownMax: 8, theoretical: 8 },
  { n: 3, ordinal: '3rd', letter: 'M', knownMax: 18, theoretical: 18 },
  { n: 4, ordinal: '4th', letter: 'N', knownMax: 32, theoretical: 32 },
  { n: 5, ordinal: '5th', letter: 'O', knownMax: 32, theoretical: 50 },
  { n: 6, ordinal: '6th', letter: 'P', knownMax: 18, theoretical: 72 },
  { n: 7, ordinal: '7th', letter: 'Q', knownMax: 8, theoretical: 98 },
]

export type ShellStatus = 'Full' | 'Most seen in known elements' | 'Partly filled' | 'Empty'

export function shellStatus(actual: number, knownMax: number, theoretical = knownMax): ShellStatus {
  if (actual <= 0) return 'Empty'
  // Shells 5-7: knownMax (32/18/8) is below the 2n² capacity (50/72/98),
  // so calling it "Full" would teach a false capacity (Og 7th shell).
  if (actual >= knownMax) return knownMax < theoretical ? 'Most seen in known elements' : 'Full'
  return 'Partly filled'
}
