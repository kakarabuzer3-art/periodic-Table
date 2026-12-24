import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Class9Modal } from './Class9Modal'
import { CLASS9_CHAPTERS, CLASS9_PARTS } from './class9Lessons'
import { CLASS9_FAMILIES } from './class9Families'
import { classify } from '../../domain/classification'

describe('Chemistry A to Z — Class 9/10 data', () => {
  it('has 22 steps in 4 parts, chemistry first then deeper', () => {
    expect(CLASS9_CHAPTERS).toHaveLength(22)
    expect(new Set(CLASS9_CHAPTERS.map((c) => c.id)).size).toBe(22)
    expect(CLASS9_PARTS).toHaveLength(4)
    for (const part of CLASS9_PARTS) {
      expect(CLASS9_CHAPTERS.some((c) => c.part === part)).toBe(true)
    }
    expect(CLASS9_CHAPTERS[0]!.id).toBe('what-is-chemistry')
    const ids = CLASS9_CHAPTERS.map((c) => c.id)
    expect(ids.indexOf('atom')).toBeLessThan(ids.indexOf('periodic-table'))
    expect(ids.indexOf('periodic-table')).toBeLessThan(ids.indexOf('bonding'))
    expect(ids.indexOf('bonding')).toBeLessThan(ids.indexOf('acids-bases-salts'))
  })

  it('every step has simple definition, points, real example, mistake and visual', () => {
    for (const c of CLASS9_CHAPTERS) {
      expect(c.definition.length, c.id).toBeGreaterThan(60)
      expect(c.points.length, c.id).toBeGreaterThanOrEqual(4)
      expect(c.example.length, c.id).toBeGreaterThan(40)
      expect(c.mistake.length, c.id).toBeGreaterThan(40)
      expect(c.visualCaption.length, c.id).toBeGreaterThan(20)
    }
  })

  it('has all 10 families with dataset-exact counts summing to 118', () => {
    expect(CLASS9_FAMILIES).toHaveLength(10)
    expect(CLASS9_FAMILIES.map((f) => f.count)).toEqual([6, 6, 38, 12, 6, 7, 6, 7, 15, 15])
    expect(CLASS9_FAMILIES.reduce((a, f) => a + f.count, 0)).toBe(118)
    for (const f of CLASS9_FAMILIES) {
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

  it('has no quiz', () => {
    const all = JSON.stringify(CLASS9_CHAPTERS).toLowerCase()
    expect(all).not.toContain('quiz')
  })
})

describe('Class9Modal', () => {
  it('opens at step 1, navigates next/previous and searches', () => {
    render(<Class9Modal isOpen onClose={vi.fn()} />)
    expect(screen.getByRole('dialog', { name: 'Chemistry A to Z — Class 9/10' })).toBeTruthy()
    expect(screen.getByText(/Step 1 of 22/)).toBeTruthy()
    expect(screen.getAllByText(/What is chemistry/i).length).toBeGreaterThan(0)

    fireEvent.click(screen.getByRole('button', { name: /Next step/i }))
    expect(screen.getByText(/Step 2 of 22/)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /Previous/i }))
    expect(screen.getByText(/Step 1 of 22/)).toBeTruthy()

    const search = screen.getAllByPlaceholderText(/Search lessons/i)[0]!
    fireEvent.change(search, { target: { value: 'isotope' } })
    const hit = screen.getAllByRole('button', { name: /Isotopes — same element/i })[0]!
    fireEvent.click(hit)
    expect(screen.getByText(/Step 10 of 22/)).toBeTruthy()
  })

  it('family explorer inside periodic table step switches families', () => {
    render(<Class9Modal isOpen onClose={vi.fn()} />)
    fireEvent.click(screen.getAllByRole('button', { name: /periodic table — groups/i })[0]!)
    expect(screen.getByText(/Step 11 of 22/)).toBeTruthy()
    expect(screen.getByRole('tab', { name: /Alkali metals\s*6/i })).toBeTruthy()
    expect(screen.getByText(/Members \(6\)/)).toBeTruthy()
    fireEvent.click(screen.getByRole('tab', { name: /Halogens\s*6/i }))
    expect(screen.getByText(/salt-maker/i)).toBeTruthy()
    expect(screen.getByText(/Safety:/i)).toBeTruthy()
    fireEvent.click(screen.getByRole('tab', { name: /Transition metals\s*38/i }))
    expect(screen.getByText(/Members \(38\)/)).toBeTruthy()
  })

  it('atom step shows visual controls with motion off by default', () => {
    render(<Class9Modal isOpen onClose={vi.fn()} />)
    fireEvent.click(screen.getAllByRole('button', { name: /The atom/i })[0]!)
    expect(screen.getByText(/Step 5 of 22/)).toBeTruthy()
    const play = screen.getByRole('button', { name: /^Play$/i })
    expect(play.getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(play)
    expect(screen.getByRole('button', { name: /Pause/i })).toBeTruthy()
    expect(screen.getByRole('button', { name: /Zoom in/i })).toBeTruthy()
  })
})
