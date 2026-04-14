const router = require('express').Router()
const multer = require('multer')
const { query } = require('../lib/db')
const { requireAdmin } = require('../lib/auth')
const cache = require('../lib/cache')

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (_, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true)
    else cb(new Error('Only PDF files allowed'))
  }
})

const PUBLIC = `id, title, author, year, genre, pages, isbn, description,
  cover_url, external_url, gutenberg_id, views, featured, published,
  created_at, updated_at, (pdf_data IS NOT NULL) AS has_pdf`

// GET /books
router.get('/', async (req, res) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page)  || 1)
    const limit = Math.min(50, parseInt(req.query.limit) || 20)
    const genre = req.query.genre || ''
    const offset = (page - 1) * limit
    const ck = `books:${page}:${limit}:${genre}`
    const cached = cache.get(ck)
    if (cached) return res.json(cached)

    const conds = ['b.published = TRUE']
    const params = []
    if (genre) { params.push(`%${genre}%`); conds.push(`b.genre ILIKE $${params.length}`) }
    const where = `WHERE ${conds.join(' AND ')}`

    const [books, count] = await Promise.all([
      query(`SELECT ${PUBLIC} FROM books b ${where} ORDER BY b.featured DESC, b.created_at DESC LIMIT $${params.length+1} OFFSET $${params.length+2}`, [...params, limit, offset]),
      query(`SELECT COUNT(*) AS total FROM books b ${where}`, params)
    ])
    const total = parseInt(count[0]?.total || 0)
    const result = { books, total, page, limit, has_more: page * limit < total }
    cache.set(ck, result, 60)
    res.json(result)
  } catch (e) { console.error(e); res.status(500).json({ error: 'Failed to fetch books' }) }
})

// GET /books/stats
router.get('/stats', async (req, res) => {
  try {
    const cached = cache.get('stats')
    if (cached) return res.json(cached)
    const [totals, genres, topViewed] = await Promise.all([
      query(`SELECT COUNT(*) AS total_books, COALESCE(SUM(views),0) AS total_views FROM books WHERE published = TRUE`),
      query(`SELECT genre, COUNT(*) AS count FROM books WHERE published = TRUE AND genre IS NOT NULL GROUP BY genre ORDER BY count DESC LIMIT 10`),
      query(`SELECT id, title, author, views FROM books WHERE published = TRUE ORDER BY views DESC LIMIT 5`)
    ])
    const result = {
      total_books: parseInt(totals[0]?.total_books || 0),
      total_views: parseInt(totals[0]?.total_views || 0),
      genres: genres.map(g => ({ genre: g.genre, count: parseInt(g.count) })),
      most_viewed: topViewed
    }
    cache.set('stats', result, 300)
    res.json(result)
  } catch (e) { console.error(e); res.status(500).json({ error: 'Failed to fetch stats' }) }
})

// GET /books/:id
router.get('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' })
    const rows = await query(
      `UPDATE books SET views = views + 1 WHERE id = $1 AND published = TRUE RETURNING ${PUBLIC}`, [id]
    )
    if (!rows[0]) return res.status(404).json({ error: 'Book not found' })
    const related = rows[0].genre
      ? await query(`SELECT ${PUBLIC} FROM books WHERE genre = $1 AND id != $2 AND published = TRUE ORDER BY views DESC LIMIT 4`, [rows[0].genre, id])
      : []
    res.json({ ...rows[0], related })
  } catch (e) { console.error(e); res.status(500).json({ error: 'Failed to fetch book' }) }
})

// GET /books/:id/pdf
router.get('/:id/pdf', async (req, res) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' })
    const rows = await query('SELECT pdf_data, pdf_name FROM books WHERE id = $1 AND published = TRUE', [id])
    if (!rows[0]) return res.status(404).json({ error: 'Book not found' })
    if (!rows[0].pdf_data) return res.status(404).json({ error: 'No PDF available' })
    res.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename="${rows[0].pdf_name || 'book.pdf'}"`, 'Cache-Control': 'public, max-age=3600' })
    res.send(rows[0].pdf_data)
  } catch (e) { console.error(e); res.status(500).json({ error: 'Failed to serve PDF' }) }
})

// POST /books (admin)
router.post('/', requireAdmin, async (req, res) => {
  try {
    const { title, author, year, genre, pages, isbn, description, cover_url, external_url, gutenberg_id, featured, published } = req.body
    if (!title || !author) return res.status(400).json({ error: 'title and author are required' })
    // clean isbn - allow duplicate-ish by not using UNIQUE constraint
    const cleanIsbn = isbn ? isbn.replace(/[-\s]/g, '').trim() : null
    const rows = await query(
      `INSERT INTO books (title, author, year, genre, pages, isbn, description, cover_url, external_url, gutenberg_id, featured, published)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING ${PUBLIC}`,
      [title, author, year||null, genre||null, pages||null, cleanIsbn,
       description||null, cover_url||null, external_url||null, gutenberg_id||null, !!featured, !!published]
    )
    cache.invalidate('books:'); cache.invalidate('stats')
    res.status(201).json(rows[0])
  } catch (e) { console.error(e); res.status(500).json({ error: 'Failed to create book' }) }
})

// PATCH /books/:id (admin)
router.patch('/:id', requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' })
    const allowed = ['title','author','year','genre','pages','isbn','description','cover_url','external_url','gutenberg_id','featured','published']
    const entries = Object.entries(req.body).filter(([k]) => allowed.includes(k))
    if (!entries.length) return res.status(400).json({ error: 'No valid fields' })
    const sets = entries.map(([k], i) => `${k} = $${i+1}`)
    const vals = entries.map(([,v]) => v)
    vals.push(id)
    const rows = await query(`UPDATE books SET ${sets.join(', ')}, updated_at = NOW() WHERE id = $${vals.length} RETURNING ${PUBLIC}`, vals)
    if (!rows[0]) return res.status(404).json({ error: 'Book not found' })
    cache.invalidate('books:'); cache.invalidate('stats')
    res.json(rows[0])
  } catch (e) { console.error(e); res.status(500).json({ error: 'Failed to update book' }) }
})

// DELETE /books/:id (admin)
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' })
    const rows = await query('DELETE FROM books WHERE id = $1 RETURNING id, title', [id])
    if (!rows[0]) return res.status(404).json({ error: 'Book not found' })
    cache.invalidate('books:'); cache.invalidate('stats')
    res.json({ message: 'Deleted', book: rows[0] })
  } catch (e) { console.error(e); res.status(500).json({ error: 'Failed to delete book' }) }
})

// POST /books/:id/pdf (admin)
router.post('/:id/pdf', requireAdmin, upload.single('pdf'), async (req, res) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' })
    if (!req.file) return res.status(400).json({ error: 'No PDF file provided' })
    const rows = await query(
      `UPDATE books SET pdf_data = $1, pdf_name = $2, updated_at = NOW() WHERE id = $3 RETURNING id, title`,
      [req.file.buffer, req.file.originalname, id]
    )
    if (!rows[0]) return res.status(404).json({ error: 'Book not found' })
    res.json({ message: 'PDF uploaded', book: rows[0] })
  } catch (e) { console.error(e); res.status(500).json({ error: 'Upload failed' }) }
})

// DELETE /books/:id/pdf (admin)
router.delete('/:id/pdf', requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id)
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid ID' })
    await query(`UPDATE books SET pdf_data = NULL, pdf_name = NULL, updated_at = NOW() WHERE id = $1`, [id])
    res.json({ message: 'PDF removed' })
  } catch (e) { console.error(e); res.status(500).json({ error: 'Failed to remove PDF' }) }
})

module.exports = router
