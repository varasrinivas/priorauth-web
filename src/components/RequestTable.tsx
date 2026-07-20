import type { PriorAuthRequest } from '../api/client'
import { StatusBadge } from './StatusBadge'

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
          <tr
            key={request.id}
            onClick={() => onSelect(request.id)}
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && onSelect(request.id)}
          >
            <td>#{request.id}</td>
            <td>{request.patientRef}</td>
            <td>{request.cptCode}</td>
            <td>{request.payerCode ?? '—'}</td>
            <td className="num">{request.confidenceScore.toFixed(2)}</td>
            <td>
              <StatusBadge status={request.status} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
