import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'

// ── styles ────────────────────────────────────────────────────────────────────
const s = {
  page:    { minHeight:'100vh', background:'#f8f7f5', display:'flex' },
  side:    { width:200, background:'white', borderRight:'1px solid var(--border)', display:'flex', flexDirection:'column', flexShrink:0 },
  sideTop: { padding:'1rem 1.25rem', borderBottom:'1px solid var(--border)' },
  logo:    { fontFamily:'var(--serif)', fontSize:'1.1rem', color:'var(--ink)' },
  subt:    { fontSize:'0.7rem', color:'var(--ink-faint)', marginTop:2 },
  nav:     { flex:1, padding:'0.75rem 0.5rem' },
  navLink: (a) => ({ display:'block', padding:'7px 12px', borderRadius:6, fontSize:'0.85rem', marginBottom:2,
    color: a ? 'var(--ink)' : 'var(--ink-soft)', background: a ? 'var(--paper-warm)' : 'transparent',
    fontWeight: a ? 500 : 400, cursor:'pointer', border:'none', width:'100%', textAlign:'left' }),
  sideBot: { padding:'1rem 1.25rem', borderTop:'1px solid var(--border)' },
  email:   { fontSize:'0.72rem', color:'var(--ink-faint)', marginBottom:4, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' },
  logout:  { fontSize:'0.78rem', color:'var(--ink-faint)', background:'none', border:'none', cursor:'pointer', padding:0 },
  main:    { flex:1, overflow:'auto' },
  inner:   { maxWidth:960, margin:'0 auto', padding:'2rem 1.5rem' },
  h1:      { fontFamily:'var(--serif)', fontSize:'1.5rem', color:'var(--ink)', marginBottom:'1.5rem' },
  h2:      { fontFamily:'var(--serif)', fontSize:'1rem', color:'var(--ink)', marginBottom:'1rem' },
  card:    { background:'white', border:'1px solid var(--border)', borderRadius:8, padding:'1.25rem', marginBottom:'1.25rem' },
  label:   { display:'block', fontSize:'0.72rem', color:'var(--ink-faint)', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:4 },
  input:   { width:'100%', padding:'7px 10px', border:'1px solid var(--border)', borderRadius:5, fontSize:'0.85rem', color:'var(--ink)', background:'white', outline:'none', marginBottom:'0.75rem', boxSizing:'border-box' },
  grid2:   { display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0 1rem' },
  check:   { display:'flex', alignItems:'center', gap:6, fontSize:'0.85rem', color:'var(--ink-soft)', marginBottom:'0.75rem', cursor:'pointer' },
  btnPri:  { padding:'8px 16px', background:'var(--accent)', color:'white', border:'none', borderRadius:5, fontSize:'0.85rem', cursor:'pointer', fontWeight:500 },
  btnSec:  { padding:'8px 16px', border:'1px solid var(--border)', borderRadius:5, fontSize:'0.85rem', color:'var(--ink-soft)', background:'none', cursor:'pointer' },
  btnSm:   { padding:'5px 10px', border:'1px solid var(--border)', borderRadius:4, fontSize:'0.78rem', color:'var(--ink-soft)', background:'none', cursor:'pointer' },
  btnGreen:{ padding:'5px 10px', background:'var(--accent)', color:'white', border:'none', borderRadius:4, fontSize:'0.78rem', cursor:'pointer' },
  flash:   (ok) => ({ padding:'10px 14px', borderRadius:6, fontSize:'0.85rem', marginBottom:'1rem',
    background: ok ? '#f0faf4' : '#fdf0f0', color: ok ? '#276749' : '#c0392b', border:`1px solid ${ok?'#c3e6cb':'#f5c6cb'}` }),
  badge:   (c) => ({ fontSize:'0.65rem', padding:'2px 6px', borderRadius:3, fontWeight:600, flexShrink:0,
    background: c==='green'?'#f0faf4':c==='amber'?'#fefbea':c==='blue'?'#eff6ff':'#f0f0f0',
    color: c==='green'?'#276749':c==='amber'?'#92610a':c==='blue'?'#1d4ed8':'#555' }),
  searchBox:{ display:'flex', gap:8, marginBottom:'1rem' },
  searchInput:{ flex:1, padding:'8px 12px', border:'1px solid var(--border)', borderRadius:6, fontSize:'0.875rem', color:'var(--ink)', outline:'none' },
  resultCard:{ border:'1px solid var(--border)', borderRadius:6, padding:'0.75rem', marginBottom:'0.5rem', display:'flex', gap:12, alignItems:'flex-start' },
  resultImg: { width:48, height:70, objectFit:'cover', borderRadius:3, flexShrink:0, background:'var(--paper-warm)' },
  resultInfo:{ flex:1, minWidth:0 },
  resultTitle:{ fontSize:'0.875rem', fontWeight:500, color:'var(--ink)', marginBottom:2 },
  resultMeta: { fontSize:'0.75rem', color:'var(--ink-faint)', marginBottom:4 },
  tabs:    { display:'flex', gap:4, borderBottom:'1px solid var(--border)', marginBottom:'1rem' },
  tab:     (a) => ({ padding:'7px 14px', fontSize:'0.82rem', border:'none', background:'none', cursor:'pointer',
    color: a ? 'var(--accent)' : 'var(--ink-faint)', borderBottom: a ? '2px solid var(--accent)' : '2px solid transparent', fontWeight: a ? 500 : 400 }),
  isbnRow: { display:'flex', gap:8, alignItems:'flex-end', marginBottom:'1rem' },
}

const EMPTY = { title:'', author:'', year:'', genre:'', pages:'', isbn:'', description:'', cover_url:'', external_url:'', gutenberg_id:'', featured:false, published:false }

// ── Dashboard ─────────────────────────────────────────────────────────────────
function Dashboard() {
  const [stats, setStats] = useState(null)
  const [recent, setRecent] = useState([])

  useEffect(() => {
    api.getStats().then(setStats).catch(() => {})
    api.adminBooks({ limit:5 }).then(d => setRecent(d.books || [])).catch(() => {})
  }, [])

  const statItems = stats ? [
    { label:'Total books',  value: stats.total_books },
    { label:'Total reads',  value: (stats.total_views||0).toLocaleString() },
    { label:'Genres',       value: stats.genres?.length || 0 },
    { label:'Most read',    value: stats.most_viewed?.[0]?.title?.slice(0,18) || '—' },
  ] : []

  return (
    <div>
      <h1 style={s.h1}>Dashboard</h1>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:'1.5rem' }}>
        {statItems.map(st => (
          <div key={st.label} style={s.card}>
            <div style={{ fontFamily:'var(--serif)', fontSize:'1.4rem', color:'var(--ink)', marginBottom:4 }}>{st.value}</div>
            <div style={{ fontSize:'0.72rem', color:'var(--ink-faint)', textTransform:'uppercase', letterSpacing:'0.05em' }}>{st.label}</div>
          </div>
        ))}
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
        <div style={s.card}>
          <div style={s.h2}>Most viewed</div>
          {stats?.most_viewed?.map((b,i) => (
            <div key={b.id} style={{ display:'flex', gap:8, alignItems:'center', marginBottom:8 }}>
              <span style={{ fontSize:'0.72rem', color:'var(--ink-faint)', width:16 }}>{i+1}</span>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:'0.82rem', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{b.title}</div>
                <div style={{ fontSize:'0.72rem', color:'var(--ink-faint)' }}>{b.author}</div>
              </div>
              <span style={{ fontSize:'0.72rem', color:'var(--ink-faint)' }}>{(b.views||0).toLocaleString()}</span>
            </div>
          ))}
        </div>
        <div style={s.card}>
          <div style={s.h2}>Recently added</div>
          {recent.map(b => (
            <div key={b.id} style={{ display:'flex', gap:8, alignItems:'center', marginBottom:8 }}>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:'0.82rem', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{b.title}</div>
                <div style={{ fontSize:'0.72rem', color:'var(--ink-faint)' }}>{b.author}</div>
              </div>
              <span style={s.badge(b.published ? 'green' : 'amber')}>{b.published ? 'Live' : 'Draft'}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Book lookup panel ─────────────────────────────────────────────────────────
function LookupPanel({ onSelect }) {
  const [tab, setTab] = useState('search')
  const [q, setQ] = useState('')
  const [isbn, setIsbn] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')

  async function doSearch() {
    if (!q.trim()) return
    setLoading(true); setResults([]); setMsg('')
    try {
      const data = await api.lookupSearch(q)
      setResults(data.results || [])
      if (!data.results?.length) setMsg('No results found.')
    } catch(e) { setMsg(e.message) }
    finally { setLoading(false) }
  }

  async function doIsbn() {
    if (!isbn.trim()) return
    setLoading(true); setResults([]); setMsg('')
    try {
      const book = await api.lookupIsbn(isbn)
      setResults([book])
    } catch(e) { setMsg(e.message) }
    finally { setLoading(false) }
  }

  async function doGutenberg() {
    if (!q.trim()) return
    setLoading(true); setResults([]); setMsg('')
    try {
      const data = await api.lookupGutenberg(q)
      setResults(data.results || [])
      if (!data.results?.length) setMsg('No results found on Project Gutenberg.')
    } catch(e) { setMsg(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div style={s.card}>
      <div style={s.h2}>🔍 Find a book</div>
      <div style={s.tabs}>
        {[['search','Search (OL + Google)'],['isbn','By ISBN'],['gutenberg','Project Gutenberg']].map(([k,l]) => (
          <button key={k} style={s.tab(tab===k)} onClick={() => { setTab(k); setResults([]); setMsg('') }}>{l}</button>
        ))}
      </div>

      {tab === 'search' && (
        <div style={s.searchBox}>
          <input style={s.searchInput} placeholder="Title, author, keyword…" value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>e.key==='Enter'&&doSearch()} />
          <button style={s.btnPri} onClick={doSearch} disabled={loading}>{loading ? '…' : 'Search'}</button>
        </div>
      )}

      {tab === 'isbn' && (
        <div style={s.isbnRow}>
          <div style={{ flex:1 }}>
            <label style={s.label}>ISBN (10 or 13 digits)</label>
            <input style={{...s.input, marginBottom:0}} placeholder="e.g. 9780441013593" value={isbn} onChange={e=>setIsbn(e.target.value)} onKeyDown={e=>e.key==='Enter'&&doIsbn()} />
          </div>
          <button style={s.btnPri} onClick={doIsbn} disabled={loading}>{loading ? '…' : 'Fetch info'}</button>
        </div>
      )}

      {tab === 'gutenberg' && (
        <div>
          <div style={s.searchBox}>
            <input style={s.searchInput} placeholder="Title or author…" value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>e.key==='Enter'&&doGutenberg()} />
            <button style={s.btnPri} onClick={doGutenberg} disabled={loading}>{loading ? '…' : 'Search'}</button>
          </div>
          <p style={{ fontSize:'0.78rem', color:'var(--ink-faint)', marginBottom:'0.75rem' }}>
            Project Gutenberg has 70 000+ free books in the public domain with PDF downloads.
          </p>
        </div>
      )}

      {msg && <p style={{ fontSize:'0.82rem', color:'var(--ink-faint)', marginBottom:'0.75rem' }}>{msg}</p>}

      {results.map((book, i) => (
        <div key={i} style={s.resultCard}>
          {book.cover_url
            ? <img src={book.cover_url} alt="" style={s.resultImg} onError={e=>e.target.style.display='none'} />
            : <div style={{...s.resultImg, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.6rem', color:'var(--ink-faint)'}}>No cover</div>
          }
          <div style={s.resultInfo}>
            <div style={s.resultTitle}>{book.title}</div>
            <div style={s.resultMeta}>
              {book.author}{book.year ? ` · ${book.year}` : ''}{book.genre ? ` · ${book.genre}` : ''}
              {book.source && <span style={{ marginLeft:6, fontSize:'0.65rem', color:'var(--accent)' }}>{book.source}</span>}
            </div>
            {book.description && (
              <div style={{ fontSize:'0.75rem', color:'var(--ink-soft)', display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden', marginBottom:6 }}>
                {book.description}
              </div>
            )}
            <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
              <button style={s.btnGreen} onClick={() => onSelect(book)}>
                + Import to library
              </button>
              {book.pdf_url && (
                <a href={book.pdf_url} target="_blank" rel="noreferrer" style={{ ...s.btnSm, color:'var(--accent)' }}>
                  View PDF ↗
                </a>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

// ── Books management ──────────────────────────────────────────────────────────
function Books() {
  const [books, setBooks] = useState([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(EMPTY)
  const [editId, setEditId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [pdfFile, setPdfFile] = useState(null)
  const [pdfBookId, setPdfBookId] = useState('')
  const [msg, setMsg] = useState(null)
  const [filter, setFilter] = useState('')
  const [isbnLoading, setIsbnLoading] = useState(false)
  const LIMIT = 25

  const flash = (text, ok=true) => { setMsg({text,ok}); setTimeout(() => setMsg(null), 5000) }

  const load = useCallback(() => {
    setLoading(true)
    api.adminBooks({ page, limit: LIMIT })
      .then(d => { setBooks(d.books||[]); setTotal(d.total||0) })
      .catch(() => flash('Failed to load', false))
      .finally(() => setLoading(false))
  }, [page])

  useEffect(() => { load() }, [load])

  // Pre-fill form from lookup result
  function selectFromLookup(book) {
    setForm({
      title:        book.title || '',
      author:       book.author || '',
      year:         book.year ? String(book.year) : '',
      genre:        book.genre || '',
      pages:        book.pages ? String(book.pages) : '',
      isbn:         book.isbn || '',
      description:  book.description || '',
      cover_url:    book.cover_url || '',
      external_url: book.pdf_url || '',
      gutenberg_id: book.gutenberg_id ? String(book.gutenberg_id) : '',
      featured:     false,
      published:    true,
    })
    setEditId(null)
    setShowForm(true)
    setTimeout(() => window.scrollTo({ top: 0, behavior:'smooth' }), 100)
  }

  // Auto-fetch from ISBN
  async function fetchFromIsbn() {
    const isbn = form.isbn.replace(/[-\s]/g,'')
    if (!isbn || isbn.length < 10) { flash('Enter a valid ISBN first', false); return }
    setIsbnLoading(true)
    try {
      const book = await api.lookupIsbn(isbn)
      setForm(f => ({
        ...f,
        title:       book.title || f.title,
        author:      book.author || f.author,
        year:        book.year ? String(book.year) : f.year,
        genre:       book.genre || f.genre,
        pages:       book.pages ? String(book.pages) : f.pages,
        description: book.description || f.description,
        cover_url:   book.cover_url || f.cover_url,
      }))
      flash('Book info fetched successfully!')
    } catch(e) { flash(e.message, false) }
    finally { setIsbnLoading(false) }
  }

  async function save(e) {
    e.preventDefault()
    const body = {
      ...form,
      year:         form.year ? +form.year : null,
      pages:        form.pages ? +form.pages : null,
      gutenberg_id: form.gutenberg_id ? +form.gutenberg_id : null,
      cover_url:    form.cover_url || null,
      external_url: form.external_url || null,
    }
    try {
      if (editId) await api.updateBook(editId, body)
      else await api.createBook(body)
      flash(editId ? 'Book updated.' : 'Book created.')
      setForm(EMPTY); setEditId(null); setShowForm(false); load()
    } catch(e) { flash(e.message, false) }
  }

  async function del(id, title) {
    if (!confirm(`Delete "${title}"?`)) return
    try { await api.deleteBook(id); flash('Deleted.'); load() }
    catch(e) { flash(e.message, false) }
  }

  async function uploadPdf(e) {
    e.preventDefault()
    if (!pdfFile || !pdfBookId) return flash('Select a book and a PDF file.', false)
    try {
      await api.uploadPdf(pdfBookId, pdfFile)
      flash('PDF uploaded.'); setPdfFile(null); setPdfBookId(''); load()
    } catch(e) { flash(e.message, false) }
  }

  function startEdit(b) {
    setEditId(b.id)
    setForm({
      title: b.title, author: b.author, year: b.year||'', genre: b.genre||'',
      pages: b.pages||'', isbn: b.isbn||'', description: b.description||'',
      cover_url: b.cover_url||'', external_url: b.external_url||'',
      gutenberg_id: b.gutenberg_id||'', featured: !!b.featured, published: !!b.published,
    })
    setShowForm(true); window.scrollTo({top:0,behavior:'smooth'})
  }

  const filtered = books.filter(b => !filter || b.title.toLowerCase().includes(filter.toLowerCase()) || b.author.toLowerCase().includes(filter.toLowerCase()))

  return (
    <div>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' }}>
        <h1 style={{...s.h1, marginBottom:0}}>Books</h1>
        <button style={s.btnPri} onClick={() => { setForm(EMPTY); setEditId(null); setShowForm(s => !s) }}>
          {showForm ? 'Cancel' : '+ Add book'}
        </button>
      </div>

      {msg && <div style={s.flash(msg.ok)}>{msg.text}</div>}

      {/* Lookup panel */}
      <LookupPanel onSelect={selectFromLookup} />

      {/* Book form */}
      {showForm && (
        <div style={s.card}>
          <div style={s.h2}>{editId ? 'Edit book' : 'New book'}</div>
          <form onSubmit={save}>
            {/* ISBN with auto-fetch */}
            <div style={{ display:'flex', gap:8, alignItems:'flex-end', marginBottom:'0.75rem' }}>
              <div style={{ flex:1 }}>
                <label style={s.label}>ISBN</label>
                <input style={{...s.input, marginBottom:0}} value={form.isbn}
                  onChange={e => setForm(f => ({...f, isbn:e.target.value}))}
                  placeholder="e.g. 9780441013593" />
              </div>
              <button type="button" style={s.btnSec} onClick={fetchFromIsbn} disabled={isbnLoading}>
                {isbnLoading ? 'Fetching…' : '↓ Auto-fill from ISBN'}
              </button>
            </div>

            <div style={s.grid2}>
              {[['title','Title *',true],['author','Author *',true],['year','Year',false],['genre','Genre',false],['pages','Pages',false]].map(([k,l,req]) => (
                <div key={k}>
                  <label style={s.label}>{l}</label>
                  <input style={s.input} required={req} value={form[k]} onChange={e => setForm(f => ({...f,[k]:e.target.value}))} />
                </div>
              ))}
            </div>

            <label style={s.label}>Description</label>
            <textarea style={{...s.input, resize:'vertical', minHeight:80}} value={form.description} onChange={e => setForm(f => ({...f,description:e.target.value}))} />

            <label style={s.label}>Cover URL (auto-filled from ISBN if empty)</label>
            <input style={s.input} value={form.cover_url} onChange={e => setForm(f => ({...f,cover_url:e.target.value}))} placeholder="https://…" />

            <label style={s.label}>External PDF / Read link (Gutenberg, archive.org, etc.)</label>
            <input style={s.input} value={form.external_url} onChange={e => setForm(f => ({...f,external_url:e.target.value}))} placeholder="https://www.gutenberg.org/files/…" />

            <label style={s.label}>Project Gutenberg ID (if applicable)</label>
            <input style={s.input} value={form.gutenberg_id} onChange={e => setForm(f => ({...f,gutenberg_id:e.target.value}))} placeholder="e.g. 2600" />

            <div style={{ display:'flex', gap:'2rem', marginBottom:'1rem' }}>
              <label style={s.check}><input type="checkbox" checked={form.featured} onChange={e => setForm(f => ({...f,featured:e.target.checked}))} /> Featured</label>
              <label style={s.check}><input type="checkbox" checked={form.published} onChange={e => setForm(f => ({...f,published:e.target.checked}))} /> Published (visible publicly)</label>
            </div>

            {form.cover_url && (
              <div style={{ marginBottom:'1rem' }}>
                <label style={s.label}>Cover preview</label>
                <img src={form.cover_url} alt="Cover preview" style={{ height:80, borderRadius:3, border:'1px solid var(--border)' }} onError={e => e.target.style.display='none'} />
              </div>
            )}

            <div style={{ display:'flex', gap:8 }}>
              <button type="submit" style={s.btnPri}>{editId ? 'Save changes' : 'Create book'}</button>
              <button type="button" style={s.btnSec} onClick={() => { setShowForm(false); setEditId(null); setForm(EMPTY) }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* PDF upload */}
      <div style={s.card}>
        <div style={s.h2}>Upload PDF to existing book</div>
        <form onSubmit={uploadPdf} style={{ display:'flex', gap:12, flexWrap:'wrap', alignItems:'flex-end' }}>
          <div>
            <label style={s.label}>Book</label>
            <select style={{ padding:'7px 10px', border:'1px solid var(--border)', borderRadius:5, fontSize:'0.85rem', color:'var(--ink)', background:'white', outline:'none' }}
              value={pdfBookId} onChange={e => setPdfBookId(e.target.value)}>
              <option value="">Select a book…</option>
              {books.map(b => <option key={b.id} value={b.id}>{b.title} {b.has_pdf ? '(has PDF)' : ''}</option>)}
            </select>
          </div>
          <div>
            <label style={s.label}>PDF file (max 50MB)</label>
            <input type="file" accept="application/pdf" onChange={e => setPdfFile(e.target.files?.[0]||null)} style={{ fontSize:'0.82rem', color:'var(--ink-soft)' }} />
          </div>
          <button type="submit" style={s.btnPri}>Upload PDF</button>
        </form>
      </div>

      {/* Table */}
      <div style={s.card}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1rem' }}>
          <div style={s.h2}>All books ({total})</div>
          <input style={{ ...s.input, width:180, marginBottom:0 }} placeholder="Filter…" value={filter} onChange={e => setFilter(e.target.value)} />
        </div>

        {loading ? <div style={{ textAlign:'center', padding:'2rem', color:'var(--ink-faint)' }}>Loading…</div>
        : filtered.length === 0 ? <p style={{ color:'var(--ink-faint)', fontStyle:'italic', fontSize:'0.875rem' }}>No books yet.</p>
        : <>
          {filtered.map(b => (
            <div key={b.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 0', borderBottom:'1px solid var(--border)' }}>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ display:'flex', gap:6, alignItems:'center', marginBottom:2, flexWrap:'wrap' }}>
                  <span style={{ fontSize:'0.875rem', fontWeight:500, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', maxWidth:260 }}>{b.title}</span>
                  <span style={s.badge(b.published ? 'green' : 'amber')}>{b.published ? 'Live' : 'Draft'}</span>
                  {b.featured && <span style={s.badge('blue')}>★ Featured</span>}
                  {b.has_pdf && <span style={s.badge('green')}>PDF</span>}
                  {b.external_url && <span style={s.badge('blue')}>Link</span>}
                </div>
                <div style={{ fontSize:'0.75rem', color:'var(--ink-faint)' }}>{b.author} · {(b.views||0).toLocaleString()} views</div>
              </div>
              <div style={{ display:'flex', gap:12, flexShrink:0 }}>
                <button onClick={() => startEdit(b)} style={{ background:'none', border:'none', fontSize:'0.78rem', color:'var(--accent)', cursor:'pointer' }}>Edit</button>
                <a href={`/books/${b.id}`} target="_blank" rel="noreferrer" style={{ fontSize:'0.78rem', color:'var(--ink-faint)' }}>View</a>
                <button onClick={() => del(b.id, b.title)} style={{ background:'none', border:'none', fontSize:'0.78rem', color:'#c0392b', cursor:'pointer' }}>Delete</button>
              </div>
            </div>
          ))}
          {total > LIMIT && (
            <div style={{ display:'flex', justifyContent:'space-between', paddingTop:'1rem' }}>
              <button style={s.btnSec} onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1}>← Prev</button>
              <span style={{ fontSize:'0.78rem', color:'var(--ink-faint)' }}>Page {page} of {Math.ceil(total/LIMIT)}</span>
              <button style={s.btnSec} onClick={() => setPage(p=>p+1)} disabled={page*LIMIT>=total}>Next →</button>
            </div>
          )}
        </>}
      </div>
    </div>
  )
}

// ── Import CSV ─────────────────────────────────────────────────────────────────
function Import() {
  const [csv, setCsv] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setLoading(true); setResult(null); setError('')
    try {
      const lines = csv.trim().split('\n').filter(Boolean)
      if (lines.length < 2) { setError('Need header + at least one row.'); setLoading(false); return }
      const headers = lines[0].split(',').map(h => h.trim().replace(/"/g,'').toLowerCase())
      const rows = lines.slice(1).map(line => {
        const vals = line.match(/(".*?"|[^,]+)/g)?.map(v => v.replace(/^"|"$/g,'').trim()) || []
        const obj = {}
        headers.forEach((h,i) => { obj[h] = vals[i] || '' })
        if (obj.year) obj.year = parseInt(obj.year)||null
        if (obj.pages) obj.pages = parseInt(obj.pages)||null
        obj.featured = obj.featured === 'true'
        obj.published = obj.published === 'true'
        return obj
      })
      const res = await fetch('/api/admin/import', {
        method:'POST', credentials:'include',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ rows })
      })
      const d = await res.json()
      if (!res.ok) setError(d.error||'Import failed.')
      else setResult(d)
    } catch(e) { setError(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div>
      <h1 style={s.h1}>Import CSV</h1>
      <div style={s.card}>
        <div style={s.h2}>Format</div>
        <p style={{ fontSize:'0.82rem', color:'var(--ink-faint)', marginBottom:'0.75rem', lineHeight:1.6 }}>
          Required columns: <code>title</code>, <code>author</code>. Optional: <code>year</code>, <code>genre</code>, <code>pages</code>, <code>isbn</code>, <code>description</code>, <code>external_url</code>, <code>featured</code>, <code>published</code>.
        </p>
        <pre style={{ background:'var(--paper-warm)', border:'1px solid var(--border)', borderRadius:5, padding:'0.75rem', fontFamily:'monospace', fontSize:'0.75rem', overflowX:'auto', marginBottom:'1rem' }}>
{`title,author,year,genre,pages,isbn,published
"The Great Gatsby","F. Scott Fitzgerald",1925,Fiction,180,9780743273565,true`}
        </pre>
      </div>
      <div style={s.card}>
        <form onSubmit={submit}>
          <label style={s.label}>CSV content</label>
          <textarea style={{...s.input, fontFamily:'monospace', fontSize:'0.78rem', minHeight:200, resize:'vertical'}}
            value={csv} onChange={e => setCsv(e.target.value)} placeholder="Paste CSV here…" required />
          <button type="submit" style={s.btnPri} disabled={loading}>{loading ? 'Importing…' : 'Import'}</button>
        </form>
        {error && <div style={{ ...s.flash(false), marginTop:'1rem' }}>{error}</div>}
        {result && (
          <div style={{ marginTop:'1rem', padding:'1rem', background:'var(--paper-warm)', border:'1px solid var(--border)', borderRadius:6 }}>
            <p style={{ fontWeight:500, marginBottom:6 }}>Done</p>
            <p style={{ fontSize:'0.85rem', color:'var(--ink-soft)' }}>
              ✓ {result.imported} imported · {result.skipped} skipped · {result.total} rows
            </p>
            {result.errors?.map((e,i) => <div key={i} style={{ fontSize:'0.75rem', color:'#c0392b', fontFamily:'monospace', marginTop:4 }}>{e}</div>)}
          </div>
        )}
      </div>
    </div>
  )
}

// ── Root Admin ─────────────────────────────────────────────────────────────────
export default function Admin() {
  const [tab, setTab] = useState('dashboard')
  const [admin, setAdmin] = useState(null)
  const [checking, setChecking] = useState(true)
  const nav = useNavigate()

  useEffect(() => {
    api.me().then(setAdmin).catch(() => nav('/login')).finally(() => setChecking(false))
  }, [])

  async function logout() {
    await api.logout().catch(() => {})
    nav('/login')
  }

  if (checking) return <div style={{ ...s.page, alignItems:'center', justifyContent:'center' }}>Checking auth…</div>

  return (
    <div style={s.page}>
      <div style={s.side}>
        <div style={s.sideTop}>
          <div style={s.logo}>Scripta</div>
          <div style={s.subt}>Admin panel</div>
        </div>
        <nav style={s.nav}>
          {[['dashboard','Dashboard'],['books','Books'],['import','Import CSV']].map(([key,label]) => (
            <button key={key} style={s.navLink(tab===key)} onClick={() => setTab(key)}>{label}</button>
          ))}
          <Link to="/" style={{ ...s.navLink(false), display:'block', marginTop:8, color:'var(--ink-faint)', textDecoration:'none' }}>← Library</Link>
        </nav>
        <div style={s.sideBot}>
          {admin && <div style={s.email}>{admin.email}</div>}
          <button style={s.logout} onClick={logout}>Sign out</button>
        </div>
      </div>
      <div style={s.main}>
        <div style={s.inner}>
          {tab === 'dashboard' && <Dashboard />}
          {tab === 'books'     && <Books />}
          {tab === 'import'    && <Import />}
        </div>
      </div>
    </div>
  )
}
