import { useEffect, useState } from 'react'
import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export default function History() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const token = localStorage.getItem('token')
    axios.get(`${API_BASE}/api/analyze/history`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(r => setItems(r.data))
      .catch(() => setError('Could not load history. Is the backend running?'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '60px 40px' }}>
      <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.75rem',
        color: 'var(--accent)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>
        // history
      </div>
      <h1 style={{ fontSize: '2.8rem', fontWeight: 800, letterSpacing: '-2px', marginBottom: 32 }}>
        Analysis History
      </h1>

      {loading && <p style={{ color: 'var(--muted)' }}>Loading…</p>}
      {error && <p style={{ color: 'var(--accent)' }}>{error}</p>}

      {!loading && !error && items.length === 0 && (
        <div style={{ textAlign: 'center', color: 'var(--muted)', marginTop: 80 }}>
          <div style={{ fontSize: '3rem', marginBottom: 12 }}>📭</div>
          <p>No analyses yet. Use the Chrome extension to analyze a product.</p>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {items.map((item) => (
          <div key={item._id} className="fade-in" style={{
            background: 'var(--card)', border: '1px solid var(--border)',
            borderRadius: 12, padding: '16px 20px',
            display: 'flex', alignItems: 'center', gap: 16
          }}>
            {/* Tick ya Cross */}
            <div style={{
              fontSize: 26, width: 44, height: 44, flexShrink: 0,
              borderRadius: '50%', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              background: item.trustScore >= 60
                ? 'rgba(0,214,143,0.15)' : 'rgba(255,77,77,0.15)'
            }}>
              {item.trustScore >= 60 ? '✅' : '❌'}
            </div>

            {/* Product info */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontWeight: 700, fontSize: 14, marginBottom: 4,
                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
              }}>
                {item.productName || 'Unknown Product'}
              </div>
              <a href={item.productUrl} target="_blank" rel="noreferrer" style={{
                fontSize: 11, color: 'var(--muted)', textDecoration: 'none',
                whiteSpace: 'nowrap', overflow: 'hidden',
                textOverflow: 'ellipsis', display: 'block', maxWidth: 400
              }}>
                {item.productUrl || '—'}
              </a>
              <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 6 }}>
                <span style={{ color: '#00d68f' }}>✓ {item.genuinePct}% Genuine</span>
                {' · '}
                <span style={{ color: '#ff4d4d' }}>⚠ {item.suspiciousPct}% Suspicious</span>
                {' · '}
                {item.totalReviews} reviews
                {' · '}
                <span style={{
                  background: item.source === 'extension'
                    ? 'rgba(0,214,143,0.1)' : 'rgba(255,184,0,0.1)',
                  color: item.source === 'extension' ? '#00d68f' : '#ffb800',
                  padding: '1px 6px', borderRadius: 4, fontSize: 10
                }}>
                  {item.source || 'extension'}
                </span>
              </div>
            </div>

            {/* Trust Score + Date */}
            <div style={{ textAlign: 'center', flexShrink: 0 }}>
              <div style={{
                fontSize: 26, fontWeight: 900,
                color: item.trustScore >= 70 ? '#00d68f'
                  : item.trustScore >= 40 ? '#ffb800' : '#ff4d4d'
              }}>
                {item.trustScore}
              </div>
              <div style={{ fontSize: 10, color: 'var(--muted)' }}>Trust Score</div>
              <div style={{ fontSize: 10, color: 'var(--muted)', marginTop: 4 }}>
                {new Date(item.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric', month: 'short', year: 'numeric'
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}