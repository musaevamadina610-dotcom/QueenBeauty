import { useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const LINKS = [
  { to: '/',            icon: 'home',         label: 'Главная' },
  { to: '/services',    icon: 'spa',          label: 'Услуги' },
  { to: '/specialists', icon: 'people',       label: 'Специалисты' },
  { to: '/gallery',     icon: 'photo_library',label: 'Галерея' },
  { to: '/contacts',    icon: 'place',        label: 'Контакты' },
]

export default function MobileMenu({ open, onClose }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  // Close drawer when route changes
  useEffect(() => { if (open) onClose() }, [pathname])

  // Lock scroll when open
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
          onClick={onClose}
        />
      )}

      {/* Drawer */}
      <div className={`mobile-drawer ${open ? 'open' : ''}`}>
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <Link to="/" className="flex items-center gap-2 no-underline">
            <svg width="32" height="32" viewBox="0 0 100 100" className="drop-shadow-sm flex-shrink-0 text-primary dark:text-primary">
              <path d="M50 15 L62 40 L90 30 L75 65 L25 65 L10 30 L38 40 Z" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="50" cy="15" r="5" fill="currentColor" />
              <circle cx="90" cy="30" r="4" fill="currentColor" />
              <circle cx="10" cy="30" r="4" fill="currentColor" />
              <path d="M30 80 Q50 90 70 80" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
            </svg>
            <span className="font-extrabold text-lg text-slate-900 dark:text-white">
              Queen<span className="text-primary">Beauty</span>
            </span>
          </Link>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 flex items-center justify-center transition-colors"
          >
            <span className="material-icons-round">close</span>
          </button>
        </div>

        {/* Nav links */}
        <nav className="flex flex-col gap-1">
          {LINKS.map(({ to, icon, label }) => (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-3 px-4 py-3 rounded-2xl font-semibold
                no-underline transition-colors
                ${pathname === to
                  ? 'bg-primary/15 text-primary'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-primary/10'}`}
            >
              <span className="material-icons-round text-primary">{icon}</span>
              {label}
            </Link>
          ))}
          
          {/* Authenticated Links for Mobile */}
          {user && (
            <>
              <div className="my-2 border-t border-slate-100 dark:border-white/5"></div>
              <Link to="/profile" onClick={onClose} className="flex items-center gap-3 px-4 py-3 rounded-2xl font-semibold no-underline text-slate-700 dark:text-slate-200 hover:bg-primary/10 transition-colors">
                <span className="material-icons-round text-primary">person</span> Профиль
              </Link>
              {(user.is_admin || user.role === 'admin') && (
                <Link to="/admin" onClick={onClose} className="flex items-center gap-3 px-4 py-3 rounded-2xl font-semibold no-underline text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/10 transition-colors">
                  <span className="material-icons-round">admin_panel_settings</span> Админ-панель
                </Link>
              )}
            </>
          )}
        </nav>

        {/* Bottom CTA */}
        <div className="mt-auto pt-8 flex flex-col gap-3">
          <Link to="/booking" className="btn-primary w-full justify-center">
            <span className="material-icons-round">calendar_today</span>
            Записаться
          </Link>
          {user ? (
             <button onClick={() => { logout(); onClose(); navigate('/'); }} className="btn-outline w-full justify-center border-red-200 text-red-500 hover:bg-red-50">
               <span className="material-icons-round">logout</span> Выйти
             </button>
          ) : (
            <Link to="/login" className="btn-outline w-full justify-center">
              <span className="material-icons-round">login</span> Войти
            </Link>
          )}
        </div>
      </div>
    </>
  )
}
