// src/components/ScoreGauge.jsx
// Circular gauge showing a 0–100 confidence score

export default function ScoreGauge({ value = 0, label = "", color = "var(--accent)", size = 100 }) {
  const pct    = Math.round(Math.min(Math.max(value, 0), 1) * 100)
  const r      = (size / 2) - 8
  const circ   = 2 * Math.PI * r
  const dash   = (pct / 100) * circ

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Track */}
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={6}
        />
        {/* Progress */}
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke={color} strokeWidth={6}
          strokeDasharray={`${dash} ${circ - dash}`}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dasharray 1s ease" }}
        />
        {/* Value */}
        <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central"
              fill="#f0eff8" fontSize={size * 0.22} fontWeight={800}
              fontFamily="Syne, sans-serif">
          {pct}%
        </text>
      </svg>
      {label && (
        <span style={{ fontSize: "0.68rem", color: "var(--muted)",
                        fontWeight: 700, letterSpacing: "0.08em",
                        textTransform: "uppercase", textAlign: "center" }}>
          {label}
        </span>
      )}
    </div>
  )
}
