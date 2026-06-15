const express     = require('express')
const router      = express.Router()
const db          = require('../db')
const { requireAuth, optionalAuth } = require('../middleware/auth')

// GET /api/reviews?specialist_id=1&service=Услуга
router.get('/', (req, res) => {
  try {
    const { specialist_id, service } = req.query
    let sql    = `SELECT r.*, u.name as user_name, b.service as booking_service, s.name as spec_name_full FROM reviews r 
                  LEFT JOIN users u ON r.user_id = u.id
                  LEFT JOIN bookings b ON r.booking_id = b.id
                  LEFT JOIN specialists s ON r.specialist_id = s.id
                  WHERE 1=1`
    const params = []
    if (specialist_id) { sql += ` AND r.specialist_id = ?`; params.push(specialist_id) }
    if (service)       { sql += ` AND b.service = ?`;       params.push(service) }
    sql += ` ORDER BY r.created_at DESC LIMIT 50`
    res.json({ ok: true, data: db.prepare(sql).all(...params) })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// POST /api/reviews — leave a review (must be logged in)
router.post('/', requireAuth, (req, res) => {
  try {
    const { specialist_id, booking_id, rating, comment } = req.body
    if (!specialist_id) return res.status(400).json({ ok: false, error: 'Укажите specialist_id' })
    if (!rating || rating < 1 || rating > 5) return res.status(400).json({ ok: false, error: 'Оценка от 1 до 5' })

    // Check if this booking was actually for this user
    if (booking_id) {
      const booking = db.prepare(`SELECT * FROM bookings WHERE id = ? AND user_id = ?`)
        .get(booking_id, req.user.id)
      if (!booking) return res.status(403).json({ ok: false, error: 'Бронирование не найдено' })
    }

    // Check for duplicate review per booking
    if (booking_id) {
      const existing = db.prepare(`SELECT id FROM reviews WHERE booking_id = ?`).get(booking_id)
      if (existing) return res.status(400).json({ ok: false, error: 'Вы уже оставили отзыв для этой записи' })
    }

    const result = db.prepare(`
      INSERT INTO reviews (user_id, specialist_id, booking_id, rating, comment, author_name)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(req.user.id, specialist_id, booking_id || null, rating, comment || null, req.user.name)

    // Update specialist's average rating
    const avg = db.prepare(`SELECT AVG(rating) as avg, COUNT(*) as cnt FROM reviews WHERE specialist_id = ?`)
      .get(specialist_id)
    db.prepare(`UPDATE specialists SET rating = ?, reviews = ? WHERE id = ?`)
      .run(Math.round(avg.avg * 10) / 10, avg.cnt, specialist_id)

    const review = db.prepare(`SELECT * FROM reviews WHERE id = ?`).get(result.lastInsertRowid)
    res.status(201).json({ ok: true, data: review })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

module.exports = router
