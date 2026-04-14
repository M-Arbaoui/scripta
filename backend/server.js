require('dotenv').config()
const express = require('express')
const cors = require('cors')
const path = require('path')
const cookieParser = require('cookie-parser')
const { initDB, checkConnection } = require('./lib/db')
const { rateLimit } = require('./lib/ratelimit')

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }))
app.use(express.json({ limit: '10mb' }))
app.use(cookieParser())
app.use(rateLimit(150, 60000))

app.use('/api/books',    require('./routes/books'))
app.use('/api/auth',     require('./routes/auth'))
app.use('/api/search',   require('./routes/search'))
app.use('/api/progress', require('./routes/progress'))
app.use('/api/admin',    require('./routes/admin'))
app.use('/api/lookup',   require('./routes/lookup'))
app.use('/api/discover', require('./routes/discover'))

app.get('/api/status', async (req, res) => {
  const dbOk = await checkConnection()
  res.status(dbOk ? 200 : 503).json({
    status: dbOk ? 'ok' : 'degraded',
    service: 'scripta',
    timestamp: new Date().toISOString(),
    checks: { api: 'ok', database: dbOk ? 'ok' : 'error' }
  })
})

const FRONTEND = path.join(__dirname, '../frontend/dist')
app.use(express.static(FRONTEND))
app.get('*', (req, res) => res.sendFile(path.join(FRONTEND, 'index.html')))

initDB().then(() => {
  app.listen(PORT, () => console.log(`📚 Scripta running on port ${PORT}`))
}).catch(err => { console.error('DB init failed:', err); process.exit(1) })
