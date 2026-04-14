import { useState } from 'react'

const PALETTE = [
  ['#1a2744','#6b8cda'], ['#1a2e1a','#6bc47a'], ['#2e1a1a','#da6b6b'],
  ['#2a1a2e','#b06bda'], ['#1a2a2e','#6bbfda'], ['#2e2a1a','#dab86b'],
  ['#1e1e2e','#8b8bda'], ['#1a2a22','#6bd4a8'],
]

function hashTitle(title) {
  let h = 0
  for (let i = 0; i < title.length; i++) h = (h * 31 + title.charCodeAt(i)) & 0xfffffff
  return h % PALETTE.length
}

export default function BookCover({ book, width = 120, height = 176, className }) {
  const [err, setErr] = useState(false)
  const isbn = book.isbn?.replace(/[^0-9X]/gi, '')
  const src = !err && (book.cover_url || (isbn ? `https://covers.openlibrary.org/b/isbn/${isbn}-M.jpg` : null))

  const [bg, accent] = PALETTE[hashTitle(book.title || '')]
  const initials = (book.author || book.title || '?').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()

  if (src) return (
    <img
      src={src}
      alt={`Cover of ${book.title}`}
      onError={() => setErr(true)}
      style={{ width, height, objectFit:'cover', borderRadius:'var(--radius-sm)', display:'block', flexShrink:0 }}
      className={className}
    />
  )

  return (
    <div style={{
      width, height, borderRadius:'var(--radius-sm)', background:bg,
      display:'flex', flexDirection:'column', justifyContent:'space-between',
      padding:'0.65rem', flexShrink:0, overflow:'hidden', position:'relative',
    }} className={className}>
      <div style={{
        fontSize: width < 80 ? '0.6rem' : width < 130 ? '0.75rem' : '0.9rem',
        fontFamily:'var(--serif)', color:'rgba(255,255,255,0.88)', lineHeight:1.35,
        display:'-webkit-box', WebkitLineClamp:5, WebkitBoxOrient:'vertical', overflow:'hidden',
      }}>
        {book.title}
      </div>
      <div style={{ fontSize:'0.6rem', color:accent, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', fontWeight:500 }}>
        {book.author}
      </div>
      <div style={{
        position:'absolute', bottom:8, right:8, width:28, height:28,
        borderRadius:'50%', background:`${accent}30`,
        display:'flex', alignItems:'center', justifyContent:'center',
        fontSize:'0.6rem', color:accent, fontWeight:700,
      }}>
        {initials}
      </div>
    </div>
  )
}
