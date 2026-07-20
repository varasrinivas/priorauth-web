import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { PriorAuthRequest } from '../api/client'
import { denialsForRequest, listRequests } from '../api/client'
import { Dashboard } from '../pages/Dashboard'

vi.mock('../api/client', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../api/client')>()),
  listRequests: vi.fn(),
  denialsForRequest: vi.fn(),
}))

function request(id: number, status: PriorAuthRequest['status']): PriorAuthRequest {
  return {
    id,
    patientRef: `PAT-000${id}`,
    cptCode: '97110',
    payerCode: 'MERIDIAN',
    confidenceScore: 0.9,
    status,
    submittedAt: '2026-06-01T08:00:00Z',
    decidedAt: null,
  }
}

describe('Dashboard', () => {
  afterEach(() => vi.clearAllMocks())

  it('summarizes the pipeline and charts denial reasons', async () => {
    vi.mocked(listRequests).mockResolvedValue([
      request(1, 'AUTO_APPROVED'),
      request(2, 'MANUAL_REVIEW'),
      request(3, 'DENIED'),
    ])
    vi.mocked(denialsForRequest).mockResolvedValue([
      { id: 1, requestId: 3, reasonCode: 'CPT-002', reasonText: 'Procedure not covered by payer' },
    ])

    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>,
    )

    expect(await screen.findByText('Prior Auth Pipeline')).toBeInTheDocument()
    expect((await screen.findByText('3')).dataset.stat).toBe('total')
    expect(await screen.findByLabelText(/denials by reason code/i)).toBeInTheDocument()
  })
})
