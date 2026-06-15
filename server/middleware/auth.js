const jwt = require('jsonwebtoken')

const JWT_SECRET = process.env.JWT_SECRET || 'queen-beauty-secret-2026'

/**
 * Express middleware to verify JWT from Authorization header.
 * Attaches req.user = { id, name, email, role } on success.
 */
function requireAuth(req, res, next) {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ ok: false, error: 'Требуется авторизация' })
  }
  const token = header.slice(7)
  try {
    const payload = jwt.verify(token, JWT_SECRET)
    req.user = payload
    next()
  } catch {
    return res.status(401).json({ ok: false, error: 'Токен недействителен или истёк' })
  }
}

/**
 * Optional auth — attaches req.user if token present, but does NOT block.
 */
function optionalAuth(req, res, next) {
  const header = req.headers.authorization
  if (header && header.startsWith('Bearer ')) {
    try {
      req.user = jwt.verify(header.slice(7), JWT_SECRET)
    } catch { /* ignore */ }
  }
  next()
}

/**
 * Express middleware to enforce admin access
 * Assumes requireAuth has already run and attached req.user
 */
function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin' && req.user?.is_admin !== 1) {
    return res.status(403).json({ ok: false, error: 'Доступ запрещён' })
  }
  next()
}

module.exports = { requireAuth, optionalAuth, requireAdmin, JWT_SECRET }
