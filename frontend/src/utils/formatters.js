// src/utils/formatters.js
// Shared formatting helpers used across pages

export function formatScore(value) {
  return `${Math.round((value || 0) * 100)}%`
}

export function formatDate(isoString) {
  if (!isoString) return "—"
  return new Date(isoString).toLocaleString(undefined, {
    year: "numeric", month: "short", day: "numeric",
    hour: "2-digit", minute: "2-digit",
  })
}

export function verdictConfig(verdict) {
  const map = {
    fake:       { emoji: "🚫", label: "FAKE / MANIPULATED", color: "var(--accent)", bg: "rgba(255,77,77,0.08)",  border: "rgba(255,77,77,0.25)"  },
    real:       { emoji: "✅", label: "AUTHENTIC",          color: "var(--safe)",   bg: "rgba(0,214,143,0.08)", border: "rgba(0,214,143,0.25)" },
    suspicious: { emoji: "⚠️", label: "SUSPICIOUS",         color: "var(--warn)",   bg: "rgba(255,184,0,0.08)", border: "rgba(255,184,0,0.25)" },
  }
  return map[verdict] || map.suspicious
}

export function truncate(str, n = 120) {
  return str && str.length > n ? str.slice(0, n) + "…" : str
}

export function platformLabel(p) {
  return p ? p.charAt(0).toUpperCase() + p.slice(1) : "Unknown"
}
