/**
 * /api/discover — Public book discovery via Open Library + Google Books + Gutenberg
 * No auth required. Users can search, browse, and request books.
 */
const router = require('express').Router()
const { query } = require('../lib/db')
const cache = require('../lib/cache')

const TIMEOUT = 8000

async function fetchJSON(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Scripta-Library/1.0' },
    signal: AbortSignal.timeout(TIMEOUT)
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${url}`)
  return res.json()
}

// ── Normalizers ───────────────────────────────────────────────────────────────

function normalizeOL(doc) {
  const isbn = (doc.isbn || [])[0]?.replace(/[^0-9X]/g, '') || null
  const coverId = doc.cover_i
  return {
    source:      'open_library',
    ol_key:      doc.key || null,
    title:       (doc.title || '').trim(),
    author:      (doc.author_name || [])[0]?.trim() || 'Unknown Author',
    authors:     (doc.author_name || []).slice(0, 3),
    year:        doc.first_publish_year || null,
    genre:       (doc.subject || [])[0] || null,
    pages:       doc.number_of_pages_median || null,
    isbn:        isbn,
    language:    (doc.language || [])[0] || 'en',
    cover_url:   coverId
      ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`
      : isbn
        ? `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg`
        : null,
    description:  null, // OL search doesn't include description — fetched on detail
    external_links: {
      open_library: doc.key ? `https://openlibrary.org${doc.key}` : null,
    }
  }
}

function normalizeGB(item) {
  const info = item.volumeInfo || {}
  const isbn13 = (info.industryIdentifiers || []).find(i => i.type === 'ISBN_13')?.identifier?.replace(/[^0-9X]/g, '')
  const isbn10 = (info.industryIdentifiers || []).find(i => i.type === 'ISBN_10')?.identifier?.replace(/[^0-9X]/g, '')
  const isbn = isbn13 || isbn10 || null
  const cover = info.imageLinks?.extraLarge
    || info.imageLinks?.large
    || info.imageLinks?.medium
    || info.imageLinks?.thumbnail
  return {
    source:      'google_books',
    gb_id:       item.id || null,
    title:       (info.title || '').trim(),
    author:      (info.authors || [])[0]?.trim() || 'Unknown Author',
    authors:     (info.authors || []).slice(0, 3),
    year:        info.publishedDate ? parseInt(info.publishedDate) || null : null,
    genre:       (info.categories || [])[0] || null,
    pages:       info.pageCount || null,
    isbn:        isbn,
    language:    info.language || 'en',
    cover_url:   cover ? cover.replace('http://', 'https://').replace('zoom=1', 'zoom=2') : null,
    description: info.description || null,
    external_links: {
      google_books:    item.id ? `https://books.google.com/books?id=${item.id}` : null,
      google_preview:  info.previewLink?.replace('http://', 'https://') || null,
      google_info:     info.infoLink?.replace('http://', 'https://') || null,
    }
  }
}

async function normalizeGutenberg(book) {
  const pdfUrl = book.formats?.['application/pdf']
    || Object.entries(book.formats || {}).find(([k]) => k.includes('pdf'))?.[1]
    || null
  const epubUrl = book.formats?.['application/epub+zip'] || null
  const htmlUrl = book.formats?.['text/html'] || null
  const cover = book.formats?.['image/jpeg'] || null
  const isbn = null // Gutenberg books are mostly pre-ISBN

  return {
    source:       'gutenberg',
    gutenberg_id: book.id,
    title:        (book.title || '').trim(),
    author:       (book.authors || [])[0]?.name?.split(',').reverse().join(' ').trim() || 'Unknown Author',
    authors:      (book.authors || []).map(a => a.name?.split(',').reverse().join(' ').trim()),
    year:         (book.authors || [])[0]?.birth_year || null,
    genre:        (book.bookshelves || [])[0] || (book.subjects || [])[0] || null,
    pages:        null,
    isbn:         isbn,
    language:     (book.languages || [])[0] || 'en',
    cover_url:    cover,
    description:  null,
    pdf_url:      pdfUrl,
    epub_url:     epubUrl,
    html_url:     htmlUrl,
    download_count: book.download_count || 0,
    external_links: {
      gutenberg: `https://www.gutenberg.org/ebooks/${book.id}`,
      pdf:       pdfUrl,
      epub:      epubUrl,
    }
  }
}

