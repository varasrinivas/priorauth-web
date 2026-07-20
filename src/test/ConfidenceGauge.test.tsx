import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ConfidenceGauge } from '../components/ConfidenceGauge'

describe('ConfidenceGauge', () => {
  it('shows the score as a percentage', () => {
    render(<ConfidenceGauge score={0.92} />)
    expect(screen.getByText('92%')).toBeInTheDocument()
  })

  it('labels a high score as meeting the threshold', () => {
    render(<ConfidenceGauge score={0.92} />)
    expect(screen.getByText(/meets auto-approve threshold/i)).toBeInTheDocument()
  })

  it('labels a low score as manual review', () => {
    render(<ConfidenceGauge score={0.61} />)
    expect(screen.getByText(/below threshold — manual review/i)).toBeInTheDocument()
  })

  it('treats exactly 0.85 as meeting the threshold — it is inclusive', () => {
    render(<ConfidenceGauge score={0.85} />)
    expect(screen.getByText(/meets auto-approve threshold/i)).toBeInTheDocument()
  })
})
