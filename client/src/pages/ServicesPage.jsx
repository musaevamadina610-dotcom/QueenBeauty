import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApi } from '../hooks/useApi'
import { SERVICE_CATEGORIES } from '../data/siteData'

export default function ServicesPage() {
  const [active, setActive] = useState('all')
  const { data: services, loading } = useApi('/api/services', [])

  const visible = active === 'all'
    ? services
    : services.filter(s => (s.cat || s.category) === active)

  return (
    <div>
      <div className="mb-10">
        <h1 className="text-4xl md:text-5xl font-extrabold mb-2">Наши услуги</h1>
        <p className="text-slate-500 dark:text-slate-400 text-lg">Всё для вашей красоты в одном месте.</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-3 flex-wrap mb-10">
        {SERVICE_CATEGORIES.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActive(key)}
            className={`filter-tab ${active === key ? 'active' : ''}`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="bg-white dark:bg-dark-card rounded-3xl overflow-hidden shadow-md animate-pulse">
              <div className="h-44 bg-slate-200 dark:bg-white/10" />
              <div className="p-5 space-y-3">
                <div className="h-4 bg-slate-200 dark:bg-white/10 rounded-full w-3/4" />
                <div className="h-3 bg-slate-200 dark:bg-white/10 rounded-full w-1/2" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Cards grid */}
      {!loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visible.map(svc => (
            <Link key={svc.id} to={`/services/${svc.id}`} className="bg-white dark:bg-dark-card rounded-3xl shadow-sm hover:shadow-2xl transition-all group border border-slate-100 dark:border-white/5 relative overflow-hidden no-underline flex flex-col h-full transform hover:-translate-y-1">
              {/* Massive Cover Image */}
              <div className="w-full h-56 relative overflow-hidden">
                {svc.icon && svc.icon.startsWith('http') ? (
                  <img src={svc.icon} alt={svc.title} 
                    onError={e=>e.target.src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=400"} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 bg-slate-100" />
                ) : (
                  <div className={`w-full h-full bg-gradient-to-br ${svc.gradient} flex items-center justify-center`}>
                    <span className="material-icons-round text-6xl text-white/50">{svc.icon}</span>
                  </div>
                )}
                {/* Gradient Overlay for text readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80" />
                
                {/* Duration Badge */}
                <div className="absolute bottom-4 left-5 bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-xl flex items-center gap-1.5 border border-white/20 shadow-lg">
                  <span className="material-icons-round text-white text-sm">schedule</span>
                  <span className="text-xs font-bold text-white">{svc.duration}</span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-6 pb-5 flex flex-col flex-1 relative bg-white dark:bg-dark-card z-10">
                <div className="text-xs font-bold text-primary mb-2 tracking-widest uppercase">{svc.category}</div>
                <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-3 leading-tight group-hover:text-primary transition-colors">{svc.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-6">Профессиональная процедура с использованием роскошных материалов для достижения безупречного результата.</p>

                <div className="flex items-center justify-between pt-5 border-t border-slate-100 dark:border-white/10 mt-auto">
                  <div>
                    <div className="text-xs text-slate-400 font-medium mb-1 uppercase tracking-wide">Стоимость</div>
                    <div className="font-extrabold text-xl text-slate-800 dark:text-white group-hover:text-primary transition-colors">{svc.price}</div>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-white/5 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all duration-300 text-slate-400 shadow-sm group-hover:shadow-primary/30 group-hover:scale-110">
                    <span className="material-icons-round">arrow_forward</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {!loading && visible.length === 0 && (
        <div className="text-center py-20 text-slate-400">
          <span className="material-icons-round text-5xl mb-3">search_off</span>
          <p className="font-semibold">Услуги не найдены</p>
        </div>
      )}
    </div>
  )
}
