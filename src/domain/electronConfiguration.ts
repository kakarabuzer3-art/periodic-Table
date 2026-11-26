/**
 * Pure parsing of an electron-configuration string such as "1s2 2s2 2p6 3s2 3p6 4s2 3d6" into subshells.
 * No rendering and no 3D here: a future viewer reads this data and draws it.
 */
export type SubshellLetter = 's' | 'p' | 'd' | 'f'
const L_OF: Readonly<Record<SubshellLetter, number>> = { s: 0, p: 1, d: 2, f: 3 }

export interface Subshell {
  /** Principal quantum number n (1 to 7). */
  n: number
  letter: SubshellLetter
  /** Azimuthal quantum number l: 0 s, 1 p, 2 d, 3 f. */
  l: number
  electrons: number
  /** Number of orbitals in the subshell: 2l + 1. */
  orbitals: number
  /** Maximum electrons: 2(2l + 1). */
  capacity: number
}

/** Parses a FULL configuration (no noble-gas core in brackets). Throws on anything it does not understand. */
export function parseElectronConfiguration(config: string): Subshell[] {
  const tokens = config.trim().split(/\s+/)
  if (tokens.some((t) => t.startsWith('['))) throw new Error(`Expected a full configuration, got a noble-gas core: "${config}"`)
  return tokens.map((t) => {
    const m = /^([1-7])([spdf])(\d{1,2})$/.exec(t)
    if (!m) throw new Error(`Unparseable subshell "${t}" in "${config}"`)
    const n = Number(m[1])
    const letter = m[2] as SubshellLetter
    const l = L_OF[letter]
    const electrons = Number(m[3])
    const orbitals = 2 * l + 1
    const capacity = 2 * orbitals
    if (l >= n) throw new Error(`Subshell ${t} does not exist (l must be below n)`)
    if (electrons < 1 || electrons > capacity) throw new Error(`Subshell ${t} holds ${electrons}; its capacity is ${capacity}`)
    return { n, letter, l, electrons, orbitals, capacity }
  })
}

/** Electrons per principal shell, from the subshells. */
export function electronsPerShell(subshells: readonly Subshell[]): number[] {
  const out: number[] = []
  for (const s of subshells) out[s.n - 1] = (out[s.n - 1] ?? 0) + s.electrons
  return out.map((x) => x ?? 0)
}
