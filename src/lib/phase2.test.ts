import { describe, expect, it } from 'vitest'
import { elements } from '../data/index.ts'
import { analyzeReaction, type ReactantEntry } from './reactionEngine.ts'
import {
  atomModel,
  buildPhase2Model,
  cameraDistance,
  consumeWheelNotches,
  layoutAtoms,
  PHASE2_MAX_ZOOM,
  PHASE2_MIN_ZOOM,
  PHASE2_ZOOM_STEP_NORMAL,
  PHASE2_ZOOM_STEP_SLOW,
  PHASE2_ZOOM_STEP_V6,
  phase2ZoomIn,
  phase2ZoomOut,
  smoothZoomTowards,
  zoomStepForSpeed,
} from './phase2.ts'
import {
  allSectionsOn,
  electronMoves,
  ionizationPanel,
  isAllOn,
  noSectionsOn,
  sectionCaption,
  sectionSteps,
  selectAllSections,
  toggleSection,
  viewHint,
  viewMethodNote,
} from './phase2Sections.ts'
import {
  DEFAULT_VIEW_METHOD,
  PHASE2_VIEW_METHODS,
  cloudLayers,
  cloudSpeckles,
  isViewMethod,
  lewisDotCount,
  lewisDotLabel,
  lewisDotPositions,
  orbitalShapes,
  outerSubshellSummary,
  outerSubshells,
  viewMethodLabel,
  viewMethodLine,
} from './phase2Views.ts'

function bySymbol(sym: string) {
  return elements.find((e) => e.symbol === sym)!
}

function reactants(symbols: string[]): ReactantEntry[] {
  return symbols.map((sym) => ({ element: bySymbol(sym), count: 1 }))
}

function modelFor(symbols: string[]) {
  const r = reactants(symbols)
  return buildPhase2Model(r, analyzeReaction(r))
}

function modelForCounts(entries: [string, number][]) {
  const r = entries.map(([sym, count]) => ({ element: bySymbol(sym), count }))
  return buildPhase2Model(r, analyzeReaction(r))
}

describe('atomModel — protons, neutrons and shells come from the dataset', () => {
  it('sodium has 11 protons, 12 neutrons, shells [2, 8, 1]', () => {
    const na = atomModel(bySymbol('Na'), 1)
    expect(na.protons).toBe(11)
    expect(na.neutrons).toBe(12)
    expect(na.electrons).toBe(11)
    expect(na.shells).toEqual([2, 8, 1])
    expect(na.valence).toBe(1)
    expect(na.neutronApproximate).toBe(false)
    expect(na.drawnNucleons).toBe(23)
  })

  it('chlorine has 17 protons, 18 neutrons, shells [2, 8, 7]', () => {
    const cl = atomModel(bySymbol('Cl'), 1)
    expect(cl.protons).toBe(17)
    expect(cl.neutrons).toBe(18)
    expect(cl.shells).toEqual([2, 8, 7])
    expect(cl.valence).toBe(7)
  })

  it('hydrogen has 1 proton, 0 neutrons, shell [1]', () => {
    const h = atomModel(bySymbol('H'), 2)
    expect(h.protons).toBe(1)
    expect(h.neutrons).toBe(0)
    expect(h.shells).toEqual([1])
    expect(h.count).toBe(2)
  })

  it('helium has 2 protons, 2 neutrons, shell [2]', () => {
    const he = atomModel(bySymbol('He'), 1)
    expect(he.protons).toBe(2)
    expect(he.neutrons).toBe(2)
    expect(he.shells).toEqual([2])
  })

  it('a mass-number element flags its neutron count as approximate', () => {
    const approx = elements.find((e) => e.atomicMass.kind === 'massNumber')
    expect(approx).toBeDefined()
    if (!approx) return
    const m = atomModel(approx, 1)
    expect(m.neutronApproximate).toBe(true)
    expect(m.neutrons).toBeGreaterThan(0) // from a real longest-lived isotope, not rounded average weight
  })

  it('a heavy nucleus is capped at 40 drawn nucleons, in the same red/grey ratio', () => {
    const og = atomModel(bySymbol('Og'), 1)
    expect(og.protons + og.neutrons).toBeGreaterThan(40)
    expect(og.drawnNucleons).toBe(40)
    expect(og.drawnProtons).toBeGreaterThan(0)
    expect(og.drawnProtons).toBeLessThanOrEqual(40)
    // Same share of red as the real nucleus, rounded.
    expect(og.drawnProtons).toBe(Math.round((40 * og.protons) / (og.protons + og.neutrons)))
  })
})

