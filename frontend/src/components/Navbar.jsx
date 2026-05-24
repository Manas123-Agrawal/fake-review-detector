import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const links = [
  { to: '/',          label: 'Home'      },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/history',   label: 'History'   },
]

export default function Navbar() {
  const { pathname } = useLocation()
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav style={{
      borderBottom: '1px solid var(--border)',
      background: 'rgba(10,10,15,0.85)',
      backdropFilter: 'blur(10px)',
      position: 'sticky', top: 0, zIndex: 50,
    }}>
      <div style={{
        maxWidth: 1200, margin: '0 auto', padding: '0 40px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        height: 64,
      }}>

        {/* Logo */}
        <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            fontWeight: 800, fontSize: '1.1rem', letterSpacing: '-0.5px',
          }}>
            <span style={{
              width: 30, height: 30,
              background: 'var(--accent)',
              clipPath: 'polygon(50% 0%,100% 25%,100% 75%,50% 100%,0% 75%,0% 25%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.75rem',
            }}>🔍</span>
            ReviewGuard
            <span style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '0.6rem', letterSpacing: '0.05em',
              background: 'rgba(255,77,77,0.15)', color: 'var(--accent)',
              padding: '2px 7px', borderRadius: 4,
              border: '1px solid rgba(255,77,77,0.3)',
            }}>v2.1</span>
          </div>
        </Link>

        {/* Nav Links — only show protected links if logged in */}
        <ul style={{ display: 'flex', gap: 28, listStyle: 'none', margin: 0, padding: 0 }}>
          {links.map(l => {
            if ((l.to === '/dashboard' || l.to === '/history') && !user) return null
            return (
              <li key={l.to}>
                <Link to={l.to} style={{
                  textDecoration: 'none',
                  fontSize: '0.85rem', fontWeight: 600,
                  letterSpacing: '0.02em',
                  color: pathname === l.to ? '#f0eff8' : 'var(--muted)',
                  transition: 'color 0.2s',
                }}>{l.label}</Link>
              </li>
            )
          })}
        </ul>

        {/* Right side — login/register OR user info */}
        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 30, height: 30, borderRadius: '50%',
                background: 'rgba(255,77,77,0.15)',
                border: '1px solid rgba(255,77,77,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent)',
              }}>
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <span style={{ fontSize: '0.85rem', color: '#f0eff8', fontWeight: 600 }}>
                {user.name}
              </span>
            </div>
            <button onClick={handleLogout} style={{
              background: 'none',
              border: '1px solid var(--border)',
              borderRadius: 7, padding: '6px 14px',
              color: 'var(--muted)', fontSize: '0.8rem',
              fontWeight: 600, cursor: 'pointer',
              transition: 'all 0.2s',
            }}
              onMouseEnter={e => { e.target.style.borderColor = 'var(--accent)'; e.target.style.color = 'var(--accent)' }}
              onMouseLeave={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.color = 'var(--muted)' }}
            >
              Logout
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 10 }}>
            <Link to="/login" style={{
              border: '1px solid var(--border)',
              color: 'var(--muted)', padding: '7px 18px',
              borderRadius: 7, fontSize: '0.85rem',
              fontWeight: 600, textDecoration: 'none',
            }}>Sign In</Link>
            <Link to="/register" style={{
              background: 'var(--accent)', color: '#fff',
              padding: '7px 18px', borderRadius: 7,
              fontSize: '0.85rem', fontWeight: 700,
              textDecoration: 'none',
            }}>Get Started →</Link>
          </div>
        )}

      </div>
    </nav>
  )
}
