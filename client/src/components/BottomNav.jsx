import { Link, useLocation } from 'react-router-dom'

const TABS = [
  { to: '/',         icon: 'home',          label: 'Главная' },
  { to: '/services', icon: 'spa',           label: 'Услуги' },
  { to: '/booking',  icon: 'calendar_today',label: 'Запись',  center: true },
  { to: '/gallery',  icon: 'photo_library', label: 'Галерея' },
  { to: '/profile',  icon: 'person',        label: 'Профиль' },
]

export default function BottomNav() {
  const { pathname } = useLocation()

  return (
    <div className="fixed bottom-0 left-0 right-0 md:hidden z-30 bg-white/90 dark:bg-dark-card/90 backdrop-blur-xl border-t border-slate-100 dark:border-white/5">
      <div className="flex items-center justify-around px-4 py-3">
        {TABS.map(({ to, icon, label, center }) =>
          center ? (
            <Link key={to} to={to} className="flex flex-col items-center gap-0.5 no-underline">
              <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/30 -mt-5">
                <span className="material-icons-round text-white text-2xl">{icon}</span>
              </div>
              <span className="text-xs font-semibold text-slate-400 mt-0.5">{label}</span>
            </Link>
          ) : (
            <Link
              key={to}
              to={to}
              className={`flex flex-col items-center gap-0.5 no-underline transition-colors
                ${pathname === to ? 'text-primary' : 'text-slate-400 hover:text-primary'}`}
            >
              <span className="material-icons-round text-2xl">{icon}</span>
              <span className="text-xs font-semibold">{label}</span>
            </Link>
          )
        )}
      </div>
    </div>
  )
}