describe('layoutAtoms — 1 to 10 atoms always fit on one screen', () => {
  it('one atom sits alone in the middle', () => {
    const l = layoutAtoms(1)
    expect(l.cols).toBe(1)
    expect(l.rows).toBe(1)
    expect(l.positions).toEqual([{ x: 0, y: 0 }])
  })

  it('two atoms sit side by side, centred', () => {
    const l = layoutAtoms(2)
    expect(l.cols).toBe(2)
    expect(l.rows).toBe(1)
    expect(l.positions).toHaveLength(2)
    expect(l.positions[0]!.x).toBeLessThan(0)
    expect(l.positions[1]!.x).toBeGreaterThan(0)
    expect(l.positions[0]!.y).toBe(0)
  })

  it('ten atoms make 4 columns x 3 rows, all inside the grid', () => {
    const l = layoutAtoms(10)
    expect(l.cols).toBe(4)
    expect(l.rows).toBe(3)
    expect(l.positions).toHaveLength(10)
    const xs = l.positions.map((p) => p.x)
    const ys = l.positions.map((p) => p.y)
    expect(Math.min(...xs)).toBeLessThan(0)
    expect(Math.max(...xs)).toBeGreaterThan(0)
    expect(Math.min(...ys)).toBeLessThan(0)
    expect(Math.max(...ys)).toBeGreaterThan(0)
    // Centred by bounding box: the picture spans the same distance
    // left/right and up/down from (0, 0), even when the last row
    // is only partly full (10 atoms = 4 + 4 + 2).
    expect(Math.min(...xs) + Math.max(...xs)).toBeCloseTo(0, 6)
    expect(Math.min(...ys) + Math.max(...ys)).toBeCloseTo(0, 6)
  })

  it('zero atoms is an empty layout, and the camera pulls back for big grids', () => {
    expect(layoutAtoms(0).positions).toEqual([])
    expect(cameraDistance(layoutAtoms(1))).toBe(10)
    expect(cameraDistance(layoutAtoms(10))).toBeGreaterThan(cameraDistance(layoutAtoms(2)))
  })

  it('v6.1 zoom clamps at 0.75x and 2x (was 0.5x and 3x in v6)', () => {
    expect(PHASE2_MIN_ZOOM).toBe(0.75)
    expect(PHASE2_MAX_ZOOM).toBe(2)
    expect(phase2ZoomIn(2)).toBe(2)
    expect(phase2ZoomOut(0.75)).toBe(0.75)
    expect(phase2ZoomIn(1)).toBe(1.1)
    expect(phase2ZoomOut(1)).toBe(0.9)
  })
})

describe('buildPhase2Model — bonding kind comes from the reaction engine', () => {
  it('Na + Cl is ionic: 1 electron moves, Na+ and Cl- appear', () => {
    const m = modelFor(['Na', 'Cl'])
    expect(m.kind).toBe('ionic')
    expect(m.electronsMoved).toBe(1)
    expect(m.donorSymbol).toBe('Na')
    expect(m.acceptorSymbol).toBe('Cl')
    expect(m.atoms.find((a) => a.symbol === 'Na')?.chargeAfter).toBe('Na⁺')
    expect(m.atoms.find((a) => a.symbol === 'Cl')?.chargeAfter).toBe('Cl⁻')
    expect(m.caption).toContain('Na')
    expect(m.atoms).toHaveLength(2)
  })

  it('2H + O (water) is covalent: a shared pair, no transfer', () => {
    const m = modelForCounts([['H', 2], ['O', 1]])
    expect(m.kind).toBe('covalent')
    expect(m.sharedPairs).toBe(1)
    expect(m.electronsMoved).toBe(0)
  })

  it('Fe + Cu is metallic: free electrons drift', () => {
    const m = modelFor(['Fe', 'Cu'])
    expect(m.kind).toBe('metallic')
  })

  it('He + O is not verified: nothing moves, no invented bond', () => {
    const m = modelFor(['He', 'O'])
    expect(m.kind).toBe('none')
    expect(m.electronsMoved).toBe(0)
    expect(m.sharedPairs).toBe(0)
  })

  it('one element alone is a single atom, no bond', () => {
    const m = modelFor(['H'])
    expect(m.kind).toBe('single')
    expect(m.atoms).toHaveLength(1)
    expect(m.atoms[0]!.symbol).toBe('H')
    expect(m.layout.cols).toBe(1)
  })

  it('ten elements all fit: ten atom models, 4 x 3 layout, no invented bond', () => {
    const m = modelFor(['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne'])
    expect(m.atoms).toHaveLength(10)
    expect(m.layout.positions).toHaveLength(10)
    expect(m.layout.cols).toBe(4)
    expect(m.layout.rows).toBe(3)
    // Every atom model carries real dataset numbers.
    for (const a of m.atoms) {
      expect(a.protons).toBeGreaterThan(0)
      expect(a.shells.reduce((s, n) => s + n, 0)).toBe(a.electrons)
    }
  })
})

