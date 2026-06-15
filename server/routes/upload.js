const express  = require('express')
const multer   = require('multer')
const path     = require('path')
const fs       = require('fs')
const router   = express.Router()
const { requireAuth, requireAdmin } = require('../middleware/auth')

// ── Ensure uploads dir exists ─────────────────────────────────────────────────
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads')
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true })

// ── Multer config ─────────────────────────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext  = path.extname(file.originalname).toLowerCase()
    const name = `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`
    cb(null, name)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (_req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif']
    const ext = path.extname(file.originalname).toLowerCase()
    if (allowed.includes(ext)) cb(null, true)
    else cb(new Error('Разрешены только изображения: JPG, PNG, WEBP, GIF'))
  },
})

// POST /api/upload  (admin only)
router.post('/', requireAuth, requireAdmin, upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ ok: false, error: 'Файл не получен' })
  const url = `/uploads/${req.file.filename}`
  res.json({ ok: true, url })
})

// POST /api/upload/avatar  (any logged-in user)
router.post('/avatar', requireAuth, upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ ok: false, error: 'Файл не получен' })
  const url = `/uploads/${req.file.filename}`
  res.json({ ok: true, url })
})

// DELETE /api/upload — delete a previously uploaded file by filename
router.delete('/', requireAuth, requireAdmin, (req, res) => {
  try {
    const { filename } = req.body
    if (!filename) return res.status(400).json({ ok: false, error: 'filename обязателен' })
    const filePath = path.join(UPLOAD_DIR, path.basename(filename))
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath)
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

module.exports = router
