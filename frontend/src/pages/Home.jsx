import { Link } from 'react-router-dom'

const features = [
  { icon: '🤖', name: 'TF-IDF + Logistic Regression', desc: 'ML model trained on labeled reviews. Detects linguistic patterns, repetition, and exclamation abuse.', stack: ['Python', 'scikit-learn', 'TF-IDF'] },
  { icon: '🧠', name: 'Gemini AI Reasoning',          desc: 'Google Gemini analyzes context and tone, providing human-readable explanations for detected patterns.', stack: ['Gemini 1.5 Flash'] },
  { icon: '🔍', name: 'Pattern Detection',            desc: 'Detects generic phrases, sentiment imbalance, spam punctuation, and short vague reviews automatically.', stack: ['Flask', 'BeautifulSoup4'] },
  { icon: '⚡', name: 'Express REST API',             desc: 'Node.js + Express backend with JWT auth, rate limiting, and MongoDB persistence for all analyses.',      stack: ['Node.js', 'Express', 'JWT'] },
  { icon: '💾', name: 'MongoDB History',              desc: 'Every analysis saved to your account. Full audit trail, trust scores, and detected reasons stored.',      stack: ['MongoDB', 'Mongoose'] },
  { icon: '📊', name: 'Visual Dashboard',             desc: 'Chart.js dashboards showing fake review distribution, pattern scores, and confidence breakdowns.',        stack: ['React', 'Chart.js', 'Vite'] },
]

export default function Home() {
  return (
    <div>
      {/* Hero */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '100px 40px 80px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8,
                      fontFamily: 'JetBrains Mono, monospace', fontSize: '0.72rem',
                      color: 'var(--accent)', letterSpacing: '0.1em',
                      border: '1px solid rgba(255,77,77,0.3)', padding: '5px 14px',
                      borderRadius: 20, background: 'rgba(255,77,77,0.06)', marginBottom: 32 }}>
          <span className="pulse" style={{ display: 'inline-block', width: 6, height: 6,
                                           borderRadius: '50%', background: 'var(--accent)' }} />
          AI-Powered · Dual-Layer Detection · 85%+ Accuracy
        </div>

        <h1 style={{ fontSize: 'clamp(3rem,6vw,5.5rem)', fontWeight: 800,
                     lineHeight: 1.0, letterSpacing: '-2px', marginBottom: 24 }}>
          Stop Buying Based<br />on <em style={{ fontStyle: 'normal', color: 'var(--accent)',
            fontFamily: 'Instrument Serif, serif' }}>Fake</em> Reviews.
        </h1>

        <p style={{ fontSize: '1.1rem', color: 'var(--muted)', maxWidth: 560,
                    lineHeight: 1.7, marginBottom: 40 }}>
          ReviewGuard uses a dual-layer approach — XGBoost ML for pattern detection
          combined with GPT-4/Gemini reasoning — to expose bot-generated, incentivized,
          and copy-pasted reviews before you make a purchase.
        </p>

        <div style={{ display: 'flex', gap: 14 }}>
          <Link to="/register" style={{
  background: 'var(--accent)', color: '#fff', padding: '14px 32px',
  borderRadius: 8, fontSize: '0.95rem', fontWeight: 700, textDecoration: 'none',
  boxShadow: '0 0 30px rgba(255,77,77,0.3)',
}}>Get Started Free →</Link>
<Link to="/dashboard" style={{
  background: 'transparent', color: 'var(--muted)', padding: '14px 24px',
  borderRadius: 8, fontSize: '0.9rem', fontWeight: 600, textDecoration: 'none',
}}>View Dashboard</Link>
        </div>
      </div>

      {/* Stats bar */}
      <div style={{ borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)',
                    display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)' }}>
        {[
          { num: '42B', unit: '$', label: 'Lost annually to fake reviews' },
          { num: '85',  unit: '%', label: 'ML detection accuracy'         },
          { num: '2',   unit: 'x', label: 'AI verification layers'        },
          { num: '<1',  unit: 's', label: 'Average analysis time'         },
        ].map((s, i) => (
          <div key={i} style={{ padding: '32px 40px', borderRight: i < 3 ? '1px solid var(--border)' : 'none' }}>
            <div style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-2px', lineHeight: 1 }}>
              {s.num}<span style={{ color: 'var(--accent)' }}>{s.unit}</span>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4,
                          fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {/* Features */}
      <div style={{ maxWidth: 1200, margin: '80px auto', padding: '0 40px' }}>
        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.75rem',
                      color: 'var(--accent)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 14 }}>
          // core capabilities
        </div>
        <h2 style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-1.5px', marginBottom: 40 }}>
          Everything you need to{' '}
          <em style={{ fontStyle: 'normal', fontFamily: 'Instrument Serif, serif' }}>expose inauthenticity.</em>
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
          {features.map(f => (
            <div key={f.name} style={{
              background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 14, padding: 26,
              transition: 'border-color 0.2s, transform 0.2s',
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(255,77,77,0.4)'; e.currentTarget.style.transform = 'translateY(-3px)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none' }}
            >
              <div style={{ width: 44, height: 44, borderRadius: 10, background: 'rgba(255,77,77,0.1)',
                            border: '1px solid rgba(255,77,77,0.2)', display: 'flex',
                            alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', marginBottom: 14 }}>
                {f.icon}
              </div>
              <div style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 8 }}>{f.name}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--muted)', lineHeight: 1.6, marginBottom: 14 }}>{f.desc}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {f.stack.map(t => (
                  <span key={t} style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.62rem',
                                          background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)',
                                          color: 'var(--muted)', padding: '3px 8px', borderRadius: 4 }}>
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