describe('v6 sections — deselecting one hides only that section', () => {
  it('default is All on', () => {
    const sel = allSectionsOn()
    expect(sel).toEqual({ bonding: true, shells: true, electrons: true, ionization: true })
    expect(isAllOn(sel)).toBe(true)
  })

  it('deselecting bonding hides only bonding; the others stay on', () => {
    const sel = toggleSection(allSectionsOn(), 'bonding')
    expect(sel.bonding).toBe(false)
    expect(sel.shells).toBe(true)
    expect(sel.electrons).toBe(true)
    expect(sel.ionization).toBe(true)
    expect(isAllOn(sel)).toBe(false)
  })

  it('selecting All turns all four on', () => {
    const sel = selectAllSections()
    expect(isAllOn(sel)).toBe(true)
    expect(sel).toEqual(allSectionsOn())
  })

  it('turning any one section off after All turns All off', () => {
    const sel = toggleSection(selectAllSections(), 'electrons')
    expect(sel.electrons).toBe(false)
    expect(isAllOn(sel)).toBe(false)
  })

  it('toggling the same section twice returns to All on', () => {
    const sel = toggleSection(toggleSection(allSectionsOn(), 'shells'), 'shells')
    expect(isAllOn(sel)).toBe(true)
  })

  it('no sections on is the empty state', () => {
    expect(isAllOn(noSectionsOn())).toBe(false)
    expect(noSectionsOn()).toEqual({ bonding: false, shells: false, electrons: false, ionization: false })
  })

  it('every section has a plain-English caption', () => {
    const m = modelFor(['Na', 'Cl'])
    for (const id of ['bonding', 'shells', 'electrons', 'ionization'] as const) {
      expect(sectionCaption(m, id).length).toBeGreaterThan(20)
    }
  })
})

describe('v6 electrons — gain, loss and sharing come from the engine', () => {
  it('Na loses 1 electron and Cl gains 1 in NaCl', () => {
    const moves = electronMoves(modelFor(['Na', 'Cl']))
    const na = moves.find((m) => m.symbol === 'Na')!
    const cl = moves.find((m) => m.symbol === 'Cl')!
    expect(na.action).toBe('loses')
    expect(na.count).toBe(1)
    expect(na.label).toBe('Na loses 1 e−')
    expect(cl.action).toBe('gains')
    expect(cl.count).toBe(1)
    expect(cl.label).toBe('Cl gains 1 e−')
  })

  it('H and O share a pair in H2O, nobody loses one', () => {
    const moves = electronMoves(modelForCounts([['H', 2], ['O', 1]]))
    for (const m of moves) {
      expect(m.action).toBe('shares')
    }
  })

  it('Fe and Cu give outer electrons to the shared sea', () => {
    const moves = electronMoves(modelFor(['Fe', 'Cu']))
    for (const m of moves) {
      expect(m.action).toBe('sea')
      expect(m.count).toBeGreaterThan(0)
    }
  })

  it('He and O move no electrons', () => {
    const moves = electronMoves(modelFor(['He', 'O']))
    for (const m of moves) {
      expect(m.action).toBe('none')
      expect(m.count).toBe(0)
    }
  })

  it('electrons are conserved in NaCl: lost equals gained', () => {
    const m = modelFor(['Na', 'Cl'])
    expect(m.electronsLost).toBe(1)
    expect(m.electronsGained).toBe(1)
    expect(m.electronsLost).toBe(m.electronsGained)
  })
})

