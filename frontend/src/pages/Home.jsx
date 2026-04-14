import { useState, useEffect, useCallback, useRef } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import BookCover from '../components/BookCover'
import { GridIcon, ListIcon, SpinnerIcon, CompassIcon, ChevronRight } from '../components/Icons'
import { api } from '../api'

function BookCard({ book, view }) {
  if (view === 'list') return (
    <Link to={`/books/${book.id}`} style={{ display:'flex', gap:12, padding:'12px 0', borderBottom:'1px solid var(--border)', textDecoration:'none', color:'inherit' }}>
      <BookCover book={book} width={52} height={76} />
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ display:'flex', alignItems:'baseline', gap:8, marginBottom:2 }}>
          <span style={{ fontFamily:'var(--serif)', fontSize:'0.95rem', color:'var(--ink)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{book.title}</span>
          {book.has_pdf && <span style={{ fontSize:'0.65rem', color:'var(--accent)', fontWeight:600, flexShrink:0 }}>PDF</span>}
          {!book.has_pdf && book.external_url && <span style={{ fontSize:'0.65rem', color:'var(--blue)', fontWeight:600, flexShrink:0 }}>LINK</span>}
          {book.featured && <span style={{ fontSize:'0.65rem', color:'var(--amber)', flexShrink:0 }}>★</span>}
        </div>
        <p style={{ fontSize:'0.78rem', color:'var(--ink-faint)' }}>
          {book.author}{book.year ? ` · ${book.year}` : ''}{book.genre ? ` · ${book.genre}` : ''}
        </p>
      </div>
      <span style={{ fontSize:'0.72rem', color:'var(--ink-faint)', flexShrink:0, paddingTop:2 }}>{(book.views||0).toLocaleString()} views</span>
    </Link>
  )
  return (
    <Link to={`/books/${book.id}`} style={{ display:'flex', flexDirection:'column', textDecoration:'none', color:'inherit' }}>
      <div style={{ position:'relative', marginBottom:10 }}>
        <BookCover book={book} width="100%" height={190} />
        {book.featured && (
          <span style={{ position:'absolute', top:6, right:6, background:'rgba(146,64,14,0.9)', color:'white', fontSize:'0.6rem', padding:'2px 6px', borderRadius:3, fontWeight:600 }}>★</span>
        )}
      </div>
      <span style={{ fontFamily:'var(--serif)', fontSize:'0.875rem', color:'var(--ink)', lineHeight:1.3, marginBottom:2,
        display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>{book.title}</span>
      <span style={{ fontSize:'0.75rem', color:'var(--ink-faint)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{book.author}</span>
      {book.has_pdf && <span style={{ fontSize:'0.65rem', color:'var(--accent)', marginTop:2, fontWeight:500 }}>PDF available</span>}
      {!book.has_pdf && book.external_url && <span style={{ fontSize:'0.65rem', color:'var(--blue)', marginTop:2, fontWeight:500 }}>Read online</span>}
    </Link>
  )
}

export default function Home() {
  const [searchParams] = useSearchParams()
  const q = searchParams.get('q') || ''
  const genre = searchParams.get('genre') || ''

  const [books, setBooks] = useState([])
  const [total, setTotal] = useState(0)
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [view, setView] = useState(() => localStorage.getItem('scripta_view') || 'grid')
  const sentinelRef = useRef(null)

  const setViewMode = v => { setView(v); localStorage.setItem('scripta_view', v) }

  const load = useCallback(async () => {
    setLoading(true)
    try {
      if (q) {
        const data = await api.searchLib(q)
        setBooks(data.books || []); setTotal(data.count || 0); setHasMore(false)
      } else {
        const data = await api.getBooks({ page:1, limit:20, ...(genre ? {genre} : {}) })
        setBooks(data.books || []); setTotal(data.total || 0); setHasMore(data.has_more || false); setPage(1)
      }
    } catch(e) { console.error(e) }
    finally { setLoading(false) }
  }, [q, genre])

  useEffect(() => { load() }, [load])
  useEffect(() => { api.getStats().then(setStats).catch(() => {}) }, [])

  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMore) return
    setLoadingMore(true)
    try {
      const next = page + 1
      const data = await api.getBooks({ page:next, limit:20, ...(genre ? {genre} : {}) })
      setBooks(prev => [...prev, ...(data.books||[])]); setPage(next); setHasMore(data.has_more||false)
    } catch(e) { console.error(e) }
    finally { setLoadingMore(false) }
  }, [loadingMore, hasMore, page, genre])

  useEffect(() => {
    if (!sentinelRef.current) return
    const obs = new IntersectionObserver(entries => { if (entries[0].isIntersecting) loadMore() }, { rootMargin:'200px' })
    obs.observe(sentinelRef.current)
    return () => obs.disconnect()
  }, [loadMore])

  return (
    <div style={{ minHeight:'100vh', background:'var(--paper)' }}>
      <Navbar />
      <main style={{ maxWidth:1100, margin:'0 auto', padding:'2rem 1.25rem' }}>

        {/* Hero */}
        {!q && !genre && (
          <div style={{ marginBottom:'2rem', display:'flex', justifyContent:'space-between', alignItems:'flex-end', flexWrap:'wrap', gap:12 }}>
            <div>
              <h1 style={{ fontFamily:'var(--serif)', fontSize:'1.75rem', fontWeight:500, color:'var(--ink)', marginBottom:4 }}>Library</h1>
              <p style={{ fontSize:'0.875rem', color:'var(--ink-faint)' }}>
                {stats ? `${stats.total_books.toLocaleString()} books` : 'Loading…'}
              </p>
            </div>
            <Link to="/discover" style={{ display:'inline-flex', alignItems:'center', gap:7, padding:'8px 16px',
              background:'var(--accent-light)', border:'1px solid var(--accent-mid)', borderRadius:'var(--radius-lg)',
              fontSize:'0.85rem', color:'var(--accent)', fontWeight:500, textDecoration:'none' }}>
              <CompassIcon size={14} color='var(--accent)' />
              Discover more books
              <ChevronRight size={13} color='var(--accent)' />
            </Link>
          </div>
        )}

        {/* Genre filters */}
        {!q && stats?.genres?.length > 0 && (
          <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom:'1.5rem' }}>
            <button style={{ padding:'5px 14px', borderRadius:99, fontSize:'0.78rem', cursor:'pointer',
              border:'1px solid', borderColor: !genre ? 'var(--accent)' : 'var(--border)',
              background: !genre ? 'var(--accent)' : 'transparent',
              color: !genre ? 'white' : 'var(--ink-soft)' }}
              onClick={() => window.location.href = '/'}>All</button>
            {stats.genres.map(g => (
              <button key={g.genre} style={{ padding:'5px 14px', borderRadius:99, fontSize:'0.78rem', cursor:'pointer',
                border:'1px solid', borderColor: genre===g.genre ? 'var(--accent)' : 'var(--border)',
                background: genre===g.genre ? 'var(--accent)' : 'transparent',
                color: genre===g.genre ? 'white' : 'var(--ink-soft)' }}
                onClick={() => window.location.href = `/?genre=${encodeURIComponent(g.genre)}`}>
                {g.genre} <span style={{ opacity:0.6 }}>{g.count}</span>
              </button>
            ))}
          </div>
        )}

        {/* Controls */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'1.25rem', gap:8 }}>
          <span style={{ fontSize:'0.85rem', color:'var(--ink-faint)' }}>
            {q ? `${total} result${total!==1?'s':''} for "${q}"` : `${total.toLocaleString()} books`}
          </span>
          <div style={{ display:'flex', border:'1px solid var(--border)', borderRadius:'var(--radius-md)', overflow:'hidden' }}>
            {[['grid', GridIcon], ['list', ListIcon]].map(([v, Icon]) => (
              <button key={v} onClick={() => setViewMode(v)} style={{ padding:'6px 8px', border:'none', cursor:'pointer',
                background: view===v ? 'var(--paper-warm)' : 'transparent',
                color: view===v ? 'var(--ink)' : 'var(--ink-faint)' }}>
                <Icon size={14} />
              </button>
            ))}
          </div>
        </div>

        {/* Books */}
        {loading ? (
          <div style={{ display:'flex', justifyContent:'center', padding:'4rem 0' }}><SpinnerIcon size={28} /></div>
        ) : books.length === 0 ? (
          <div style={{ textAlign:'center', padding:'4rem 0' }}>
            <p style={{ fontFamily:'var(--serif)', fontSize:'1.1rem', color:'var(--ink-faint)', fontStyle:'italic', marginBottom:12 }}>
              {q ? `No books found for "${q}"` : 'No books in the library yet.'}
            </p>
            {q && (
              <Link to={`/discover?q=${encodeURIComponent(q)}`} style={{ display:'inline-flex', alignItems:'center', gap:6, fontSize:'0.875rem', color:'var(--accent)' }}>
                <CompassIcon size={14} /> Search "{q}" in Discover instead
              </Link>
            )}
          </div>
        ) : view === 'grid' ? (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(145px,1fr))', gap:'1.25rem' }}>
            {books.map(b => <BookCard key={b.id} book={b} view="grid" />)}
          </div>
        ) : (
          <div>{books.map(b => <BookCard key={b.id} book={b} view="list" />)}</div>
        )}

        <div ref={sentinelRef} style={{ height:8 }} />
        {loadingMore && <div style={{ display:'flex', justifyContent:'center', padding:'2rem' }}><SpinnerIcon size={24} /></div>}
        {!loading && !hasMore && books.length > 20 && (
          <p style={{ textAlign:'center', fontSize:'0.75rem', color:'var(--ink-faint)', padding:'2rem 0' }}>All {books.length} books loaded</p>
        )}
      </main>
    </div>
  )
}
