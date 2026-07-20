import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { denialsForRequest, getRequest, type Denial, type PriorAuthRequest } from '../api/client'
import { ConfidenceGauge } from '../components/ConfidenceGauge'
import { StatusBadge } from '../components/StatusBadge'
import { usePriorAuthStatus } from '../hooks/usePriorAuthStatus'

export function RequestDetail() {
  const { id } = useParams()
  const requestId = Number(id)
  const [request, setRequest] = useState<PriorAuthRequest | null>(null)
  const [denials, setDenials] = useState<Denial[]>([])
  const [error, setError] = useState<string | null>(null)
  const { status: liveStatus } = usePriorAuthStatus(requestId)

  useEffect(() => {
    let cancelled = false
    Promise.all([getRequest(requestId), denialsForRequest(requestId)])
      .then(([r, d]) => {
        if (!cancelled) {
          setRequest(r)
          setDenials(d)
        }
      })
      .catch((e) => !cancelled && setError(e instanceof Error ? e.message : 'load failed'))
    return () => {
      cancelled = true
    }
  }, [requestId])

  if (error) return <p role="alert">Could not load request: {error}</p>
  if (!request) return <p>Loading…</p>

  const status = liveStatus ?? request.status

  return (
    <section>
      <p>
        <Link to="/">← Dashboard</Link>
      </p>
      <h1>
        Request #{request.id} <StatusBadge status={status} />
      </h1>
      <dl className="detail-grid">
        <dt>Patient</dt>
        <dd>{request.patientRef}</dd>
        <dt>CPT code</dt>
        <dd>{request.cptCode}</dd>
        <dt>Payer</dt>
        <dd>{request.payerCode ?? '—'}</dd>
        <dt>Submitted</dt>
        <dd>{new Date(request.submittedAt).toLocaleString()}</dd>
        <dt>Decided</dt>
        <dd>{request.decidedAt ? new Date(request.decidedAt).toLocaleString() : 'pending'}</dd>
      </dl>
      <ConfidenceGauge score={request.confidenceScore} />
      {denials.length > 0 && (
        <div className="denials">
          <h2>Denials</h2>
          <ul>
            {denials.map((d) => (
              <li key={d.id}>
                <code>{d.reasonCode}</code> — {d.reasonText}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