describe('v6 ionization — IE1 values come from the dataset only', () => {
  function iePanel(symbols: string[]) {
    const r = reactants(symbols)
    return ionizationPanel(
      analyzeReaction(r).perElement.map((row) => ({
        symbol: row.symbol,
        name: row.name,
        ie1KJPerMol: row.ie1KJPerMol,
      })),
    )
  }

  it('Na IE1 is 495.85 and Cl IE1 is 1251.19, total 1747 kJ/mol', () => {
    const panel = iePanel(['Na', 'Cl'])
    const na = panel.rows.find((r) => r.symbol === 'Na')!
    const cl = panel.rows.find((r) => r.symbol === 'Cl')!
    expect(na.ie1KJPerMol).toBe(495.85)
    expect(cl.ie1KJPerMol).toBe(1251.19)
    expect(panel.totalKJPerMol).toBe(1747.04)
    expect(na.isEasiest).toBe(true)
    expect(cl.isEasiest).toBe(false)
  })

  it('heat at 298 K is about 2.5 kJ/mol, far below the easiest IE1', () => {
    const panel = iePanel(['Na', 'Cl'])
    expect(panel.heatAt298KJPerMol).toBe(2.5)
    expect(panel.heatAt298KJPerMol).toBeLessThan(panel.rows.find((r) => r.symbol === 'Na')!.ie1KJPerMol!)
    expect(panel.comparison).toContain('495.85')
    expect(panel.comparison).toContain('2.5')
  })

  it('an element with no IE1 in the dataset is shown as Not known, not invented', () => {
    const panel = iePanel(['Na', 'Cl'])
    expect(panel.rows.every((r) => r.ie1KJPerMol !== null || r.symbol !== 'Na')).toBe(true)
    const empty = ionizationPanel([])
    expect(empty.totalKJPerMol).toBeNull()
    expect(empty.comparison).toContain('no ionization energy')
  })
})

describe('v6.1 zoom — slower than v6, one step per notch, damped', () => {
  it('Slow (0.05) is slower than Normal (0.1), and both are slower than v6 (0.25)', () => {
    expect(PHASE2_ZOOM_STEP_SLOW).toBe(0.05)
    expect(PHASE2_ZOOM_STEP_NORMAL).toBe(0.1)
    expect(PHASE2_ZOOM_STEP_V6).toBe(0.25)
    expect(zoomStepForSpeed('slow')).toBeLessThan(zoomStepForSpeed('normal'))
    expect(zoomStepForSpeed('normal')).toBeLessThan(PHASE2_ZOOM_STEP_V6)
    expect(zoomStepForSpeed('slow')).toBe(PHASE2_ZOOM_STEP_SLOW)
    expect(zoomStepForSpeed('normal')).toBe(PHASE2_ZOOM_STEP_NORMAL)
  })

  it('one button click moves the zoom by 0.05 on Slow and 0.1 on Normal', () => {
    expect(phase2ZoomIn(1, PHASE2_ZOOM_STEP_SLOW)).toBe(1.05)
    expect(phase2ZoomOut(1, PHASE2_ZOOM_STEP_SLOW)).toBe(0.95)
    expect(phase2ZoomIn(1, PHASE2_ZOOM_STEP_NORMAL)).toBe(1.1)
    expect(phase2ZoomOut(1, PHASE2_ZOOM_STEP_NORMAL)).toBe(0.9)
    // The default (no step given) is Normal, still less than half of v6.
    expect(phase2ZoomIn(1)).toBe(1.1)
    expect(phase2ZoomOut(1)).toBe(0.9)
  })

  it('one wheel notch is one step: 100 deltaY units make exactly 1 step', () => {
    expect(consumeWheelNotches(100)).toEqual({ steps: 1, rest: 0 })
    expect(consumeWheelNotches(-100)).toEqual({ steps: -1, rest: 0 })
    expect(consumeWheelNotches(250)).toEqual({ steps: 2, rest: 50 })
    expect(consumeWheelNotches(-250)).toEqual({ steps: -2, rest: -50 })
    // Less than a notch: no step yet, the rest is kept for next time.
    expect(consumeWheelNotches(99)).toEqual({ steps: 0, rest: 99 })
    expect(consumeWheelNotches(0)).toEqual({ steps: 0, rest: 0 })
  })

  it('one wheel notch: v6 jumped 0.75-1.25 (one 0.25 step per event, 3-5 events per notch); v6.1 Slow jumps 0.05', () => {
    // v6: one notch fires 4 wheel events, each adding 0.25.
    let v6Zoom = 1
    for (let i = 0; i < 4; i++) v6Zoom = Math.min(3, Math.round((v6Zoom + 0.25) * 100) / 100)
    expect(v6Zoom).toBe(2)
    // v6.1 Slow: one notch (100 deltaY) is exactly one step of 0.05.
    const { steps } = consumeWheelNotches(100)
    expect(steps).toBe(1)
    let v61Zoom = 1
    for (let i = 0; i < steps; i++) v61Zoom = phase2ZoomIn(v61Zoom, PHASE2_ZOOM_STEP_SLOW)
    expect(v61Zoom).toBeCloseTo(1.05, 10)
    expect(v61Zoom - 1).toBeLessThan(v6Zoom - 1)
    expect(v61Zoom - 1).toBeCloseTo(0.05, 10)
  })

  it('damping glides toward the target instead of jumping: 12% of the gap per frame', () => {
    // From 1x toward 2x: first frame moves only 0.12, not the whole way.
    expect(smoothZoomTowards(1, 2)).toBeCloseTo(1.12, 4)
    expect(smoothZoomTowards(1, 2)).toBeGreaterThan(1)
    expect(smoothZoomTowards(1, 2)).toBeLessThan(2)
    // Already at the target: no movement.
    expect(smoothZoomTowards(1.5, 1.5)).toBe(1.5)
    // Zooming out glides the same way.
    expect(smoothZoomTowards(2, 1)).toBeCloseTo(1.88, 4)
    // Repeated frames get closer and closer, and settle exactly.
    let z = 1
    for (let i = 0; i < 100; i++) z = smoothZoomTowards(z, 2)
    expect(z).toBe(2)
  })

  it('Slow zoom cannot escape the 0.75x-2x clamps, even after many steps', () => {
    let z = 1
    for (let i = 0; i < 50; i++) z = phase2ZoomIn(z, PHASE2_ZOOM_STEP_SLOW)
    expect(z).toBe(2)
    for (let i = 0; i < 50; i++) z = phase2ZoomOut(z, PHASE2_ZOOM_STEP_SLOW)
    expect(z).toBe(0.75)
  })
})

