import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { StudyModal } from './StudyModal'
import { MINI_PERIODIC_TABLE, MINI_TABLE_GROUP_LABELS, STUDY_CHAPTERS, STUDY_PARTS } from './studyLessons'
import { STUDY_FAMILIES } from './studyFamilies'
import { classify } from '../../domain/classification'

describe('Chemistry Study data', () => {
  it('has 22 lessons in 5 chapters: basics, Federal Board chemistry order, then organic basics', () => {
    expect(STUDY_CHAPTERS).toHaveLength(22)
    expect(new Set(STUDY_CHAPTERS.map((c) => c.id)).size).toBe(22)
    // v7.52.1 audit fix: book chapter numbers visible in the UI so a
    // student can match Study chapters to the book (5/6/7); basics is
    // labelled as the foundation before the book.
    expect(STUDY_PARTS).toEqual([
      'Chapter 1 · Chemistry Basics (start here — foundation before the book)',
      'Chapter 2 · Periodic Table (Book Chapter 5)',
      'Chapter 3 · Chemical Reactions and Bonding (Book Chapter 6)',
      'Chapter 4 · Acids, Bases and Salts (Book Chapter 7)',
      'Chapter 5 · Organic Basics — Methane, Methyl and Alkyl (extra chapter, beyond the book)',
    ])
    for (const part of STUDY_PARTS) {
      expect(STUDY_CHAPTERS.some((c) => c.part === part)).toBe(true)
    }
    const ids = STUDY_CHAPTERS.map((c) => c.id)
    expect(ids[0]).toBe('matter-states')
    expect(ids.indexOf('changes-separation')).toBeLessThan(ids.indexOf('periodic-table'))
    expect(ids.indexOf('metals-nonmetals')).toBeLessThan(ids.indexOf('ionic-bonding'))
    expect(ids.indexOf('formulas-valency')).toBeLessThan(ids.indexOf('acids-bases-indicators'))
    expect(ids[ids.length - 1]).toBe('alkane-series')
    expect(ids.indexOf('acids-bases-indicators')).toBeLessThan(ids.indexOf('identify-acid-base-formula'))
    expect(ids.indexOf('salts-uses')).toBeLessThan(ids.indexOf('methane'))
    // chapters appear in order, never interleaved
    const partOrder = STUDY_CHAPTERS.map((c) => STUDY_PARTS.indexOf(c.part as typeof STUDY_PARTS[number]))
    expect(partOrder).toEqual([...partOrder].sort((a, b) => a - b))
  })

  it('every lesson has simple definition, points, real example, mistake and its own visual', () => {
    for (const c of STUDY_CHAPTERS) {
      expect(c.definition.length, c.id).toBeGreaterThan(60)
      expect(c.points.length, c.id).toBeGreaterThanOrEqual(4)
      expect(c.example.length, c.id).toBeGreaterThan(40)
      expect(c.mistake.length, c.id).toBeGreaterThan(40)
      expect(c.visualCaption.length, c.id).toBeGreaterThan(20)
    }
    // Abuzer v7.52.0: each lesson's 3D example is different and topic-matched,
    // code-bound by visual kind — no repeats, and the solid/liquid/gas
    // example lives only in the Chapter 1 basics lesson.
    const visuals = STUDY_CHAPTERS.map((c) => c.visual)
    expect(new Set(visuals).size).toBe(STUDY_CHAPTERS.length)
    expect(visuals.filter((v) => v === 'states')).toHaveLength(1)
    expect(STUDY_CHAPTERS[visuals.indexOf('states')]!.id).toBe('matter-states')
  })

  it('group wording is correct: halogens 7 outer in group 17, noble full shell group 18 (v7.52.1 audit)', () => {
    const all = JSON.stringify(STUDY_CHAPTERS)
    expect(all).not.toMatch(/group = outer electrons|group tells outer electrons|group number equals the outer/i)
    expect(all).toContain('7 outer electrons and is in group 17')
    expect(all).toContain('full outer shell')
    expect(all).toContain('group 18')
    const arrangement = STUDY_CHAPTERS.find((c) => c.id === 'electron-arrangement')!
    expect(arrangement.points.join(' ')).toContain('outer electrons = group number − 10')
  })


  it('organic basics + formula identification are correct (v7.53.0)', () => {
    const byId = (id: string) => STUDY_CHAPTERS.find((c) => c.id === id)!
    const formula = byId('identify-acid-base-formula')
    const ftext = JSON.stringify(formula)
    expect(formula.visual).toBe('formulaid')
    expect(ftext).toContain('–COOH')
    expect(ftext).toContain('Ca(OH)₂')
    expect(ftext).toContain('NH₃')
    expect(ftext).toContain('CH₄ (methane)')
    const methane = byId('methane')
    expect(methane.visual).toBe('methane')
    expect(JSON.stringify(methane)).toContain('109.5°')
    expect(JSON.stringify(methane)).toContain('CH₄ + 2O₂ → CO₂ + 2H₂O')
    const methyl = byId('methyl-group')
    expect(methyl.visual).toBe('methyl')
    expect(JSON.stringify(methyl)).toContain('–CH₃')
    expect(JSON.stringify(methyl)).toContain('CH₃–CH₃')
    const alkyl = byId('alkyl-group')
    expect(alkyl.visual).toBe('alkyl')
    expect(JSON.stringify(alkyl)).toContain('CₙH₂ₙ₊₁')
    expect(JSON.stringify(alkyl)).toContain('ethyl')
    const alkane = byId('alkane-series')
    expect(alkane.visual).toBe('alkane')
    const atext = JSON.stringify(alkane)
    expect(atext).toContain('CₙH₂ₙ₊₂')
    for (const f of ['CH₄', 'C₂H₆', 'C₃H₈', 'C₄H₁₀']) expect(atext).toContain(f)
  })

  it('has no class-level wording and no quiz', () => {
    const all = JSON.stringify(STUDY_CHAPTERS)
    expect(all).not.toMatch(/Class 9|9th|10th/i)
    expect(all.toLowerCase()).not.toContain('quiz')
  })

  it('has all 10 families with dataset-exact counts summing to 118', () => {
    expect(STUDY_FAMILIES).toHaveLength(10)
    expect(STUDY_FAMILIES.map((f) => f.count)).toEqual([6, 6, 38, 12, 6, 7, 6, 7, 15, 15])
    expect(STUDY_FAMILIES.reduce((a, f) => a + f.count, 0)).toBe(118)
    for (const f of STUDY_FAMILIES) {
      const actual = Array.from({ length: 118 }, (_, i) => i + 1)
        .filter((z) => classify(z).category === f.id).length
      expect(actual, f.id).toBe(f.count)
      expect(f.definition.length, f.id).toBeGreaterThan(80)
      expect(f.properties.length, f.id).toBeGreaterThanOrEqual(3)
      expect(f.reactivity.length, f.id).toBeGreaterThan(60)
      expect(f.uses.length, f.id).toBeGreaterThan(40)
      expect(f.safety.length, f.id).toBeGreaterThan(40)
      expect(f.example.length, f.id).toBeGreaterThan(40)
      const rep = f.representative
      expect(rep.shells.reduce((a, b) => a + b, 0), f.id).toBe(rep.protons)
      expect(classify(rep.protons).category, f.id).toBe(f.id)
    }
  })

  it('mini periodic table columns are the true groups (v7.57.0)', () => {
    // 8 columns = groups 1, 2, 13-18. O/S/Se/Te sit in group 16,
    // halogens in 17, noble gases in 18 — never O under noble gases.
    expect(MINI_TABLE_GROUP_LABELS).toEqual(['1', '2', '13', '14', '15', '16', '17', '18'])
    const column = (c: number) => MINI_PERIODIC_TABLE.map((row) => row[c])
    expect(column(0)).toEqual(['H', 'Li', 'Na', 'K', 'Rb'])
    expect(column(5)).toEqual(['', 'O', 'S', 'Se', 'Te'])
    expect(column(6)).toEqual(['', 'F', 'Cl', 'Br', 'I'])
    expect(column(7)).toEqual(['He', 'Ne', 'Ar', 'Kr', 'Xe'])
  })

  it('pH lesson: strength is not concentration, 0-14 are not walls (v7.57.0)', () => {
    const ph = STUDY_CHAPTERS.find((c) => c.id === 'ph-scale')!
    const text = JSON.stringify(ph)
    expect(text).toMatch(/Strength and concentration are different ideas/)
    expect(text).toMatch(/concentrated weak acid can have a lower pH than a very dilute strong acid/)
    expect(text).toMatch(/below 0 or above 14/)
    expect(text).toMatch(/about pH 7 at 25 °C/)
    expect(text).not.toMatch(/exactly 7 is neutral/)
    expect(text).not.toMatch(/lower the number, the stronger the acid/)
    expect(text).not.toMatch(/higher the number, the stronger the alkali/)
    expect(text).not.toMatch(/runs from 0 to 14/)
  })
})

