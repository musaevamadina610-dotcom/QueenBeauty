import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { USER_AVATAR } from '../data/siteData'
import { getBookings, updateBookingStatus, mergeBookings } from '../utils/bookingStorage'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const STATUS_MAP = {
  confirmed: { label: 'Подтверждено', color: 'text-green-500',  bg: 'bg-green-50 dark:bg-green-900/20'  },
  cancelled:  { label: 'Отменено',     color: 'text-red-500',    bg: 'bg-red-50 dark:bg-red-900/20'      },
  completed:  { label: 'Завершено',     color: 'text-blue-500',   bg: 'bg-blue-50 dark:bg-blue-900/20'    },
}

const SVC_ICONS = {
  'Волосы':      { icon: 'content_cut',             c: 'text-amber-500',   bg: 'bg-amber-100 dark:bg-amber-900/30'   },
  'Маникюр':     { icon: 'clean_hands',              c: 'text-primary',     bg: 'bg-pink-100 dark:bg-pink-900/30'     },
  'Макияж':      { icon: 'face_retouching_natural',  c: 'text-fuchsia-500', bg: 'bg-fuchsia-100 dark:bg-fuchsia-900/30' },
  'Спа':         { icon: 'spa',                      c: 'text-teal-500',    bg: 'bg-teal-100 dark:bg-teal-900/30'    },
  'Брови':       { icon: 'lens_blur',                c: 'text-yellow-600',  bg: 'bg-yellow-100 dark:bg-yellow-900/30' },
}
function getSvcIcon(service) {
  for (const [k, v] of Object.entries(SVC_ICONS)) {
    if (service?.includes(k)) return v
  }
  return { icon: 'spa', c: 'text-primary', bg: 'bg-pink-100 dark:bg-pink-900/30' }
}

function showToast(msg, color = '#10b981') {
  const t = document.createElement('div')
  t.className = 'toast'; t.style.background = color
  t.innerHTML = `<span class="material-icons-round">check_circle</span>${msg}`
  document.body.appendChild(t)
  setTimeout(() => { t.style.transition = 'opacity .5s,transform .5s'; t.style.opacity = '0'; t.style.transform = 'translateX(110%)'; setTimeout(() => t.remove(), 500) }, 3000)
}

