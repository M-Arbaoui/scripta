const store = new Map()

setInterval(() => {
  const now = Date.now()
  for (const [k, v] of store.entries()) {
    if (v.resetAt < now) store.delete(k)
  }
}, 5 * 60 * 1000)

function rateLimit(limit = 100, windowMs = 60000) {
  return (req, res, next) => {
    const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip || 'unknown'
    const key = `${ip}:${req.path}`
    const now = Date.now()
    const entry = store.get(key)

    if (!entry || entry.resetAt < now) {
      store.set(key, { count: 1, resetAt: now + windowMs })
      return next()
    }

    entry.count++
    if (entry.count > limit) {
      return res.status(429).json({ error: 'Too many requests. Please slow down.' })
    }
    next()
  }
}

module.exports = { rateLimit }
