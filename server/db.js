const Database = require('better-sqlite3')
const path = require('path')

const DB_PATH = path.join(__dirname, 'queen_beauty.db')
const db = new Database(DB_PATH)

// ── Enable WAL for performance ──
db.pragma('journal_mode = WAL')

// ── Create tables ──
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    name          TEXT NOT NULL,
    email         TEXT NOT NULL UNIQUE,
    phone         TEXT,
    password_hash TEXT NOT NULL,
    avatar        TEXT,
    role          TEXT DEFAULT 'client',
    created_at    TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS specialists (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL,
    role        TEXT NOT NULL,
    rating      REAL DEFAULT 5.0,
    reviews     INTEGER DEFAULT 0,
    experience  INTEGER DEFAULT 1,
    img         TEXT,
    tags        TEXT   -- comma-separated
  );

  CREATE TABLE IF NOT EXISTS services (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    title     TEXT NOT NULL,
    category  TEXT NOT NULL,
    icon      TEXT,
    duration  TEXT,
    price     TEXT,
    gradient  TEXT
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id         INTEGER REFERENCES users(id) ON DELETE SET NULL,
    service         TEXT NOT NULL,
    specialist_id   INTEGER,
    specialist_name TEXT,
    date            TEXT NOT NULL,
    time            TEXT NOT NULL,
    client_name     TEXT DEFAULT 'Гость',
    client_phone    TEXT,
    status          TEXT DEFAULT 'confirmed',
    created_at      TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS reviews (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id       INTEGER REFERENCES users(id) ON DELETE SET NULL,
    specialist_id INTEGER REFERENCES specialists(id) ON DELETE CASCADE,
    booking_id    INTEGER REFERENCES bookings(id) ON DELETE SET NULL,
    rating        INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
    comment       TEXT,
    author_name   TEXT NOT NULL DEFAULT 'Клиент',
    created_at    TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS gallery (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    url         TEXT NOT NULL,
    category    TEXT NOT NULL,
    alt         TEXT NOT NULL,
    created_at  TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS messages (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL,
    email       TEXT NOT NULL,
    phone       TEXT,
    message     TEXT NOT NULL,
    status      TEXT DEFAULT 'new',
    created_at  TEXT DEFAULT (datetime('now'))
  );
`)

// ── Safe migrations for older DBs ──
const migrations = [
  `ALTER TABLE bookings    ADD COLUMN user_id       INTEGER REFERENCES users(id) ON DELETE SET NULL`,
  `ALTER TABLE users       ADD COLUMN is_admin       INTEGER DEFAULT 0`,
  `ALTER TABLE services    ADD COLUMN price_min      INTEGER DEFAULT 0`,
  `ALTER TABLE services    ADD COLUMN price_max      INTEGER DEFAULT 0`,
  `ALTER TABLE specialists ADD COLUMN work_days      TEXT DEFAULT '1,2,3,4,5'`,
  `ALTER TABLE specialists ADD COLUMN work_start     TEXT DEFAULT '09:00'`,
  `ALTER TABLE specialists ADD COLUMN work_end       TEXT DEFAULT '18:00'`,
  // New user profile fields for phone-based auth
  `ALTER TABLE users       ADD COLUMN full_name      TEXT`,
  `ALTER TABLE users       ADD COLUMN gender         TEXT`,
  `ALTER TABLE users       ADD COLUMN birth_date     TEXT`,
]
migrations.forEach(sql => { try { db.exec(sql) } catch {} })

// ── Setup localization seed flag ──
db.exec('CREATE TABLE IF NOT EXISTS _seed_lock (localized INTEGER DEFAULT 0)')
const lock = db.prepare('SELECT localized FROM _seed_lock').get()
if (!lock) db.prepare('INSERT INTO _seed_lock (localized) VALUES (0)').run()

const isLocalized = db.prepare('SELECT localized FROM _seed_lock').get().localized
if (isLocalized === 0) {
  // Clear old
  db.exec("DELETE FROM specialists; DELETE FROM gallery; DELETE FROM sqlite_sequence WHERE name IN ('specialists', 'gallery');")
  
  const insertSpec = db.prepare(`
    INSERT INTO specialists (name, role, rating, reviews, experience, img, tags)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `)
  const specs = [
    // Top 3
    ['Айжан Маратова', 'Топ-Стилист по волосам', 5.0, 145, 9, 'https://images.unsplash.com/photo-1595064085577-7c2ef98ec311?w=600&h=600&fit=crop', 'Волосы'],
    ['Динара Аскарова', 'Nail-стилист', 4.9, 210, 8, 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600&h=600&fit=crop', 'Маникюр'],
    ['Асель Нурланова', 'Ведущий визажист', 4.9, 192, 7, 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?w=600&h=600&fit=crop', 'Макияж'],
    // 12 Additional Kazakhstan/Local faces
    ['Камила Исаева', 'Косметолог-Эстетист', 5.0, 98, 10, 'https://images.unsplash.com/photo-1509967419530-da38b4704bc6?w=600&h=600&fit=crop', 'Спа'],
    ['Мадина Сатова', 'SPA Массажист', 4.8, 112, 5, 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&h=600&fit=crop', 'Спа'],
    ['Жанар Бакиева', 'Мастер маникюра', 4.7, 86, 4, 'https://images.unsplash.com/photo-1554151228-14d9def656e4?w=600&h=600&fit=crop', 'Маникюр'],
    ['Зарина Омарова', 'Колорист-эксперт', 4.9, 240, 12, 'https://images.unsplash.com/photo-1546961329-78bef0414d7c?w=600&h=600&fit=crop', 'Волосы'],
    ['Айдана Ким', 'Lash-мейкер', 4.8, 134, 6, 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&h=600&fit=crop', 'Макияж'],
    ['Шолпан Бекова', 'Бровист', 5.0, 156, 7, 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=600&h=600&fit=crop', 'Брови'],
    ['Алишер Касымов', 'Топ-Барбер', 4.9, 89, 5, 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=600&h=600&fit=crop', 'Волосы'],
    ['Гульмира Толенова', 'Врач-косметолог', 5.0, 310, 15, 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=600&h=600&fit=crop', 'Спа'],
    ['Айсулу Даниярова', 'Мастер маникюра', 4.7, 54, 3, 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=600&h=600&fit=crop', 'Маникюр'],
    ['Сая Рахметова', 'Топ Nail-мастер', 4.9, 215, 8, 'https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?w=600&h=600&fit=crop', 'Маникюр'],
    ['Ботагөз Иманова', 'Подолог', 5.0, 180, 11, 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600&h=600&fit=crop', 'Маникюр'],
    ['Данияр Серік', 'Массажист-терапевт', 4.8, 102, 6, 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600&h=600&fit=crop', 'Спа']
  ]
  specs.forEach(s => insertSpec.run(...s))

  // Re-seed robust services images
  if (db.prepare('SELECT COUNT(*) as n FROM services').get().n === 0) {
    const insertSvc = db.prepare('INSERT INTO services (title, category, icon, duration, price, gradient) VALUES (?, ?, ?, ?, ?, ?)')
    const svcs = [
      ['Стрижка и укладка','hair','https://images.unsplash.com/photo-1560869713-7d0a29430803?w=300&h=300&fit=crop','60 мин','от 4 000 ₸','from-rose-300 via-pink-200 to-fuchsia-200'],
      ['Окрашивание','hair','https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=300&h=300&fit=crop','120 мин','от 8 000 ₸','from-rose-300 via-fuchsia-300 to-purple-200'],
      ['Кератиновое выпрямление','hair','https://images.unsplash.com/photo-1562322140-8baeececf3df?w=300&h=300&fit=crop','180 мин','от 15 000 ₸','from-amber-200 via-orange-200 to-rose-200'],
      ['Маникюр с покрытием','nails','https://images.unsplash.com/photo-1604654894610-df63bc536371?w=300&h=300&fit=crop','75 мин','от 3 500 ₸','from-red-200 via-rose-200 to-pink-100'],
      ['Nail Art дизайн','nails','https://images.unsplash.com/photo-1519014816548-bf5fe059798b?w=300&h=300&fit=crop','90 мин','от 5 000 ₸','from-purple-200 via-violet-200 to-indigo-100'],
      ['Вечерний макияж','makeup','https://images.unsplash.com/photo-1487412947147-5cebf100d6f5?w=300&h=300&fit=crop','60 мин','от 6 000 ₸','from-fuchsia-200 via-pink-200 to-rose-100'],
      ['Массаж тела','spa','https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=300&h=300&fit=crop','90 мин','от 7 000 ₸','from-teal-200 via-emerald-100 to-cyan-100'],
      ['Уход за лицом','spa','https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=300&h=300&fit=crop','60 мин','от 5 500 ₸','from-blue-200 via-indigo-100 to-purple-100'],
      ['Оформление бровей','brows','https://images.unsplash.com/photo-1631214254914-1a2bf5c5c82a?w=300&h=300&fit=crop','45 мин','от 2 500 ₸','from-yellow-200 via-amber-100 to-orange-100'],
    ]
    svcs.forEach(s => insertSvc.run(...s))
  }

  // Gallery
  const insertGal = db.prepare('INSERT INTO gallery (url, category, alt) VALUES (?, ?, ?)')
  const gals = [
    // === ВОЛОСЫ / HAIR ===
    ['https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&q=80', 'hair', 'Окрашивание волос'],
    ['https://images.unsplash.com/photo-1560869713-7d0a29430803?w=800&q=80', 'hair', 'Стильная стрижка'],
    ['https://images.unsplash.com/photo-1562322140-8baeececf3df?w=800&q=80', 'hair', 'Кератиновое выпрямление'],
    ['https://images.unsplash.com/photo-1605497788044-5a32c7078486?w=800&q=80', 'hair', 'Профессиональный уход'],
    ['https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=800&q=80', 'hair', 'Укладка волос'],
    ['https://images.unsplash.com/photo-1595476108010-b4d1f10d5e43?w=800&q=80', 'hair', 'Блонд'],

    // === МАНИКЮР / NAILS ===
    ['https://images.unsplash.com/photo-1604654894610-df63bc536371?w=800&q=80', 'nails', 'Френч с дизайном'],
    ['https://images.unsplash.com/photo-1604654894553-2dcffc5f8c84?w=800&q=80', 'nails', 'Яркое покрытие'],
    ['https://images.unsplash.com/photo-1519014816548-bf5fe059798b?w=800&q=80', 'nails', 'Нюдовый стиль'],
    ['https://images.unsplash.com/photo-1604654894496-47e14e5a1946?w=800&q=80', 'nails', 'Идеальная форма'],

    // === МАКИЯЖ ===
    ['https://images.unsplash.com/photo-1487412947147-5cebf100d6f5?w=800&q=80', 'makeup', 'Вечерний макияж'],
    ['https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=800&q=80', 'makeup', 'Свадебный образ'],
    ['https://images.unsplash.com/photo-1457972729786-0411a3b2b626?w=800&q=80', 'makeup', 'Контуринг'],
    ['https://images.unsplash.com/photo-1512496015851-a1cfb38fa1f8?w=800&q=80', 'makeup', 'Нюдовый макияж'],

    // === СПА ===
    ['https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&q=80', 'spa', 'Спа-массаж'],
    ['https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&q=80', 'spa', 'Уход за телом'],
    ['https://images.unsplash.com/photo-1591343395902-1adcb454c4e2?w=800&q=80', 'spa', 'Релакс-процедуры'],
    ['https://images.unsplash.com/photo-1519823551278-64ac92734fb1?w=800&q=80', 'spa', 'Ароматерапия'],

    // === БРОВИ ===
    ['https://images.unsplash.com/photo-1631214254914-1a2bf5c5c82a?w=800&q=80', 'brows', 'Архитектура бровей'],
    ['https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=800&q=80', 'brows', 'Ламинирование'],
  ]
  gals.forEach(g => insertGal.run(...g))
  
  db.prepare('UPDATE _seed_lock SET localized = 1').run()
  console.log("✅ Local Kazakhstan Specialists & Gallery successfully migrated (15 masters).")
}

const adminCount = db.prepare("SELECT COUNT(*) as n FROM users WHERE role='admin'").get().n
if (adminCount === 0) {
  try {
    const bcrypt = require('bcryptjs')
    const defaultPass = bcrypt.hashSync('admin123', 10)
    db.prepare(`INSERT INTO users (name, email, password_hash, role) VALUES ('Admin', 'admin@queenbeauty.kz', ?, 'admin')`).run(defaultPass)
    console.log("✅ Создан администратор по умолчанию: admin@queenbeauty.kz / admin123")
  } catch (err) {
    console.log("⚠️ Не удалось создать админа, нужен bcryptjs:", err.message)
  }
}

module.exports = db
