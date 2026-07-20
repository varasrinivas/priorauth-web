import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { PriorAuthRequest } from '../api/client'
import { RequestTable } from '../components/RequestTable'

function request(id: number, patientRef: string, score: number): PriorAuthRequest {
  return {
    id,
    patientRef,
    cptCode: '97110',
    payerCode: 'MERIDIAN',
    confidenceScore: score,
    status: 'MANUAL_REVIEW',
    submittedAt: '2026-06-01T08:00:00Z',
    decidedAt: null,
  }
}

describe('RequestTable', () => {
  const rows = [request(1, 'PAT-0001', 0.7), request(2, 'PAT-0002', 0.79), request(3, 'PAT-0003', 0.5)]

  it('renders one row per request', () => {
    render(<RequestTable requests={rows} onSelect={() => {}} />)
    expect(screen.getAllByRole('row')).toHaveLength(4) // header + 3
  })

  it('formats scores to two decimals', () => {
    render(<RequestTable requests={rows} onSelect={() => {}} />)
    expect(screen.getByText('0.50')).toBeInTheDocument()
  })

  it('reports the clicked request id', async () => {
    const onSelect = vi.fn()
    render(<RequestTable requests={rows} onSelect={onSelect} />)
    await userEvent.click(screen.getByText('PAT-0002'))
    expect(onSelect).toHaveBeenCalledWith(2)
  })
})
