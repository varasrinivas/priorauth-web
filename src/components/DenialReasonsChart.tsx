export interface ReasonCount {
  reasonCode: string
  count: number
}

/**
 * Horizontal bars of denial reasons, most frequent first. Pure SVG on
 * purpose — no chart library in this repo.
 */
export function DenialReasonsChart({ data }: { data: ReasonCount[] }) {
  if (data.length === 0) {
    return <p className="chart-empty">No denials in view.</p>
  }
  const sorted = [...data].sort((a, b) => b.count - a.count)
  const max = sorted[0].count
  const rowH = 26

  return (
    <svg
      className="denial-chart"
      viewBox={`0 0 320 ${sorted.length * rowH}`}
      role="img"
      aria-label="Denials by reason code"
    >
      {sorted.map((reason, i) => (
        <g key={reason.reasonCode} transform={`translate(0 ${i * rowH})`}>
          <text x="0" y="16" className="denial-chart__label">
            {reason.reasonCode}
          </text>
          <rect
            x="70"
            y="6"
            height="14"
            width={Math.max(4, (reason.count / max) * 210)}
            className="denial-chart__bar"
            data-reason={reason.reasonCode}
          />
          <text x={78 + Math.max(4, (reason.count / max) * 210)} y="17" className="denial-chart__count">
            {reason.count}
          </text>
        </g>
      ))}
    </svg>
  )
}