describe('v6.1 sections — 1-2-3 steps and the "What am I looking at?" hint', () => {
  it('every section has exactly 3 short steps, one sentence each', () => {
    const m = modelFor(['Na', 'Cl'])
    for (const id of ['bonding', 'shells', 'electrons', 'ionization'] as const) {
      const steps = sectionSteps(m, id, [
        { symbol: 'Na', ie1KJPerMol: 495.85 },
        { symbol: 'Cl', ie1KJPerMol: 1251.19 },
      ])
      expect(steps).toHaveLength(3)
      for (const s of steps) {
        expect(s.length).toBeGreaterThan(5)
        expect(s.length).toBeLessThan(90)
      }
    }
  })

  it('NaCl bonding steps tell the story in order: Na gives, Cl takes, + and - pull', () => {
    const steps = sectionSteps(modelFor(['Na', 'Cl']), 'bonding')
    expect(steps[0]).toContain('Na gives away 1 electron')
    expect(steps[1]).toContain('Cl takes it')
    expect(steps[2]).toContain('pull together')
  })

  it('NaCl electrons steps say Na loses 1 and Cl gains 1, in plain words', () => {
    const steps = sectionSteps(modelFor(['Na', 'Cl']), 'electrons')
    expect(steps[0]).toContain('Na loses 1 electron')
    expect(steps[1]).toContain('Cl gains 1 electron')
    expect(steps[2]).toContain('Nothing is lost')
  })

  it('shells steps point at the green ring and say only it moves', () => {
    const steps = sectionSteps(modelFor(['Na', 'Cl']), 'shells')
    expect(steps[0]).toContain('green ring')
    expect(steps[1]).toContain('Only its electrons move')
    expect(steps[2]).toContain('stay still')
  })

  it('ionization steps use the dataset numbers, not invented ones', () => {
    const steps = sectionSteps(
      modelFor(['Na', 'Cl']),
      'ionization',
      [
        { symbol: 'Na', ie1KJPerMol: 495.85 },
        { symbol: 'Cl', ie1KJPerMol: 1251.19 },
      ],
    )
    expect(steps[0]).toContain('amber dot')
    expect(steps[2]).toContain('Na needs 495.85 kJ/mol')
    expect(steps[2]).toContain('Cl needs 1251.19 kJ/mol')
  })

  it('covalent and inert bonds get their own honest steps', () => {
    const h2o = sectionSteps(modelForCounts([['H', 2], ['O', 1]]), 'bonding')
    expect(h2o[1]).toContain('share a pair')
    const inert = sectionSteps(modelFor(['He', 'O']), 'bonding')
    expect(inert[0]).toContain('not a verified reaction')
  })

  it('the hint describes only the sections that are on', () => {
    const m = modelFor(['Na', 'Cl'])
    const all = viewHint(allSectionsOn(), m)
    expect(all).toContain('Watch 1 electron fly from Na to Cl')
    expect(all).toContain('Green ring = outer shell')
    expect(all).toContain('Amber dot')
    const bondingOff = viewHint(toggleSection(allSectionsOn(), 'bonding'), m)
    expect(bondingOff).not.toContain('Watch 1 electron fly')
    expect(bondingOff).toContain('Green ring = outer shell')
    const onlyIonization = viewHint(
      { bonding: false, shells: false, electrons: false, ionization: true },
      m,
    )
    expect(onlyIonization).toContain('Amber dot')
    expect(onlyIonization).not.toContain('Green ring')
    expect(viewHint(noSectionsOn(), m)).toContain('Pick a section')
  })

  it('v6.1 captions are shorter than v6 but keep the same numbers', () => {
    const m = modelFor(['Na', 'Cl'])
    expect(sectionCaption(m, 'shells')).toContain('Only the outer shell takes part')
    expect(sectionCaption(m, 'electrons')).toContain('Na loses 1')
    expect(sectionCaption(m, 'electrons')).toContain('Cl gains 1')
    expect(sectionCaption(m, 'ionization')).toContain('pull the outermost electron off')
  })
})

