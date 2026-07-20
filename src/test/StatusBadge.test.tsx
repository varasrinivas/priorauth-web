import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { StatusBadge } from '../components/StatusBadge'

describe('StatusBadge', () => {
  it('renders a readable label for the status', () => {
    render(<StatusBadge status="MANUAL_REVIEW" />)
    expect(screen.getByText('Manual review')).toBeInTheDocument()
  })

  it('carries a status-specific class for theming', () => {
    render(<StatusBadge status="AUTO_APPROVED" />)
    expect(screen.getByText('Auto-approved')).toHaveClass('badge--auto_approved')
  })
})
