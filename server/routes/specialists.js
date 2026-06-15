const express = require('express')
const router  = express.Router()
const db      = require('../db')

// GET all specialists
router.get('/', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM specialists ORDER BY id').all()
    // Parse tags string → array
    const data = rows.map(s => ({ ...s, tags: s.tags ? s.tags.split(',') : [] }))
    res.json({ ok: true, data })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// GET single specialist
router.get('/:id', (req, res) => {
  try {
    const row = db.prepare('SELECT * FROM specialists WHERE id = ?').get(req.params.id)
    if (!row) return res.status(404).json({ ok: false, error: 'Не найдено' })
    res.json({ ok: true, data: { ...row, tags: row.tags ? row.tags.split(',') : [] } })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

module.exports = router