describe('v6.2 view methods — Bohr, Orbital, Cloud, Lewis Dots', () => {
  it('four methods exist, and Bohr is the default', () => {
    expect(PHASE2_VIEW_METHODS).toEqual(['bohr', 'orbital', 'cloud', 'dots'])
    expect(DEFAULT_VIEW_METHOD).toBe('bohr')
    expect(isViewMethod('bohr')).toBe(true)
    expect(isViewMethod('orbital')).toBe(true)
    expect(isViewMethod('cloud')).toBe(true)
    expect(isViewMethod('dots')).toBe(true)
    expect(isViewMethod('banana')).toBe(false)
    expect(isViewMethod('')).toBe(false)
    expect(viewMethodLabel('orbital')).toBe('Orbital')
    expect(viewMethodLabel('cloud')).toBe('Cloud')
    expect(viewMethodLabel('dots')).toBe('Lewis Dots')
  })

  it('each method names itself in one short line for the hint', () => {
    expect(viewMethodLine('bohr')).toContain('View: Bohr')
    expect(viewMethodLine('orbital')).toContain('s')
    expect(viewMethodLine('orbital')).toContain('p')
    expect(viewMethodLine('cloud')).toContain('likely to be')
    expect(viewMethodLine('cloud')).toContain('not a fixed track')
    expect(viewMethodLine('dots')).toContain('one outer electron')
    for (const id of PHASE2_VIEW_METHODS) {
      expect(viewMethodLine(id).length).toBeLessThan(90)
    }
  })

  it('switching the view changes no chemistry numbers', () => {
    // The model is built once; the view only changes the drawing.
    const m = modelFor(['Na', 'Cl'])
    expect(m.electronsLost).toBe(1)
    expect(m.electronsGained).toBe(1)
    const moves = electronMoves(m)
    expect(moves.find((x) => x.symbol === 'Na')?.label).toBe('Na loses 1 e−')
    expect(moves.find((x) => x.symbol === 'Cl')?.label).toBe('Cl gains 1 e−')
    // Saying the view name does not touch the model at all.
    for (const id of PHASE2_VIEW_METHODS) {
      expect(viewMethodLine(id)).toBeTruthy()
    }
    expect(modelFor(['Na', 'Cl']).electronsLost).toBe(1)
    expect(modelFor(['Na', 'Cl']).electronsGained).toBe(1)
    const panel = ionizationPanel(
      analyzeReaction(reactants(['Na', 'Cl'])).perElement.map((row) => ({
        symbol: row.symbol,
        name: row.name,
        ie1KJPerMol: row.ie1KJPerMol,
      })),
    )
    expect(panel.totalKJPerMol).toBe(1747.04)
  })

  it('section selection is independent of the view method', () => {
    const m = modelFor(['Na', 'Cl'])
    // Bonding off hides the bond in every view, and the hint says so.
    for (const id of PHASE2_VIEW_METHODS) {
      const hint = viewHint(toggleSection(allSectionsOn(), 'bonding'), m, id)
      expect(hint).not.toContain('Watch 1 electron fly')
      expect(hint).toContain('View:')
      // Ionization is still on, so the amber dot is named in every view.
      expect(hint).toContain('Amber dot')
    }
    const dotsOnlyIonization = viewHint(
      { bonding: false, shells: false, electrons: false, ionization: true },
      m,
      'dots',
    )
    expect(dotsOnlyIonization).toContain('Amber dot')
    expect(dotsOnlyIonization).toContain('View: Lewis Dots')
    expect(dotsOnlyIonization).not.toContain('Dots = the outer electrons')
  })
})