// ── Source fetchers ───────────────────────────────────────────────────────────

async function searchOpenLibrary(q, limit = 10) {
  try {
    const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=${limit}&fields=key,title,author_name,first_publish_year,isbn,number_of_pages_median,subject,cover_i,language`
    const data = await fetchJSON(url)
    return (data.docs || []).map(normalizeOL).filter(b => b.title)
  } catch (e) {
    console.error('OpenLibrary search error:', e.message)
    return []
  }
}

async function searchGoogleBooks(q, limit = 10) {
  try {
    const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=${limit}&printType=books&langRestrict=en`
    const data = await fetchJSON(url)
    return (data.items || []).map(normalizeGB).filter(b => b.title)
  } catch (e) {
    console.error('GoogleBooks search error:', e.message)
    return []
  }
}

async function searchGutenberg(q, limit = 8) {
  try {
    const url = `https://gutendex.com/books/?search=${encodeURIComponent(q)}&mime_type=application%2Fpdf`
    const data = await fetchJSON(url)
    const results = await Promise.all((data.results || []).slice(0, limit).map(normalizeGutenberg))
    return results.filter(b => b.title)
  } catch (e) {
    console.error('Gutenberg search error:', e.message)
    return []
  }
}

async function fetchOLDetail(olKey) {
  try {
    const data = await fetchJSON(`https://openlibrary.org${olKey}.json`)
    if (data.description) {
      return typeof data.description === 'string' ? data.description : data.description.value || null
    }
    return null
  } catch { return null }
}

async function fetchGBDetail(gbId) {
  try {
    const data = await fetchJSON(`https://www.googleapis.com/books/v1/volumes/${gbId}`)
    return data.volumeInfo?.description || null
  } catch { return null }
}

// ── Deduplication ─────────────────────────────────────────────────────────────

function mergeResults(olBooks, gbBooks, gutenbergBooks) {
  const merged = new Map()

  // Index by normalized ISBN first
  for (const book of [...olBooks, ...gbBooks]) {
    const key = book.isbn || `${book.title.toLowerCase().slice(0,30)}-${book.author.toLowerCase().slice(0,20)}`
    if (!merged.has(key)) {
      merged.set(key, { ...book })
    } else {
      // Merge: fill in missing fields from second source
      const existing = merged.get(key)
      if (!existing.description && book.description) existing.description = book.description
      if (!existing.cover_url && book.cover_url) existing.cover_url = book.cover_url
      if (!existing.pages && book.pages) existing.pages = book.pages
      if (!existing.genre && book.genre) existing.genre = book.genre
      // Merge external links
      existing.external_links = { ...existing.external_links, ...book.external_links }
      // Keep gb_id for preview links
      if (book.gb_id && !existing.gb_id) existing.gb_id = book.gb_id
      if (book.ol_key && !existing.ol_key) existing.ol_key = book.ol_key
    }
  }

  const results = Array.from(merged.values())

  // Add Gutenberg books separately (often pre-ISBN classics)
  for (const gBook of gutenbergBooks) {
    const key = `gutenberg-${gBook.gutenberg_id}`
    if (!merged.has(key)) {
      // Check if a merged result matches by title similarity
      const titleMatch = results.find(r =>
        r.title.toLowerCase().includes(gBook.title.toLowerCase().slice(0, 20)) ||
        gBook.title.toLowerCase().includes(r.title.toLowerCase().slice(0, 20))
      )
      if (titleMatch) {
        // Enrich existing with gutenberg data
        titleMatch.pdf_url = titleMatch.pdf_url || gBook.pdf_url
        titleMatch.epub_url = titleMatch.epub_url || gBook.epub_url
        titleMatch.gutenberg_id = titleMatch.gutenberg_id || gBook.gutenberg_id
        titleMatch.external_links = { ...titleMatch.external_links, ...gBook.external_links }
      } else {
        merged.set(key, gBook)
        results.push(gBook)
      }
    }
  }

  return results
}

// ── Routes ────────────────────────────────────────────────────────────────────

