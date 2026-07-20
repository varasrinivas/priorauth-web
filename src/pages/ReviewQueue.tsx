import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import type { PriorAuthRequest, ReviewContext } from '../api/client'
import { StatusBadge } from '../components/StatusBadge'
import { useReviewQueue } from '../hooks/useReviewQueue'

/*
 * NOTE for maintainers: this page grew a "reusable" configurable-table layer
 * before a second consumer existed. It works, but nothing else uses it.
 */

interface ColumnSpec<T> {
  key: string
  header: ReactNode
  align?: 'left' | 'right'
  render: (row: T) => ReactNode
}

interface RowAdapter<T> {
  idOf: (row: T) => number
  onActivate?: (row: T) => void
}

function ConfigurableTable<T>({
  columns,
  rows,
  adapter,
  caption,
}: {
  columns: ColumnSpec<T>[]
  rows: T[]
  adapter: RowAdapter<T>
  caption: string
}) {
  return (
    <table className="request-table" aria-label={caption}>
      <thead>
        <tr>
          {columns.map((c) => (
            <th key={c.key} style={c.align === 'right' ? { textAlign: 'right' } : undefined}>
              {c.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr
            key={adapter.idOf(row)}
            onClick={() => adapter.onActivate?.(row)}
            tabIndex={adapter.onActivate ? 0 : undefined}
          >
            {columns.map((c) => (
              <td key={c.key} className={c.align === 'right' ? 'num' : undefined}>
                {c.render(row)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function queueColumns(context: Map<string, ReviewContext>): ColumnSpec<PriorAuthRequest>[] {
  return [
    { key: 'id', header: 'ID', render: (r) => `#${r.id}` },
    { key: 'patient', header: 'Patient', render: (r) => r.patientRef },
    { key: 'cpt', header: 'CPT', render: (r) => r.cptCode },
    { key: 'score', header: 'Score', align: 'right', render: (r) => r.confidenceScore.toFixed(2) },
    {
      key: 'history',
      header: 'Denied claims (12 mo)',
      align: 'right',
      render: (r) => context.get(r.patientRef)?.deniedClaims ?? 0,
    },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ]
}

export function ReviewQueue() {
  const { queue, context, loading, error, refresh } = useReviewQueue()
  const navigate = useNavigate()

  if (loading) return <p>Loading review queue…</p>
  if (error) return <p role="alert">Could not load the queue: {error}</p>

  return (
    <section>
      <h1>Manual review queue</h1>
      <p>
        {queue.length} requests waiting ·{' '}
        <button type="button" onClick={refresh}>
          Refresh
        </button>
      </p>
      <ConfigurableTable
        caption="Manual review queue"
        columns={queueColumns(context)}
        rows={queue}
        adapter={{ idOf: (r) => r.id, onActivate: (r) => navigate(`/requests/${r.id}`) }}
      />
    </section>
  )
}
