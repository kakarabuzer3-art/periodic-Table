/**
 * Where an element comes from. A conventional grouping, not a CIAAW or IUPAC classification:
 * 83 primordial + 11 decay-chain elements = the 94 elements found in nature, as usually counted.
 * Elements 95-118 are made in laboratories.
 */
export type Origin = 'primordial' | 'trace' | 'synthetic'

/**
 * Found in nature only in tiny, continuously renewed amounts: Tc and Pm (spontaneous fission of uranium),
 * Po, At, Rn, Fr, Ra, Ac and Pa (radioactive decay chains of U and Th), Np and Pu (neutron capture in uranium ores).
 */
const TRACE = new Set([43, 61, 84, 85, 86, 87, 88, 89, 91, 93, 94])

export function originOf(z: number): Origin {
  if (z >= 95) return 'synthetic'
  return TRACE.has(z) ? 'trace' : 'primordial'
}

export const ORIGIN_LABELS: Readonly<Record<Origin, string>> = {
  primordial: 'Primordial',
  trace: 'Trace in nature',
  synthetic: 'Synthetic',
}
