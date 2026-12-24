import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ACID_BASE_CHEMICALS } from '../../data/acidBaseChemicals.ts'
import { LearnSection } from './LearnSection.tsx'
import { LEARN_SECTIONS } from './learnLessons.ts'

describe('Learn sections data', () => {
  it('is 4 rich acids/bases/chemicals sections with real examples and honest limits', () => {
    expect(LEARN_SECTIONS).toHaveLength(4)
    expect(LEARN_SECTIONS.map((s) => s.title)).toEqual([
      'Acids, bases and pH',
      'Reactions you will actually meet',
      'Chemicals in real life',
      'Safety and honest limits',
    ])
    const ids = new Set(ACID_BASE_CHEMICALS.map((e) => e.id))
    const sectionIds = new Set<string>()
    for (const section of LEARN_SECTIONS) {
      expect(section).not.toHaveProperty('level')
      expect(sectionIds.has(section.id)).toBe(false)
      sectionIds.add(section.id)
      expect(section.definition.length).toBeGreaterThan(30)
      expect(section.points.length).toBeGreaterThanOrEqual(8)
      expect(section.examples.length).toBeGreaterThanOrEqual(3)
      expect(section.honestLimit.length).toBeGreaterThan(30)
      for (const example of section.examples) {
        // Every real example must be a real entry in this section.
        expect(ids.has(example.entryId)).toBe(true)
        expect(example.text.length).toBeGreaterThan(30)
      }
      if (section.table) {
        expect(section.table.rows.length).toBeGreaterThanOrEqual(2)
        for (const row of section.table.rows) {
          expect(row).toHaveLength(section.table.columns.length)
        }
      }
    }
  })

  it('contains no Periodic Table structure topics and no level labels', () => {
    const allText = LEARN_SECTIONS.map((s) =>
      [
        s.title,
        s.definition,
        s.points.join(' '),
        s.examples.map((e) => e.text).join(' '),
        s.honestLimit,
        s.keywords,
      ].join(' '),
    )
      .join(' ')
      .toLowerCase()
    for (const removed of [
      'atom',
      'electron',
      'proton',
      'neutron',
      'shell',
      'valence',
      'lone pair',
      'electronegativity',
      'orbital',
      'nucleus',
      'basic lesson',
      'intermediate',
      'advanced lesson',
    ]) {
      expect(allText).not.toContain(removed)
    }
  })
})

describe('LearnSection', () => {
  it('opens the first section, searches, shows no level labels, and opens a real example', async () => {
    const user = userEvent.setup()
    const onOpenEntry = vi.fn()
    render(<LearnSection onBack={() => {}} onOpenEntry={onOpenEntry} />)
    expect(screen.getByRole('heading', { name: /Learn: acids, bases & chemicals/i })).toBeVisible()
    expect(screen.getByText(/Showing 4 of 4 sections/)).toBeVisible()
    // First section open by default with points, table and honest limit.
    expect(screen.getByText(/Never taste or touch/i)).toBeVisible()
    expect(screen.getByText(/Approximate pH of familiar solutions/i)).toBeVisible()
    expect(screen.getByText(/Honest limit:/i)).toBeVisible()
    // No level chips or labels anywhere (Abuzer: remove them).
    for (const label of [/^Basic/, /^Intermediate/, /^Advanced/, /All levels/i, /Lesson level/i]) {
      expect(screen.queryByText(label)).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: label })).not.toBeInTheDocument()
    }

    await user.type(screen.getByLabelText(/Search Learn sections/i), 'bleach mixing')
    expect(screen.getByText(/Showing 1 of 4 sections/)).toBeVisible()
    await user.click(screen.getByRole('button', { name: /Safety and honest limits/i }))
    expect(screen.getByText(/poisonous chlorine gas/i)).toBeVisible()
    await user.click(screen.getByRole('button', { name: /Open Bleach/i }))
    expect(onOpenEntry).toHaveBeenCalledWith('bleach')
  })

  it('shows an honest empty state for a search with no match', async () => {
    const user = userEvent.setup()
    render(<LearnSection onBack={() => {}} onOpenEntry={() => {}} />)
    await user.type(screen.getByLabelText(/Search Learn sections/i), 'zzzzqqqq')
    expect(screen.getByText(/No section matches/i)).toBeVisible()
    await user.click(screen.getByRole('button', { name: /Clear search/i }))
    expect(screen.getByText(/Showing 4 of 4 sections/)).toBeVisible()
  })
})
