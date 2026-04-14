import { useEffect, useState, useRef, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api } from '../api'

function getSessionId() {
  let id = localStorage.getItem('scripta_session')
  if (!id) { id = crypto.randomUUID(); localStorage.setItem('scripta_session', id) }
  return id
}

const s = {
  page:    { height:'100vh', background:'#111', display:'flex', flexDirection:'column', color:'white' },
  header:  { display:'flex', alignItems:'center', gap:12, padding:'10px 16px', borderBottom:'1px solid #222', flexShrink:0 },
  back:    { color:'#888', background:'none', border:'none', display:'flex', alignItems:'center', gap:4, fontSize:'0.875rem', cursor:'pointer' },
  title:   { flex:1, fontFamily:'var(--serif)', fontSize:'0.9rem', color:'#ccc', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' },
  toolbar: { display:'flex', alignItems:'center', gap:12 },
  tbBtn:   { background:'none', border:'none', color:'#888', display:'flex', alignItems:'center', padding:6, cursor:'pointer', borderRadius:4 },
  progress:{ height:2, background:'#222', flexShrink:0 },
  bar:     (pct) => ({ height:'100%', background:'var(--accent)', width:`${pct}%`, transition:'width 0.3s' }),
  resume:  { display:'flex', alignItems:'center', justifyContent:'space-between', padding:'8px 16px',
    background:'rgba(42,74,62,0.3)', borderBottom:'1px solid rgba(42,74,62,0.5)', flexShrink:0 },
  resumeTxt:{ fontSize:'0.8rem', color:'#9dc9b8' },
  resumeBtns:{ display:'flex', gap:12 },
  resumeBtn:{ background:'none', border:'none', fontSize:'0.78rem', cursor:'pointer', color:'#9dc9b8' },
  iframe:  { flex:1, border:'none', width:'100%' },
  spinner: { flex:1, display:'flex', alignItems:'center', justifyContent:'center', color:'#555' },
  noBook:  { flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:12, color:'#888' },
}

export default function Reader() {
  const { id } = useParams()
  const [book, setBook] = useState(null)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [savedPage, setSavedPage] = useState(null)
  const [showResume, setShowResume] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const iframeRef = useRef(null)
  const containerRef = useRef(null)
  const saveTimer = useRef(null)
  const sessionId = getSessionId()
  const pdfUrl = api.getPdfUrl(id)

  useEffect(() => {
    api.getBook(id).then(setBook).catch(() => {}).finally(() => setLoading(false))
    api.getProgress(sessionId, id).then(p => {
      if (p?.current_page > 1) { setSavedPage(p.current_page); setTotal(p.total_pages || 0); setShowResume(true) }
    }).catch(() => {})
  }, [id])

  const saveProgress = useCallback((pg, tot) => {
    clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => {
      api.saveProgress(sessionId, parseInt(id), pg, tot).catch(() => {})
    }, 2000)
  }, [id, sessionId])

  useEffect(() => {
    const onMsg = (e) => {
      if (e.data?.type === 'pdf-page-change') {
        setPage(e.data.page); setTotal(e.data.total)
        saveProgress(e.data.page, e.data.total)
      }
    }
    window.addEventListener('message', onMsg)
    return () => window.removeEventListener('message', onMsg)
  }, [saveProgress])

  useEffect(() => {
    const onFs = () => setIsFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  function toggleFullscreen() {
    if (!document.fullscreenElement) containerRef.current?.requestFullscreen()
    else document.exitFullscreen()
  }

  function resume() {
    if (iframeRef.current) iframeRef.current.src = `${pdfUrl}#page=${savedPage}`
    setShowResume(false)
  }

  const pct = total > 0 ? Math.round((page / total) * 100) : 0

  if (loading) return <div style={s.page}><div style={s.spinner}>Loading…</div></div>

  if (!book?.has_pdf) return (
    <div style={s.page}>
      <div style={s.noBook}>
        <p>No PDF available for this book.</p>
        <Link to={`/books/${id}`} style={{ color:'var(--accent)', fontSize:'0.875rem' }}>← Back to book</Link>
      </div>
    </div>
  )

  return (
    <div ref={containerRef} style={s.page}>
      <div style={s.header}>
        <Link to={`/books/${id}`} style={s.back}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M9 2L4 7l5 5"/></svg>
          Back
        </Link>
        <span style={s.title}>{book?.title}</span>
        <div style={s.toolbar}>
          {total > 0 && <span style={{ fontSize:'0.75rem', color:'#666' }}>{page} / {total}</span>}
          <a href={pdfUrl} download title="Download" style={s.tbBtn}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 1v8M4 6l3 3 3-3"/><path d="M1 10v1a1 1 0 001 1h10a1 1 0 001-1v-1"/>
            </svg>
          </a>
          <button onClick={toggleFullscreen} style={s.tbBtn} title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}>
            {isFullscreen
              ? <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M4 1H1v3M10 1h3v3M4 13H1v-3M13 13h-3v-3"/></svg>
              : <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M1 4V1h3M10 1h3v3M1 10v3h3M13 10v3h-3"/></svg>
            }
          </button>
        </div>
      </div>

      <div style={s.progress}><div style={s.bar(pct)} /></div>

      {showResume && (
        <div style={s.resume}>
          <span style={s.resumeTxt}>Resume from page {savedPage}?</span>
          <div style={s.resumeBtns}>
            <button onClick={resume} style={s.resumeBtn}>Resume</button>
            <button onClick={() => setShowResume(false)} style={{ ...s.resumeBtn, color:'#666' }}>Dismiss</button>
          </div>
        </div>
      )}

      <iframe ref={iframeRef} src={pdfUrl} style={s.iframe} title={`Read: ${book?.title}`} allow="fullscreen" />
    </div>
  )
}
