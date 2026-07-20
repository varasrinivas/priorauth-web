import type { RequestStatus } from '../api/client'

const LABELS: Record<RequestStatus, string> = {
  SUBMITTED: 'Submitted',
  ELIGIBLE: 'Eligible',
  AUTO_APPROVED: 'Auto-approved',
  MANUAL_REVIEW: 'Manual review',
  APPROVED: 'Approved',
  DENIED: 'Denied',
}

export function StatusBadge({ status }: { status: RequestStatus }) {
  return (
    <span className={`badge badge--${status.toLowerCase()}`} data-status={status}>
      {LABELS[status]}
    </span>
  )
}
