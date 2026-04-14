const jwt = require('jsonwebtoken')

const SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production'
const COOKIE = 'scripta_token'

function signToken(payload) {
  return jwt.sign(payload, SECRET, { expiresIn: '24h' })
}

function verifyToken(token) {
  try {
    return jwt.verify(token, SECRET)
  } catch {
    return null
  }
}

function requireAdmin(req, res, next) {
  const token = req.cookies?.[COOKIE] ||
    (req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.slice(7)
      : null)

  if (!token) return res.status(401).json({ error: 'Unauthorized' })

  const payload = verifyToken(token)
  if (!payload || payload.role !== 'admin') {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  req.admin = payload
  next()
}

module.exports = { signToken, verifyToken, requireAdmin, COOKIE }
