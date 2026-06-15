import { Link } from 'react-router-dom'
import { useApi } from '../hooks/useApi'
import { SERVICE_CATEGORIES } from '../data/siteData'

const getCatLabel = (searchKey) => {
  const c = SERVICE_CATEGORIES.find(x => x.key === searchKey)
  return c ? c.label : undefined
}

const HERO_IMG    = 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&q=80'
const PROMO_MAKEUP  = 'https://images.unsplash.com/photo-1487412947147-5cebf100d6f5?w=800&q=80'
const PROMO_MASSAGE = 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&q=80'

export default function HomePage() {
  const { data: services } = useApi('/api/services', [])
  const { data: specialists } = useApi('/api/specialists', [])

  return (
    <div className="space-y-20">

      {/* ── HERO ── */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center min-h-[80vh] py-4">
        <div>
          <p className="text-sm font-bold tracking-[0.2em] text-primary uppercase mb-4">Премиальный салон красоты</p>
          <h1 className="text-5xl md:text-6xl font-extrabold leading-[1.1] mb-6 text-slate-900 dark:text-white">
            Ваш путь к<br />
            <span className="gradient-text">красоте</span><br />
            начинается здесь
          </h1>
          <p className="text-lg text-slate-500 dark:text-slate-400 mb-8 max-w-lg leading-relaxed">
            Профессиональные мастера, премиальный уход и атмосфера настоящего уюта. Запишитесь онлайн за пару секунд.
          </p>
          <div className="flex flex-wrap gap-4 mb-12">
            <Link to="/booking" className="btn-primary">
              <span className="material-icons-round">calendar_today</span>
              Записаться онлайн
            </Link>
            <Link to="/services" className="btn-outline">Наши услуги</Link>
          </div>
          <div className="flex gap-8">
            {[['500+','клиентов'],['12','мастеров'],['8','лет опыта']].map(([n,l]) => (
              <div key={l}>
                <div className="text-3xl font-extrabold gradient-text">{n}</div>
                <div className="text-sm text-slate-500 dark:text-slate-400 mt-1">{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Hero image */}
        <div className="flex justify-center lg:justify-end relative">
          <div className="relative w-80 h-80 md:w-96 md:h-96">
            <div className="organic-shape w-full h-full overflow-hidden shadow-2xl shadow-primary/30">
              <img src={HERO_IMG} alt="Мастер в салоне" className="w-full h-full object-cover" />
            </div>
            <div className="absolute -bottom-4 -left-4 glass-card rounded-2xl px-4 py-3 shadow-xl">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center">
                  <span className="material-icons-round text-white text-sm">star</span>
                </div>
                <div>
                  <div className="font-bold text-sm">4.9 / 5.0</div>
                  <div className="text-xs text-slate-500">200+ отзывов</div>
                </div>
              </div>
            </div>
            <div className="absolute -top-4 -right-4 glass-card rounded-2xl px-4 py-3 shadow-xl">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                  <span className="material-icons-round text-white text-sm">verified</span>
                </div>
                <div>
                  <div className="font-bold text-sm">Сертифицировано</div>
                  <div className="text-xs text-slate-500">Все мастера</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── SERVICES ── */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold">Наши услуги</h2>
          <Link to="/services" className="text-primary font-semibold flex items-center gap-1 hover:underline text-sm no-underline">
            Все услуги<span className="material-icons-round text-sm">arrow_forward</span>
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 sm:gap-6">
          {services.slice(0, 6).map(svc => (
            <Link
              to="/booking"
              state={{ service: getCatLabel(svc.category || svc.cat) || svc.title || svc.label }}
              key={svc.title || svc.label}
              className="flex flex-col items-center group cursor-pointer no-underline text-center"
            >
              <div className="w-full aspect-square rounded-3xl bg-slate-100 dark:bg-dark-card shadow-sm hover:shadow-xl flex items-center justify-center mb-3 group-hover:-translate-y-1.5 transition-all duration-300 overflow-hidden relative">
                {svc.icon && svc.icon.startsWith('http') ? (
                  <>
                    <img src={svc.icon} alt={svc.title||svc.label} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors duration-300" />
                  </>
                ) : (
                  <span className="material-icons-round text-5xl text-primary group-hover:scale-110 transition-transform duration-300">{svc.icon}</span>
                )}
              </div>
              <span className="font-bold text-sm text-slate-800 dark:text-slate-100 leading-tight group-hover:text-primary transition-colors">{svc.title || svc.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── SPECIALISTS ── */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold">Наши мастера</h2>
          <Link to="/specialists" className="text-primary font-semibold flex items-center gap-1 hover:underline text-sm no-underline">
            Все мастера<span className="material-icons-round text-sm">arrow_forward</span>
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {specialists.slice(0, 6).map(s => (
            <div key={s.id} className="card-lift group bg-white dark:bg-dark-card p-4 rounded-3xl shadow-lg shadow-slate-200/50 dark:shadow-none">
              <div className="relative h-64 overflow-hidden rounded-2xl mb-4">
                <img src={s.img} alt={s.name}
                  onError={e=>e.target.src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400"}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 bg-slate-100" />
                <div className="absolute top-3 right-3 bg-white/90 dark:bg-black/50 backdrop-blur-md px-3 py-1 rounded-full flex items-center gap-1">
                  <span className="material-icons-round text-sm text-yellow-400">star</span>
                  <span className="text-xs font-bold">{s.rating || '5.0'}</span>
                </div>
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <h3 className="font-bold text-lg">{s.name}</h3>
                  <p className="text-slate-500 text-sm">{s.role}</p>
                </div>
                {/* Pre-select this specialist when navigating to booking */}
                <Link
                  to="/booking"
                  state={{ specialistId: s.id }}
                  className="bg-primary text-white w-10 h-10 rounded-xl flex items-center justify-center hover:shadow-lg hover:shadow-primary/40 transition-all"
                >
                  <span className="material-icons-round">calendar_today</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── OFFERS ── */}
      <section>
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold">Лучшие предложения</h2>
          <Link to="/services" className="text-primary font-semibold flex items-center gap-1 hover:underline text-sm no-underline">
            Все акции<span className="material-icons-round text-sm">arrow_forward</span>
          </Link>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="relative h-64 rounded-3xl overflow-hidden group cursor-pointer">
            <img src={PROMO_MAKEUP} alt="Акция на макияж"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            <div className="absolute inset-0 bg-gradient-to-r from-primary/90 to-transparent p-10 flex flex-col justify-center text-white">
              <p className="text-xs font-bold uppercase tracking-widest mb-2">Летняя скидка</p>
              <h3 className="text-4xl font-extrabold mb-4">50% СКИДКА<br /><span className="text-2xl font-medium">На весь макияж</span></h3>
              <Link to="/booking" state={{ service: 'Макияж' }}
                className="bg-white text-primary px-6 py-2.5 rounded-full w-fit font-bold hover:bg-slate-50 transition-colors text-sm no-underline">
                Записаться
              </Link>
            </div>
          </div>
          <div className="relative h-64 rounded-3xl overflow-hidden group cursor-pointer">
            <img src={PROMO_MASSAGE} alt="Акция на массаж"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-900/70 to-transparent p-10 flex flex-col justify-center text-white">
              <p className="text-xs font-bold uppercase tracking-widest mb-2">Уикенд</p>
              <h3 className="text-4xl font-extrabold mb-4">1+1<br /><span className="text-2xl font-medium">Массаж головы</span></h3>
              <Link to="/booking" state={{ service: 'Спа' }}
                className="bg-primary text-white px-6 py-2.5 rounded-full w-fit font-bold hover:opacity-90 transition-colors text-sm no-underline">
                Получить
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  )
}
