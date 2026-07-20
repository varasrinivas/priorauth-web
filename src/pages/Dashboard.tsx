import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { denialsForRequest, listRequests, type PriorAuthRequest } from '../api/client'
import { RequestTable } from '../components/RequestTable'
import { DenialReasonsChart, type ReasonCount } from '../components/DenialReasonsChart'

export function Dashboard() {
  const [requests, setRequests] = useState<PriorAuthRequest[]>([])
  const [reasons, setReasons] = useState<ReasonCount[]>([])
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    let cancelled = false
    listRequests()
      .then(async (all) => {
        if (cancelled) return
        setRequests(all)
        // denial reasons for the most recent denied requests (bounded fan-out)
        const denied = all.filter((r) => r.status === 'DENIED').slice(0, 25)
        const denials = await Promise.all(denied.map((r) => denialsForRequest(r.id)))
        if (cancelled) return
        const counts = new Map<string, number>()
        denials.flat().forEach((d) => counts.set(d.reasonCode, (counts.get(d.reasonCode) ?? 0) + 1))
        setReasons([...counts].map(([reasonCode, count]) => ({ reasonCode, count })))
      })
      .catch((e) => !cancelled && setError(e instanceof Error ? e.message : 'load failed'))
    return () => {
      cancelled = true
    }
  }, [])

  const stats = useMemo(() => {
    const by = (s: PriorAuthRequest['status']) => requests.filter((r) => r.status === s).length
    return {
      total: requests.length,
      autoApproved: by('AUTO_APPROVED'),
      queue: by('MANUAL_REVIEW'),
      denied: by('DENIED'),
    }
  }, [requests])

  if (error) return <p role="alert">Could not load requests: {error}</p>

  return (
    <section>
      <h1>Prior Auth Pipeline</h1>
      <div className="stat-row" aria-label="Pipeline totals">
        <div className="stat">
          <strong data-stat="total">{stats.total}</strong>
          <span>requests</span>
        </div>
        <div className="stat">
          <strong data-stat="auto">{stats.autoApproved}</strong>
          <span>auto-approved</span>
        </div>
        <div className="stat">
          <strong data-stat="queue">{stats.queue}</strong>
          <span>in review queue</span>
        </div>
        <div className="stat">
          <strong data-stat="denied">{stats.denied}</strong>
          <span>denied</span>
        </div>
      </div>
      <div className="dashboard-grid">
        <RequestTable requests={requests} onSelect={(id) => navigate(`/requests/${id}`)} />
        <aside>
          <h2>Denial reasons</h2>
          <DenialReasonsChart data={reasons} />
        </aside>
      </div>
    </section>
  )
}
