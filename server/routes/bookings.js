const express          = require('express')
const router           = express.Router()
const db               = require('../db')
const { requireAuth, optionalAuth } = require('../middleware/auth')

// GET occupied time slots for a specific date (public)
// /api/bookings/slots?date=2026-03-26&specialist_id=1
router.get('/slots', (req, res) => {
  try {
    const { date, specialist_id } = req.query
    if (!date) return res.status(400).json({ ok: false, error: 'Параметр date обязателен' })
    let sql    = `SELECT time, specialist_id FROM bookings WHERE date = ? AND status != 'cancelled'`
    const args = [date]
    if (specialist_id) { sql += ` AND specialist_id = ?`; args.push(specialist_id) }
    sql += ` ORDER BY time`
    const rows = db.prepare(sql).all(...args)
    res.json({ ok: true, date, data: rows })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// GET current user's bookings
router.get('/my', requireAuth, (req, res) => {
  try {
    const rows = db.prepare(`
      SELECT b.*, s.name AS spec_name_full
      FROM bookings b
      LEFT JOIN specialists s ON b.specialist_id = s.id
      WHERE b.user_id = ?
      ORDER BY b.date DESC, b.time DESC
    `).all(req.user.id)
    res.json({ ok: true, data: rows })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

router.get('/', (req, res) => {
  try {
    const rows = db.prepare(`
      SELECT b.*, s.name AS specialist_name_obj
      FROM bookings b
      LEFT JOIN specialists s ON b.specialist_id = s.id
      ORDER BY b.created_at DESC
    `).all()
    res.json({ ok: true, data: rows })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// GET single booking
router.get('/:id', (req, res) => {
  try {
    const row = db.prepare('SELECT * FROM bookings WHERE id = ?').get(req.params.id)
    if (!row) return res.status(404).json({ ok: false, error: 'Не найдено' })
    res.json({ ok: true, data: row })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// POST create booking — optionalAuth so logged-in users get user_id saved
router.post('/', optionalAuth, (req, res) => {
  try {
    const { service, specialist_id, specialist_name, date, time, client_name, client_phone } = req.body

    // Validation
    if (!service)  return res.status(400).json({ ok: false, error: 'Поле service обязательно' })
    if (!date)     return res.status(400).json({ ok: false, error: 'Поле date обязательно' })
    if (!time)     return res.status(400).json({ ok: false, error: 'Поле time обязательно' })

    // Get user_id from JWT token if logged in
    const user_id = req.user?.id || null

    if (specialist_id) {
      const conflict = db.prepare(`SELECT id FROM bookings WHERE specialist_id = ? AND date = ? AND time = ? AND status != 'cancelled'`).get(specialist_id, date, time)
      if (conflict) {
        return res.status(409).json({ ok: false, error: 'Это время уже занято другим клиентом. Пожалуйста, выберите другое время.' })
      }
    }

    const stmt = db.prepare(`
      INSERT INTO bookings (user_id, service, specialist_id, specialist_name, date, time, client_name, client_phone)
      VALUES (@user_id, @service, @specialist_id, @specialist_name, @date, @time, @client_name, @client_phone)
    `)
    const result = stmt.run({
      user_id,
      service,
      specialist_id:   specialist_id   || null,
      specialist_name: specialist_name || 'Любой мастер',
      date,
      time,
      client_name:     client_name     || 'Гость',
      client_phone:    client_phone    || null,
    })

    const booking = db.prepare('SELECT * FROM bookings WHERE id = ?').get(result.lastInsertRowid)
    res.status(201).json({ ok: true, data: booking })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// PATCH update status
router.patch('/:id/status', (req, res) => {
  try {
    const { status } = req.body
    const allowed = ['confirmed','cancelled','completed']
    if (!allowed.includes(status)) {
      return res.status(400).json({ ok: false, error: 'Недопустимый статус' })
    }
    db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run(status, req.params.id)
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// DELETE booking
router.delete('/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM bookings WHERE id = ?').run(req.params.id)
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

module.exports = router
