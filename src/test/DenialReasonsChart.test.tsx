import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DenialReasonsChart } from '../components/DenialReasonsChart'

describe('DenialReasonsChart', () => {
  it('renders a bar per reason, widest first', () => {
    const { container } = render(
      <DenialReasonsChart
        data={[
          { reasonCode: 'REV-001', count: 3 },
          { reasonCode: 'CPT-002', count: 9 },
        ]}
      />,
    )
    const bars = [...container.querySelectorAll('rect')]
    expect(bars).toHaveLength(2)
    expect(bars[0].dataset.reason).toBe('CPT-002')
    expect(Number(bars[0].getAttribute('width'))).toBeGreaterThan(Number(bars[1].getAttribute('width')))
  })

  it('shows an empty state when there are no denials', () => {
    render(<DenialReasonsChart data={[]} />)
    expect(screen.getByText(/no denials in view/i)).toBeInTheDocument()
  })
})
