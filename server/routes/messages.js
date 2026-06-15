const express = require('express')
const router = express.Router()
const db = require('../db')
const { requireAuth, requireAdmin } = require('../middleware/auth')

// POST /api/messages (Public - Contact Form)
router.post('/', (req, res) => {
  try {
    const { name, email, phone, message } = req.body
    if (!name || !email || !message) {
      return res.status(400).json({ ok: false, error: 'Пожалуйста, заполните обязательные поля' })
    }

    const info = db.prepare(`
      INSERT INTO messages (name, email, phone, message)
      VALUES (?, ?, ?, ?)
    `).run(name, email, phone || null, message)

    res.status(201).json({ ok: true, message: 'Сообщение успешно отправлено' })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// GET /api/messages (Admin only)
router.get('/', requireAuth, requireAdmin, (req, res) => {
  try {
    const status = req.query.status
    let messages = []
    
    if (status) {
      messages = db.prepare('SELECT * FROM messages WHERE status = ? ORDER BY id DESC').all(status)
    } else {
      messages = db.prepare('SELECT * FROM messages ORDER BY id DESC').all()
    }
    
    res.json({ ok: true, data: messages })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// PATCH /api/messages/:id/status (Admin only)
router.patch('/:id/status', requireAuth, requireAdmin, (req, res) => {
  try {
    const { status } = req.body
    db.prepare('UPDATE messages SET status = ? WHERE id = ?').run(status, req.params.id)
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

module.exports = router
