const router = require('express').Router()
const { query } = require('../lib/db')
const cache = require('../lib/cache')

const PUBLIC = `id, title, author, year, genre, pages, isbn, description,
  cover_url, views, featured, published, created_at, (pdf_data IS NOT NULL) AS has_pdf`

router.get('/', async (req, res) => {
  try {
    const q = (req.query.q || '').trim()
    if (!q) return res.status(400).json({ error: 'q parameter required' })

    const ck = `search:${q.toLowerCase()}`
    const cached = cache.get(ck)
    if (cached) return res.json(cached)

    const books = await query(
      `SELECT ${PUBLIC} FROM books
       WHERE published = TRUE AND (title ILIKE $1 OR author ILIKE $1 OR description ILIKE $1)
       ORDER BY views DESC LIMIT 40`,
      [`%${q}%`]
    )

    const result = { query: q, count: books.length, books }
    cache.set(ck, result, 30)
    res.json(result)
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Search failed' })
  }
})

module.exports = router
