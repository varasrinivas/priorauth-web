import { useState } from 'react'
import type { SubmitPayload } from '../api/client'

export interface FormValues {
  patientRef: string
  cptCode: string
  payerCode: string
  confidenceScore: string
}

export type FormErrors = Partial<Record<keyof FormValues, string>>

const EMPTY: FormValues = { patientRef: '', cptCode: '', payerCode: '', confidenceScore: '' }

const CPT_FORMAT = /^\d{5}$/

export function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {}
  if (!values.patientRef.trim()) {
    errors.patientRef = 'Patient reference is required'
  }
  if (!CPT_FORMAT.test(values.cptCode)) {
    errors.cptCode = 'CPT code must be exactly 5 digits'
  }
  if (!values.payerCode) {
    errors.payerCode = 'Select a payer'
  }
  const score = Number(values.confidenceScore)
  if (values.confidenceScore === '' || Number.isNaN(score) || score < 0 || score > 1) {
    errors.confidenceScore = 'Confidence score must be between 0.0 and 1.0'
  }
  return errors
}

/** Form state + validation for the PA submission form. */
export function usePriorAuthForm() {
  const [values, setValues] = useState<FormValues>(EMPTY)
  const [errors, setErrors] = useState<FormErrors>({})

  const setField = (field: keyof FormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }))
  }

  /** Runs validation; returns the payload when clean, null otherwise. */
  const submit = (): SubmitPayload | null => {
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length > 0) return null
    return {
      patientRef: values.patientRef.trim(),
      cptCode: values.cptCode,
      payerCode: values.payerCode,
      confidenceScore: Number(values.confidenceScore),
    }
  }

  const reset = () => {
    setValues(EMPTY)
    setErrors({})
  }

  return { values, errors, setField, submit, reset }
}
