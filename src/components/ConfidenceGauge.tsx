import { meetsThreshold, AUTO_APPROVE_THRESHOLD } from '../api/client'

/**
 * Confidence score dial for one request. The band label mirrors the backend
 * rule exactly: >= 0.85 auto-approves — the threshold is INCLUSIVE.
 */
export function ConfidenceGauge({ score }: { score: number }) {
  const pct = Math.round(score * 100)
  const meets = meetsThreshold(score)
  const angle = Math.min(Math.max(score, 0), 1) * 180
  const needleX = 60 - 50 * Math.cos((angle * Math.PI) / 180)
  const needleY = 60 - 50 * Math.sin((angle * Math.PI) / 180)

  return (
    <figure
      className={`gauge ${meets ? 'gauge--meets' : 'gauge--below'}`}
      aria-label={`Confidence ${pct} percent — ${meets ? 'meets' : 'below'} the auto-approve threshold`}
    >
      <svg viewBox="0 0 120 70" role="img" aria-hidden="true">
        <path d="M 10 60 A 50 50 0 0 1 110 60" fill="none" className="gauge__track" strokeWidth="10" />
        <path
          d={`M 10 60 A 50 50 0 0 1 ${needleX} ${needleY}`}
          fill="none"
          className="gauge__fill"
          strokeWidth="10"
        />
        {/* threshold tick at 0.85 */}
        <line x1="93" y1="22" x2="99" y2="15" className="gauge__tick" strokeWidth="2" />
      </svg>
      <figcaption>
        <strong>{pct}%</strong>
        <span className="gauge__band">
          {meets
            ? `Meets auto-approve threshold (≥ ${AUTO_APPROVE_THRESHOLD})`
            : 'Below threshold — manual review'}
        </span>
      </figcaption>
    </figure>
  )
}