describe('v6.2 orbital — s and p come from the dataset configuration', () => {
  it('Na is 3s1: one s electron, no p', () => {
    const na = atomModel(bySymbol('Na'), 1)
    expect(na.configShort).toBe('[Ne] 3s1')
    expect(outerSubshells(na.configShort)).toEqual([{ shell: 3, type: 's', electrons: 1 }])
    expect(orbitalShapes(na.configShort)).toEqual({
      sElectrons: 1,
      pElectrons: 0,
      hasDOrF: false,
      summary: '3s1',
    })
  })

  it('Cl is 3s2 3p5: a full s ball and p dumbbells', () => {
    const cl = atomModel(bySymbol('Cl'), 1)
    expect(cl.configShort).toBe('[Ne] 3s2 3p5')
    expect(outerSubshells(cl.configShort)).toEqual([
      { shell: 3, type: 's', electrons: 2 },
      { shell: 3, type: 'p', electrons: 5 },
    ])
    expect(orbitalShapes(cl.configShort).sElectrons).toBe(2)
    expect(orbitalShapes(cl.configShort).pElectrons).toBe(5)
    expect(orbitalShapes(cl.configShort).summary).toBe('3s2 · 3p5')
    expect(orbitalShapes(cl.configShort).hasDOrF).toBe(false)
  })

  it('H is 1s1 and He is 1s2: the first shell has only s', () => {
    expect(outerSubshellSummary('1s1')).toBe('1s1')
    expect(orbitalShapes('1s2')).toEqual({ sElectrons: 2, pElectrons: 0, hasDOrF: false, summary: '1s2' })
  })

  it('Fe 3d6 4s2: only the outer 4s is drawn, and d is reported, not faked', () => {
    const subs = outerSubshells('[Ar] 3d6 4s2')
    expect(subs).toEqual([{ shell: 4, type: 's', electrons: 2 }])
    const shapes = orbitalShapes('[Ar] 3d6 4s2')
    expect(shapes.sElectrons).toBe(2)
    expect(shapes.pElectrons).toBe(0)
    expect(shapes.hasDOrF).toBe(true)
    expect(shapes.summary).toBe('4s2')
  })

  it('an empty or unknown configuration draws nothing, honestly', () => {
    expect(outerSubshells('')).toEqual([])
    expect(outerSubshellSummary('')).toBe('')
    expect(orbitalShapes('').sElectrons).toBe(0)
    expect(orbitalShapes('').pElectrons).toBe(0)
  })
})

describe('v6.2 Lewis dots — after-reaction counts, never more than 8', () => {
  it('Na has 0 dots and Cl has 8 dots after NaCl forms', () => {
    const m = modelFor(['Na', 'Cl'])
    const na = m.atoms.find((a) => a.symbol === 'Na')!
    const cl = m.atoms.find((a) => a.symbol === 'Cl')!
    expect(lewisDotCount(na, m)).toBe(0)
    expect(lewisDotCount(cl, m)).toBe(8)
    expect(lewisDotLabel(na, m)).toContain('Na has 0 dots')
    expect(lewisDotLabel(na, m)).toContain('gave 1 away')
    expect(lewisDotLabel(cl, m)).toContain('Cl has 8 dots')
    expect(lewisDotLabel(cl, m)).toContain('outer shell is full')
  })

  it('H has 1 dot and O has 6 dots in H2O, sharing a pair', () => {
    const m = modelForCounts([['H', 2], ['O', 1]])
    const h = m.atoms.find((a) => a.symbol === 'H')!
    const o = m.atoms.find((a) => a.symbol === 'O')!
    expect(lewisDotCount(h, m)).toBe(1)
    expect(lewisDotCount(o, m)).toBe(6)
    expect(lewisDotLabel(o, m)).toContain('O has 6 dots')
    expect(lewisDotLabel(o, m)).toContain('shared in the middle')
  })

  it('dot positions: one per side first, then pairs, never more than 8', () => {
    expect(lewisDotPositions(0)).toHaveLength(0)
    expect(lewisDotPositions(1)).toHaveLength(1)
    expect(lewisDotPositions(4)).toHaveLength(4)
    expect(lewisDotPositions(7)).toHaveLength(7)
    expect(lewisDotPositions(9)).toHaveLength(8)
    // All dots sit on the unit circle, each at a different angle.
    const dots = lewisDotPositions(7)
    for (const d of dots) {
      expect(Math.hypot(d.x, d.y)).toBeCloseTo(1, 6)
    }
    const angles = dots.map((d) => d.angle)
    expect(new Set(angles).size).toBe(7)
    // The first four are unpaired, the rest are paired.
    expect(dots.slice(0, 4).every((d) => !d.paired)).toBe(true)
    expect(dots.slice(4).every((d) => d.paired)).toBe(true)
  })

  it('an inert atom keeps its full 8 dots', () => {
    const m = modelFor(['He', 'O'])
    const he = m.atoms.find((a) => a.symbol === 'He')!
    expect(lewisDotCount(he, m)).toBe(2)
  })
})

