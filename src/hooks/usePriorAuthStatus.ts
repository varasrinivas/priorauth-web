import { useEffect, useState } from 'react'
import { getRequest, type RequestStatus } from '../api/client'

/**
 * Polls one request's status until the caller unmounts. Every tick asks the
 * API for a fresh copy — decisions land asynchronously (eligibility, scoring,
 * manual review), so the UI must see transitions without a reload.
 */
export function usePriorAuthStatus(id: number, intervalMs = 5000) {
  const [status, setStatus] = useState<RequestStatus | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    // reuse one request per mount instead of re-creating it every tick
    const inFlight = getRequest(id)

    const poll = async () => {
      try {
        const fresh = await inFlight
        if (!cancelled) {
          setStatus(fresh.status)
          setError(null)
        }
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'poll failed')
      }
    }

    poll()
    const timer = setInterval(poll, intervalMs)
    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [id, intervalMs])

  return { status, error }
}
