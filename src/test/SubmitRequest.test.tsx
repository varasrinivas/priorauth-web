import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { submitRequest } from '../api/client'
import { SubmitRequest } from '../pages/SubmitRequest'

vi.mock('../api/client', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../api/client')>()),
  submitRequest: vi.fn(),
}))

function renderPage() {
  return render(
    <MemoryRouter>
      <SubmitRequest />
    </MemoryRouter>,
  )
}

describe('SubmitRequest', () => {
  afterEach(() => vi.clearAllMocks())

  it('blocks submission and shows field errors when the form is invalid', async () => {
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: /submit request/i }))
    expect(screen.getByText(/patient reference is required/i)).toBeInTheDocument()
    expect(vi.mocked(submitRequest)).not.toHaveBeenCalled()
  })

  it('submits a clean form to the API', async () => {
    vi.mocked(submitRequest).mockResolvedValue({
      id: 42,
      patientRef: 'PAT-0042',
      cptCode: '97110',
      payerCode: 'MERIDIAN',
      confidenceScore: 0.9,
      status: 'AUTO_APPROVED',
      submittedAt: '2026-06-01T08:00:00Z',
      decidedAt: '2026-06-01T08:05:00Z',
    })
    renderPage()
    await userEvent.type(screen.getByLabelText(/patient reference/i), 'PAT-0042')
    await userEvent.type(screen.getByLabelText(/cpt code/i), '97110')
    await userEvent.selectOptions(screen.getByLabelText(/payer/i), 'MERIDIAN')
    await userEvent.type(screen.getByLabelText(/confidence score/i), '0.9')
    await userEvent.click(screen.getByRole('button', { name: /submit request/i }))

    expect(vi.mocked(submitRequest)).toHaveBeenCalledWith({
      patientRef: 'PAT-0042',
      cptCode: '97110',
      payerCode: 'MERIDIAN',
      confidenceScore: 0.9,
    })
  })
})
