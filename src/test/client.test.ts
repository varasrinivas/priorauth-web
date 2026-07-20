import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, listRequests, submitRequest } from '../api/client'

function okJson(body: unknown) {
  return { ok: true, status: 200, json: () => Promise.resolve(body) } as Response
}

describe('api client', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('filters requests by status via query param', async () => {
    const fetchMock = vi.fn().mockResolvedValue(okJson([]))
    vi.stubGlobal('fetch', fetchMock)

    await listRequests('MANUAL_REVIEW')

    expect(fetchMock).toHaveBeenCalledWith('/api/requests?status=MANUAL_REVIEW', expect.anything())
  })

  it('throws ApiError carrying the HTTP status on failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 503 } as Response))

    await expect(listRequests()).rejects.toMatchObject({ name: 'ApiError', status: 503 })
    await expect(listRequests()).rejects.toBeInstanceOf(ApiError)
  })

  it('POSTs the submission payload as JSON', async () => {
    const fetchMock = vi.fn().mockResolvedValue(okJson({ id: 1 }))
    vi.stubGlobal('fetch', fetchMock)

    await submitRequest({ patientRef: 'PAT-0042', cptCode: '97110', payerCode: 'MERIDIAN', confidenceScore: 0.9 })

    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/requests')
    expect(init.method).toBe('POST')
    expect(JSON.parse(init.body)).toMatchObject({ cptCode: '97110', confidenceScore: 0.9 })
  })
})
