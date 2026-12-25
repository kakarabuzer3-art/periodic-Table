import { describe, expect, it } from 'vitest'
import { atomBalls, atomElectronRows, compositionOf, electronAccounting, electronInfoOf, electronegativityInfo, isComplexStructure, phPositionOf, schematicBonds, strengthOf } from './chemicalDetail.ts'
import { ACID_BASE_CHEMICALS } from '../data/acidBaseChemicals.ts'

describe('chemical detail helpers', () => {
  it('counts glucose composition: 6 carbon, 12 hydrogen, 6 oxygen with mass %', () => {
    const c = compositionOf('C6H12O6')
    expect(c).not.toBeNull()
    expect(c!.totalAtoms).toBe(24)
    const bySymbol = Object.fromEntries(c!.rows.map((r) => [r.symbol, r]))
    expect(bySymbol.C!.count).toBe(6)
    expect(bySymbol.H!.count).toBe(12)
    expect(bySymbol.O!.count).toBe(6)
    expect(bySymbol.C!.atomPercent).toBeCloseTo(25, 5)
    // CIAAW weights: C 12.011*6 / 180.156 ≈ 40.0% by mass.
    expect(bySymbol.C!.massPercent).toBeCloseTo(40.0, 0)
    expect(bySymbol.O!.massPercent).toBeCloseTo(53.3, 0)
    expect(c!.molarMass).toBeCloseTo(180.16, 1)
  })

  it('handles parentheses and hydrates honestly', () => {
    const lime = compositionOf('Ca(OH)2')
    expect(Object.fromEntries(lime!.rows.map((r) => [r.symbol, r.count]))).toEqual({
      Ca: 1,
      O: 2,
      H: 2,
    })
    const blueVitriol = compositionOf('CuSO4·5H2O')
    expect(Object.fromEntries(blueVitriol!.rows.map((r) => [r.symbol, r.count]))).toEqual({
      Cu: 1,
      S: 1,
      O: 9,
      H: 10,
    })
    const rust = compositionOf('Fe2O3·xH2O')
    expect(rust!.variablePart).toBe(true)
    expect(rust!.molarMass).toBeNull()
    expect(compositionOf('Xx2')).toBeNull()
  })

  it('places HCl on the acid side and NaOH on the base side of the pH line', () => {
    const hcl = phPositionOf('Approx. pH below 1 when concentrated (depends on concentration).')
    expect(hcl).toEqual({ low: 0, high: 1, offScale: null })
    const naoh = phPositionOf('Approx. pH 13–14 in a strong solution (depends on concentration).')
    expect(naoh!.low).toBeGreaterThan(7)
    expect(phPositionOf('Approx. pH above 14 equivalent — reacts with water.')).toEqual({
      low: 14,
      high: 14,
      offScale: 'above',
    })
    expect(phPositionOf(undefined)).toBeNull()
    // Text that refuses a range must not become a pH 2-5 marker (v7.41.0).
    expect(phPositionOf('No single range is stated here (many weak-acid solutions fall roughly in pH 2–5).')).toBeNull()
  })

  it('normalises strength words from type labels', () => {
    expect(strengthOf('acids', 'Inorganic · Strong acid')).toBe('Strong')
    expect(strengthOf('acids', 'Organic · Weak acid')).toBe('Weak')
    expect(strengthOf('acids', 'Inorganic · Very weak acid')).toBe('Very weak')
    expect(strengthOf('acids', 'Organic · Weak-to-medium acid')).toBe('Normal (moderate)')
    expect(strengthOf('acids', 'Superacid & special · Superacid')).toBe('Superacid')
    expect(strengthOf('bases', 'Hydroxides · Strong alkali')).toBe('Strong')
    expect(strengthOf('bases', 'Superbases · Very strong base')).toBe('Very strong')
    expect(strengthOf('bases', 'Amphoteric & special · Amphoteric base')).toBe('Amphoteric')
    expect(strengthOf('chemicals', 'Fuels & energy · Fuel mixture')).toBe('Not acid/base')
    expect(strengthOf('acids', 'Superacid & special · Nucleic acid polymer — no single formula')).not.toBe('Superacid')
    expect(strengthOf('acids', 'Lewis acids · Lewis acid')).toBe('Not rated')
    expect(strengthOf('acids', 'Organic · Acid', 'Approx. pH 1 in solution')).toBe('Not rated') // strength is not pH
  })

  it('electrons: glucose covalent 24 shared pairs, NaCl ionic transfer, petrol mixture none', () => {
    const g = electronInfoOf(compositionOf('C6H12O6'), 'Food & kitchen · Sugar compound', false)
    expect(g.kind).toBe('covalent')
    expect(g.totalValence).toBe(72)
    expect(g.sharedPairs).toBe(24)
    const salt = electronInfoOf(compositionOf('NaCl'), 'Salts & minerals · Ionic salt', false)
    expect(salt.kind).toBe('ionic')
    expect(salt.sharedPairs).toBeNull()
    const petrol = electronInfoOf(null, 'Fuels & energy · Fuel mixture', true)
    expect(petrol.kind).toBe('mixture')
    expect(petrol.sharedPairs).toBeNull()
  })

  it('per-atom electrons: KOH K gives 1 (K+), O 6, H 1, OH group takes 1', () => {
    const rows = atomElectronRows(compositionOf('KOH'), 'Hydroxides · Strong base', false)
    const by = Object.fromEntries(rows.map((r) => [r.symbol, r]))
    expect(by.K!.valenceEach).toBe(1)
    expect(by.K!.role).toMatch(/gives away/)
    expect(by.K!.charge).toBe('K+')
    expect(by.O!.valenceEach).toBe(6)
    expect(by.H!.valenceEach).toBe(1)
    expect(by.O!.charge).toBeNull() // group charge stated once in explanation, not per atom
    const nacl = atomElectronRows(compositionOf('NaCl'), 'Salts & minerals · Ionic salt', false)
    expect(Object.fromEntries(nacl.map((r) => [r.symbol, r.charge]))).toEqual({ Na: 'Na+', Cl: 'Cl−' })
  })

  it('HCl accounting: 8 dots = 2 shared + 6 Cl lone, H extra 0, Cl pulls δ−', () => {
    const comp = compositionOf('HCl')
    const { balls, scaled } = atomBalls(comp!)
    const bonds = schematicBonds(balls, 'covalent')
    const acc = electronAccounting(comp, 'Inorganic · Strong acid', false, balls, bonds, scaled)
    expect(acc.renderable).toBe(true)
    expect(acc.totalValence).toBe(8)
    expect(acc.totalDots).toBe(8)
    expect(acc.sharedPairDots).toBe(2)
    expect(acc.loneDots).toBe(6)
    const h = acc.perAtom.find((r) => r.symbol === 'H')!
    expect(h.contributed).toBe(1)
    expect(h.lone).toBe(0)
    const cl = acc.perAtom.find((r) => r.symbol === 'Cl')!
    expect(cl.contributed).toBe(1)
    expect(cl.lone).toBe(6)
    const en = electronegativityInfo(comp, 'Inorganic · Strong acid', false)
    expect(en.pairs[0]).toMatchObject({ delta: 0.96, pulls: 'Cl', kind: 'polar covalent', deltaMinus: 'Cl', deltaPlus: 'H' })
    const rows = atomElectronRows(comp, 'Inorganic · Strong acid', false)
    const by = Object.fromEntries(rows.map((r) => [r.symbol, r]))
    expect(by.H).toMatchObject({ contributedEach: 1, loneEach: 0, valenceEach: 1, electronegativity: 2.2 })
    expect(by.Cl).toMatchObject({ contributedEach: 1, loneEach: 6, valenceEach: 7, electronegativity: 3.16 })
  })

  it('teacher audit: total dots = total valence, no double counting', () => {
    const cases: [string, string][] = [
      ['C6H12O6', 'Food & kitchen · Sugar compound'],
      ['KOH', 'Hydroxides · Strong base'],
      ['NaCl', 'Salts & minerals · Ionic salt'],
      ['CO2', 'Gases · Compound gas'],
      ['NH3', 'Amines & organic · Weak base'],
      ['CH4', 'Fuels & energy · Hydrocarbon gas'],
      ['H2O', 'Industry & lab · Compound'],
    ]
    for (const [formula, label] of cases) {
      const comp = compositionOf(formula)!
      const info = electronInfoOf(comp, label, false)
      const { balls, scaled } = atomBalls(comp)
      const bonds = schematicBonds(balls, info.kind)
      const acc = electronAccounting(comp, label, false, balls, bonds, scaled)
      expect(acc.renderable, formula).toBe(true)
      expect(acc.totalDots, formula).toBe(acc.totalValence)
      for (const r of acc.perAtom) {
        expect(r.contributed + r.lone, `${formula} ${r.symbol}`).toBeGreaterThan(0)
      }
    }
    // Glucose exact split and CO2 double bonds.
    const g = compositionOf('C6H12O6')!
    const gb = atomBalls(g)
    const gAcc = electronAccounting(g, 'Food & kitchen · Sugar compound', false, gb.balls, schematicBonds(gb.balls, 'covalent'), gb.scaled)
    expect(gAcc).toMatchObject({ totalDots: 72, sharedPairDots: 48, loneDots: 24 })
    const co2 = compositionOf('CO2')!
    const cb = atomBalls(co2)
    const cAcc = electronAccounting(co2, 'Gases · Compound gas', false, cb.balls, schematicBonds(cb.balls, 'covalent'), cb.scaled)
    expect(cAcc.totalDots).toBe(16)
    expect(cAcc.bondOrders).toEqual([2, 2])
    const koh = compositionOf('KOH')!
    const kb = atomBalls(koh)
    const kAcc = electronAccounting(koh, 'Hydroxides · Strong base', false, kb.balls, schematicBonds(kb.balls, 'ionic'), kb.scaled)
    expect(kAcc).toMatchObject({ totalDots: 8, transferredDots: 1, sharedPairDots: 2, loneDots: 5 })
    // RbOH (Abuzer screenshot): Rb 1 + O 6 + H 1 = 8 dots exactly —
    // 1 transferred Rb→O, 2 in the O–H shared pair, 5 oxygen lone;
    // the received electron completes oxygen's third lone pair in OH−.
    const rboh = compositionOf('RbOH')!
    const rb = atomBalls(rboh)
    const rbAcc = electronAccounting(rboh, 'Hydroxides · Strong alkali (rare)', false, rb.balls, schematicBonds(rb.balls, 'ionic'), rb.scaled)
    expect(rbAcc).toMatchObject({ totalDots: 8, totalValence: 8, transferredDots: 1, sharedPairDots: 2, loneDots: 5 })
    expect(rbAcc.perAtom).toEqual([
      { symbol: 'Rb', contributed: 1, lone: 0 },
      { symbol: 'O', contributed: 1, lone: 5 },
      { symbol: 'H', contributed: 1, lone: 0 },
    ])
  })

  it('bond graph: HClO4 Cl centre bonded to 4 O, H on one O, no O–O, no Cl–H', () => {
    const graph = (formula: string, label: string) => {
      const comp = compositionOf(formula)!
      const info = electronInfoOf(comp, label, false)
      const { balls, scaled } = atomBalls(comp)
      const bonds = schematicBonds(balls, info.kind)
      const acc = electronAccounting(comp, label, false, balls, bonds, scaled)
      const pairNames = bonds.map(([a, b]) => [balls[a]!.symbol, balls[b]!.symbol].sort().join('-'))
      const degreeOf = (sym: string) =>
        balls.map((b, i) => (b.symbol === sym ? bonds.filter(([a, bb]) => a === i || bb === i).length : -1)).filter((d) => d >= 0)
      // One connected component.
      const adj = balls.map(() => [] as number[])
      bonds.forEach(([a, b]) => { adj[a]!.push(b); adj[b]!.push(a) })
      const seen = new Set([0]); const queue = [0]
      while (queue.length) { const x = queue.pop()!; for (const y of adj[x]!) if (!seen.has(y)) { seen.add(y); queue.push(y) } }
      return { balls, bonds, acc, pairNames, degreeOf, connected: seen.size === balls.length }
    }

    const perchloric = graph('HClO4', 'Inorganic · Strong acid')
    expect(perchloric.connected).toBe(true)
    expect(perchloric.pairNames.filter((p) => p === 'Cl-O')).toHaveLength(4)
    expect(perchloric.pairNames.filter((p) => p === 'H-O')).toHaveLength(1)
    expect(perchloric.pairNames).not.toContain('O-O')
    expect(perchloric.pairNames).not.toContain('Cl-H')
    expect(perchloric.degreeOf('Cl')).toEqual([4])
    // Cl sits at the centre of the layout, oxygens around it.
    const cl = perchloric.balls.find((b) => b.symbol === 'Cl')!
    expect(Math.hypot(cl.x, cl.y, cl.z)).toBeLessThan(0.01)
    expect(perchloric.acc).toMatchObject({ totalDots: 32, totalValence: 32, sharedPairDots: 16, loneDots: 16 })
    expect([...perchloric.acc.bondOrders].sort()).toEqual([1, 1, 2, 2, 2])
    const rows = Object.fromEntries(
      atomElectronRows(compositionOf('HClO4'), 'Inorganic · Strong acid', false).map((r) => [r.symbol, r]),
    )
    expect(rows.Cl).toMatchObject({ contributedEach: 7, loneEach: 0, atomicNumber: 17, totalElectronsEach: 17, valenceEach: 7 })
    // Oxygen: 6 outer = 2 in shared pairs + 4 lone. None missing.
    expect(rows.O).toMatchObject({ contributedEach: 2, loneEach: 4, atomicNumber: 8, totalElectronsEach: 8, valenceEach: 6 })
    expect(rows.O!.role).toMatch(/2 of its own electrons in the double bond/)
    expect(rows.O!.role).toMatch(/4 lone electrons/)
    expect(rows.H).toMatchObject({ contributedEach: 1, loneEach: 0, atomicNumber: 1, totalElectronsEach: 1, valenceEach: 1 })

    // Oxyacid audit: centre bonded to every O, H on oxygens only.
    for (const [formula, centre, oxygens, hydrogens] of [
      ['H2SO4', 'S', 4, 2],
      ['HNO3', 'N', 3, 1],
      ['H3PO4', 'P', 4, 3],
    ] as const) {
      const g = graph(formula, 'Inorganic · Strong acid')
      expect(g.connected, formula).toBe(true)
      expect(g.pairNames.filter((p) => p === [centre, 'O'].sort().join('-')), formula).toHaveLength(oxygens)
      expect(g.pairNames.filter((p) => p === 'H-O'), formula).toHaveLength(hydrogens)
      expect(g.pairNames, formula).not.toContain('O-O')
      expect(g.acc.totalDots, formula).toBe(g.acc.totalValence)
    }

    // Neighbour audit: connected, exact electron totals.
    for (const [formula, label] of [
      ['C6H12O6', 'Food & kitchen · Sugar compound'],
      ['CO2', 'Gases · Compound gas'],
      ['NH3', 'Amines & organic · Weak base'],
      ['CH4', 'Fuels & energy · Hydrocarbon gas'],
      ['KOH', 'Hydroxides · Strong base'],
      ['NaCl', 'Salts & minerals · Ionic salt'],
      ['H2O2', 'Industry & lab · Compound'],
    ] as const) {
      const g = graph(formula, label)
      expect(g.connected, formula).toBe(true)
      expect(g.acc.totalDots, formula).toBe(g.acc.totalValence)
      if (formula !== 'H2O2') expect(g.pairNames, formula).not.toContain('O-O')
    }
    // Peroxide is the honest O–O exception.
    expect(graph('H2O2', 'Industry & lab · Compound').pairNames).toContain('O-O')
    // Glucose pyranose-style ring: one ether O (degree 2), 5 OH oxygens.
    const glucose = graph('C6H12O6', 'Food & kitchen · Sugar compound')
    expect(glucose.pairNames.filter((p) => p === 'C-O')).toHaveLength(7)
    expect(glucose.pairNames.filter((p) => p === 'H-O')).toHaveLength(5)
    expect(glucose.acc).toMatchObject({ sharedPairDots: 48, loneDots: 24, totalDots: 72 })
  })

  it('glucose layout is spaced ball-and-stick, not a scatter (v7.38.0)', () => {
    const comp = compositionOf('C6H12O6')!
    const { balls } = atomBalls(comp)
    const bonds = schematicBonds(balls, 'covalent')
    const bonded = new Set(bonds.map(([a, b]) => `${Math.min(a, b)}-${Math.max(a, b)}`))
    const dist = (a: number, b: number) =>
      Math.hypot(balls[a]!.x - balls[b]!.x, balls[a]!.y - balls[b]!.y, balls[a]!.z - balls[b]!.z)
    // Bonded atoms sit at one clear stick length.
    for (const [a, b] of bonds) {
      expect(dist(a, b)).toBeGreaterThan(0.45)
      expect(dist(a, b)).toBeLessThan(0.85)
    }
    // No two non-bonded atoms overlap.
    let minNonBonded = Infinity
    for (let a = 0; a < balls.length; a++) {
      for (let b = a + 1; b < balls.length; b++) {
        if (!bonded.has(`${a}-${b}`)) minNonBonded = Math.min(minNonBonded, dist(a, b))
      }
    }
    expect(minNonBonded).toBeGreaterThan(0.38)
    // Spread out, not squeezed into a ball.
    const spanX = Math.max(...balls.map((b) => b.x)) - Math.min(...balls.map((b) => b.x))
    const spanY = Math.max(...balls.map((b) => b.y)) - Math.min(...balls.map((b) => b.y))
    expect(spanX).toBeGreaterThan(1.8)
    expect(spanY).toBeGreaterThan(1.8)
  })

  it('teacher-audit bond mistakes fixed (v7.41.0): acetic, chloroacetic, TCA, chlorosulfonic, hypophosphorous, ammonium hydroxides, DAP, copper sulfate', () => {
    const pairsOf = (id: string) => {
      const entry = ACID_BASE_CHEMICALS.find((e) => e.id === id)!
      const comp = compositionOf(entry.formula!)!
      const info = electronInfoOf(comp, entry.typeLabel, false)
      const { balls } = atomBalls(comp, entry.formula!, info.kind)
      const bonds = schematicBonds(balls, info.kind, entry.formula!)
      const pairs: Record<string, number> = {}
      for (const [a, b] of bonds) {
        const k = [balls[a]!.symbol, balls[b]!.symbol].sort().join('-')
        pairs[k] = (pairs[k] ?? 0) + 1
      }
      return { pairs, info, bonds, balls, entry, comp }
    }
    // Acetic acid CH3COOH: 3x C-H + 1x O-H, never 2x O-H.
    expect(pairsOf('acetic-acid').pairs).toMatchObject({ 'C-H': 3, 'H-O': 1, 'C-C': 1, 'C-O': 2 })
    // Chloroacetic / trichloroacetic: C-Cl bonds, no Cl-O.
    expect(pairsOf('chloroacetic-acid').pairs).toMatchObject({ 'C-Cl': 1, 'C-H': 2, 'H-O': 1 })
    expect(pairsOf('chloroacetic-acid').pairs['Cl-O']).toBeUndefined()
    expect(pairsOf('trichloroacetic-acid').pairs).toMatchObject({ 'C-Cl': 3, 'H-O': 1 })
    expect(pairsOf('trichloroacetic-acid').pairs['Cl-O']).toBeUndefined()
    // Chlorosulfonic acid: S-Cl + 3x S-O + O-H.
    expect(pairsOf('chlorosulfonic-acid').pairs).toMatchObject({ 'Cl-S': 1, 'O-S': 3, 'H-O': 1 })
    // Hypophosphorous acid: 2x P-H + 1x O-H.
    expect(pairsOf('hypophosphorous-acid').pairs).toMatchObject({ 'H-P': 2, 'H-O': 1, 'O-P': 2 })
    // Ammonium / quaternary hydroxides: ionic, N-H or C-N, OH separate.
    const tmah = pairsOf('tetramethylammonium-hydroxide')
    expect(tmah.info.kind).toBe('ionic')
    expect(tmah.pairs).toMatchObject({ 'C-N': 4, 'C-H': 12, 'H-O': 1 })
    // DAP: 2x NH4+ + HPO4, P-O x4, no P-H, no covalent N-O.
    const dap = pairsOf('dap-fertilizer')
    expect(dap.pairs).toMatchObject({ 'O-P': 4, 'H-N': 8, 'H-O': 1 })
    expect(dap.pairs['H-P']).toBeUndefined()
    // Copper sulfate hydrate: S-O x4, water O-H x10, no Cu-H / H-S.
    const cu = pairsOf('copper-sulfate')
    expect(cu.pairs).toMatchObject({ 'O-S': 4, 'H-O': 10 })
    expect(cu.pairs['Cu-H']).toBeUndefined()
    expect(cu.pairs['H-S']).toBeUndefined()
  })

  it('bond graph audit: all 400 entries connected, O–O only where real', () => {
    for (const entry of ACID_BASE_CHEMICALS) {
      if (!entry.formula || entry.isMixture) continue
      const comp = compositionOf(entry.formula)
      if (!comp) continue
      const info = electronInfoOf(comp, entry.typeLabel, false, entry.id)
      const { balls, scaled } = atomBalls(comp, entry.formula, info.kind, entry.id)
      const bonds = schematicBonds(balls, info.kind, entry.formula, entry.id)
      if (isComplexStructure(entry.formula)) { expect(bonds, `${entry.name} complex: no invented sticks`).toEqual([]); continue }
      const adj = balls.map(() => [] as number[])
      bonds.forEach(([a, b]) => { adj[a]!.push(b); adj[b]!.push(a) })
      const seen = new Set([0]); const queue = [0]
      while (queue.length) { const x = queue.pop()!; for (const y of adj[x]!) if (!seen.has(y)) { seen.add(y); queue.push(y) } }
      // Fluorometallate acids are H+ next to a fluoro-anion: the proton
      // balls are honestly separate, everything else must connect.
      const separateProtons = ['HBF4', 'H2SiF6', 'HPF6', 'HSbF6'].includes(entry.formula)
        ? balls.filter((b) => b.symbol === 'H').length
        : 0
      expect(seen.size, `${entry.name} ${entry.formula} connected`).toBe(balls.length - separateProtons)
      const oo = bonds.filter(([a, b]) => balls[a]!.symbol === 'O' && balls[b]!.symbol === 'O').length
      // Peroxide O–O is real in H2O2/O2/O3 and the peroxo acids (v7.55.0 curated).
      if (!['H2O2', 'O2', 'O3', 'H2S2O8', 'H2SO5'].includes(entry.formula)) {
        expect(oo, `${entry.name} ${entry.formula} no fake O-O`).toBe(0)
      }
      const acc = electronAccounting(comp, entry.typeLabel, false, balls, bonds, scaled, entry.id)
      if (acc.renderable) expect(acc.totalDots, entry.formula).toBe(acc.totalValence)
    }
  })

  it('structured pH markers: prose numbers never become the entry marker (v7.57.0)', () => {
    const phOf = (id: string) => phPositionOf(ACID_BASE_CHEMICALS.find((e) => e.id === id)!.ph)
    // Caffeine's note mentions coffee pH — that is not caffeine's marker.
    expect(phOf('caffeine')).toBeNull()
    // Amino acids: no invented 6-8 from the words "near neutral".
    for (const id of ['glycine', 'alanine', 'valine', 'leucine', 'methionine', 'tryptophan']) {
      expect(phOf(id), id).toBeNull()
    }
    // "pH about X" parses (boric acid, H2S, HCN used to get no marker).
    expect(phOf('boric-acid')).toEqual({ low: 5, high: 5, offScale: null })
    expect(phOf('hydrosulfuric-acid')).toEqual({ low: 4, high: 4, offScale: null })
    expect(phOf('hydrocyanic-acid')).toEqual({ low: 5, high: 5, offScale: null })
    expect(phPositionOf('Approx. pH depends on concentration; no single range is stated here.')).toBeNull()
    expect(phPositionOf('Approx. pH: basic amino acid; solution pH depends on concentration and form. Isoelectric point approx. 9.7.')).toBeNull()
    // Explicit own-solution values still parse.
    expect(phPositionOf('No pH as a dry solid; after adding water it forms limewater at approx. pH 12.4.'))
      .toEqual({ low: 12.4, high: 12.4, offScale: null })
    expect(phPositionOf('Approx. pH 2.4–3.4 for kitchen vinegar (depends on strength).'))
      .toEqual({ low: 2.4, high: 3.4, offScale: null })
  })

  it('curated connectivity: benzoate ring, methyl orange, MgCO3, bleach (v7.57.0)', () => {
    const graphOf = (id: string) => {
      const entry = ACID_BASE_CHEMICALS.find((e) => e.id === id)!
      const comp = compositionOf(entry.formula!)!
      const info = electronInfoOf(comp, entry.typeLabel, false, entry.id)
      const { balls, scaled } = atomBalls(comp, entry.formula!, info.kind, entry.id)
      const bonds = schematicBonds(balls, info.kind, entry.formula!, entry.id)
      const acc = electronAccounting(comp, entry.typeLabel, false, balls, bonds, scaled, entry.id)
      const pairs: Record<string, number> = {}
      bonds.forEach(([a, b], i) => {
        const k = `${[balls[a]!.symbol, balls[b]!.symbol].sort().join('-')}x${acc.bondOrders[i]}`
        pairs[k] = (pairs[k] ?? 0) + 1
      })
      const degree = balls.map(() => 0)
      bonds.forEach(([a, b]) => { degree[a]!++; degree[b]!++ })
      return { entry, info, balls, bonds, acc, pairs, degree }
    }
    // Sodium acetate: CH3-C(=O)-O- Na+ (dashed contact).
    expect(graphOf('sodium-acetate').pairs).toMatchObject({ 'C-Cx1': 1, 'C-Ox2': 1, 'C-Ox1': 1, 'Na-Ox0': 1, 'C-Hx1': 3 })
    // Sodium benzoate: CLOSED ring (6 ring C-C + 1 ipso-carboxyl), 3 ring doubles.
    const benzoate = graphOf('sodium-benzoate')
    expect(benzoate.pairs).toMatchObject({ 'C-Cx2': 3, 'C-Cx1': 4, 'C-Ox2': 1, 'C-Ox1': 1, 'Na-Ox0': 1, 'C-Hx1': 5 })
    expect(benzoate.balls.every((b, i) => b.symbol !== 'C' || benzoate.degree[i] === 3)).toBe(true)
    // Methyl orange: ionic Na+ sulfonate, N=N double, no S-H, no covalent Na.
    const methylOrange = graphOf('methyl-orange')
    expect(methylOrange.info.kind).toBe('ionic')
    expect(methylOrange.pairs).toMatchObject({ 'N-Nx2': 1, 'O-Sx2': 2, 'O-Sx1': 1, 'Na-Ox0': 1, 'C-Sx1': 1 })
    expect(Object.keys(methylOrange.pairs).some((k) => k.startsWith('H-S'))).toBe(false)
    // Methylene blue: dye cation + Cl- contact, no S-H.
    const methyleneBlue = graphOf('methylene-blue')
    expect(methyleneBlue.info.kind).toBe('ionic')
    expect(methyleneBlue.pairs['Cl-Nx0']).toBe(1)
    expect(Object.keys(methyleneBlue.pairs).some((k) => k.startsWith('H-S'))).toBe(false)
    // MgCO3: carbonate carbon bonded to ALL THREE oxygens.
    const mgco3 = graphOf('magnesium-carbonate')
    expect(mgco3.pairs).toMatchObject({ 'C-Ox2': 1, 'C-Ox1': 2, 'Mg-Ox0': 2 })
    // Bleach: hypochlorite Cl-O is a SINGLE bond, never Cl=O.
    expect(graphOf('bleach').pairs).toEqual({ 'Cl-Ox1': 1, 'Na-Ox0': 1 })
    // Oxyacid OH placement: sulfurous (HO)2S=O, nitrous HO-N=O.
    expect(graphOf('sulfurous-acid').pairs).toMatchObject({ 'H-Ox1': 2, 'O-Sx2': 1, 'O-Sx1': 2 })
    expect(graphOf('nitrous-acid').pairs).toMatchObject({ 'H-Ox1': 1, 'N-Ox2': 1, 'N-Ox1': 1 })
    // Lead nitrate: each nitrate N bonded to exactly 3 oxygens.
    const leadNitrate = graphOf('lead-nitrate')
    expect(leadNitrate.balls.filter((b, i) => b.symbol === 'N' && leadNitrate.degree[i] !== 3)).toEqual([])
  })

  it('glucose and fructose entries draw different ring structures (v7.57.0)', () => {
    const carbonsWithoutH = (id: string) => {
      const entry = ACID_BASE_CHEMICALS.find((e) => e.id === id)!
      const comp = compositionOf(entry.formula!)!
      const info = electronInfoOf(comp, entry.typeLabel, false, entry.id)
      const { balls } = atomBalls(comp, entry.formula!, info.kind, entry.id)
      const bonds = schematicBonds(balls, info.kind, entry.formula!, entry.id)
      return balls.filter((b, i) => b.symbol === 'C' && !bonds.some(([a, bb]) =>
        (a === i && balls[bb]!.symbol === 'H') || (bb === i && balls[a]!.symbol === 'H'))).length
    }
    expect(carbonsWithoutH('glucose')).toBe(0)
    expect(carbonsWithoutH('fructose')).toBe(1)
  })

  it('network forms are explained as networks, not lone atoms (v7.57.0)', () => {
    for (const [id, pattern] of [
      ['graphite', /honeycomb layers/],
      ['diamond', /tetrahedral network/],
      ['sulfur', /S8 crown/],
      ['phosphorus', /P4 tetrahedra/],
      ['silica', /no O=Si=O molecule/],
      ['fullerene', /90 bonds/],
    ] as const) {
      const entry = ACID_BASE_CHEMICALS.find((e) => e.id === id)!
      const info = electronInfoOf(compositionOf(entry.formula!), entry.typeLabel, false, entry.id)
      expect(info.explanation, id).toMatch(pattern)
      const rows = atomElectronRows(compositionOf(entry.formula!), entry.typeLabel, false, entry.id)
      expect(rows[0]!.role, id).not.toMatch(/single .* atom on its own/)
    }
  })

  it('valence audit: no entry atom exceeds its bond-order cap (v7.57.0)', () => {
    const cap: Record<string, number> = {
      H: 1, C: 4, N: 4, O: 2, F: 1, B: 4, Si: 6, P: 6, S: 6, Cl: 7, Br: 7, I: 7,
    }
    for (const entry of ACID_BASE_CHEMICALS) {
      if (!entry.formula || entry.isMixture || isComplexStructure(entry.formula)) continue
      const comp = compositionOf(entry.formula)
      if (!comp) continue
      const info = electronInfoOf(comp, entry.typeLabel, false, entry.id)
      const { balls, scaled } = atomBalls(comp, entry.formula, info.kind, entry.id)
      const bonds = schematicBonds(balls, info.kind, entry.formula, entry.id)
      const acc = electronAccounting(comp, entry.typeLabel, false, balls, bonds, scaled, entry.id)
      const sums = balls.map(() => 0)
      bonds.forEach(([a, b], i) => { sums[a]! += acc.bondOrders[i] ?? 0; sums[b]! += acc.bondOrders[i] ?? 0 })
      balls.forEach((ball, i) => {
        if (cap[ball.symbol] !== undefined) {
          expect(sums[i], `${entry.id} ${entry.formula} ${ball.symbol}#${i}`).toBeLessThanOrEqual(cap[ball.symbol]!)
        }
      })
    }
  })
})
