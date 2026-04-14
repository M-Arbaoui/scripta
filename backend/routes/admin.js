const router = require('express').Router()
const { query } = require('../lib/db')
const { requireAdmin } = require('../lib/auth')
const cache = require('../lib/cache')

const PUBLIC = `id, title, author, year, genre, pages, isbn, description,
  cover_url, views, featured, published, created_at, updated_at, (pdf_data IS NOT NULL) AS has_pdf`

// GET /admin/books — all books including drafts
router.get('/books', requireAdmin, async (req, res) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page)  || 1)
    const limit = Math.min(50, parseInt(req.query.limit) || 25)
    const offset = (page - 1) * limit

    const [books, count] = await Promise.all([
      query(`SELECT ${PUBLIC} FROM books ORDER BY created_at DESC LIMIT $1 OFFSET $2`, [limit, offset]),
      query('SELECT COUNT(*) AS total FROM books')
    ])

    res.json({ books, total: parseInt(count[0]?.total || 0), page, limit })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to fetch books' })
  }
})

// POST /admin/import — CSV bulk import
router.post('/import', requireAdmin, async (req, res) => {
  try {
    const { rows: csvRows } = req.body
    if (!Array.isArray(csvRows) || csvRows.length === 0) {
      return res.status(400).json({ error: 'Send { rows: [...] } with book objects' })
    }
    if (csvRows.length > 500) {
      return res.status(400).json({ error: 'Max 500 rows per import' })
    }

    let imported = 0, skipped = 0
    const errors = []

    for (let i = 0; i < csvRows.length; i++) {
      const r = csvRows[i]
      if (!r.title || !r.author) {
        errors.push(`Row ${i+1}: title and author required`)
        skipped++
        continue
      }
      try {
        const result = await query(
          `INSERT INTO books (title, author, year, genre, pages, isbn, description, featured, published)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
           ON CONFLICT (isbn) DO NOTHING`,
          [r.title, r.author, r.year||null, r.genre||null, r.pages||null,
           r.isbn||null, r.description||null, !!r.featured, !!r.published]
        )
        if (result) imported++
        else skipped++
      } catch {
        skipped++
      }
    }

    cache.invalidate('books:'); cache.invalidate('stats')
    res.json({ imported, skipped, errors, total: csvRows.length })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Import failed' })
  }
})

module.exports = router
