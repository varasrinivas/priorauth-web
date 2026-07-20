// Typed fetch wrapper against priorauth-api (proxied under /api in dev).

export type RequestStatus =
  | 'SUBMITTED'
  | 'ELIGIBLE'
  | 'AUTO_APPROVED'
  | 'MANUAL_REVIEW'
  | 'APPROVED'
  | 'DENIED'

export interface PriorAuthRequest {
  id: number
  patientRef: string
  cptCode: string
  payerCode: string | null
  confidenceScore: number
  status: RequestStatus
  submittedAt: string
  decidedAt: string | null
}

export interface ReviewContext {
  patientRef: string
  recentClaims: number
  deniedClaims: number
}

export interface Denial {
  id: number
  requestId: number
  reasonCode: string
  reasonText: string
}

export interface SubmitPayload {
  patientRef: string
  cptCode: string
  payerCode: string
  confidenceScore: number
}

/** The one rule that matters: a score of 0.85 or higher auto-approves — INCLUSIVE. */
export const AUTO_APPROVE_THRESHOLD = 0.85

export function meetsThreshold(score: number): boolean {
  return score >= AUTO_APPROVE_THRESHOLD
}

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })
  if (!response.ok) {
    throw new ApiError(response.status, `${init?.method ?? 'GET'} ${path} -> ${response.status}`)
  }
  return response.json() as Promise<T>
}

export function listRequests(status?: RequestStatus): Promise<PriorAuthRequest[]> {
  const query = status ? `?status=${status}` : ''
  return api(`/requests${query}`)
}

export function getRequest(id: number): Promise<PriorAuthRequest> {
  return api(`/requests/${id}`)
}

export function submitRequest(payload: SubmitPayload): Promise<PriorAuthRequest> {
  return api('/requests', { method: 'POST', body: JSON.stringify(payload) })
}

export function reviewQueue(): Promise<PriorAuthRequest[]> {
  return api('/requests/review-queue')
}

export function reviewQueueContext(): Promise<ReviewContext[]> {
  return api('/requests/review-queue/context')
}

export function denialsForRequest(requestId: number): Promise<Denial[]> {
  return api(`/denials/by-request/${requestId}`)
}
