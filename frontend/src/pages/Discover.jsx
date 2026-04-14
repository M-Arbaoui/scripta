import { useState, useEffect, useRef } from 'react'
import { useSearchParams, Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import BookCover from '../components/BookCover'
import { SearchIcon, SpinnerIcon, ExternalIcon, PdfIcon, BellIcon, CompassIcon } from '../components/Icons'
import { api } from '../api'

const SOURCE_BADGE = {
  open_library: { label:'Open Library', color:'var(--blue)', bg:'var(--blue-light)' },
  google_books: { label:'Google Books', color:'var(--accent)', bg:'var(--accent-light)' },
  gutenberg:    { label:'Gutenberg', color:'var(--amber)', bg:'var(--amber-light)' },
}

function AvailabilityBadge({ book }) {
  if (book.pdf_url) return (
    <span style={{ display:'inline-flex', alignItems:'center', gap:4, fontSize:'0.68rem', fontWeight:600,
      color:'var(--accent)', background:'var(--accent-light)', padding:'3px 8px', borderRadius:99 }}>
      <PdfIcon size={11} /> Free PDF
    </span>
  )
  if (book.external_links?.google_preview) return (
    <span style={{ display:'inline-flex', alignItems:'center', gap:4, fontSize:'0.68rem', fontWeight:600,
      color:'var(--blue)', background:'var(--blue-light)', padding:'3px 8px', borderRadius:99 }}>
      <ExternalIcon size={11} /> Preview available
    </span>
  )
  return null
}

function BookResultCard({ book, onClick }) {
  const [hovered, setHovered] = useState(false)
  const src = SOURCE_BADGE[book.source] || { label: book.source, color:'var(--ink-faint)', bg:'var(--paper-mid)' }

  return (
    <div
      onClick={() => onClick(book)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display:'flex', gap:14, padding:'1rem', borderRadius:'var(--radius-lg)',
        border:`1px solid ${hovered ? 'var(--accent)' : 'var(--border)'}`,
        background: hovered ? 'var(--paper-warm)' : 'var(--paper)',
        cursor:'pointer', transition:'all 0.15s', position:'relative',
      }}
    >
      <BookCover book={book} width={72} height={104} />
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:8, marginBottom:4 }}>
          <h3 style={{ fontFamily:'var(--serif)', fontSize:'0.975rem', fontWeight:500, color:'var(--ink)', lineHeight:1.3,
            display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>
            {book.title}
          </h3>
          <AvailabilityBadge book={book} />
        </div>
        <p style={{ fontSize:'0.8rem', color:'var(--ink-soft)', marginBottom:6 }}>
          {book.author}
          {book.year ? <span style={{ color:'var(--ink-faint)' }}> · {book.year}</span> : null}
          {book.genre ? <span style={{ color:'var(--ink-faint)' }}> · {book.genre}</span> : null}
        </p>
        {book.description && (
          <p style={{ fontSize:'0.78rem', color:'var(--ink-faint)', lineHeight:1.55,
            display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden', marginBottom:8 }}>
            {book.description}
          </p>
        )}
        <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
          <span style={{ fontSize:'0.68rem', fontWeight:500, color:src.color, background:src.bg, padding:'2px 7px', borderRadius:99 }}>
            {src.label}
          </span>
          {book.pages && <span style={{ fontSize:'0.68rem', color:'var(--ink-faint)' }}>{book.pages} pages</span>}
          {book.isbn && <span style={{ fontSize:'0.68rem', color:'var(--ink-faint)', fontFamily:'monospace' }}>ISBN {book.isbn}</span>}
        </div>
      </div>
    </div>
  )
}

function RequestModal({ book, onClose }) {
  const [email, setEmail] = useState('')
  const [note, setNote] = useState('')
  const [done, setDone] = useState(false)
  const [loading, setLoading] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      await api.requestBook({ title: book.title, author: book.author, isbn: book.isbn, email, note })
      setDone(true)
    } catch(e) { alert(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div onClick={onClose} style={{
      position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', zIndex:200,
      display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem',
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background:'var(--paper)', borderRadius:'var(--radius-xl)', padding:'2rem',
        maxWidth:440, width:'100%', boxShadow:'var(--shadow-lg)',
      }}>
        {done ? (
          <div style={{ textAlign:'center', padding:'1rem 0' }}>
            <div style={{ fontSize:2.5+'rem', marginBottom:'1rem' }}>✓</div>
            <h3 style={{ fontFamily:'var(--serif)', fontSize:'1.2rem', marginBottom:8 }}>Request submitted!</h3>
            <p style={{ fontSize:'0.875rem', color:'var(--ink-soft)', marginBottom:'1.5rem' }}>
              We'll notify you at {email} when <em>{book.title}</em> becomes available.
            </p>
            <button onClick={onClose} style={{ padding:'8px 20px', background:'var(--accent)', color:'white', border:'none', borderRadius:'var(--radius-md)', cursor:'pointer', fontSize:'0.875rem' }}>
              Close
            </button>
          </div>
        ) : <>
          <h3 style={{ fontFamily:'var(--serif)', fontSize:'1.1rem', marginBottom:4 }}>Request this book</h3>
          <p style={{ fontSize:'0.82rem', color:'var(--ink-soft)', marginBottom:'1.25rem' }}>
            <strong>{book.title}</strong> by {book.author}
          </p>
          <form onSubmit={submit}>
            <label style={{ display:'block', fontSize:'0.72rem', color:'var(--ink-faint)', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:4 }}>Your email (optional)</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com"
              style={{ width:'100%', padding:'8px 10px', border:'1px solid var(--border)', borderRadius:'var(--radius-md)', fontSize:'0.875rem', color:'var(--ink)', background:'var(--paper-warm)', outline:'none', marginBottom:'0.75rem' }} />
            <label style={{ display:'block', fontSize:'0.72rem', color:'var(--ink-faint)', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:4 }}>Note (optional)</label>
            <textarea value={note} onChange={e => setNote(e.target.value)} rows={2} placeholder="Any additional context…"
              style={{ width:'100%', padding:'8px 10px', border:'1px solid var(--border)', borderRadius:'var(--radius-md)', fontSize:'0.875rem', color:'var(--ink)', background:'var(--paper-warm)', outline:'none', resize:'vertical', marginBottom:'1rem' }} />
            <div style={{ display:'flex', gap:8 }}>
              <button type="submit" disabled={loading} style={{ flex:1, padding:'9px', background:'var(--accent)', color:'white', border:'none', borderRadius:'var(--radius-md)', fontSize:'0.875rem', cursor:'pointer', fontWeight:500 }}>
                {loading ? 'Submitting…' : 'Submit request'}
              </button>
              <button type="button" onClick={onClose} style={{ padding:'9px 16px', border:'1px solid var(--border)', borderRadius:'var(--radius-md)', fontSize:'0.875rem', color:'var(--ink-soft)', background:'none', cursor:'pointer' }}>
                Cancel
              </button>
            </div>
          </form>
        </>}
      </div>
    </div>
  )
}

export default function Discover() {
  const [searchParams] = useSearchParams()
  const q = searchParams.get('q') || ''
  const nav = useNavigate()

  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [sources, setSources] = useState(null)
  const [searched, setSearched] = useState(false)
  const [requesting, setRequesting] = useState(null)

  useEffect(() => {
    if (!q) { setResults([]); setSearched(false); return }
    setLoading(true); setError(null); setSearched(true)
    api.discover(q)
      .then(data => { setResults(data.results || []); setSources(data.sources) })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [q])

  function openDetail(book) {
    const params = new URLSearchParams()
    if (book.isbn) params.set('isbn', book.isbn)
    if (book.gb_id) params.set('gb_id', book.gb_id)
    if (book.ol_key) params.set('ol_key', book.ol_key)
    if (book.gutenberg_id) params.set('gutenberg_id', book.gutenberg_id)
    params.set('data', btoa(JSON.stringify({
      title: book.title, author: book.author, year: book.year, genre: book.genre,
      pages: book.pages, isbn: book.isbn, cover_url: book.cover_url,
      description: book.description, pdf_url: book.pdf_url, epub_url: book.epub_url,
      external_links: book.external_links, source: book.source, gutenberg_id: book.gutenberg_id,
      gb_id: book.gb_id, ol_key: book.ol_key,
    })))
    nav(`/discover/book?${params}`)
  }

  return (
    <div style={{ minHeight:'100vh', background:'var(--paper)' }}>
      <Navbar />
      <main style={{ maxWidth:860, margin:'0 auto', padding:'2.5rem 1.25rem' }}>

        {/* Hero */}
        {!searched && (
          <div style={{ textAlign:'center', padding:'3rem 0 2rem' }}>
            <div style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', width:56, height:56,
              background:'var(--accent-light)', borderRadius:'var(--radius-xl)', marginBottom:'1.25rem' }}>
              <CompassIcon size={28} color='var(--accent)' />
            </div>
            <h1 style={{ fontFamily:'var(--serif)', fontSize:'2rem', fontWeight:500, color:'var(--ink)', marginBottom:10 }}>
              Discover books
            </h1>
            <p style={{ color:'var(--ink-soft)', maxWidth:480, margin:'0 auto 2rem', fontSize:'0.95rem', lineHeight:1.6 }}>
              Search millions of books from Open Library, Google Books, and Project Gutenberg. Find free PDFs for public domain classics.
            </p>
            <div style={{ display:'flex', justifyContent:'center', gap:24, fontSize:'0.82rem', color:'var(--ink-faint)' }}>
              {[['📚','Open Library'],['📖','Google Books'],['🆓','Project Gutenberg (free PDFs)']].map(([e,l]) => (
                <span key={l}>{e} {l}</span>
              ))}
            </div>
          </div>
        )}

        {/* Source stats */}
        {sources && !loading && results.length > 0 && (
          <div style={{ display:'flex', gap:12, marginBottom:'1.25rem', flexWrap:'wrap' }}>
            <span style={{ fontSize:'0.82rem', color:'var(--ink-faint)' }}>{results.length} results</span>
            {sources.open_library > 0 && <span style={{ fontSize:'0.75rem', color:'var(--blue)', background:'var(--blue-light)', padding:'2px 8px', borderRadius:99 }}>Open Library: {sources.open_library}</span>}
            {sources.google_books > 0 && <span style={{ fontSize:'0.75rem', color:'var(--accent)', background:'var(--accent-light)', padding:'2px 8px', borderRadius:99 }}>Google Books: {sources.google_books}</span>}
            {sources.project_gutenberg > 0 && <span style={{ fontSize:'0.75rem', color:'var(--amber)', background:'var(--amber-light)', padding:'2px 8px', borderRadius:99 }}>Gutenberg: {sources.project_gutenberg}</span>}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:12, padding:'4rem 0', color:'var(--ink-faint)' }}>
            <SpinnerIcon size={32} />
            <p style={{ fontSize:'0.875rem' }}>Searching Open Library, Google Books, Project Gutenberg…</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div style={{ padding:'1rem', background:'var(--red-light)', border:'1px solid var(--red)', borderRadius:'var(--radius-md)', color:'var(--red)', fontSize:'0.875rem', marginBottom:'1rem' }}>
            {error}
          </div>
        )}

        {/* No results */}
        {searched && !loading && results.length === 0 && !error && (
          <div style={{ textAlign:'center', padding:'3rem 0' }}>
            <p style={{ fontFamily:'var(--serif)', fontSize:'1.2rem', color:'var(--ink-faint)', fontStyle:'italic', marginBottom:8 }}>
              No books found for "{q}"
            </p>
            <p style={{ fontSize:'0.875rem', color:'var(--ink-faint)' }}>Try different keywords, or check the spelling.</p>
          </div>
        )}

        {/* Results */}
        {!loading && results.length > 0 && (
          <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
            {results.map((book, i) => (
              <BookResultCard key={`${book.isbn || book.gutenberg_id || i}`} book={book} onClick={openDetail} />
            ))}
          </div>
        )}

        {/* Request prompt */}
        {searched && !loading && (
          <div style={{ textAlign:'center', padding:'2.5rem 0 1rem', borderTop: results.length ? '1px solid var(--border)' : 'none', marginTop: results.length ? '2rem' : 0 }}>
            <p style={{ fontSize:'0.875rem', color:'var(--ink-faint)', marginBottom:12 }}>
              Can't find what you're looking for?
            </p>
            <button
              onClick={() => setRequesting({ title: q, author: '', isbn: '' })}
              style={{ display:'inline-flex', alignItems:'center', gap:6, padding:'8px 18px',
                border:'1px solid var(--border)', borderRadius:'var(--radius-lg)',
                fontSize:'0.85rem', color:'var(--ink-soft)', background:'none', cursor:'pointer' }}>
              <BellIcon size={14} /> Request a book
            </button>
          </div>
        )}
      </main>

      {requesting && <RequestModal book={requesting} onClose={() => setRequesting(null)} />}
    </div>
  )
}
