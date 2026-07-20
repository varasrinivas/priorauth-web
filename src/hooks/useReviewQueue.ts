import { useCallback, useEffect, useState } from 'react'
import {
  reviewQueue,
  reviewQueueContext,
  type PriorAuthRequest,
  type ReviewContext,
} from '../api/client'

/** The manual review queue plus per-patient claim context, refreshable. */
export function useReviewQueue() {
  const [queue, setQueue] = useState<PriorAuthRequest[]>([])
  const [context, setContext] = useState<Map<string, ReviewContext>>(new Map())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const [requests, contexts] = await Promise.all([reviewQueue(), reviewQueueContext()])
      setQueue(requests)
      setContext(new Map(contexts.map((c) => [c.patientRef, c])))
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'failed to load review queue')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { queue, context, loading, error, refresh }
}
