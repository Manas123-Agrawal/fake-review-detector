// src/components/ResultCard.jsx
// Displays the full analysis result from the API

const VERDICT_CONFIG = {
  fake:       { emoji: '🚫', label: 'FAKE / MANIPULATED', color: 'var(--accent)',  bg: 'rgba(255,77,77,0.08)',   border: 'rgba(255,77,77,0.25)' },
  real:       { emoji: '✅', label: 'AUTHENTIC',          color: 'var(--safe)',    bg: 'rgba(0,214,143,0.08)',   border: 'rgba(0,214,143,0.25)' },
  suspicious: { emoji: '⚠️', label: 'SUSPICIOUS',         color: 'var(--warn)',    bg: 'rgba(255,184,0,0.08)',   border: 'rgba(255,184,0,0.25)' },
}

const SEVERITY_COLOR = { high: 'var(--accent)', medium: 'var(--warn)', low: 'var(--muted)' }

function ScoreBar({ label, value, color }) {
  const pct = Math.round((value || 0) * 100)
  return (
    <div style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border)', borderRadius: 10, padding: 14 }}>
      <div style={{ fontSize: '0.68rem', color: 'var(--muted)', fontWeight: 700,
                    letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
        {label}
      </div>
      <div style={{ height: 5, background: 'rgba(255,255,255,0.05)', borderRadius: 3, overflow: 'hidden', marginBottom: 6 }}>
        <div style={{ height: '100%', width: `${pct}%`, background: color,
                      borderRadius: 3, transition: 'width 1s ease' }} />
      </div>
      <div style={{ fontSize: '1.2rem', fontWeight: 800, letterSpacing: '-0.5px' }}>{pct}%</div>
    </div>
  )
}

export default function ResultCard({ result }) {
  if (!result) return null
  const cfg = VERDICT_CONFIG[result.verdict] || VERDICT_CONFIG.suspicious
  const { scores, flags, ml_result, llm_result } = result

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Verdict */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 18,
                    borderRadius: 12, background: cfg.bg, border: `1px solid ${cfg.border}` }}>
        <span style={{ fontSize: '2rem' }}>{cfg.emoji}</span>
        <div>
          <div style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.12em',
                        textTransform: 'uppercase', color: cfg.color, marginBottom: 4 }}>
            VERDICT
          </div>
          <div style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.5px' }}>
            {cfg.label}
          </div>
        </div>
        <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
          <div style={{ fontSize: '0.65rem', color: 'var(--muted)', marginBottom: 2 }}>Combined Score</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800, color: cfg.color }}>
            {Math.round((scores?.combined_score || 0) * 100)}%
          </div>
        </div>
      </div>

      {/* Scores */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <ScoreBar label="ML Confidence"    value={scores?.ml_confidence}    color="var(--accent)" />
        <ScoreBar label="LLM Confidence"   value={scores?.llm_confidence}   color="#ff8c42" />
        <ScoreBar label="Sentiment Gap"    value={scores?.sentiment_gap}    color="var(--warn)" />
        <ScoreBar label="Spam Pattern"     value={scores?.spam_pattern_score} color="#a855f7" />
      </div>

      {/* Flags */}
      {flags?.length > 0 && (
        <div>
          <div style={{ fontSize: '0.7rem', color: 'var(--muted)', fontWeight: 700,
                        letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10 }}>
            🚩 Detection Flags ({flags.length})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {flags.map((f, i) => (
              <div key={i} style={{
                display: 'flex', gap: 10, padding: '10px 14px',
                background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)',
                borderRadius: 8, fontSize: '0.82rem',
              }}>
                <span style={{ color: SEVERITY_COLOR[f.severity], fontSize: '0.65rem',
                               fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em',
                               marginTop: 1, flexShrink: 0 }}>
                  [{f.severity}]
                </span>
                <div style={{ color: 'var(--muted)', lineHeight: 1.5 }}>
                  <strong style={{ color: '#f0eff8' }}>{f.category}</strong> — {f.description}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* LLM Reasoning */}
      <div>
        <div style={{ fontSize: '0.7rem', color: 'var(--muted)', fontWeight: 700,
                      letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
          🤖 LLM Reasoning
          <span style={{ marginLeft: 8, fontFamily: 'JetBrains Mono, monospace',
                         background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: 4 }}>
            {llm_result?.model_used}
          </span>
        </div>
        <div style={{
          background: 'rgba(0,0,0,0.25)', border: '1px solid var(--border)',
          borderRadius: 10, padding: 14,
          fontFamily: 'JetBrains Mono, monospace', fontSize: '0.78rem',
          color: 'var(--muted)', lineHeight: 1.7,
          maxHeight: 130, overflowY: 'auto',
        }}>
          {llm_result?.reasoning || '—'}
        </div>
      </div>

      {/* Meta */}
      <div style={{ display: 'flex', justifyContent: 'space-between',
                    fontSize: '0.7rem', color: 'var(--muted)',
                    fontFamily: 'JetBrains Mono, monospace', borderTop: '1px solid var(--border)', paddingTop: 12 }}>
        <span>ID: {result.review_id?.slice(0, 8)}...</span>
        {result.cached && <span style={{ color: 'var(--safe)' }}>⚡ CACHED</span>}
        <span>{new Date(result.analyzed_at).toLocaleTimeString()}</span>
      </div>
    </div>
  )
}
