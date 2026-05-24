import { useState } from 'react'
import ResultCard from '../components/ResultCard'
import { useAnalyze, useScrape } from '../hooks/useAnalyze'

const PLATFORMS = ['amazon', 'yelp', 'google', 'tripadvisor', 'trustpilot', 'other']
const RATINGS   = [5, 4, 3, 2, 1]

const s = {
  page:     { maxWidth: 1200, margin: '0 auto', padding: '60px 40px' },
  grid:     { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28, marginTop: 40 },
  panel:    { background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'hidden' },
  header:   { padding: '16px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.02)' },
  body:     { padding: 26 },
  label:    { fontSize: '0.7rem', color: 'var(--muted)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', display: 'block', marginBottom: 6 },
  input:    { width: '100%', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border)', borderRadius: 8, color: '#f0eff8', fontFamily: 'Syne, sans-serif', fontSize: '0.85rem', padding: '10px 14px', outline: 'none' },
  textarea: { width: '100%', minHeight: 180, background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border)', borderRadius: 10, color: '#f0eff8', fontFamily: 'JetBrains Mono, monospace', fontSize: '0.82rem', padding: 14, resize: 'vertical', outline: 'none', lineHeight: 1.6 },
  row2:     { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 14 },
  btn:      { width: '100%', marginTop: 18, background: 'var(--accent)', color: '#fff', padding: 14, borderRadius: 10, fontSize: '0.95rem', fontWeight: 700, border: 'none', cursor: 'pointer', fontFamily: 'Syne, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, boxShadow: '0 0 30px rgba(255,77,77,0.2)' },
  empty:    { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 400, gap: 12, color: 'var(--muted)', textAlign: 'center' },
}

const VERDICT_COLOR = {
  fake:       { color: '#ff4d4d', bg: 'rgba(255,77,77,0.12)',  border: 'rgba(255,77,77,0.3)'  },
  real:       { color: '#00d68f', bg: 'rgba(0,214,143,0.12)', border: 'rgba(0,214,143,0.3)'  },
  suspicious: { color: '#ffb800', bg: 'rgba(255,184,0,0.12)', border: 'rgba(255,184,0,0.3)'  },
}

function PanelDots() {
  return <>
    <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#ff5f57' }} />
    <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#ffbd2e' }} />
    <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#28c840' }} />
  </>
}

// ── Scrape Summary UI ─────────────────────────────────────────────────────────
function ScrapeSummary({ data }) {
  const [expanded, setExpanded] = useState(null)
  const { summary, results } = data

  const overallColor =
    summary.overall_verdict === 'Mostly Fake'      ? '#ff4d4d' :
    summary.overall_verdict === 'Mostly Authentic' ? '#00d68f' : '#ffb800'

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      {/* Overall verdict banner */}
      <div style={{ padding: 20, borderRadius: 12, background: 'rgba(255,255,255,0.03)', border: `1px solid ${overallColor}44`, textAlign: 'center' }}>
        <div style={{ fontSize: '0.65rem', color: 'var(--muted)', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 6 }}>Overall Verdict</div>
        <div style={{ fontSize: '1.6rem', fontWeight: 800, color: overallColor, letterSpacing: '-0.5px' }}>{summary.overall_verdict}</div>
        <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>
          {summary.platform?.toUpperCase()} · {summary.total_reviews} reviews analysed
        </div>
      </div>

      {/* Percent bars */}
      {[
        { label: 'Fake',       pct: summary.fake_percent,       count: summary.fake_count,       color: '#ff4d4d' },
        { label: 'Authentic',  pct: summary.real_percent,       count: summary.real_count,       color: '#00d68f' },
        { label: 'Suspicious', pct: summary.suspicious_percent, count: summary.suspicious_count, color: '#ffb800' },
      ].map(({ label, pct, count, color }) => (
        <div key={label} style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border)', borderRadius: 10, padding: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color }}>{label}</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{count} reviews</span>
          </div>
          <div style={{ height: 6, background: 'rgba(255,255,255,0.05)', borderRadius: 3, overflow: 'hidden', marginBottom: 4 }}>
            <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 3, transition: 'width 1s ease' }} />
          </div>
          <div style={{ fontSize: '1.3rem', fontWeight: 800, color }}>{pct}%</div>
        </div>
      ))}

      {/* Individual reviews */}
      <div style={{ fontSize: '0.7rem', color: 'var(--muted)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginTop: 8 }}>
        📋 Individual Reviews ({results.length})
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 420, overflowY: 'auto' }}>
        {results.map((r, i) => {
          const vc = VERDICT_COLOR[r.verdict] || VERDICT_COLOR.suspicious
          const isOpen = expanded === i
          return (
            <div key={i} style={{ background: 'rgba(255,255,255,0.02)', border: `1px solid ${vc.border}`, borderRadius: 10, overflow: 'hidden' }}>
              {/* Row header */}
              <div
                onClick={() => setExpanded(isOpen ? null : i)}
                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', cursor: 'pointer' }}
              >
                <span style={{ fontSize: '0.6rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: vc.color, background: vc.bg, border: `1px solid ${vc.border}`, padding: '2px 7px', borderRadius: 4, flexShrink: 0 }}>
                  {r.verdict}
                </span>
                <span style={{ fontSize: '0.8rem', color: '#f0eff8', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {r.review_text}
                </span>
                <span style={{ fontSize: '0.85rem', fontWeight: 800, color: vc.color, flexShrink: 0 }}>
                  {Math.round((r.scores?.combined_score || 0) * 100)}%
                </span>
                <span style={{ color: 'var(--muted)', fontSize: '0.7rem' }}>{isOpen ? '▲' : '▼'}</span>
              </div>
              {/* Expanded detail */}
              {isOpen && (
                <div style={{ padding: '0 14px 14px', borderTop: '1px solid var(--border)' }}>
                  <ResultCard result={r} />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── Main Detector Page ────────────────────────────────────────────────────────
export default function Detector() {
  const [text, setText]         = useState('')
  const [platform, setPlatform] = useState('amazon')
  const [rating, setRating]     = useState('')
  const [acctAge, setAcctAge]   = useState('')
  const [totalRev, setTotalRev] = useState('')
  const [url, setUrl]           = useState('')
  const [scrapeData, setScrapeData] = useState(null)

  const { result, loading, error, analyze } = useAnalyze()
  const { loading: scraping, error: scrapeErr, scrape } = useScrape()

  const handleAnalyze = () => {
    if (!text.trim()) return
    setScrapeData(null)
    analyze({ review_text: text, platform, rating: rating ? parseInt(rating) : null,
              reviewer_account_age_days: acctAge ? parseInt(acctAge) : null,
              reviewer_total_reviews: totalRev ? parseInt(totalRev) : null })
  }

  const handleScrape = async () => {
    if (!url.trim()) return
    const data = await scrape({ url, platform })
    if (data) setScrapeData(data)
  }

  const rightPanelContent = () => {
    if (scraping) return (
      <div style={s.empty}>
        <span className="spinner" style={{ width: 36, height: 36, borderWidth: 3 }} />
        <p style={{ fontSize: '0.85rem', marginTop: 8 }}>Scraping & analysing reviews…</p>
      </div>
    )
    if (scrapeData) return <ScrapeSummary data={scrapeData} />
    if (!result && !loading) return (
      <div style={s.empty}>
        <span style={{ fontSize: '3rem', opacity: 0.25 }}>🔍</span>
        <strong>No review analyzed yet</strong>
        <p style={{ fontSize: '0.82rem', maxWidth: 200, lineHeight: 1.6 }}>
          Paste a review or enter a URL to analyse
        </p>
      </div>
    )
    if (loading) return (
      <div style={s.empty}>
        <span className="spinner" style={{ width: 36, height: 36, borderWidth: 3 }} />
        <p style={{ fontSize: '0.85rem', marginTop: 8 }}>Running dual-layer analysis…</p>
      </div>
    )
    return <ResultCard result={result} />
  }

  return (
    <div style={s.page}>
      <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.75rem', color: 'var(--accent)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>
        // detector
      </div>
      <h1 style={{ fontSize: '2.8rem', fontWeight: 800, letterSpacing: '-2px', marginBottom: 8 }}>Analyze a Review</h1>
      <p style={{ color: 'var(--muted)', fontSize: '0.95rem' }}>Paste review text or enter a URL to bulk-analyse all reviews on the page.</p>

      <div style={s.grid}>
        {/* ── Input Panel ── */}
        <div style={s.panel}>
          <div style={s.header}>
            <PanelDots />
            <span style={{ marginLeft: 8, fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Review Input</span>
          </div>
          <div style={s.body}>

            {/* URL scrape */}
            <label style={s.label}>Scrape from URL</label>
            <div style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
              <input style={{ ...s.input, flex: 1 }} value={url} onChange={e => setUrl(e.target.value)}
                     placeholder="https://trustpilot.com/review/..." />
              <button onClick={handleScrape} disabled={scraping || !url.trim()}
                style={{ background: 'rgba(255,77,77,0.15)', color: 'var(--accent)', border: '1px solid rgba(255,77,77,0.3)', borderRadius: 8, padding: '10px 16px', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', fontFamily: 'Syne, sans-serif', opacity: (!url.trim() || scraping) ? 0.5 : 1 }}>
                {scraping ? '...' : 'Scrape →'}
              </button>
            </div>
            <p style={{ fontSize: '0.68rem', color: 'var(--muted)', marginBottom: 12 }}>
              ✅ Works best with: Trustpilot, Yelp, blog/review sites &nbsp;|&nbsp; ❌ Amazon/Flipkart may block
            </p>
            {scrapeErr && <p style={{ color: 'var(--accent)', fontSize: '0.75rem', marginBottom: 8 }}>{scrapeErr}</p>}

            <div style={{ textAlign: 'center', color: 'var(--muted)', fontSize: '0.72rem', position: 'relative', margin: '12px 0' }}>
              <span style={{ background: 'var(--card)', padding: '0 10px', position: 'relative', zIndex: 1 }}>or paste manually</span>
              <div style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 1, background: 'var(--border)', zIndex: 0 }} />
            </div>

            <textarea style={s.textarea} value={text} onChange={e => setText(e.target.value)}
              placeholder={`Paste review text here...\n\nE.g. "This product is AMAZING!!! LOVE LOVE LOVE it!! Buy NOW!!!"`} />

            <div style={s.row2}>
              <div>
                <label style={s.label}>Platform</label>
                <select style={s.input} value={platform} onChange={e => setPlatform(e.target.value)}>
                  {PLATFORMS.map(p => <option key={p} value={p} style={{ background: '#1a1a26' }}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
                </select>
              </div>
              <div>
                <label style={s.label}>Rating Given</label>
                <select style={s.input} value={rating} onChange={e => setRating(e.target.value)}>
                  <option value="">Unknown</option>
                  {RATINGS.map(r => <option key={r} value={r} style={{ background: '#1a1a26' }}>{'⭐'.repeat(r)} ({r} star{r > 1 ? 's' : ''})</option>)}
                </select>
              </div>
              <div>
                <label style={s.label}>Account Age (days)</label>
                <input style={s.input} type="number" min={0} value={acctAge} onChange={e => setAcctAge(e.target.value)} placeholder="e.g. 7" />
              </div>
              <div>
                <label style={s.label}>Reviewer # Reviews</label>
                <input style={s.input} type="number" min={0} value={totalRev} onChange={e => setTotalRev(e.target.value)} placeholder="e.g. 1" />
              </div>
            </div>

            <button style={s.btn} onClick={handleAnalyze} disabled={loading || !text.trim()}>
              {loading ? <><span className="spinner" /> Analyzing...</> : '🔍 Analyze Review'}
            </button>
            {error && <p style={{ color: 'var(--accent)', fontSize: '0.8rem', marginTop: 12, textAlign: 'center' }}>{error}</p>}
          </div>
        </div>

        {/* ── Results Panel ── */}
        <div style={{ ...s.panel, overflowY: 'auto', maxHeight: '85vh' }}>
          <div style={s.header}>
            <PanelDots />
            <span style={{ marginLeft: 8, fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              {scrapeData ? `Scrape Results (${scrapeData.results?.length || 0} reviews)` : 'Analysis Results'}
            </span>
          </div>
          <div style={s.body}>{rightPanelContent()}</div>
        </div>
      </div>
    </div>
  )
}
