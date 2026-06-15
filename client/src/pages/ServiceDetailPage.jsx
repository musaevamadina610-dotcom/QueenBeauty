import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { SERVICE_CATEGORIES } from '../data/siteData'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export default function ServiceDetailPage() {
  const { id }     = useParams()
  const navigate   = useNavigate()
  const [service,  setService] = useState(null)
  const [loading,  setLoading] = useState(true)
  const [reviews,  setReviews] = useState([])
  const [loadingR, setLoadingR] = useState(false)

  useEffect(() => {
    fetch(`${API}/api/services`)
      .then(r => r.json())
      .then(json => {
        if (json.ok) {
          const s = json.data.find(x => x.id === parseInt(id, 10))
          if (s) {
            setService(s)
            setLoadingR(true)
            fetch(`${API}/api/reviews?service=${encodeURIComponent(s.title)}`)
              .then(r => r.json())
              .then(j => { if (j.ok) setReviews(j.data); setLoadingR(false) })
              .catch(() => setLoadingR(false))
          }
          else navigate('/services')
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [id, navigate])

  if (loading) return (
    <div className="flex justify-center items-center py-32 text-slate-400">
      <span className="material-icons-round animate-spin text-5xl">autorenew</span>
    </div>
  )
  if (!service) return null

  const features = [
    { icon: 'verified', label: 'Premium материалы' },
    { icon: 'local_drink', label: 'Чай / Кофе / Вода' },
    { icon: 'shield', label: '100% Стерильность' },
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-0">
      
      {/* Premium Breadcrumb */}
      <nav className="flex mb-8" aria-label="Breadcrumb">
        <ol className="inline-flex items-center space-x-1 md:space-x-2 bg-white dark:bg-dark-card border border-slate-100 dark:border-white/5 px-5 py-3 rounded-full shadow-sm">
          <li className="inline-flex items-center">
            <Link to="/" className="inline-flex items-center text-xs font-bold text-slate-500 hover:text-primary transition-colors no-underline uppercase tracking-widest">
              <span className="material-icons-round text-base mr-1.5">home</span>Главная
            </Link>
          </li>
          <li>
            <div className="flex items-center">
              <span className="material-icons-round text-slate-300 text-sm mx-2">chevron_right</span>
              <Link to="/services" className="text-xs font-bold text-slate-500 hover:text-primary transition-colors no-underline uppercase tracking-widest">Услуги</Link>
            </div>
          </li>
          <li aria-current="page">
            <div className="flex items-center">
              <span className="material-icons-round text-slate-300 text-sm mx-2">chevron_right</span>
              <span className="text-xs font-extrabold text-primary truncate max-w-[120px] md:max-w-xs uppercase tracking-widest">
                {service.title}
              </span>
            </div>
          </li>
        </ol>
      </nav>

      <div className="bg-white dark:bg-dark-card rounded-[3rem] p-6 sm:p-10 lg:p-14 shadow-2xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-white/5 relative overflow-hidden">
        
        {/* Decorative background blur */}
        <div className={`absolute -top-32 -right-32 w-96 h-96 bg-gradient-to-br ${service.gradient || 'from-pink-100 to-rose-200'} rounded-full blur-[100px] opacity-30`} />
        <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-primary/20 rounded-full blur-[100px] opacity-30" />
        
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-stretch">
          
          {/* Left Column: Info Side */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            
            <div className="inline-flex w-fit items-center px-4 py-2 rounded-full bg-primary/10 text-primary font-extrabold text-xs uppercase tracking-widest mb-6">
              <span className="material-icons-round text-sm mr-2">stars</span>
              {service.category || 'Услуга'}
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black mb-8 leading-[1.1] text-slate-900 dark:text-white">
              {service.title}
            </h1>
            
            <p className="text-slate-500 dark:text-slate-400 text-lg md:text-xl mb-10 leading-relaxed font-medium">
              Профессиональная процедура для идеального образа. Мы используем лучшие премиум-материалы и следуем последним мировым трендам.
            </p>

            <div className="grid grid-cols-2 gap-4 md:gap-6 mb-10">
              <div className="bg-slate-50 dark:bg-white/5 rounded-[2rem] p-6 border border-slate-100 dark:border-white/5 hover:border-primary/30 transition-colors">
                <div className="w-12 h-12 rounded-full bg-white dark:bg-white/10 flex items-center justify-center shadow-sm mb-4 text-primary">
                  <span className="material-icons-round text-2xl">schedule</span>
                </div>
                <div className="text-xs text-slate-400 font-extrabold uppercase tracking-widest mb-1.5">Длительность</div>
                <div className="text-2xl font-black text-slate-800 dark:text-white">{service.duration}</div>
              </div>
              <div className="bg-slate-50 dark:bg-white/5 rounded-[2rem] p-6 border border-slate-100 dark:border-white/5 hover:border-primary/30 transition-colors">
                <div className="w-12 h-12 rounded-full bg-white dark:bg-white/10 flex items-center justify-center shadow-sm mb-4 text-primary">
                  <span className="material-icons-round text-2xl">payments</span>
                </div>
                <div className="text-xs text-slate-400 font-extrabold uppercase tracking-widest mb-1.5">Стоимость</div>
                <div className="text-2xl font-black text-primary">{service.price}</div>
              </div>
            </div>

            <button
              onClick={() => {
                const c = SERVICE_CATEGORIES.find(x => x.key === (service.category || service.cat));
                const catLabel = c ? c.label : service.title;
                navigate('/booking', { state: { service: catLabel } });
              }}
              className="btn-primary w-full justify-center text-xl py-5 rounded-2xl shadow-xl shadow-primary/20 hover:shadow-primary/40 transition-all hover:-translate-y-1">
              Записаться онлайн
            </button>
          </div>

          {/* Right Column: Image & Extras Side */}
          <div className="lg:col-span-6 space-y-8 flex flex-col h-full">
            <div className="aspect-[4/5] bg-slate-100 dark:bg-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl relative group flex-shrink-0">
              <img 
                src={service.icon?.startsWith('http') ? service.icon : "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=800"} 
                alt={service.title} 
                onError={e=>e.target.src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=800"}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000 bg-slate-100"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-80" />

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {features.map((f, i) => (
                <div key={i} className="bg-slate-50 dark:bg-white/5 px-4 py-5 rounded-[2rem] flex flex-col items-center justify-center text-center border border-slate-100 dark:border-white/5 hover:-translate-y-1 transition-transform shadow-sm">
                  <span className="material-icons-round text-primary block mb-3 text-3xl">{f.icon}</span>
                  <span className="text-[10px] sm:text-xs font-black text-slate-600 dark:text-slate-300 uppercase tracking-widest leading-tight">{f.label}</span>
                </div>
              ))}
            </div>

          </div>

        </div>

        {/* Bottom Wide Section: Reviews */}
        <div className="mt-16 pt-12 border-t border-slate-100 dark:border-white/5">
          <div className="flex flex-col md:flex-row items-baseline justify-between mb-8 gap-4">
            <h3 className="font-black text-2xl md:text-3xl flex items-center gap-3">
              <span className="material-icons-round text-amber-400 text-3xl md:text-4xl">star</span> Отзывы клиентов
            </h3>
            <div className="text-slate-500 font-medium">Основано на реальных визитах</div>
          </div>
          
          {loadingR ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
              <div className="h-32 bg-slate-100 dark:bg-white/5 rounded-[2rem] w-full" />
              <div className="h-32 bg-slate-100 dark:bg-white/5 rounded-[2rem] w-full hidden md:block" />
            </div>
          ) : reviews.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 dark:bg-white/5 rounded-[2rem] border border-slate-100 dark:border-white/5">
              <span className="material-icons-round text-4xl text-slate-300 mb-3 block">forum</span>
              <p className="text-slate-500 font-semibold">Пока нет отзывов для этой услуги. Будьте первыми!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reviews.slice(0, 6).map(r => (
                <div key={r.id} className="bg-slate-50 dark:bg-white/5 p-6 rounded-[2rem] border border-slate-100 dark:border-white/5 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <div className="font-black text-sm text-slate-800 dark:text-slate-200">{r.author_name}</div>
                      <div className="flex text-amber-400 text-xs mt-1 space-x-[1px]">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span key={i} className={`material-icons-round ${i < r.rating ? '' : 'text-slate-200 dark:text-white/10'}`}>star</span>
                        ))}
                      </div>
                    </div>
                    <span className="text-xs font-bold text-slate-400 bg-white dark:bg-white/10 px-2 py-1 rounded-lg">
                      {new Date(r.created_at).toLocaleDateString('ru-RU', {day:'numeric', month:'short'})}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-primary mb-3">
                    {r.spec_name_full || r.specialist_id ? `Мастер: ${r.spec_name_full || r.specialist_id}` : 'Queen Beauty'}
                  </div>
                  {r.comment && <p className="text-sm text-slate-600 dark:text-slate-300 italic font-medium">«{r.comment}»</p>}
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
