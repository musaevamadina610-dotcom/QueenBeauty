const express = require('express')
const cors    = require('cors')

// Initialize DB on startup (creates tables + seeds data)
require('./db')

const bookingsRouter    = require('./routes/bookings')
const specialistsRouter = require('./routes/specialists')
const servicesRouter    = require('./routes/services')
const authRouter        = require('./routes/auth')
const adminRouter       = require('./routes/admin')
const reviewsRouter     = require('./routes/reviews')
const galleryRouter     = require('./routes/gallery')
const messagesRouter    = require('./routes/messages')
const uploadRouter      = require('./routes/upload')
const path              = require('path')

const app  = express()
const PORT = process.env.PORT || 5000

// ── Middleware ──
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000'] }))
app.use(express.json())

// ── Static uploads ──
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// ── Routes ──
app.use('/api/auth',        authRouter)
app.use('/api/bookings',    bookingsRouter)
app.use('/api/specialists', specialistsRouter)
app.use('/api/services',    servicesRouter)
app.use('/api/admin',       adminRouter)
app.use('/api/reviews',     reviewsRouter)
app.use('/api/gallery',     galleryRouter)
app.use('/api/messages',    messagesRouter)
app.use('/api/upload',      uploadRouter)

// ── Health check ──
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, message: 'Queen Beauty API работает!', time: new Date().toISOString() })
})

// ── 404 handler ──
app.use((req, res) => {
  res.status(404).json({ ok: false, error: `Роут ${req.method} ${req.path} не найден` })
})

// ── Global error handler ──
app.use((err, _req, res, _next) => {
  console.error('[ERROR]', err.stack)
  res.status(500).json({ ok: false, error: err.message || 'Внутренняя ошибка сервера' })
})

app.listen(PORT, () => {
  console.log(`✨ Queen Beauty API запущен: http://localhost:${PORT}`)
  console.log(`   Health: http://localhost:${PORT}/api/health`)
})
