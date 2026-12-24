import { act, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { importWithRetry, SectionErrorBoundary, SectionLoadingFallback } from './lazyWithRetry.tsx'

describe('lazyWithRetry blank-section fix', () => {
  it('retries a failed chunk import once and succeeds', async () => {
    const loader = vi.fn()
      .mockRejectedValueOnce(new Error('stale chunk 404'))
      .mockResolvedValueOnce({ ok: true })
    await expect(importWithRetry(loader)).resolves.toEqual({ ok: true })
    expect(loader).toHaveBeenCalledTimes(2)
  })
  it('loading fallback is delayed (no flash), then visible, never blank', () => {
    vi.useFakeTimers()
    render(<SectionLoadingFallback label="Acids, Bases & Chemicals" />)
    expect(screen.queryByRole('status')).toBeNull()
    act(() => { vi.advanceTimersByTime(400) })
    expect(screen.getByRole('status')).toHaveTextContent(/Loading/)
    vi.useRealTimers()
  })
  it('error boundary shows reload instead of blank screen', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    function Boom(): never { throw new Error('chunk failed') }
    render(<SectionErrorBoundary label="Chemicals"><Boom /></SectionErrorBoundary>)
    expect(screen.getByRole('alert')).toHaveTextContent(/could not load/)
    expect(screen.getByRole('button', { name: /^Reload$/ })).toBeVisible()
    spy.mockRestore()
  })
})
