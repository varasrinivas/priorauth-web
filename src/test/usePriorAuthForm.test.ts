import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { usePriorAuthForm } from '../hooks/usePriorAuthForm'

function fill(
  result: { current: ReturnType<typeof usePriorAuthForm> },
  values: Partial<Record<'patientRef' | 'cptCode' | 'payerCode' | 'confidenceScore', string>>,
) {
  act(() => {
    for (const [field, value] of Object.entries(values)) {
      result.current.setField(field as keyof typeof values, value)
    }
  })
}

describe('usePriorAuthForm', () => {
  it('returns a typed payload for a valid form', () => {
    const { result } = renderHook(() => usePriorAuthForm())
    fill(result, { patientRef: 'PAT-0042', cptCode: '97110', payerCode: 'MERIDIAN', confidenceScore: '0.85' })
    let payload: ReturnType<typeof result.current.submit> = null
    act(() => {
      payload = result.current.submit()
    })
    expect(payload).toEqual({
      patientRef: 'PAT-0042',
      cptCode: '97110',
      payerCode: 'MERIDIAN',
      confidenceScore: 0.85,
    })
    expect(result.current.errors).toEqual({})
  })

  it('rejects a malformed CPT code', () => {
    const { result } = renderHook(() => usePriorAuthForm())
    fill(result, { patientRef: 'PAT-0042', cptCode: '971', payerCode: 'MERIDIAN', confidenceScore: '0.9' })
    act(() => {
      expect(result.current.submit()).toBeNull()
    })
    expect(result.current.errors.cptCode).toMatch(/5 digits/)
  })

  it('requires a payer', () => {
    const { result } = renderHook(() => usePriorAuthForm())
    fill(result, { patientRef: 'PAT-0042', cptCode: '97110', confidenceScore: '0.9' })
    act(() => {
      expect(result.current.submit()).toBeNull()
    })
    expect(result.current.errors.payerCode).toMatch(/select a payer/i)
  })

  it('rejects scores outside 0..1', () => {
    const { result } = renderHook(() => usePriorAuthForm())
    fill(result, { patientRef: 'PAT-0042', cptCode: '97110', payerCode: 'MERIDIAN', confidenceScore: '1.2' })
    act(() => {
      expect(result.current.submit()).toBeNull()
    })
    expect(result.current.errors.confidenceScore).toMatch(/between 0.0 and 1.0/)
  })
})
