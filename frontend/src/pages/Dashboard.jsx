import { useEffect, useState } from 'react'
import { Bar, Doughnut } from 'react-chartjs-2'
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  ArcElement, PointElement, LineElement, Tooltip, Legend, Filler
} from 'chart.js'
import axios from 'axios'

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, PointElement, LineElement, Tooltip, Legend, Filler)

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const cardStyle = {
  background: 'var(--card)', border: '1px solid var(--border)',
  borderRadius: 16, padding: 24,
}

export default function Dashboard() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    axios.get(`${API_BASE}/api/analyze/history`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(r => setItems(r.data))
      .catch(() => setItems([]))
      .finally(() => setLoading(false))
  }, [])

  // Calculate real stats from history
  const total = items.length
  const genuine = items.filter(i => i.trustScore >= 70).length
  const suspicious = items.filter(i => i.trustScore >= 40 && i.trustScore < 70).length
  const fake = items.filter(i => i.trustScore < 40).length
  const avgTrust = total > 0
    ? Math.round(items.reduce((sum, i) => sum + i.trustScore, 0) / total)
    : 0

  const doughnutData = {
    labels: ['Trustworthy', 'Suspicious', 'Likely Fake'],
    datasets: [{
      data: [genuine, suspicious, fake],
      backgroundColor: [
        'rgba(0,214,143,0.8)',
        'rgba(255,184,0,0.8)',
        'rgba(255,77,77,0.8)',
      ],
      borderColor: ['#00d68f', '#ffb800', '#ff4d4d'],
      borderWidth: 2,
    }],
  }

  // Trust score distribution bar chart — real data
  const ranges = ['0-20', '21-40', '41-60', '61-80', '81-100']
  const rangeCounts = [
    items.filter(i => i.trustScore <= 20).length,
    items.filter(i => i.trustScore > 20 && i.trustScore <= 40).length,
    items.filter(i => i.trustScore > 40 && i.trustScore <= 60).length,
    items.filter(i => i.trustScore > 60 && i.trustScore <= 80).length,
    items.filter(i => i.trustScore > 80).length,
  ]

  const barData = {
    labels: ranges,
    datasets: [{
      label: 'Products',
      data: rangeCounts,
      backgroundColor: [
        'rgba(255,77,77,0.8)',
        'rgba(255,77,77,0.5)',
        'rgba(255,184,0,0.7)',
        'rgba(0,214,143,0.5)',
        'rgba(0,214,143,0.8)',
      ],
      borderRadius: 6,
    }],
  }

  const chartOptions = {
    plugins: { legend: { display: false } },
    scales: {
      x: { ticks: { color: '#7a7a9a' }, grid: { color: 'rgba(255,255,255,0.04)' } },
      y: {
        ticks: { color: '#7a7a9a', stepSize: 1 },
        grid: { color: 'rgba(255,255,255,0.04)' },
        beginAtZero: true,
      },
    },
  }

  if (loading) return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '60px 40px', color: 'var(--muted)' }}>
      Loading dashboard...
    </div>
  )

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '60px 40px' }}>
      <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.75rem',
        color: 'var(--accent)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>
        // dashboard
      </div>
      <h1 style={{ fontSize: '2.8rem', fontWeight: 800, letterSpacing: '-2px', marginBottom: 32 }}>
        Analytics Overview
      </h1>

      {/* Stat tiles — real numbers from history */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
        {[
          { label: 'Total Analyzed',  value: total,       color: '#f0eff8'       },
          { label: 'Likely Fake',     value: fake,        color: 'var(--accent)' },
          { label: 'Trustworthy',     value: genuine,     color: 'var(--safe)'   },
          { label: 'Avg Trust Score', value: `${avgTrust}/100`, color: 'var(--warn)' },
        ].map(t => (
          <div key={t.label} style={{ ...cardStyle, textAlign: 'center' }}>
            <div style={{ fontSize: '2.4rem', fontWeight: 800, color: t.color, letterSpacing: '-1px' }}>
              {t.value}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4,
              fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {t.label}
            </div>
          </div>
        ))}
      </div>

      {total === 0 ? (
        <div style={{ textAlign: 'center', color: 'var(--muted)', marginTop: 60 }}>
          <div style={{ fontSize: '3rem', marginBottom: 12 }}>📊</div>
          <p>No data yet. Use the Chrome extension to analyze products.</p>
        </div>
      ) : (
        <>
          {/* Charts row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 24, marginBottom: 24 }}>
            <div style={cardStyle}>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>Verdict Distribution</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: 16 }}>
                Based on {total} analyzed products
              </div>
              <Doughnut data={doughnutData} options={{
                plugins: {
                  legend: {
                    position: 'bottom',
                    labels: { color: '#7a7a9a', padding: 14, font: { family: 'Syne' } }
                  }
                },
                cutout: '60%'
              }} />
            </div>

            <div style={cardStyle}>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>Trust Score Distribution</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: 16 }}>
                How many products fall in each trust range
              </div>
              <Bar data={barData} options={chartOptions} />
            </div>
          </div>

          {/* Recent 5 from history */}
          <div style={cardStyle}>
            <div style={{ fontWeight: 700, marginBottom: 4 }}>Recent Analyses</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: 16 }}>
              Last {Math.min(5, total)} products you analyzed
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {items.slice(0, 5).map(item => (
                <div key={item._id} style={{
                  display: 'flex', alignItems: 'center', gap: 14,
                  padding: '10px 14px', background: 'var(--surface)',
                  borderRadius: 8, border: '1px solid var(--border)'
                }}>
                  <span style={{ fontSize: 20 }}>
                    {item.trustScore >= 70 ? '✅' : item.trustScore >= 40 ? '⚠️' : '❌'}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600,
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.productName || 'Unknown Product'}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                      {item.genuinePct}% genuine · {item.suspiciousPct}% suspicious · {item.totalReviews} reviews
                    </div>
                  </div>
                  <div style={{
                    fontSize: 18, fontWeight: 900,
                    color: item.trustScore >= 70 ? '#00d68f'
                      : item.trustScore >= 40 ? '#ffb800' : '#ff4d4d'
                  }}>
                    {item.trustScore}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}