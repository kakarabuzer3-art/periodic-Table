import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ACID_BASE_CHEMICALS } from '../../data/acidBaseChemicals.ts'
import { LearnSection } from './LearnSection.tsx'
import { LEARN_LESSONS } from './learnLessons.ts'

describe('Learn lessons data', () => {
  it('is one ordered list with a real example and honest limit in every lesson, no level labels', () => {
    expect(LEARN_LESSONS.length).toBeGreaterThanOrEqual(18)
    for (const lesson of LEARN_LESSONS) {
      expect(lesson).not.toHaveProperty('level')
      expect(`${lesson.title} ${lesson.honestLimit}`).not.toMatch(/\b(Basic|Intermediate|Advanced) lesson\b/)
    }
    const ids = new Set(ACID_BASE_CHEMICALS.map((e) => e.id))
    const lessonIds = new Set<string>()
    for (const lesson of LEARN_LESSONS) {
      expect(lessonIds.has(lesson.id)).toBe(false)
      lessonIds.add(lesson.id)
      expect(lesson.definition.length).toBeGreaterThan(20)
      expect(lesson.explanation.length).toBeGreaterThan(40)
      expect(lesson.exampleText.length).toBeGreaterThan(20)
      expect(lesson.honestLimit.length).toBeGreaterThan(20)
      // The real example must be a real entry in this section.
      expect(ids.has(lesson.exampleEntryId)).toBe(true)
    }
    // Key topics Abuzer asked for: bonding types, pH, shells, lone pairs.
    const titles = LEARN_LESSONS.map((l) => l.title.toLowerCase()).join(' ')
    for (const topic of ['ionic', 'covalent', 'metallic', 'ph', 'shell', 'lone pair', 'electronegativity', 'superacid']) {
      expect(titles).toContain(topic)
    }
  })
})

describe('LearnSection', () => {
  it('opens the first lesson, searches, shows no level labels, and opens the real example', async () => {
    const user = userEvent.setup()
    const onOpenEntry = vi.fn()
    render(<LearnSection onBack={() => {}} onOpenEntry={onOpenEntry} />)
    expect(screen.getByRole('heading', { name: /Learn: acids, bases & bonding/i })).toBeVisible()
    expect(screen.getByText(new RegExp(`Showing ${LEARN_LESSONS.length} of ${LEARN_LESSONS.length} lessons`))).toBeVisible()
    // First lesson open by default with honest limit.
    expect(screen.getByText(/Honest limit:/i)).toBeVisible()
    // No level chips or labels anywhere (Abuzer: remove them).
    for (const label of [/^Basic/, /^Intermediate/, /^Advanced/, /All levels/i, /Lesson level/i]) {
      expect(screen.queryByText(label)).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: label })).not.toBeInTheDocument()
    }

    await user.type(screen.getByLabelText(/Search lessons/i), 'lone pair')
    expect(screen.getByText(/Showing 1 of/i)).toBeVisible()
    await user.click(screen.getByRole('button', { name: /Lone pairs/i }))
    expect(screen.getAllByText(/ammonia/i).length).toBeGreaterThan(0)
    await user.click(screen.getByRole('button', { name: /Open Ammonia/i }))
    expect(onOpenEntry).toHaveBeenCalledWith('ammonia')
  })

  it('shows an honest empty state for a search with no match', async () => {
    const user = userEvent.setup()
    render(<LearnSection onBack={() => {}} onOpenEntry={() => {}} />)
    await user.type(screen.getByLabelText(/Search lessons/i), 'zzzzqqqq')
    expect(screen.getByText(/No lesson matches/i)).toBeVisible()
    await user.click(screen.getByRole('button', { name: /Clear search/i }))
    expect(screen.getByText(new RegExp(`Showing ${LEARN_LESSONS.length} of`))).toBeVisible()
  })
})
