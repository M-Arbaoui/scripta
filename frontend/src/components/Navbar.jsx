import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { SearchIcon, SunIcon, MoonIcon, BookIcon, CompassIcon } from './Icons'

export default function Navbar() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const [q, setQ] = useState('')
  const [mobileSearch, setMobileSearch] = useState(false)
  const nav = useNavigate()
  const loc = useLocation()
  const timer = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setQ(params.get('q') || '')
  }, [loc.search])

  function toggleTheme() {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle('dark', next)
    localStorage.setItem('scripta_theme', next ? 'dark' : 'light')
  }

  function handleSearch(val) {
    setQ(val)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      const isDiscover = loc.pathname === '/discover'
      if (val.trim()) {
        nav(`${isDiscover ? '/discover' : '/'}?q=${encodeURIComponent(val.trim())}`)
      } else {
        nav(isDiscover ? '/discover' : '/')
      }
    }, 320)
  }

  function handleKey(e) {
    if (e.key === 'Escape') { setQ(''); nav(loc.pathname) }
  }

  const isActive = (path) => loc.pathname === path || loc.pathname.startsWith(path + '/')

  return (
    <header style={{
      position:'sticky', top:0, zIndex:50,
      background:'var(--paper)', borderBottom:'1px solid var(--border)',
      backdropFilter:'blur(12px)',
    }}>
      <div style={{ maxWidth:1100, margin:'0 auto', padding:'0 1.25rem', height:56, display:'flex', alignItems:'center', gap:12 }}>
        {/* Logo */}
        <Link to="/" style={{ fontFamily:'var(--serif)', fontSize:'1.2rem', color:'var(--ink)', fontWeight:500, flexShrink:0, marginRight:4 }}>
          Scripta
        </Link>

        {/* Nav links */}
        <nav style={{ display:'flex', gap:2, marginRight:'auto' }}>
          {[
            { to:'/', label:'Library', Icon: BookIcon },
            { to:'/discover', label:'Discover', Icon: CompassIcon },
          ].map(({ to, label, Icon }) => (
            <Link key={to} to={to} style={{
              display:'flex', alignItems:'center', gap:6,
              padding:'5px 10px', borderRadius:'var(--radius-md)',
              fontSize:'0.85rem', fontWeight: isActive(to) ? 500 : 400,
              color: isActive(to) ? 'var(--accent)' : 'var(--ink-soft)',
              background: isActive(to) ? 'var(--accent-light)' : 'transparent',
              transition:'all 0.15s',
            }}>
              <Icon size={14} color={isActive(to) ? 'var(--accent)' : 'currentColor'} />
              {label}
            </Link>
          ))}
        </nav>

        {/* Search */}
        <div style={{ position:'relative', width:220 }}>
          <span style={{ position:'absolute', left:9, top:'50%', transform:'translateY(-50%)', color:'var(--ink-faint)', pointerEvents:'none' }}>
            <SearchIcon size={13} />
          </span>
          <input
            ref={inputRef}
            type="search"
            value={q}
            onChange={e => handleSearch(e.target.value)}
            onKeyDown={handleKey}
            placeholder={loc.pathname === '/discover' ? 'Search all books…' : 'Search library…'}
            style={{
              width:'100%', padding:'7px 10px 7px 30px',
              fontSize:'0.83rem', border:'1px solid var(--border)',
              borderRadius:'var(--radius-lg)', background:'var(--paper-warm)',
              color:'var(--ink)', outline:'none', transition:'border-color 0.15s',
            }}
            onFocus={e => e.target.style.borderColor = 'var(--accent)'}
            onBlur={e => e.target.style.borderColor = 'var(--border)'}
          />
        </div>

        {/* Theme toggle */}
        <button onClick={toggleTheme} style={{
          padding:7, borderRadius:'var(--radius-md)', background:'none', border:'none',
          color:'var(--ink-faint)', cursor:'pointer', display:'flex', alignItems:'center',
          transition:'color 0.15s',
        }}>
          {dark ? <SunIcon size={16} /> : <MoonIcon size={16} />}
        </button>
      </div>
    </header>
  )
}
