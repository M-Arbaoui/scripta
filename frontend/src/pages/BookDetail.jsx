import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import BookCard from '../components/BookCard'
import BookCover from '../components/BookCover'
import { api } from '../api'

const s = {
  page:   { minHeight:'100vh', background:'var(--paper)' },
  main:   { maxWidth:900, margin:'0 auto', padding:'2rem 1.5rem' },
  crumb:  { fontSize:'0.75rem', color:'var(--ink-faint)', display:'flex', gap:6, alignItems:'center', marginBottom:'2rem', flexWrap:'wrap' },
  detail: { display:'flex', gap:'2.5rem', marginBottom:'3rem', flexWrap:'wrap' },
  info:   { flex:1, minWidth:200 },
  genre:  { fontSize:'0.7rem', letterSpacing:'0.1em', textTransform:'uppercase', color:'var(--accent)', fontWeight:600, marginBottom:8, display:'block' },
  h1:     { fontFamily:'var(--serif)', fontSize:'2rem', fontWeight:500, lineHeight:1.2, color:'var(--ink)', marginBottom:8 },
  author: { color:'var(--ink-soft)', marginBottom:'1.25rem', fontSize:'0.95rem' },
  desc:   { color:'var(--ink-soft)', lineHeight:1.75, marginBottom:'1.5rem', fontSize:'0.9rem' },
  meta:   { display:'flex', gap:'1.5rem', fontSize:'0.82rem', color:'var(--ink-faint)', marginBottom:'1.75rem', flexWrap:'wrap' },
  btns:   { display:'flex', gap:10, flexWrap:'wrap', alignItems:'center' },
  btnPri: { display:'inline-flex', alignItems:'center', gap:6, padding:'10px 20px', background:'var(--accent)', color:'white', borderRadius:6, fontSize:'0.875rem', fontWeight:500, border:'none', cursor:'pointer', textDecoration:'none' },
  btnSec: { display:'inline-flex', alignItems:'center', gap:6, padding:'10px 20px', border:'1px solid var(--border)', borderRadius:6, fontSize:'0.875rem', color:'var(--ink-soft)', background:'none', textDecoration:'none' },
  btnExt: { display:'inline-flex', alignItems:'center', gap:6, padding:'10px 20px', border:'1px solid var(--accent)', borderRadius:6, fontSize:'0.875rem', color:'var(--accent)', background:'var(--accent-light)', textDecoration:'none' },
  noPdf:  { fontSize:'0.85rem', color:'var(--ink-faint)', fontStyle:'italic' },
  related:{ borderTop:'1px solid var(--border)', paddingTop:'2rem' },
  relH2:  { fontFamily:'var(--serif)', fontSize:'1.1rem', color:'var(--ink)', marginBottom:'1.25rem' },
  relGrid:{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(120px,1fr))', gap:'1rem' },
}

export default function BookDetail() {
  const { id } = useParams()
  const [book, setBook] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    setLoading(true)
    api.getBook(id).then(setBook).catch(e => setError(e.message)).finally(() => setLoading(false))
  }, [id])

  if (loading) return <div style={s.page}><Navbar /><div style={{ padding:'4rem', textAlign:'center', color:'var(--ink-faint)' }}>Loading…</div></div>
  if (error || !book) return <div style={s.page}><Navbar /><div style={{ padding:'4rem', textAlign:'center' }}>Book not found. <Link to="/" style={{ color:'var(--accent)' }}>← Back</Link></div></div>

  const availability = book.has_pdf ? 'pdf' : book.external_url ? 'external' : 'none'

  return (
    <div style={s.page}>
      <Navbar />
      <main style={s.main}>
        <div style={s.crumb}>
          <Link to="/" style={{ color:'var(--ink-faint)' }}>Library</Link>
          {book.genre && <><span>/</span><Link to={`/?genre=${encodeURIComponent(book.genre)}`} style={{ color:'var(--ink-faint)' }}>{book.genre}</Link></>}
          <span>/</span>
          <span style={{ color:'var(--ink-soft)' }}>{book.title}</span>
        </div>

        <div style={s.detail}>
          <BookCover book={book} width={160} height={234} />
          <div style={s.info}>
            {book.genre && <Link to={`/?genre=${encodeURIComponent(book.genre)}`} style={s.genre}>{book.genre}</Link>}
            <h1 style={s.h1}>{book.title}</h1>
            <p style={s.author}>
              {book.author}
              {book.year && <span style={{ color:'var(--ink-faint)' }}> · {book.year}</span>}
            </p>
            {book.description && <p style={s.desc}>{book.description}</p>}
            <div style={s.meta}>
              {book.pages && <span>{book.pages.toLocaleString()} pages</span>}
              {book.isbn && <span>ISBN {book.isbn}</span>}
              <span>{(book.views||0).toLocaleString()} views</span>
              {book.gutenberg_id && <span style={{ color:'var(--accent)' }}>Project Gutenberg #{book.gutenberg_id}</span>}
            </div>

            <div style={s.btns}>
              {availability === 'pdf' && <>
                <Link to={`/read/${book.id}`} style={s.btnPri}>
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><polygon points="2,0 12,6 2,12"/></svg>
                  Read now
                </Link>
                <a href={api.getPdfUrl(book.id)} download style={s.btnSec}>
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 1v7M3 5l3 3 3-3"/><path d="M1 9v1a1 1 0 001 1h8a1 1 0 001-1V9"/></svg>
                  Download
                </a>
              </>}

              {availability === 'external' && <>
                <a href={book.external_url} target="_blank" rel="noreferrer" style={s.btnExt}>
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 1H1v10h10V7M7 1h4v4M4.5 7.5l5-5"/></svg>
                  Read online ↗
                  {book.gutenberg_id && <span style={{ fontSize:'0.7rem', opacity:0.8 }}>(Project Gutenberg)</span>}
                </a>
              </>}

              {availability === 'pdf' && book.external_url && (
                <a href={book.external_url} target="_blank" rel="noreferrer" style={{ fontSize:'0.8rem', color:'var(--accent)', marginLeft:4 }}>
                  Also on external source ↗
                </a>
              )}

              {availability === 'none' && (
                <p style={s.noPdf}>No PDF available for this book.</p>
              )}
            </div>
          </div>
        </div>

        {book.related?.length > 0 && (
          <div style={s.related}>
            <h2 style={s.relH2}>More in {book.genre}</h2>
            <div style={s.relGrid}>
              {book.related.map(b => <BookCard key={b.id} book={b} view="grid" />)}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
