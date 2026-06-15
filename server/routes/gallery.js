const express = require('express')
const router = express.Router()
const db = require('../db')
const { requireAuth, requireAdmin } = require('../middleware/auth')

// GET /api/gallery (Public)
router.get('/', (req, res) => {
  try {
    const gallery = db.prepare('SELECT * FROM gallery ORDER BY id DESC').all()
    res.json({ ok: true, data: gallery })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// POST /api/gallery (Admin only)
router.post('/', requireAuth, requireAdmin, (req, res) => {
  try {
    const { url, category, alt } = req.body
    if (!url || !category || !alt) {
      return res.status(400).json({ ok: false, error: 'Все поля обязательны' })
    }
    const info = db.prepare('INSERT INTO gallery (url, category, alt) VALUES (?, ?, ?)')
      .run(url, category, alt)
    
    const image = db.prepare('SELECT * FROM gallery WHERE id = ?').get(info.lastInsertRowid)
    res.json({ ok: true, data: image })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// PUT /api/gallery/:id (Admin only)
router.put('/:id', requireAuth, requireAdmin, (req, res) => {
  try {
    const { url, category, alt } = req.body
    if (!url || !category) {
      return res.status(400).json({ ok: false, error: 'url и category обязательны' })
    }
    db.prepare('UPDATE gallery SET url = ?, category = ?, alt = ? WHERE id = ?')
      .run(url, category, alt || '', req.params.id)
    const item = db.prepare('SELECT * FROM gallery WHERE id = ?').get(req.params.id)
    res.json({ ok: true, data: item })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// DELETE /api/gallery/:id (Admin only)
router.delete('/:id', requireAuth, requireAdmin, (req, res) => {
  try {
    db.prepare('DELETE FROM gallery WHERE id = ?').run(req.params.id)
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

module.exports = router
