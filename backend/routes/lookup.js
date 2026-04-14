const router = require('express').Router()
const { requireAdmin } = require('../lib/auth')

// Search Open Library + Google Books simultaneously
router.get('/search', requireAdmin, async (req, res) => {
  const q = (req.query.q || '').trim()
  if (!q) return res.status(400).json({ error: 'q required' })

  try {
    const [olRes, gbRes] = await Promise.allSettled([
      searchOpenLibrary(q),
      searchGoogleBooks(q),
    ])

    const olBooks = olRes.status === 'fulfilled' ? olRes.value : []
    const gbBooks = gbRes.status === 'fulfilled' ? gbRes.value : []

    // Merge results, deduplicate by ISBN
    const seen = new Set()
    const results = []
    for (const book of [...olBooks, ...gbBooks]) {
      const key = book.isbn || `${book.title}-${book.author}`.toLowerCase()
      if (!seen.has(key)) { seen.add(key); results.push(book) }
    }

    res.json({ results: results.slice(0, 20), sources: { open_library: olBooks.length, google_books: gbBooks.length } })
  } catch (e) {
    console.error('Lookup error:', e)
    res.status(500).json({ error: 'Lookup failed' })
  }
})

// Fetch single book by ISBN from Open Library + Google Books
router.get('/isbn/:isbn', requireAdmin, async (req, res) => {
  const isbn = req.params.isbn.replace(/[-\s]/g, '')
  try {
    const [ol, gb] = await Promise.allSettled([
      fetchOpenLibraryByIsbn(isbn),
      fetchGoogleBooksByIsbn(isbn),
    ])
    const olData = ol.status === 'fulfilled' ? ol.value : null
    const gbData = gb.status === 'fulfilled' ? gb.value : null

    // Merge: prefer Open Library for cover, Google Books for description
    const merged = {
      title:       olData?.title       || gbData?.title       || '',
      author:      olData?.author      || gbData?.author      || '',
      year:        olData?.year        || gbData?.year        || null,
      genre:       olData?.genre       || gbData?.genre       || '',
      pages:       olData?.pages       || gbData?.pages       || null,
      isbn:        isbn,
      description: gbData?.description || olData?.description || '',
      cover_url:   olData?.cover_url   || gbData?.cover_url   || '',
      sources: { open_library: !!olData, google_books: !!gbData }
    }

    if (!merged.title) return res.status(404).json({ error: 'Book not found for this ISBN' })
    res.json(merged)
  } catch (e) {
    console.error('ISBN lookup error:', e)
    res.status(500).json({ error: 'ISBN lookup failed' })
  }
})

// Search Project Gutenberg
router.get('/gutenberg', requireAdmin, async (req, res) => {
  const q = (req.query.q || '').trim()
  if (!q) return res.status(400).json({ error: 'q required' })
  try {
    const results = await searchGutenberg(q)
    res.json({ results })
  } catch (e) {
    console.error('Gutenberg error:', e)
    res.status(500).json({ error: 'Gutenberg search failed' })
  }
})

// ── Helpers ──────────────────────────────────────────────────────────────────

async function fetchJSON(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'Scripta/1.0' }, signal: AbortSignal.timeout(8000) })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

async function searchOpenLibrary(q) {
  const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=10&fields=key,title,author_name,first_publish_year,isbn,number_of_pages_median,subject,cover_i`
  const data = await fetchJSON(url)
  return (data.docs || []).map(doc => {
    const isbn = doc.isbn?.[0] || ''
    return {
      title:     doc.title || '',
      author:    doc.author_name?.[0] || '',
      year:      doc.first_publish_year || null,
      genre:     doc.subject?.[0] || '',
      pages:     doc.number_of_pages_median || null,
      isbn:      isbn,
      cover_url: doc.cover_i ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg` : (isbn ? `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg` : ''),
      source:    'Open Library',
      ol_key:    doc.key || '',
    }
  })
}

async function fetchOpenLibraryByIsbn(isbn) {
  const url = `https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`
  const data = await fetchJSON(url)
  const book = data[`ISBN:${isbn}`]
  if (!book) return null
  return {
    title:     book.title || '',
    author:    book.authors?.[0]?.name || '',
    year:      book.publish_date ? parseInt(book.publish_date) || null : null,
    genre:     book.subjects?.[0]?.name || '',
    pages:     book.number_of_pages || null,
    isbn:      isbn,
    cover_url: book.cover?.large || book.cover?.medium || `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg`,
    description: book.excerpts?.[0]?.text || '',
  }
}

async function searchGoogleBooks(q) {
  const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=10&printType=books`
  const data = await fetchJSON(url)
  return (data.items || []).map(item => {
    const info = item.volumeInfo || {}
    const isbn = info.industryIdentifiers?.find(i => i.type === 'ISBN_13')?.identifier
      || info.industryIdentifiers?.find(i => i.type === 'ISBN_10')?.identifier || ''
    return {
      title:       info.title || '',
      author:      info.authors?.[0] || '',
      year:        info.publishedDate ? parseInt(info.publishedDate) || null : null,
      genre:       info.categories?.[0] || '',
      pages:       info.pageCount || null,
      isbn:        isbn,
      cover_url:   info.imageLinks?.thumbnail?.replace('http://','https://') || '',
      description: info.description || '',
      source:      'Google Books',
    }
  })
}

async function fetchGoogleBooksByIsbn(isbn) {
  const url = `https://www.googleapis.com/books/v1/volumes?q=isbn:${isbn}`
  const data = await fetchJSON(url)
  const item = data.items?.[0]
  if (!item) return null
  const info = item.volumeInfo || {}
  return {
    title:       info.title || '',
    author:      info.authors?.[0] || '',
    year:        info.publishedDate ? parseInt(info.publishedDate) || null : null,
    genre:       info.categories?.[0] || '',
    pages:       info.pageCount || null,
    isbn:        isbn,
    cover_url:   info.imageLinks?.thumbnail?.replace('http://','https://') || '',
    description: info.description || '',
  }
}

async function searchGutenberg(q) {
  const url = `https://gutendex.com/books/?search=${encodeURIComponent(q)}&mime_type=application/pdf`
  const data = await fetchJSON(url)
  return (data.results || []).slice(0, 10).map(book => {
    const pdfUrl = book.formats?.['application/pdf']
      || book.formats?.['text/html']
      || Object.values(book.formats || {}).find(u => u.endsWith('.pdf'))
      || ''
    const coverUrl = book.formats?.['image/jpeg'] || ''
    return {
      gutenberg_id: book.id,
      title:        book.title || '',
      author:       book.authors?.[0]?.name || '',
      year:         book.authors?.[0]?.birth_year || null,
      genre:        book.bookshelves?.[0] || book.subjects?.[0] || '',
      cover_url:    coverUrl,
      pdf_url:      pdfUrl,
      languages:    book.languages || [],
      source:       'Project Gutenberg',
    }
  })
}

module.exports = router