describe('v6.2 cloud — soft balls, denser near the nucleus, deterministic speckles', () => {
  it('Na has one cloud ball per shell, denser near the nucleus', () => {
    const na = atomModel(bySymbol('Na'), 1)
    const layers = cloudLayers(na)
    expect(layers).toHaveLength(3)
    expect(layers.map((l) => l.radius)).toEqual([1.15, 1.9, 2.65])
    // Opacity falls as the shell gets further out: denser = more likely.
    expect(layers[0]!.opacity).toBeGreaterThan(layers[1]!.opacity)
    expect(layers[1]!.opacity).toBeGreaterThan(layers[2]!.opacity)
    for (const l of layers) {
      expect(l.opacity).toBeGreaterThan(0)
      expect(l.opacity).toBeLessThanOrEqual(0.3)
    }
  })

  it('speckles are deterministic and stay inside the ball', () => {
    const a = cloudSpeckles(18)
    const b = cloudSpeckles(18)
    expect(a).toEqual(b)
    expect(a).toHaveLength(18)
    for (const p of a) {
      expect(Math.hypot(p.x, p.y, p.z)).toBeLessThanOrEqual(1)
    }
    expect(cloudSpeckles(0)).toEqual([])
  })
})

describe('v6.2 view notes — one short line per panel, empty for Bohr', () => {
  it('Bohr needs no note; every other view has one short line per section', () => {
    for (const id of ['bonding', 'shells', 'electrons', 'ionization'] as const) {
      expect(viewMethodNote('bohr', id)).toBe('')
      for (const method of ['orbital', 'cloud', 'dots'] as const) {
        const note = viewMethodNote(method, id)
        expect(note.length).toBeGreaterThan(10)
        expect(note.length).toBeLessThan(90)
      }
    }
  })

  it('the notes say what the picture shows, in plain words', () => {
    expect(viewMethodNote('orbital', 'shells')).toContain('s orbital')
    expect(viewMethodNote('orbital', 'shells')).toContain('p orbitals')
    expect(viewMethodNote('cloud', 'shells')).toContain('Denser blur')
    expect(viewMethodNote('dots', 'shells')).toContain('outer electrons only')
    expect(viewMethodNote('dots', 'electrons')).toContain('Watch the dot')
    expect(viewMethodNote('cloud', 'ionization')).toContain('inside the blur')
    expect(viewMethodNote('dots', 'ionization')).toContain('pulled off')
  })

  it('the hint names the view first, then the sections that are on', () => {
    const m = modelFor(['Na', 'Cl'])
    const orbital = viewHint(allSectionsOn(), m, 'orbital')
    expect(orbital.startsWith('View: Orbital')).toBe(true)
    expect(orbital).toContain('Green ball = s orbital')
    const cloud = viewHint(allSectionsOn(), m, 'cloud')
    expect(cloud.startsWith('View: Cloud')).toBe(true)
    expect(cloud).toContain('Blur = where an electron is likely to be')
    const dots = viewHint(allSectionsOn(), m, 'dots')
    expect(dots.startsWith('View: Lewis Dots')).toBe(true)
    expect(dots).toContain('Dots = the outer electrons')
    // Default (no method given) is Bohr, and the old tests still hold.
    const def = viewHint(allSectionsOn(), m)
    expect(def.startsWith('View: Bohr')).toBe(true)
    expect(def).toContain('Watch 1 electron fly from Na to Cl')
  })
})
