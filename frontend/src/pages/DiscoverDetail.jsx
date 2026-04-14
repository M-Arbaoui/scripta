import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import BookCover from '../components/BookCover'
import { BackIcon, PdfIcon, ExternalIcon, DownloadIcon, BellIcon, SpinnerIcon } from '../components/Icons'
import { api } from '../api'

function ExtLink({ href, icon: Icon, label, variant = 'secondary' }) {
  if (!href) return null
  const styles = {
    primary:   { background:'var(--accent)', color:'white', border:'none' },
    secondary: { background:'none', color:'var(--ink-soft)', border:'1px solid var(--border)' },
    green:     { background:'var(--accent-light)', color:'var(--accent)', border:'1px solid var(--accent-mid)' },
    blue:      { background:'var(--blue-light)', color:'var(--blue)', border:'1px solid #bfdbfe' },
    amber:     { background:'var(--amber-light)', color:'var(--amber)', border:'1px solid #fde68a' },
  }
  return (
    <a href={href} target="_blank" rel="noreferrer" style={{
      display:'inline-flex', alignItems:'center', gap:7,
      padding:'9px 16px', borderRadius:'var(--radius-md)',
      fontSize:'0.85rem', fontWeight:500, cursor:'pointer',
      textDecoration:'none', transition:'opacity 0.15s',
      ...styles[variant],
    }}
    onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
    onMouseLeave={e => e.currentTarget.style.opacity = '1'}>
      <Icon size={14} /> {label}
    </a>
  )
}

function RequestModal({ book, onClose }) {
  const [email, setEmail] = useState('')
  const [done, setDone] = useState(false)
  const [loading, setLoading] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      await api.requestBook({ title: book.title, author: book.author, isbn: book.isbn, email })
      setDone(true)
    } catch(e) { alert(e.message) }
    setLoading(false)
  }

  return (
    <div onClick={onClose} style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', zIndex:200, display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem' }}>
      <div onClick={e => e.stopPropagation()} style={{ background:'var(--paper)', borderRadius:'var(--radius-xl)', padding:'2rem', maxWidth:400, width:'100%', boxShadow:'var(--shadow-lg)' }}>
        {done ? (
          <div style={{ textAlign:'center' }}>
            <div style={{ fontSize:'2.5rem', marginBottom:'0.75rem' }}>✓</div>
            <h3 style={{ fontFamily:'var(--serif)', marginBottom:8 }}>Request sent!</h3>
            {email && <p style={{ fontSize:'0.85rem', color:'var(--ink-soft)', marginBottom:'1.5rem' }}>We'll email you at {email} when it's available.</p>}
            <button onClick={onClose} style={{ padding:'8px 20px', background:'var(--accent)', color:'white', border:'none', borderRadius:'var(--radius-md)', cursor:'pointer' }}>Close</button>
          </div>
        ) : <>
          <h3 style={{ fontFamily:'var(--serif)', fontSize:'1.1rem', marginBottom:4 }}>Request this book</h3>
          <p style={{ fontSize:'0.82rem', color:'var(--ink-soft)', marginBottom:'1.25rem' }}><strong>{book.title}</strong></p>
          <form onSubmit={submit}>
            <label style={{ display:'block', fontSize:'0.72rem', color:'var(--ink-faint)', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:4 }}>Email (optional — to get notified)</label>
            <input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"
              style={{ width:'100%', padding:'8px 10px', border:'1px solid var(--border)', borderRadius:'var(--radius-md)', fontSize:'0.875rem', outline:'none', marginBottom:'1rem', background:'var(--paper-warm)', color:'var(--ink)' }} />
            <div style={{ display:'flex', gap:8 }}>
              <button type="submit" disabled={loading} style={{ flex:1, padding:'9px', background:'var(--accent)', color:'white', border:'none', borderRadius:'var(--radius-md)', fontSize:'0.875rem', cursor:'pointer' }}>
                {loading ? 'Sending…' : 'Send request'}
              </button>
              <button type="button" onClick={onClose} style={{ padding:'9px 14px', border:'1px solid var(--border)', borderRadius:'var(--radius-md)', background:'none', cursor:'pointer', color:'var(--ink-soft)', fontSize:'0.875rem' }}>Cancel</button>
            </div>
          </form>
        </>}
      </div>
    </div>
  )
}