describe('StudyModal', () => {
  it('opens at chapter 1 lesson 1, navigates next/previous and searches', () => {
    render(<StudyModal isOpen onClose={vi.fn()} />)
    expect(screen.getByRole('dialog', { name: 'Chemistry Study' })).toBeTruthy()
    expect(screen.getByText(/Step 1 of 22/)).toBeTruthy()
    expect(screen.getAllByText(/Matter and its states/i).length).toBeGreaterThan(0)

    fireEvent.click(screen.getByRole('button', { name: /Next step/i }))
    expect(screen.getByText(/Step 2 of 22/)).toBeTruthy()
    expect(screen.getAllByText(/Element, compound or mixture/i).length).toBeGreaterThan(0)

    fireEvent.click(screen.getByRole('button', { name: /Previous/i }))
    expect(screen.getByText(/Step 1 of 22/)).toBeTruthy()

    const search = screen.getAllByPlaceholderText(/Search lessons/i)[0]!
    fireEvent.change(search, { target: { value: 'neutralisation' } })
    const hit = screen.getAllByRole('button', { name: /Neutralisation/i })[0]!
    fireEvent.click(hit)
    expect(screen.getByText(/Step 17 of 22/)).toBeTruthy()
  })

  it('family explorer inside the families lesson switches families', () => {
    render(<StudyModal isOpen onClose={vi.fn()} />)
    fireEvent.click(screen.getAllByRole('button', { name: /Element families/i })[0]!)
    expect(screen.getByText(/Step 7 of 22/)).toBeTruthy()
    expect(screen.getByRole('tab', { name: /Alkali metals\s*6/i })).toBeTruthy()
    expect(screen.getByText(/Members \(6\)/)).toBeTruthy()
    fireEvent.click(screen.getByRole('tab', { name: /Halogens\s*6/i }))
    expect(screen.getAllByText(/salt-maker/i).length).toBeGreaterThan(0)
    expect(screen.getByText(/Safety:/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('tab', { name: /Transition metals\s*38/i }))
    expect(screen.getByText(/Members \(38\)/)).toBeTruthy()
  })

  it('visual controls exist with motion off by default', () => {
    render(<StudyModal isOpen onClose={vi.fn()} />)
    const play = screen.getByRole('button', { name: /^Play$/i })
    expect(play.getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(play)
    expect(screen.getByRole('button', { name: /Pause/i })).toBeTruthy()
    expect(screen.getByRole('button', { name: /Zoom in/i })).toBeTruthy()
  })
})
