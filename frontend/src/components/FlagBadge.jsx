// src/components/FlagBadge.jsx
// Compact badge showing a single detection flag with severity color

const SEVERITY = {
  high:   { bg: "rgba(255,77,77,0.12)",   color: "#ff4d4d",  border: "rgba(255,77,77,0.3)"   },
  medium: { bg: "rgba(255,184,0,0.12)",  color: "#ffb800",  border: "rgba(255,184,0,0.3)"   },
  low:    { bg: "rgba(122,122,154,0.1)", color: "#7a7a9a",  border: "rgba(122,122,154,0.2)" },
}

export default function FlagBadge({ category, description, severity = "low" }) {
  const s = SEVERITY[severity] || SEVERITY.low
  return (
    <div style={{
      display: "flex", alignItems: "flex-start", gap: 10,
      padding: "10px 14px", borderRadius: 8, marginBottom: 8,
      background: s.bg, border: `1px solid ${s.border}`,
    }}>
      <span style={{
        fontSize: "0.6rem", fontWeight: 800, letterSpacing: "0.1em",
        textTransform: "uppercase", color: s.color,
        border: `1px solid ${s.border}`, padding: "2px 6px",
        borderRadius: 4, whiteSpace: "nowrap", marginTop: 1, flexShrink: 0,
      }}>
        {severity}
      </span>
      <div style={{ fontSize: "0.82rem", lineHeight: 1.5 }}>
        <strong style={{ color: "#f0eff8" }}>{category}</strong>
        {description && (
          <span style={{ color: "var(--muted)" }}> — {description}</span>
        )}
      </div>
    </div>
  )
}
