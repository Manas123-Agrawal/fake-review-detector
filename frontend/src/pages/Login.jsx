import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handle = async () => {
    setError(''); setLoading(true);
    try {
      const { data } = await axios.post('/api/auth/login', form);
      login(data.token, data.user);
      navigate('/dashboard');
    } catch (e) {
      setError(e.response?.data?.error || 'Login failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <div style={{ background:'var(--card)', border:'1px solid var(--border)', borderRadius:16, padding:40, width:380 }}>
        <h1 style={{ fontFamily:'Syne', fontWeight:800, fontSize:22, marginBottom:4 }}>
          Review<span style={{ color:'var(--accent)' }}>Guard</span>
        </h1>
        <p style={{ color:'var(--muted)', fontSize:13, marginBottom:28 }}>Sign in to your account</p>

        {error && <div style={{ background:'#ff4d4d20', color:'#ff4d4d', padding:'10px 14px', borderRadius:8, fontSize:13, marginBottom:16 }}>{error}</div>}

        {['email','password'].map(field => (
          <div key={field} style={{ marginBottom:14 }}>
            <label style={{ fontSize:11, color:'var(--muted)', textTransform:'uppercase', letterSpacing:1 }}>{field}</label>
            <input
              type={field === 'password' ? 'password' : 'email'}
              value={form[field]}
              onChange={e => setForm(p => ({ ...p, [field]: e.target.value }))}
              onKeyDown={e => e.key === 'Enter' && handle()}
              style={{ width:'100%', marginTop:6, padding:'10px 14px', background:'var(--surface)', border:'1px solid var(--border)', borderRadius:8, color:'#f0eff8', fontSize:14, outline:'none' }}
            />
          </div>
        ))}

        <button onClick={handle} disabled={loading}
          style={{ width:'100%', marginTop:8, padding:'12px', background:'var(--accent)', border:'none', borderRadius:8, color:'white', fontWeight:700, fontSize:14, cursor:'pointer', opacity: loading ? 0.6 : 1 }}>
          {loading ? 'Signing in...' : 'Sign In →'}
        </button>

        <p style={{ textAlign:'center', marginTop:20, fontSize:13, color:'var(--muted)' }}>
          No account? <Link to="/register" style={{ color:'var(--accent)' }}>Register</Link>
        </p>
      </div>
    </div>
  );
}