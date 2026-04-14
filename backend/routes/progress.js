const router = require('express').Router()
const { query } = require('../lib/db')

router.get('/', async (req, res) => {
  try {
    const { session_id, book_id } = req.query
    if (!session_id) return res.status(400).json({ error: 'session_id required' })

    if (book_id) {
      const rows = await query(
        'SELECT * FROM reading_progress WHERE session_id = $1 AND book_id = $2',
        [session_id, parseInt(book_id)]
      )
      return res.json(rows[0] || null)
    }

    const rows = await query(
      'SELECT * FROM reading_progress WHERE session_id = $1 ORDER BY updated_at DESC',
      [session_id]
    )
    res.json(rows)
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to fetch progress' })
  }
})

router.post('/', async (req, res) => {
  try {
    const { session_id, book_id, current_page, total_pages } = req.body
    if (!session_id || !book_id || !current_page) {
      return res.status(400).json({ error: 'session_id, book_id, current_page required' })
    }

    const rows = await query(
      `INSERT INTO reading_progress (session_id, book_id, current_page, total_pages, updated_at)
       VALUES ($1,$2,$3,$4,NOW())
       ON CONFLICT (session_id, book_id)
       DO UPDATE SET current_page=$3, total_pages=COALESCE($4, reading_progress.total_pages), updated_at=NOW()
       RETURNING *`,
      [session_id, book_id, current_page, total_pages || null]
    )
    res.json(rows[0])
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Failed to save progress' })
  }
})

module.exports = router
