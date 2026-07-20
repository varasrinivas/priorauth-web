import { memo, useCallback } from 'react'
import type { PriorAuthRequest } from '../api/client'
import { StatusBadge } from './StatusBadge'

interface RowProps {
  request: PriorAuthRequest
  onSelect: (id: number) => void
}

// Rows are memoized on purpose: the dashboard renders the full 500-request
// seed, and re-rendering every row on each parent update is visible jank.
const Row = memo(function Row({ request, onSelect }: RowProps) {
  const handleClick = useCallback(() => onSelect(request.id), [onSelect, request.id])
  return (
    <tr onClick={handleClick} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && handleClick()}>
      <td>#{request.id}</td>
      <td>{request.patientRef}</td>
      <td>{request.cptCode}</td>
      <td>{request.payerCode ?? '—'}</td>
      <td className="num">{request.confidenceScore.toFixed(2)}</td>
      <td>
        <StatusBadge status={request.status} />
      </td>
    </tr>
  )
})

interface RequestTableProps {
  requests: PriorAuthRequest[]
  onSelect: (id: number) => void
}

export function RequestTable({ requests, onSelect }: RequestTableProps) {
  return (
    <table className="request-table" aria-label="Prior authorization requests">
      <thead>
        <tr>
          <th>ID</th>
          <th>Patient</th>
          <th>CPT</th>
          <th>Payer</th>
          <th>Score</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        {requests.map((request) => (
          <Row key={request.id} request={request} onSelect={onSelect} />
        ))}
      </tbody>
    </table>
  )
}
