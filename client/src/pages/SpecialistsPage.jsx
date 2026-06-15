import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useApi } from '../hooks/useApi'
import { useAuth } from '../context/AuthContext'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

function SkeletonCard() {
  return (
    <div className="bg-white dark:bg-dark-card rounded-3xl overflow-hidden shadow-lg animate-pulse">
      <div className="h-72 bg-slate-200 dark:bg-white/10" />
      <div className="p-5 space-y-3">
        <div className="h-4 bg-slate-200 dark:bg-white/10 rounded-full w-3/4" />
        <div className="h-3 bg-slate-200 dark:bg-white/10 rounded-full w-1/2" />
        <div className="flex gap-2">
          <div className="h-6 w-16 bg-slate-200 dark:bg-white/10 rounded-full" />
          <div className="h-6 w-20 bg-slate-200 dark:bg-white/10 rounded-full" />
        </div>
        <div className="h-10 bg-slate-200 dark:bg-white/10 rounded-2xl mt-2" />
      </div>
    </div>
  )
}

export default function SpecialistsPage() {
  const { data: specialists, loading } = useApi('/api/specialists', [])
  const { user, getToken } = useAuth()

  const [activeSpec, setActiveSpec] = useState(null)
  const [reviews,    setReviews]    = useState([])
  const [loadingR,   setLoadingR]   = useState(false)

  // Leave review state
  const [rating, setRating]           = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [reviewText, setReviewText]   = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function openReviews(spec) {
    setActiveSpec(spec)
    setLoadingR(true)
    setRating(0)
    setReviewText('')
    try {
      const res = await fetch(`${API}/api/reviews?specialist_id=${spec.id}`)
      const j = await res.json()
      if (j.ok) setReviews(j.data)
    } catch {}
    setLoadingR(false)
  }

  async function handleSubmitReview() {
    if (!rating || !activeSpec) return
    setIsSubmitting(true)
    try {
      const token = getToken()
      const res = await fetch(`${API}/api/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ specialist_id: activeSpec.id, rating, comment: reviewText })
      })
      const j = await res.json()
      if (j.ok) {
        setReviews([j.data, ...reviews])
        setRating(0)
        setReviewText('')
      } else {
        alert(j.error || 'Ошибка добавления отзыва')
      }
    } catch {
      alert('Ошибка сети')
    }
    setIsSubmitting(false)
  }

  // Normalize tags: API returns array; local fallback already has array
  const normalized = specialists.map(s => ({
    ...s,
    tags: Array.isArray(s.tags) ? s.tags : (s.tags || '').split(',').filter(Boolean),
  }))

  return (
    <div>
      <div className="mb-10">
        <h1 className="text-4xl md:text-5xl font-extrabold mb-2">Наши мастера</h1>
        <p className="text-slate-500 dark:text-slate-400 text-lg">Команда сертифицированных профессионалов.</p>
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-3 gap-4 mb-12">
        {[
          [loading ? '…' : normalized.length, 'мастеров'],
          ['4.9','средний рейтинг'],
          ['8+','лет опыта'],
        ].map(([n,l]) => (
          <div key={l} className="bg-white dark:bg-dark-card rounded-2xl p-5 text-center shadow-sm">
            <div className="text-3xl font-extrabold gradient-text">{n}</div>
            <div className="text-sm text-slate-500 dark:text-slate-400 mt-1">{l}</div>
          </div>
        ))}
      </div>

      {/* Skeleton */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1,2,3].map(i => <SkeletonCard key={i} />)}
        </div>
      )}

      {/* Cards */}
      {!loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {normalized.map(s => (
            <div key={s.id} className="card-lift group bg-white dark:bg-dark-card rounded-3xl overflow-hidden shadow-lg">
              <div className="relative h-72 overflow-hidden">
                <img src={s.img} alt={s.name}
                  onError={e=>e.target.src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400"}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 text-white">
                  <h3 className="text-xl font-extrabold">{s.name}</h3>
                  <p className="text-sm opacity-80">{s.role}</p>
                </div>
                <div className="absolute top-4 right-4 bg-white/90 dark:bg-black/50 backdrop-blur-md px-3 py-1 rounded-full flex items-center gap-1">
                  <span className="material-icons-round text-sm text-yellow-400">star</span>
                  <span className="text-xs font-bold">{s.rating}</span>
                </div>
              </div>
              <div className="p-5">
                <div className="flex flex-wrap gap-2 mb-4">
                  {s.tags.map(t => (
                    <span key={t} className="text-xs bg-pink-100 dark:bg-pink-900/30 text-primary font-semibold px-3 py-1 rounded-full">{t}</span>
                  ))}
                </div>
                <div className="flex items-center justify-between text-sm text-slate-500 mb-4">
                  <button onClick={() => openReviews(s)} className="flex items-center gap-1 hover:text-primary transition-colors cursor-pointer">
                    <span className="material-icons-round text-xs">chat_bubble</span>
                    {s.reviews} отзывов
                  </button>
                  <span className="flex items-center gap-1">
                    <span className="material-icons-round text-xs">work</span>
                    {s.experience} лет опыта
                  </span>
                </div>
                <Link to="/booking" state={{ specialistId: s.id }} className="btn-primary w-full justify-center">
                  <span className="material-icons-round">calendar_today</span>Записаться
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reviews Modal */}
      {activeSpec && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
             onClick={() => setActiveSpec(null)}>
          <div className="bg-white dark:bg-dark-card rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl animate-fade-up max-h-[80vh] flex flex-col"
               onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xl font-extrabold flex items-center gap-2">
                <span className="material-icons-round text-primary">forum</span> Отзывы
              </h2>
              <button onClick={() => setActiveSpec(null)}
                className="w-8 h-8 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 flex items-center justify-center transition-colors">
                <span className="material-icons-round">close</span>
              </button>
            </div>
            <p className="text-sm text-slate-500 mb-6">Мастер: <strong>{activeSpec.name}</strong></p>

            <div className="overflow-y-auto pr-2 space-y-4 flex-1">
              {!user && (
                <div className="bg-primary/10 text-primary p-4 rounded-xl text-sm font-semibold flex items-center justify-between mb-4">
                  <span>Войдите, чтобы оставить отзыв</span>
                  <Link to="/login" className="bg-primary text-white px-3 py-1.5 rounded-lg">Войти</Link>
                </div>
              )}

              {user && (
                <div className="bg-slate-50 dark:bg-white/5 p-4 rounded-2xl border border-slate-100 dark:border-white/5 mb-6">
                  <div className="font-bold text-sm mb-2">Оставить отзыв</div>
                  <div className="flex gap-2 mb-3">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button key={star} onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)} onMouseLeave={() => setHoverRating(0)}
                        className="transition-transform hover:scale-110">
                        <span className={`material-icons-round text-2xl ${star <= (hoverRating || rating) ? 'text-amber-400' : 'text-slate-200 dark:text-white/10'}`}>
                          star_rate
                        </span>
                      </button>
                    ))}
                  </div>
                  <textarea
                    placeholder="Напишите пару слов о мастере..."
                    value={reviewText}
                    onChange={e => setReviewText(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-dark-card border border-slate-200 dark:border-white/10 focus:ring-2 focus:ring-primary outline-none font-medium text-sm dark:text-white placeholder-slate-400 resize-none h-16 mb-2"
                  />
                  <button onClick={handleSubmitReview} disabled={!rating || isSubmitting}
                    className="btn-primary w-full text-xs py-2 disabled:opacity-50 justify-center">
                    {isSubmitting ? 'Отправка...' : 'Отправить'}
                  </button>
                </div>
              )}

              {loadingR ? (
                <div className="animate-pulse space-y-3">
                  <div className="h-16 bg-slate-100 dark:bg-white/5 rounded-2xl" />
                  <div className="h-16 bg-slate-100 dark:bg-white/5 rounded-2xl" />
                </div>
              ) : reviews.length === 0 ? (
                <div className="text-center py-10 text-slate-400">Пока нет отзывов</div>
              ) : (
                reviews.map(r => (
                  <div key={r.id} className="bg-slate-50 dark:bg-white/5 p-4 rounded-2xl border border-slate-100 dark:border-white/5">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <div className="font-bold text-sm text-slate-800 dark:text-slate-200">{r.author_name}</div>
                        <div className="flex text-amber-400 text-xs mt-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <span key={i} className={`material-icons-round text-[14px] ${i < r.rating ? '' : 'text-slate-200 dark:text-white/10'}`}>star</span>
                          ))}
                        </div>
                      </div>
                      <div className="text-xs text-slate-400">{new Date(r.created_at).toLocaleDateString('ru-RU')}</div>
                    </div>
                    {r.comment && <p className="text-sm text-slate-600 dark:text-slate-300 italic">«{r.comment}»</p>}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
