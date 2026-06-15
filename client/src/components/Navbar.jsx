import { useState, useRef, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useTheme } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { USER_AVATAR } from '../data/siteData'
import MobileMenu from './MobileMenu'

const NAV_LINKS = [
  { to: '/',            label: 'Главная' },
  { to: '/services',    label: 'Услуги' },
  { to: '/specialists', label: 'Специалисты' },
  { to: '/gallery',     label: 'Галерея' },
  { to: '/contacts',    label: 'Контакты' },
]

export default function Navbar() {
  const { dark, toggle }      = useTheme()
  const { user, logout }      = useAuth()
  const { pathname }          = useLocation()
  const navigate              = useNavigate()
  const [menuOpen, setMenuOpen]     = useState(false)
  const [dropOpen, setDropOpen]     = useState(false)
  const dropRef = useRef(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    function handler(e) { if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  function handleLogout() {
    logout()
    setDropOpen(false)
    navigate('/')
  }

  return (
    <>
      <nav className="sticky top-0 z-40 bg-white/80 dark:bg-bg-dark/80 backdrop-blur-md border-b border-slate-100 dark:border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 no-underline group">
            <svg width="40" height="40" viewBox="0 0 100 100" className="drop-shadow-sm flex-shrink-0 group-hover:scale-110 transition-transform duration-500 text-primary dark:text-primary">
              <path d="M50 15 L62 40 L90 30 L75 65 L25 65 L10 30 L38 40 Z" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="50" cy="15" r="5" fill="currentColor" />
              <circle cx="90" cy="30" r="4" fill="currentColor" />
              <circle cx="10" cy="30" r="4" fill="currentColor" />
              <path d="M30 80 Q50 90 70 80" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
            </svg>
            <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter uppercase">
              Queen<span className="text-primary font-light">Beauty</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map(({ to, label }) => (
              <Link key={to} to={to}
                className={`text-sm font-semibold transition-colors no-underline
                  ${pathname === to
                    ? 'text-primary'
                    : 'text-slate-600 dark:text-slate-300 hover:text-primary'}`}
              >{label}</Link>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {/* Dark mode toggle */}
            <button onClick={toggle}
              className="w-9 h-9 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 flex items-center justify-center transition-colors"
              aria-label="Toggle theme">
              {dark
                ? <span className="material-icons-round text-yellow-400">light_mode</span>
                : <span className="material-icons-round text-slate-600">dark_mode</span>}
            </button>

            {/* Booking button */}
            <Link to="/booking" className="hidden md:flex btn-primary">
              <span className="material-icons-round text-lg">calendar_today</span>
              Записаться
            </Link>

            {/* Auth element */}
            {user ? (
              /* Logged-in user dropdown */
              <div className="relative hidden md:block" ref={dropRef}>
                <button onClick={() => setDropOpen(v => !v)}
                  className="flex items-center gap-2 p-1 rounded-full border-2 border-primary hover:border-accent transition-colors group">
                  <div className="w-8 h-8 rounded-full overflow-hidden">
                    <img src={user.avatar || USER_AVATAR} alt={user.name} className="w-full h-full object-cover" />
                  </div>
                  <span className="text-sm font-bold text-slate-800 dark:text-white pr-2 max-w-[80px] truncate">{user.name.split(' ')[0]}</span>
                  <span className="material-icons-round text-slate-400 text-sm group-hover:text-primary transition-colors pr-1">
                    {dropOpen ? 'expand_less' : 'expand_more'}
                  </span>
                </button>

                {dropOpen && (
                  <div className="absolute right-0 top-full mt-2 w-52 bg-white dark:bg-dark-card rounded-2xl shadow-2xl border border-slate-100 dark:border-white/5 overflow-hidden z-50">
                    <div className="px-4 py-3 border-b border-slate-100 dark:border-white/5">
                      <p className="font-bold text-sm">{user.name}</p>
                      <p className="text-xs text-slate-500 truncate">{user.email}</p>
                    </div>
                    {[
                      { icon: 'person',         label: 'Мой профиль', to: '/profile' },
                      { icon: 'calendar_today', label: 'Мои записи',  to: '/profile' },
                      ...( (user.is_admin || user.role === 'admin') ? [{ icon: 'admin_panel_settings', label: 'Админ-панель', to: '/admin' }] : []),
                    ].map(({ icon, label, to }) => (
                      <Link key={label} to={to} onClick={() => setDropOpen(false)}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors no-underline text-sm font-semibold text-slate-700 dark:text-slate-200">
                        <span className="material-icons-round text-primary text-base">{icon}</span>{label}
                      </Link>
                    ))}
                    <div className="border-t border-slate-100 dark:border-white/5">
                      <button onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-50 dark:hover:bg-red-900/10 text-red-500 text-sm font-bold transition-colors">
                        <span className="material-icons-round text-base">logout</span>Выйти
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Not logged in */
              <Link to="/login" className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full border-2 border-slate-200 dark:border-white/10 text-sm font-bold text-slate-700 dark:text-slate-200 hover:border-primary hover:text-primary transition-colors no-underline">
                <span className="material-icons-round text-base">login</span>Войти
              </Link>
            )}

            {/* Hamburger */}
            <button onClick={() => setMenuOpen(true)}
              className="md:hidden w-9 h-9 flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
              aria-label="Open menu">
              <span className="material-icons-round">menu</span>
            </button>
          </div>
        </div>
      </nav>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  )
}
