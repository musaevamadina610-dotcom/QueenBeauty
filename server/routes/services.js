const express = require('express')
const router  = express.Router()
const db      = require('../db')

// GET all services (optional ?category=hair filter)
router.get('/', (req, res) => {
  try {
    const { category } = req.query
    const rows = category && category !== 'all'
      ? db.prepare('SELECT * FROM services WHERE category = ? ORDER BY id').all(category)
      : db.prepare('SELECT * FROM services ORDER BY id').all()
    res.json({ ok: true, data: rows })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// GET single service
router.get('/:id', (req, res) => {
  try {
    const row = db.prepare('SELECT * FROM services WHERE id = ?').get(req.params.id)
    if (!row) return res.status(404).json({ ok: false, error: 'Не найдено' })
    res.json({ ok: true, data: row })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

module.exports = router
