import { Link } from 'react-router-dom'
import BookCover from './BookCover'

export default function BookCard({ book, view = 'grid' }) {
  if (view === 'list') {
    return (
      <Link to={`/books/${book.id}`} style={{
        display:'flex', gap:12, padding:'12px 0',
        borderBottom:'1px solid var(--border)',
        textDecoration:'none', color:'inherit',
      }}>
        <BookCover book={book} width={52} height={76} />
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ display:'flex', alignItems:'baseline', gap:8, marginBottom:2 }}>
            <span style={{ fontFamily:'var(--serif)', fontSize:'0.95rem', color:'var(--ink)',
              whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
              {book.title}
            </span>
            {book.has_pdf && <span style={{ fontSize:'0.65rem', color:'var(--accent)', flexShrink:0 }}>PDF</span>}
            {book.featured && <span style={{ fontSize:'0.65rem', color:'#b8860b', flexShrink:0 }}>★</span>}
          </div>
          <div style={{ fontSize:'0.78rem', color:'var(--ink-faint)' }}>
            {book.author}{book.year ? ` · ${book.year}` : ''}{book.genre ? ` · ${book.genre}` : ''}
          </div>
          {book.description && (
            <div style={{ fontSize:'0.78rem', color:'var(--ink-soft)', marginTop:4,
              display:'-webkit-box', WebkitLineClamp:1, WebkitBoxOrient:'vertical', overflow:'hidden' }}>
              {book.description}
            </div>
          )}
        </div>
        <div style={{ fontSize:'0.72rem', color:'var(--ink-faint)', flexShrink:0, paddingTop:2 }}>
          {(book.views||0).toLocaleString()} views
        </div>
      </Link>
    )
  }

  return (
    <Link to={`/books/${book.id}`} style={{ display:'flex', flexDirection:'column', textDecoration:'none', color:'inherit' }}>
      <div style={{ position:'relative', marginBottom:10 }}>
        <BookCover book={book} width="100%" height={180} />
        {book.featured && (
          <span style={{
            position:'absolute', top:6, right:6,
            background:'rgba(184,134,11,0.9)', color:'white',
            fontSize:'0.6rem', padding:'2px 6px', borderRadius:3, fontWeight:600,
          }}>★ Featured</span>
        )}
      </div>
      <div style={{ fontFamily:'var(--serif)', fontSize:'0.9rem', color:'var(--ink)', lineHeight:1.3, marginBottom:2,
        display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' }}>
        {book.title}
      </div>
      <div style={{ fontSize:'0.75rem', color:'var(--ink-faint)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
        {book.author}
      </div>
      {book.has_pdf && (
        <div style={{ fontSize:'0.65rem', color:'var(--accent)', marginTop:2 }}>PDF available</div>
      )}
    </Link>
  )
}
