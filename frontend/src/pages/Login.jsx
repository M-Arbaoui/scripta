import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { api } from '../api'

const s = {
  page:  { minHeight:'100vh', background:'var(--paper)', display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem' },
  box:   { width:'100%', maxWidth:360 },
  logo:  { fontFamily:'var(--serif)', fontSize:'1.75rem', color:'var(--ink)', textAlign:'center', display:'block', marginBottom:'2rem' },
  card:  { background:'white', border:'1px solid var(--border)', borderRadius:10, padding:'2rem' },
  h1:    { fontFamily:'var(--serif)', fontSize:'1.2rem', color:'var(--ink)', marginBottom:'1.5rem' },
  label: { display:'block', fontSize:'0.72rem', color:'var(--ink-faint)', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:5 },
  input: { width:'100%', padding:'8px 12px', border:'1px solid var(--border)', borderRadius:6, fontSize:'0.875rem', color:'var(--ink)', outline:'none', background:'white', marginBottom:'1rem' },
  err:   { fontSize:'0.85rem', color:'#c0392b', marginBottom:'1rem' },
  btn:   { width:'100%', padding:'10px', background:'var(--accent)', color:'white', border:'none', borderRadius:6, fontSize:'0.875rem', fontWeight:500, cursor:'pointer' },
  back:  { textAlign:'center', marginTop:'1.5rem', fontSize:'0.8rem', color:'var(--ink-faint)' },
}

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const nav = useNavigate()

  async function submit(e) {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      await api.login(email, password)
      nav('/admin')
    } catch (err) {
      setError(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={s.page}>
      <div style={s.box}>
        <Link to="/" style={s.logo}>Scripta</Link>
        <div style={s.card}>
          <h1 style={s.h1}>Admin login</h1>
          <form onSubmit={submit}>
            <label style={s.label}>Email</label>
            <input style={s.input} type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="email" placeholder="admin@example.com" />
            <label style={s.label}>Password</label>
            <input style={s.input} type="password" value={password} onChange={e=>setPassword(e.target.value)} required autoComplete="current-password" />
            {error && <p style={s.err}>{error}</p>}
            <button style={s.btn} type="submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
          </form>
        </div>
        <p style={s.back}><Link to="/" style={{ color:'var(--ink-faint)' }}>← Back to library</Link></p>
      </div>
    </div>
  )
}