export default function DiscoverDetail() {
  const [searchParams] = useSearchParams()
  const [book, setBook] = useState(null)
  const [detail, setDetail] = useState(null)
  const [loading, setLoading] = useState(true)
  const [requesting, setRequesting] = useState(false)

  useEffect(() => {
    const dataParam = searchParams.get('data')
    if (dataParam) {
      try { setBook(JSON.parse(atob(dataParam))) } catch {}
    }

    // Fetch enriched details
    const params = {}
    if (searchParams.get('isbn')) params.isbn = searchParams.get('isbn')
    if (searchParams.get('gb_id')) params.gb_id = searchParams.get('gb_id')
    if (searchParams.get('ol_key')) params.ol_key = searchParams.get('ol_key')

    if (Object.keys(params).length > 0) {
      api.discoverDetail(params)
        .then(setDetail)
        .catch(() => setDetail(null))
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  if (!book) return (
    <div style={{ minHeight:'100vh', background:'var(--paper)' }}>
      <Navbar />
      <div style={{ maxWidth:800, margin:'0 auto', padding:'3rem 1.25rem', textAlign:'center', color:'var(--ink-faint)' }}>
        Book not found. <Link to="/discover" style={{ color:'var(--accent)' }}>← Back</Link>
      </div>
    </div>
  )

  const description = detail?.description || book.description
  const localBook = detail?.local_book
  const hasPdf = !!book.pdf_url
  const hasGutenberg = !!book.gutenberg_id || !!book.external_links?.gutenberg
  const hasPreview = !!book.external_links?.google_preview

  return (
    <div style={{ minHeight:'100vh', background:'var(--paper)' }}>
      <Navbar />
      <main style={{ maxWidth:860, margin:'0 auto', padding:'2rem 1.25rem' }}>

        {/* Back */}
        <div style={{ marginBottom:'1.5rem' }}>
          <Link to="/discover" style={{ display:'inline-flex', alignItems:'center', gap:6, fontSize:'0.85rem', color:'var(--ink-faint)' }}>
            <BackIcon size={14} /> Back to results
          </Link>
        </div>

        {/* Book detail */}
        <div style={{ display:'flex', gap:'2rem', marginBottom:'2.5rem', flexWrap:'wrap' }}>
          <BookCover book={book} width={160} height={234} />

          <div style={{ flex:1, minWidth:200 }}>
            {book.genre && (
              <span style={{ fontSize:'0.7rem', textTransform:'uppercase', letterSpacing:'0.1em', color:'var(--accent)', fontWeight:600, display:'block', marginBottom:8 }}>
                {book.genre}
              </span>
            )}
            <h1 style={{ fontFamily:'var(--serif)', fontSize:'1.9rem', fontWeight:500, lineHeight:1.2, color:'var(--ink)', marginBottom:8 }}>
              {book.title}
            </h1>
            <p style={{ color:'var(--ink-soft)', marginBottom:'1rem', fontSize:'0.95rem' }}>
              {book.authors?.join(', ') || book.author}
              {book.year && <span style={{ color:'var(--ink-faint)' }}> · {book.year}</span>}
            </p>

            {/* Meta */}
            <div style={{ display:'flex', gap:'1.25rem', fontSize:'0.8rem', color:'var(--ink-faint)', marginBottom:'1.5rem', flexWrap:'wrap' }}>
              {book.pages && <span>{book.pages.toLocaleString()} pages</span>}
              {book.isbn && <span style={{ fontFamily:'monospace' }}>ISBN {book.isbn}</span>}
              {book.language && book.language !== 'en' && <span>Language: {book.language.toUpperCase()}</span>}
              {book.gutenberg_id && <span style={{ color:'var(--amber)' }}>Gutenberg #{book.gutenberg_id}</span>}
              {book.download_count > 0 && <span>{book.download_count.toLocaleString()} downloads</span>}
            </div>

            {/* Availability notice */}
            {localBook ? (
              <div style={{ padding:'10px 14px', background:'var(--accent-light)', border:'1px solid var(--accent-mid)', borderRadius:'var(--radius-md)', fontSize:'0.85rem', color:'var(--accent)', marginBottom:'1.25rem', display:'flex', alignItems:'center', gap:8 }}>
                <PdfIcon size={14} /> This book is available in our library! <Link to={`/books/${localBook.id}`} style={{ color:'var(--accent)', fontWeight:600, marginLeft:4 }}>Read it here →</Link>
              </div>
            ) : (
              <div style={{ padding:'10px 14px', background:'var(--paper-warm)', border:'1px solid var(--border)', borderRadius:'var(--radius-md)', fontSize:'0.83rem', color:'var(--ink-faint)', marginBottom:'1.25rem' }}>
                {loading ? 'Checking library…' : 'Not yet in our library.'}
              </div>
            )}

            {/* Action buttons */}
            <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:'1rem' }}>
              {hasPdf && <ExtLink href={book.pdf_url} icon={PdfIcon} label="Download free PDF" variant="green" />}
              {book.epub_url && <ExtLink href={book.epub_url} icon={DownloadIcon} label="Download EPUB" variant="amber" />}
              {hasGutenberg && <ExtLink href={book.external_links?.gutenberg || `https://www.gutenberg.org/ebooks/${book.gutenberg_id}`} icon={ExternalIcon} label="Project Gutenberg" variant="amber" />}
              {hasPreview && <ExtLink href={book.external_links.google_preview} icon={ExternalIcon} label="Google Books preview" variant="blue" />}
              {book.external_links?.open_library && <ExtLink href={book.external_links.open_library} icon={ExternalIcon} label="Open Library" variant="secondary" />}
              {book.external_links?.google_info && <ExtLink href={book.external_links.google_info} icon={ExternalIcon} label="More info" variant="secondary" />}
            </div>

            {/* Availability legend */}
            {!hasPdf && !hasPreview && (
              <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:'0.8rem', color:'var(--ink-faint)' }}>
                No free PDF available. &nbsp;
                <button onClick={() => setRequesting(true)} style={{ display:'inline-flex', alignItems:'center', gap:5, padding:'4px 10px', border:'1px solid var(--border)', borderRadius:99, background:'none', fontSize:'0.78rem', color:'var(--ink-soft)', cursor:'pointer' }}>
                  <BellIcon size={12} /> Request this book
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Description */}
        {loading && !description && (
          <div style={{ display:'flex', alignItems:'center', gap:8, color:'var(--ink-faint)', fontSize:'0.875rem', marginBottom:'1.5rem' }}>
            <SpinnerIcon size={16} /> Loading description…
          </div>
        )}
        {description && (
          <div style={{ borderTop:'1px solid var(--border)', paddingTop:'1.5rem', marginBottom:'1.5rem' }}>
            <h2 style={{ fontFamily:'var(--serif)', fontSize:'1rem', color:'var(--ink)', marginBottom:'0.75rem' }}>About this book</h2>
            <p style={{ fontSize:'0.9rem', color:'var(--ink-soft)', lineHeight:1.8, maxWidth:680 }}>{description}</p>
          </div>
        )}

        {/* External links summary */}
        <div style={{ borderTop:'1px solid var(--border)', paddingTop:'1.5rem' }}>
          <h2 style={{ fontFamily:'var(--serif)', fontSize:'1rem', color:'var(--ink)', marginBottom:'0.75rem' }}>External resources</h2>
          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
            {hasPdf && <ExtLink href={book.pdf_url} icon={PdfIcon} label="Free PDF (Gutenberg)" variant="green" />}
            {book.epub_url && <ExtLink href={book.epub_url} icon={DownloadIcon} label="EPUB download" variant="amber" />}
            {book.html_url && <ExtLink href={book.html_url} icon={ExternalIcon} label="Read online (HTML)" variant="secondary" />}
            {book.external_links?.gutenberg && <ExtLink href={book.external_links.gutenberg} icon={ExternalIcon} label="Gutenberg page" variant="secondary" />}
            {book.external_links?.google_books && <ExtLink href={book.external_links.google_books} icon={ExternalIcon} label="Google Books" variant="secondary" />}
            {book.external_links?.open_library && <ExtLink href={book.external_links.open_library} icon={ExternalIcon} label="Open Library" variant="secondary" />}
            {!hasPdf && !book.epub_url && !hasPreview && (
              <p style={{ fontSize:'0.83rem', color:'var(--ink-faint)', fontStyle:'italic' }}>No external resources available for this book.</p>
            )}
          </div>
        </div>
      </main>

      {requesting && <RequestModal book={book} onClose={() => setRequesting(false)} />}
    </div>
  )
}