// GET /api/discover?q=dune
router.get('/', async (req, res) => {
  const q = (req.query.q || '').trim()
  if (!q) return res.status(400).json({ error: 'q parameter required' })
  if (q.length > 200) return res.status(400).json({ error: 'Query too long' })

  const ck = `discover:${q.toLowerCase()}`
  const cached = cache.get(ck)
  if (cached) return res.json(cached)

  try {
    const [olBooks, gbBooks, gutenbergBooks] = await Promise.all([
      searchOpenLibrary(q, 12),
      searchGoogleBooks(q, 12),
      searchGutenberg(q, 6),
    ])

    const results = mergeResults(olBooks, gbBooks, gutenbergBooks)

    const response = {
      query:   q,
      count:   results.length,
      results,
      sources: {
        open_library:      olBooks.length,
        google_books:      gbBooks.length,
        project_gutenberg: gutenbergBooks.length,
      }
    }

    cache.set(ck, response, 120) // 2 min cache
    res.json(response)
  } catch (e) {
    console.error('Discover error:', e)
    res.status(500).json({ error: 'Search failed. Please try again.' })
  }
})

// GET /api/discover/detail?isbn=...&gb_id=...&ol_key=...
router.get('/detail', async (req, res) => {
  const { isbn, gb_id, ol_key } = req.query
  if (!isbn && !gb_id && !ol_key) return res.status(400).json({ error: 'isbn, gb_id, or ol_key required' })

  const ck = `discover:detail:${isbn||''}:${gb_id||''}:${ol_key||''}`
  const cached = cache.get(ck)
  if (cached) return res.json(cached)

  try {
    const [olData, gbData] = await Promise.allSettled([
      ol_key ? fetchOLDetail(ol_key) : isbn ? fetchJSON(`https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`).then(d => {
        const b = d[`ISBN:${isbn}`]
        return b ? (typeof b.description === 'string' ? b.description : b.description?.value || null) : null
      }) : Promise.resolve(null),
      gb_id ? fetchGBDetail(gb_id) : Promise.resolve(null),
    ])

    const description = (gbData.status === 'fulfilled' && gbData.value)
      || (olData.status === 'fulfilled' && olData.value)
      || null

    // Check if we have this book in our local library
    let localBook = null
    if (isbn) {
      const rows = await query(
        `SELECT id, title, has_pdf, external_url, published FROM (
           SELECT id, title, (pdf_data IS NOT NULL) as has_pdf, external_url, published FROM books WHERE isbn = $1 AND published = TRUE LIMIT 1
         ) sub`,
        [isbn.replace(/[^0-9X]/g, '')]
      ).catch(() => [])
      localBook = rows[0] || null
    }

    const result = { description, local_book: localBook }
    cache.set(ck, result, 300)
    res.json(result)
  } catch (e) {
    console.error('Detail fetch error:', e)
    res.json({ description: null, local_book: null })
  }
})

// POST /api/discover/request — user requests a book
router.post('/request', async (req, res) => {
  const { title, author, isbn, email, note } = req.body
  if (!title) return res.status(400).json({ error: 'title required' })

  try {
    await query(
      `INSERT INTO book_requests (title, author, isbn, email, note) VALUES ($1,$2,$3,$4,$5)`,
      [title, author || null, isbn || null, email || null, note || null]
    )
    res.json({ message: 'Request submitted. We will notify you when this book becomes available.' })
  } catch (e) {
    console.error('Request error:', e)
    res.status(500).json({ error: 'Failed to submit request' })
  }
})

// GET /api/discover/requests — admin view all requests
router.get('/requests', async (req, res) => {
  // Basic token check
  const token = req.cookies?.scripta_token || req.headers.authorization?.replace('Bearer ', '')
  if (!token) return res.status(401).json({ error: 'Unauthorized' })
  try {
    const { verifyToken } = require('../lib/auth')
    const payload = verifyToken(token)
    if (!payload || payload.role !== 'admin') return res.status(401).json({ error: 'Unauthorized' })
    const rows = await query('SELECT * FROM book_requests ORDER BY created_at DESC')
    res.json({ requests: rows })
  } catch(e) {
    res.status(500).json({ error: 'Failed to fetch requests' })
  }
})

module.exports = router
module.exports._helpers = { searchOpenLibrary, searchGoogleBooks, searchGutenberg }
