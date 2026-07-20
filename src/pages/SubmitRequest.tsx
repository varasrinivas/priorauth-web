import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { submitRequest } from '../api/client'
import { usePriorAuthForm, type FormValues } from '../hooks/usePriorAuthForm'

const FIELDS: Array<{ name: keyof FormValues; label: string; placeholder?: string }> = [
  { name: 'patientRef', label: 'Patient reference', placeholder: 'PAT-0042' },
  { name: 'cptCode', label: 'CPT code', placeholder: '97110' },
]

export function SubmitRequest() {
  const { values, errors, setField, submit } = usePriorAuthForm()
  const [serverError, setServerError] = useState<string | null>(null)
  const navigate = useNavigate()

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const payload = submit()
    if (!payload) return
    try {
      const created = await submitRequest(payload)
      navigate(`/requests/${created.id}`)
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'submit failed')
    }
  }

  return (
    <section>
      <h1>Submit a prior-auth request</h1>
      <form onSubmit={onSubmit} noValidate>
        {FIELDS.map(({ name, label, placeholder }) => (
          <label key={name}>
            {label}
            <input
              name={name}
              value={values[name]}
              placeholder={placeholder}
              onChange={(e) => setField(name, e.target.value)}
              aria-invalid={!!errors[name]}
            />
            {errors[name] && <span className="field-error">{errors[name]}</span>}
          </label>
        ))}
        <label>
          Payer
          <select
            name="payerCode"
            value={values.payerCode}
            onChange={(e) => setField('payerCode', e.target.value)}
            aria-invalid={!!errors.payerCode}
          >
            <option value="">— select —</option>
            <option value="MERIDIAN">Meridian Health</option>
            <option value="NORTHSTAR">Northstar Mutual</option>
          </select>
          {errors.payerCode && <span className="field-error">{errors.payerCode}</span>}
        </label>
        <label>
          Confidence score (0.0 – 1.0)
          <input
            name="confidenceScore"
            value={values.confidenceScore}
            placeholder="0.85"
            inputMode="decimal"
            onChange={(e) => setField('confidenceScore', e.target.value)}
            aria-invalid={!!errors.confidenceScore}
          />
          {errors.confidenceScore && <span className="field-error">{errors.confidenceScore}</span>}
        </label>
        <button type="submit">Submit request</button>
        {serverError && <p role="alert">{serverError}</p>}
      </form>
    </section>
  )
}
