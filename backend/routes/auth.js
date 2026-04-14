const router = require('express').Router()
const bcrypt = require('bcryptjs')
const { query } = require('../lib/db')
const { signToken, requireAdmin, COOKIE } = require('../lib/auth')
const { rateLimit } = require('../lib/ratelimit')

// POST /auth/login
router.post('/login', rateLimit(10, 60000), async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) return res.status(400).json({ error: 'email and password required' })

    const rows = await query('SELECT * FROM admins WHERE email = $1', [email])
    const hash = rows[0]?.password_hash || '$2a$12$invalidhashforconstanttime000000'
    const match = await bcrypt.compare(password, hash)

    if (!rows[0] || !match) return res.status(401).json({ error: 'Invalid email or password' })

    const token = signToken({ id: rows[0].id, email: rows[0].email, role: 'admin' })

    res.cookie(COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000
    })

    res.json({ message: 'Logged in', admin: { id: rows[0].id, email: rows[0].email } })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Login failed' })
  }
})

// POST /auth/logout
router.post('/logout', (req, res) => {
  res.clearCookie(COOKIE)
  res.json({ message: 'Logged out' })
})

// GET /auth/me
router.get('/me', requireAdmin, (req, res) => {
  res.json({ id: req.admin.id, email: req.admin.email, role: req.admin.role })
})

module.exports = router
