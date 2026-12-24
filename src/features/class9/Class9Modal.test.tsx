import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Class9Modal } from './Class9Modal'
import { CLASS9_CHAPTERS, CLASS9_PARTS } from './class9Lessons'

describe('Learn Chemistry — Class 9 data', () => {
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

  it('has no quiz', () => {
    const all = JSON.stringify(CLASS9_CHAPTERS).toLowerCase()
    expect(all).not.toContain('quiz')
  })
})

describe('Class9Modal', () => {
  it('opens at step 1, navigates next/previous and searches', () => {
    render(<Class9Modal isOpen onClose={vi.fn()} />)
    expect(screen.getByRole('dialog', { name: /Learn Chemistry/i })).toBeTruthy()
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
