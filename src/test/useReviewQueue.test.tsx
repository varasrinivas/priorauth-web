import { renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { PriorAuthRequest } from '../api/client'
import { reviewQueue, reviewQueueContext } from '../api/client'
import { useReviewQueue } from '../hooks/useReviewQueue'

vi.mock('../api/client', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../api/client')>()),
  reviewQueue: vi.fn(),
  reviewQueueContext: vi.fn(),
}))

const queued: PriorAuthRequest = {
  id: 11,
  patientRef: 'PAT-0007',
  cptCode: '29881',
  payerCode: 'NORTHSTAR',
  confidenceScore: 0.79,
  status: 'MANUAL_REVIEW',
  submittedAt: '2026-06-01T08:00:00Z',
  decidedAt: null,
}

describe('useReviewQueue', () => {
  afterEach(() => vi.clearAllMocks())

  it('loads the queue and indexes claim context by patient', async () => {
    vi.mocked(reviewQueue).mockResolvedValue([queued])
    vi.mocked(reviewQueueContext).mockResolvedValue([
      { patientRef: 'PAT-0007', recentClaims: 4, deniedClaims: 2 },
    ])

    const { result } = renderHook(() => useReviewQueue())
    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.queue).toHaveLength(1)
    expect(result.current.context.get('PAT-0007')?.deniedClaims).toBe(2)
    expect(result.current.error).toBeNull()
  })

  it('surfaces load failures as an error message', async () => {
    vi.mocked(reviewQueue).mockRejectedValue(new Error('GET /requests/review-queue -> 503'))
    vi.mocked(reviewQueueContext).mockResolvedValue([])

    const { result } = renderHook(() => useReviewQueue())
    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(result.current.error).toMatch(/503/)
  })
})
