const express  = require('express')
const jwt      = require('jsonwebtoken')
const router   = express.Router()
const db       = require('../db')
const { JWT_SECRET } = require('../middleware/auth')

// ── In-memory OTP store: phone → { code, expiresAt } ────────────────────────
const otpStore = new Map()

function generateOTP() {
  return String(Math.floor(1000 + Math.random() * 9000)) // 4-digit code
}

function cleanPhone(phone) {
  // Normalize: keep only digits, ensure starts with 7
  let digits = phone.replace(/\D/g, '')
  if (digits.startsWith('8')) digits = '7' + digits.slice(1)
  if (!digits.startsWith('7')) digits = '7' + digits
  return digits
}

// ── POST /api/auth/send-otp ──────────────────────────────────────────────────
// Step 1: User submits phone number → generate and "send" OTP
router.post('/send-otp', (req, res) => {
  try {
    const { phone } = req.body
    if (!phone) {
      return res.status(400).json({ ok: false, error: 'Укажите номер телефона' })
    }

    const cleanedPhone = cleanPhone(phone)
    if (cleanedPhone.length !== 11) {
      return res.status(400).json({ ok: false, error: 'Неверный формат номера телефона' })
    }

    const code      = generateOTP()
    const expiresAt = Date.now() + 5 * 60 * 1000 // 5 minutes

    otpStore.set(cleanedPhone, { code, expiresAt })

    // ── Модуль Интеграции SMS.kz (SMS Gateway) ─────────────────────────────
    // Для реального запуска в Казахстане:
    // 1. Получить login и password/API_KEY от sms.kz (или smsc.kz)
    // 2. Раскомментировать код ниже:
    
    /*
    fetch(`https://smsc.kz/sys/send.php?login=YOUR_LOGIN&psw=YOUR_PSW&phones=${cleanedPhone}&mes=QueenBeauty: Ваш код ${code}&charset=utf-8&fmt=3`)
      .then(r => r.json())
      .then(res => console.log('SMS Sent:', res))
      .catch(err => console.error('SMS Error:', err))
    */
    
    console.log(`\n================================`);
    console.log(`[SMS.kz Mock] Сообщение на номер +${cleanedPhone}:`);
    console.log(`"QueenBeauty: Ваш код доступа ${code}"`);
    console.log(`================================\n`);

    // Check if user already exists
    const existing = db.prepare('SELECT id, name FROM users WHERE phone = ?').get(cleanedPhone)

    res.json({
      ok: true,
      isNewUser: !existing,
      __dev_code: code, // Re-added for simulating mobile push notification
      message: `SMS с кодом отправлен на ${phone}`
    })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// ── POST /api/auth/check-otp ─────────────────────────────────────────────── 
// Only checks if OTP is valid without consuming it or doing auth logic
router.post('/check-otp', (req, res) => {
  try {
    const { phone, code } = req.body
    if (!phone || !code) return res.status(400).json({ ok: false, error: 'Укажите телефон и код' })
    
    const cleanedPhone = cleanPhone(phone)
    const storedOtp = otpStore.get(cleanedPhone)
    
    if (!storedOtp) return res.status(400).json({ ok: false, error: 'Код не найден. Запросите новый' })
    if (Date.now() > storedOtp.expiresAt) return res.status(400).json({ ok: false, error: 'Код истёк' })
    if (storedOtp.code !== String(code).trim()) return res.status(400).json({ ok: false, error: 'Неверный код' })

    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// ── POST /api/auth/verify-otp ─────────────────────────────────────────────── 
// Step 2: User submits OTP code + optionally profile data (for new users)
router.post('/verify-otp', (req, res) => {
  try {
    const {
      phone, code,
      // Profile fields (required only for new users)
      full_name, gender, birth_date
    } = req.body

    if (!phone || !code) {
      return res.status(400).json({ ok: false, error: 'Укажите телефон и код' })
    }

    const cleanedPhone = cleanPhone(phone)
    const storedOtp    = otpStore.get(cleanedPhone)

    if (!storedOtp) {
      return res.status(400).json({ ok: false, error: 'Код не найден. Запросите новый' })
    }

    if (Date.now() > storedOtp.expiresAt) {
      otpStore.delete(cleanedPhone)
      return res.status(400).json({ ok: false, error: 'Код истёк. Запросите новый' })
    }

    if (storedOtp.code !== String(code).trim()) {
      return res.status(400).json({ ok: false, error: 'Неверный код' })
    }

    // Code is valid – remove from store
    otpStore.delete(cleanedPhone)

    // Check existing user
    let user = db.prepare('SELECT id, name, full_name, email, phone, avatar, role, gender, birth_date, created_at FROM users WHERE phone = ?').get(cleanedPhone)

    if (!user) {
      // New user – profile data required
      if (!full_name || !full_name.trim()) {
        return res.status(400).json({ ok: false, error: 'Введите ваше полное ФИО' })
      }
      if (!gender) {
        return res.status(400).json({ ok: false, error: 'Выберите пол' })
      }
      if (!birth_date) {
        return res.status(400).json({ ok: false, error: 'Укажите дату рождения' })
      }

      const result = db.prepare(`
        INSERT INTO users (name, full_name, email, phone, password_hash, gender, birth_date, role)
        VALUES (?, ?, ?, ?, '', ?, ?, 'client')
      `).run(
        full_name.trim().split(' ')[0], // short name = first word
        full_name.trim(),
        `phone_${cleanedPhone}@queenbeauty.kz`, // email placeholder (satisfies NOT NULL UNIQUE)
        cleanedPhone,
        gender,
        birth_date
      )

      user = db.prepare('SELECT id, name, full_name, email, phone, avatar, role, gender, birth_date, created_at FROM users WHERE id = ?')
               .get(result.lastInsertRowid)
    }

    // Issue JWT token
    const token = jwt.sign(
      { id: user.id, name: user.name, role: user.role, is_admin: user.role === 'admin' ? 1 : 0 },
      JWT_SECRET,
      { expiresIn: '30d' }
    )

    res.json({ ok: true, token, user })
  } catch (err) {
    console.error('verify-otp error:', err)
    res.status(500).json({ ok: false, error: err.message })
  }
})

// ── GET /api/auth/me ─────────────────────────────────────────────────────────
router.get('/me', (req, res) => {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ ok: false, error: 'Требуется авторизация' })
  }
  try {
    const payload = jwt.verify(header.slice(7), JWT_SECRET)
    const user = db.prepare('SELECT id, name, full_name, email, phone, avatar, role, gender, birth_date, created_at FROM users WHERE id = ?')
                   .get(payload.id)
    if (!user) return res.status(404).json({ ok: false, error: 'Пользователь не найден' })
    res.json({ ok: true, user: { ...user, is_admin: user.role === 'admin' ? 1 : 0 } })
  } catch {
    res.status(401).json({ ok: false, error: 'Токен недействителен' })
  }
})

// ── PATCH /api/auth/me ───────────────────────────────────────────────────────
router.patch('/me', async (req, res) => {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ ok: false, error: 'Требуется авторизация' })
  }
  try {
    const payload = jwt.verify(header.slice(7), JWT_SECRET)
    const { name, full_name, phone, avatar, gender, birth_date, email } = req.body
    db.prepare(`
      UPDATE users SET
        name = COALESCE(?, name),
        full_name = COALESCE(?, full_name),
        phone = COALESCE(?, phone),
        avatar = COALESCE(?, avatar),
        gender = COALESCE(?, gender),
        birth_date = COALESCE(?, birth_date),
        email = COALESCE(?, email)
      WHERE id = ?
    `).run(name || null, full_name || null, phone || null, avatar || null, gender || null, birth_date || null, email || null, payload.id)

    const user = db.prepare('SELECT id, name, full_name, email, phone, avatar, role, gender, birth_date FROM users WHERE id = ?')
                   .get(payload.id)
    res.json({ ok: true, user: { ...user, is_admin: user.role === 'admin' ? 1 : 0 } })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// ── Legacy login/register (kept for admin compatibility) ────────────────────
const bcrypt = require('bcryptjs')

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) return res.status(400).json({ ok: false, error: 'Email и пароль обязательны' })
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase().trim())
    if (!user || !user.password_hash) return res.status(401).json({ ok: false, error: 'Неверный email или пароль' })
    const match = await bcrypt.compare(password, user.password_hash)
    if (!match) return res.status(401).json({ ok: false, error: 'Неверный email или пароль' })
    const token = jwt.sign({ id: user.id, name: user.name, role: user.role, is_admin: user.role === 'admin' ? 1 : 0 }, JWT_SECRET, { expiresIn: '30d' })
    const { password_hash, ...safeUser } = user
    res.json({ ok: true, token, user: { ...safeUser, is_admin: safeUser.role === 'admin' ? 1 : 0 } })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

module.exports = router
