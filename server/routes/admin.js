const express     = require('express')
const router      = express.Router()
const db          = require('../db')
const { requireAuth, requireAdmin } = require('../middleware/auth')

// GET /api/admin/stats
router.get('/stats', requireAuth, requireAdmin, (req, res) => {
  try {
    const total     = db.prepare(`SELECT COUNT(*) as n FROM bookings`).get().n
    const confirmed = db.prepare(`SELECT COUNT(*) as n FROM bookings WHERE status='confirmed'`).get().n
    const cancelled = db.prepare(`SELECT COUNT(*) as n FROM bookings WHERE status='cancelled'`).get().n
    const completed = db.prepare(`SELECT COUNT(*) as n FROM bookings WHERE status='completed'`).get().n
    const users     = db.prepare(`SELECT COUNT(*) as n FROM users`).get().n
    const today     = new Date().toISOString().split('T')[0]
    const todayB    = db.prepare(`SELECT COUNT(*) as n FROM bookings WHERE date=?`).get(today).n
    res.json({ ok: true, data: { total, confirmed, cancelled, completed, users, today: todayB } })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// GET /api/admin/bookings?status=confirmed&date=2026-03-27
router.get('/bookings', requireAuth, requireAdmin, (req, res) => {
  try {
    const { status, date, specialist_id } = req.query
    let sql = `SELECT b.*, u.name as user_name, u.email as user_email, s.name as spec_name_full
               FROM bookings b
               LEFT JOIN users u ON b.user_id = u.id
               LEFT JOIN specialists s ON b.specialist_id = s.id
               WHERE 1=1`
    const params = []
    if (status)        { sql += ` AND b.status = ?`;          params.push(status) }
    if (date)          { sql += ` AND b.date = ?`;            params.push(date) }
    if (specialist_id) { sql += ` AND b.specialist_id = ?`;   params.push(specialist_id) }
    sql += ` ORDER BY b.date DESC, b.time ASC`
    res.json({ ok: true, data: db.prepare(sql).all(...params) })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// PATCH /api/admin/bookings/:id — update status, specialist, etc.
router.patch('/bookings/:id', requireAuth, requireAdmin, (req, res) => {
  try {
    const { status } = req.body
    const allowed = ['confirmed', 'cancelled', 'completed']
    if (!allowed.includes(status))
      return res.status(400).json({ ok: false, error: 'Недопустимый статус' })
    db.prepare(`UPDATE bookings SET status = ? WHERE id = ?`).run(status, req.params.id)
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// GET /api/admin/users
router.get('/users', requireAuth, requireAdmin, (req, res) => {
  try {
    const users = db.prepare(`SELECT id, name, full_name, email, phone, role, is_admin, gender, birth_date, created_at FROM users ORDER BY created_at DESC`).all()
    res.json({ ok: true, data: users })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// PATCH /api/admin/users/:id/admin — toggle admin role
router.patch('/users/:id/admin', requireAuth, requireAdmin, (req, res) => {
  try {
    const { is_admin } = req.body
    db.prepare(`UPDATE users SET is_admin = ? WHERE id = ?`).run(is_admin ? 1 : 0, req.params.id)
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// ── SERVICES CRUD ──

// POST /api/admin/services
router.post('/services', requireAuth, requireAdmin, (req, res) => {
  try {
    const { title, category, icon, duration, price, gradient } = req.body
    if (!title || !category) return res.status(400).json({ ok: false, error: 'Название и категория обязательны' })
    const result = db.prepare(`
      INSERT INTO services (title, category, icon, duration, price, gradient)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(title, category, icon || 'star', duration || '60 мин', price || '0 ₸', gradient || 'from-gray-200 to-gray-300')
    const item = db.prepare('SELECT * FROM services WHERE id = ?').get(result.lastInsertRowid)
    res.status(201).json({ ok: true, data: item })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// PUT /api/admin/services/:id
router.put('/services/:id', requireAuth, requireAdmin, (req, res) => {
  try {
    const { title, category, icon, duration, price, gradient } = req.body
    db.prepare(`
      UPDATE services SET title = ?, category = ?, icon = ?, duration = ?, price = ?, gradient = ?
      WHERE id = ?
    `).run(title, category, icon, duration, price, gradient, req.params.id)
    const item = db.prepare('SELECT * FROM services WHERE id = ?').get(req.params.id)
    res.json({ ok: true, data: item })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// DELETE /api/admin/services/:id
router.delete('/services/:id', requireAuth, requireAdmin, (req, res) => {
  try {
    db.prepare('DELETE FROM services WHERE id = ?').run(req.params.id)
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// ── SPECIALISTS CRUD ──

// POST /api/admin/specialists
router.post('/specialists', requireAuth, requireAdmin, (req, res) => {
  try {
    const { name, role, experience, img, tags } = req.body
    if (!name || !role) return res.status(400).json({ ok: false, error: 'Имя и роль обязательны' })
    const result = db.prepare(`
      INSERT INTO specialists (name, role, experience, img, tags, rating, reviews)
      VALUES (?, ?, ?, ?, ?, 5.0, 0)
    `).run(name, role, experience || 1, img || '', tags || '')
    const item = db.prepare('SELECT * FROM specialists WHERE id = ?').get(result.lastInsertRowid)
    res.status(201).json({ ok: true, data: item })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// PUT /api/admin/specialists/:id
router.put('/specialists/:id', requireAuth, requireAdmin, (req, res) => {
  try {
    const { name, role, experience, img, tags } = req.body
    db.prepare(`
      UPDATE specialists SET name = ?, role = ?, experience = ?, img = ?, tags = ?
      WHERE id = ?
    `).run(name, role, experience, img, tags, req.params.id)
    const item = db.prepare('SELECT * FROM specialists WHERE id = ?').get(req.params.id)
    res.json({ ok: true, data: item })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// DELETE /api/admin/specialists/:id
router.delete('/specialists/:id', requireAuth, requireAdmin, (req, res) => {
  try {
    // Delete related bookings first (or handle via DB constraints)
    db.prepare('DELETE FROM specialists WHERE id = ?').run(req.params.id)
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

module.exports = router