export default function ProfilePage() {
  const { dark, toggle }          = useTheme()
  const { user, loading: authLoading, logout, getToken, updateUser } = useAuth()
  const navigate                  = useNavigate()

  const [books,   setBooks]       = useState([])
  const [loadingB, setLoadingB]   = useState(false)
  const [editing, setEditing]     = useState(false)
  const [notifs,  setNotifs]      = useState(true)
  const [mailing, setMailing]     = useState(false)

  // Form state — populated when editing modal opens
  const [name,    setName]        = useState('')
  const [phone,   setPhone]       = useState('')
  const [avatar,  setAvatar]      = useState('')
  const [avatarPreview, setAvatarPreview] = useState('')
  const [avatarUploading, setAvatarUploading] = useState(false)

  // Review Modal State
  const [reviewModal, setReviewModal] = useState(null)
  const [rating, setRating]           = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [reviewText, setReviewText]   = useState('')
  const [loadingR, setLoadingR]       = useState(false)

  // Fetch bookings: localStorage first (instant), then API (background merge)
  useEffect(() => {
    if (authLoading) return // Wait for auth check
    if (!user) { navigate('/login'); return }

    // Immediately show any locally-saved bookings
    const local = getBookings(user.id)
    if (local.length > 0) {
      setBooks(local)
      setLoadingB(false)
    }

    // Also try API to get server-side bookings
    const token = getToken()
    if (!token) { setLoadingB(false); return }

    // Fetch user bookings
    fetch(`${API}/api/bookings/my`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(json => {
        if (json.ok && json.data?.length > 0) {
          // Check which bookings already have reviews
          fetch(`${API}/api/reviews`)
            .then(r => r.json())
            .then(revJson => {
              const myRevs = revJson.ok ? revJson.data.filter(r => r.user_id === user.id) : []
              const revBookingIds = new Set(myRevs.map(r => r.booking_id))
              
              const withReviews = json.data.map(b => ({
                ...b,
                has_review: revBookingIds.has(b.id)
              }))
              const merged = mergeBookings(withReviews, local)
              setBooks(merged)
            })
            .catch(() => {
              const merged = mergeBookings(json.data, local)
              setBooks(merged)
            })
        } else {
          setBooks(local)
        }
      })
      .catch(() => setBooks(local))
      .finally(() => setLoadingB(false))
  }, [user, getToken, navigate])

  async function submitReview() {
    if (!reviewModal || !rating) return
    setLoadingR(true)
    try {
      const token = getToken()
      const res = await fetch(`${API}/api/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          specialist_id: reviewModal.specialist_id,
          booking_id:    reviewModal.id,
          rating,
          comment:       reviewText,
        })
      })
      const json = await res.json()
      if (json.ok) {
        showToast('Спасибо за отзыв!')
        // Update local state to hide review button
        setBooks(prev => prev.map(b => b.id === reviewModal.id ? { ...b, has_review: true } : b))
        setReviewModal(null)
        setRating(0)
        setReviewText('')
      } else {
        showToast(json.error || 'Ошибка при отправке', '#ef4444')
      }
    } catch (err) {
      showToast('Ошибка сети', '#ef4444')
    } finally {
      setLoadingR(false)
    }
  }

  // Open edit modal and fill fields from current user data
  function openEditing() {
    setName(user?.name || '')
    setPhone(user?.phone || '')
    setAvatar(user?.avatar || '')
    setAvatarPreview(user?.avatar || '')
    setEditing(true)
  }

  // Handle avatar file picked from desktop
  async function handleAvatarFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    // Show local preview immediately
    const localUrl = URL.createObjectURL(file)
    setAvatarPreview(localUrl)
    // Upload to server
    setAvatarUploading(true)
    try {
      const token = getToken()
      const fd = new FormData()
      fd.append('image', file)
      const res = await fetch(`${API}/api/upload/avatar`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      })
      const json = await res.json()
      if (json.ok) {
        const fullUrl = `${API}${json.url}`
        setAvatar(fullUrl)
        setAvatarPreview(fullUrl)
        showToast('Фото загружено!')
      } else {
        showToast(json.error || 'Ошибка загрузки фото', '#ef4444')
        setAvatarPreview(user?.avatar || '')
      }
    } catch {
      showToast('Ошибка сети при загрузке фото', '#ef4444')
      setAvatarPreview(user?.avatar || '')
    } finally {
      setAvatarUploading(false)
    }
  }

  async function saveProfile() {
    try {
      // Build only the fields that have values
      const data = {}
      if (name.trim())   data.name   = name.trim()
      if (phone.trim())  data.phone  = phone.trim()
      if (avatar)        data.avatar = avatar

      await updateUser(data)  // Updates DB and sets user in context immediately
      setEditing(false)
      showToast('Профиль сохранён!')
    } catch (err) {
      showToast(err.message || 'Ошибка при сохранении', '#ef4444')
    }
  }

  function handleLogout() {
    logout()
    navigate('/')
  }

  async function cancelBooking(id) {
    // Update localStorage immediately for instant UI feedback
    const updated = updateBookingStatus(user.id, id, 'cancelled')
    setBooks(updated)
    showToast('Запись отменена', '#ef4444')

    // Also try to patch the server
    try {
      const token = getToken()
      if (token) {
        await fetch(`${API}/api/bookings/${id}/status`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ status: 'cancelled' }),
        })
      }
    } catch { /* server error is non-critical — localStorage already updated */ }
  }

  if (authLoading) return (
    <div className="flex justify-center items-center py-20 text-slate-400">
      <span className="material-icons-round animate-spin text-4xl">autorenew</span>
    </div>
  )
  if (!user) return null

  const upcoming = books.filter(b => b.status === 'confirmed')
  const history  = books.filter(b => b.status !== 'confirmed')

  // Format date
  function fmtDate(d) {
    if (!d) return '—'
    const dt = new Date(d + 'T00:00:00')
    return dt.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
  }

  return (
    <div className="max-w-2xl mx-auto">

      {/* Profile card */}
      <div className="bg-white dark:bg-dark-card rounded-3xl p-8 shadow-lg mb-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-primary/10 rounded-full translate-x-1/2 -translate-y-1/2 blur-2xl" />
        <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start gap-6">
          <div className="relative">
            <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-primary shadow-lg shadow-primary/30">
              <img src={user.avatar || USER_AVATAR} alt="Профиль" 
                onError={e=>e.target.src=USER_AVATAR} 
                className="w-full h-full object-cover bg-slate-100 dark:bg-dark-card" />
            </div>
            <button className="absolute -bottom-1 -right-1 w-8 h-8 bg-primary rounded-full flex items-center justify-center shadow-lg"
              onClick={openEditing}>
              <span className="material-icons-round text-white text-sm">edit</span>
            </button>
          </div>
          <div className="flex-1 text-center sm:text-left">
            <h1 className="text-2xl font-extrabold mb-1">{user.name}</h1>
            <p className="text-slate-500 dark:text-slate-400 mb-3">{user.email}</p>
            <div className="flex flex-wrap justify-center sm:justify-start gap-4 text-sm">
              {user.phone && (
                <span className="flex items-center gap-1 text-slate-500">
                  <span className="material-icons-round text-primary text-base">phone</span>{user.phone}
                </span>
              )}
            </div>
          </div>
          <button onClick={openEditing} className="btn-outline text-sm flex-shrink-0">
            <span className="material-icons-round text-base">edit</span>Изменить
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          [books.length, 'записей'],
          [upcoming.length, 'предстоит'],
          [history.filter(b => b.status === 'completed').length, 'завершено'],
        ].map(([n,l]) => (
          <div key={l} className="bg-white dark:bg-dark-card rounded-2xl p-5 text-center shadow-sm">
            <div className="text-2xl font-extrabold gradient-text">{n}</div>
            <div className="text-xs text-slate-500 mt-1">{l}</div>
          </div>
        ))}
      </div>

      {/* Upcoming bookings */}
      {upcoming.length > 0 && (
        <div className="mb-6">
          <h2 className="text-xl font-bold mb-4">Ближайшие записи</h2>
          <div className="space-y-3">
            {upcoming.slice(0, 2).map(b => {
              const svc = getSvcIcon(b.service)
              return (
                <div key={b.id} className="bg-gradient-to-r from-primary/80 to-accent/60 rounded-3xl p-5 text-white shadow-lg">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center flex-shrink-0">
                        <span className="material-icons-round text-xl">{svc.icon}</span>
                      </div>
                      <div>
                        <p className="font-extrabold">{b.service}</p>
                        <p className="text-sm text-white/80">{fmtDate(b.date)}, {b.time}</p>
                        <p className="text-xs text-white/70">{b.specialist_name || '—'}</p>
                      </div>
                    </div>
                    <button onClick={() => cancelBooking(b.id)}
                      className="text-xs bg-white/20 hover:bg-white/30 font-semibold px-3 py-1.5 rounded-full flex-shrink-0 transition-colors">
                      Отменить
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Empty state */}
      {!loadingB && books.length === 0 && (
        <div className="mb-6 bg-white dark:bg-dark-card rounded-3xl p-8 text-center shadow-sm">
          <span className="material-icons-round text-5xl text-slate-300 dark:text-white/20 mb-3">calendar_month</span>
          <p className="font-bold text-slate-500">У вас ещё нет записей</p>
          <Link to="/booking" className="btn-primary mt-4 inline-flex">
            <span className="material-icons-round">add</span>Записаться
          </Link>
        </div>
      )}

      {/* History */}
      {history.length > 0 && (
        <div className="mb-6">
          <h2 className="text-xl font-bold mb-4">История записей</h2>
          <div className="space-y-3">
            {history.map(b => {
              const svc = getSvcIcon(b.service)
              const st  = STATUS_MAP[b.status] || STATUS_MAP.completed
              return (
                <div key={b.id} className="bg-white dark:bg-dark-card rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row items-center gap-4">
                  <div className="flex w-full sm:w-auto flex-1 items-center gap-4">
                    <div className={`w-12 h-12 ${svc.bg} rounded-2xl flex items-center justify-center flex-shrink-0`}>
                      <span className={`material-icons-round ${svc.c}`}>{svc.icon}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm truncate">{b.service}</div>
                      <div className="text-xs text-slate-500">{fmtDate(b.date)}, {b.time} · {b.specialist_name || '—'}</div>
                    </div>
                    <span className={`text-xs font-bold rounded-full px-3 py-1 ${st.bg} ${st.color} whitespace-nowrap`}>{st.label}</span>
                  </div>

                  {/* Actions for history */}
                  <div className="flex gap-2 w-full sm:w-auto">
                    {b.status === 'completed' && !b.has_review && (
                      <button onClick={() => setReviewModal(b)}
                        className="flex-1 sm:flex-none text-xs bg-amber-100 text-amber-600 hover:bg-amber-200 font-semibold px-3 py-1.5 rounded-full transition-colors flex items-center justify-center gap-1">
                        <span className="material-icons-round text-sm">star_rate</span>Отзыв
                      </button>
                    )}
                    <button onClick={() => navigate('/booking', { state: { service: b.service, specialistId: b.specialist_id } })}
                      className="flex-1 sm:flex-none text-xs bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:opacity-80 font-semibold px-3 py-1.5 rounded-full transition-opacity flex items-center justify-center gap-1">
                      <span className="material-icons-round text-sm">replay</span>Повторить
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Review Modal */}
      {reviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-dark-card rounded-3xl p-8 max-w-sm w-full shadow-2xl animate-fade-up">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xl font-extrabold">Оставить отзыв</h2>
              <button onClick={() => setReviewModal(null)}
                className="w-8 h-8 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 flex items-center justify-center transition-colors">
                <span className="material-icons-round">close</span>
              </button>
            </div>
            <p className="text-sm text-slate-500 mb-6">Оцените работу мастера <strong>{reviewModal.specialist_name}</strong> по услуге "{reviewModal.service}"</p>

            <div className="flex justify-center gap-2 mb-6">
              {[1, 2, 3, 4, 5].map(star => (
                <button key={star} onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)} onMouseLeave={() => setHoverRating(0)}
                  className="transition-transform hover:scale-110">
                  <span className={`material-icons-round text-4xl ${star <= (hoverRating || rating) ? 'text-amber-400' : 'text-slate-200 dark:text-white/10'}`}>
                    star_rate
                  </span>
                </button>
              ))}
            </div>

            <textarea
              placeholder="Что вам особенно понравилось?"
              value={reviewText}
              onChange={e => setReviewText(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-transparent dark:border-white/10 focus:ring-2 focus:ring-primary outline-none font-medium mb-6 resize-none h-24 text-sm dark:text-white placeholder-slate-400"
            />

            <button onClick={submitReview} disabled={!rating || loadingR}
              className="btn-primary w-full justify-center disabled:opacity-50">
              {loadingR ? 'Отправка...' : 'Отправить отзыв'}
            </button>
          </div>
        </div>
      )}

      {/* Settings */}
      <div className="mb-6">
        <h2 className="text-xl font-bold mb-4">Настройки</h2>
        <div className="bg-white dark:bg-dark-card rounded-2xl shadow-sm overflow-hidden">
          {[
            { label:'Уведомления', sub:'Напоминания о записях', val: notifs, set: setNotifs, icon: 'notifications' },
            { label:'Email-рассылка', sub:'Акции и новинки', val: mailing, set: setMailing, icon: 'email' },
          ].map(({ label, sub, val, set, icon }) => (
            <label key={label} className="flex items-center gap-4 p-4 border-b border-slate-100 dark:border-white/5 cursor-pointer hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
              <span className="material-icons-round text-primary">{icon}</span>
              <div className="flex-1">
                <div className="font-semibold text-sm">{label}</div>
                <div className="text-xs text-slate-500">{sub}</div>
              </div>
              <div className="relative w-11 h-6 flex-shrink-0 cursor-pointer" onClick={() => set(v => !v)}>
                <div className={`w-11 h-6 rounded-full transition-colors ${val ? 'bg-primary' : 'bg-slate-200'}`} />
                <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${val ? 'translate-x-5' : 'translate-x-0.5'}`} />
              </div>
            </label>
          ))}
          <button onClick={toggle}
            className="flex items-center gap-4 p-4 w-full text-left hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
            <span className="material-icons-round text-primary">dark_mode</span>
            <div className="flex-1">
              <div className="font-semibold text-sm">Тёмная тема</div>
              <div className="text-xs text-slate-500">{dark ? 'Включена' : 'Выключена'}</div>
            </div>
            <span className="material-icons-round text-slate-400">chevron_right</span>
          </button>
        </div>
        <button onClick={handleLogout}
          className="mt-4 w-full border-2 border-red-200 dark:border-red-900/50 text-red-500 font-bold py-3 px-6 rounded-2xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors flex items-center justify-center gap-2">
          <span className="material-icons-round">logout</span>Выйти из аккаунта
        </button>
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-dark-card rounded-3xl p-8 max-w-sm w-full shadow-2xl animate-fade-up overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-extrabold">Редактировать профиль</h2>
              <button onClick={() => setEditing(false)}
                className="w-8 h-8 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 flex items-center justify-center transition-colors">
                <span className="material-icons-round">close</span>
              </button>
            </div>

            <div className="space-y-4">

              {/* Avatar upload */}
              <div>
                <label className="text-sm font-semibold text-slate-500 mb-2 block">Фото профиля</label>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-primary flex-shrink-0 bg-slate-100 dark:bg-white/10">
                    <img
                      src={avatarPreview || user?.avatar || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(name || 'U') + '&background=e11d48&color=fff'}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <label className="cursor-pointer flex-1">
                    <div className={`flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border-2 border-dashed transition-colors text-sm font-semibold
                      ${avatarUploading
                        ? 'border-primary/50 text-primary/50'
                        : 'border-slate-200 dark:border-white/10 hover:border-primary text-slate-500 hover:text-primary'}`}>
                      {avatarUploading
                        ? <><span className="material-icons-round text-base animate-spin">autorenew</span> Загрузка...</>
                        : <><span className="material-icons-round text-base">photo_camera</span> Выбрать фото</>
                      }
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleAvatarFile}
                      disabled={avatarUploading}
                    />
                  </label>
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="text-sm font-semibold text-slate-500 mb-1 block">Имя</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder={user?.name || 'Введите имя'}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-transparent dark:border-white/10 focus:ring-2 focus:ring-primary outline-none font-medium text-sm dark:text-white placeholder-slate-400"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="text-sm font-semibold text-slate-500 mb-1 block">Телефон</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder={user?.phone || '+7 (___) ___-__-__'}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-transparent dark:border-white/10 focus:ring-2 focus:ring-primary outline-none font-medium text-sm dark:text-white placeholder-slate-400"
                />
              </div>

              {/* Email (readonly) */}
              <div>
                <label className="text-sm font-semibold text-slate-500 mb-1 block">Email</label>
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-transparent dark:border-white/10 opacity-50 cursor-not-allowed font-medium text-sm dark:text-white"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setEditing(false)} className="btn-outline flex-1 justify-center">Отмена</button>
              <button onClick={saveProfile} disabled={avatarUploading} className="btn-primary flex-1 justify-center disabled:opacity-60">Сохранить</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
