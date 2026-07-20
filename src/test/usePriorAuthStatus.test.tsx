import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PriorAuthRequest } from '../api/client'
import { getRequest } from '../api/client'
import { usePriorAuthStatus } from '../hooks/usePriorAuthStatus'

vi.mock('../api/client', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../api/client')>()),
  getRequest: vi.fn(),
}))

function withStatus(status: PriorAuthRequest['status']): PriorAuthRequest {
  return {
    id: 7,
    patientRef: 'PAT-0042',
    cptCode: '97110',
    payerCode: 'MERIDIAN',
    confidenceScore: 0.7,
    status,
    submittedAt: '2026-06-01T08:00:00Z',
    decidedAt: null,
  }
}

describe('usePriorAuthStatus', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    vi.useRealTimers()
    vi.clearAllMocks()
  })

  it('reports the current status after the first poll', async () => {
    vi.mocked(getRequest).mockResolvedValue(withStatus('SUBMITTED'))
    const { result } = renderHook(() => usePriorAuthStatus(7, 1000))
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })
    expect(result.current.status).toBe('SUBMITTED')
  })

  it('sees a status transition on a later poll', async () => {
    vi.mocked(getRequest)
      .mockResolvedValueOnce(withStatus('SUBMITTED'))
      .mockResolvedValue(withStatus('MANUAL_REVIEW'))
    const { result } = renderHook(() => usePriorAuthStatus(7, 1000))
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })
    expect(result.current.status).toBe('SUBMITTED')
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000)
    })
    expect(result.current.status).toBe('MANUAL_REVIEW')
  })

  it('stops polling after unmount', async () => {
    vi.mocked(getRequest).mockResolvedValue(withStatus('SUBMITTED'))
    const { unmount } = renderHook(() => usePriorAuthStatus(7, 1000))
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })
    const callsBefore = vi.mocked(getRequest).mock.calls.length
    unmount()
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000)
    })
    expect(vi.mocked(getRequest).mock.calls.length).toBe(callsBefore)
  })
})
