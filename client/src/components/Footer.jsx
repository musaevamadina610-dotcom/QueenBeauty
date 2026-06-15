import { Link } from 'react-router-dom'
import { useState } from 'react'

export default function Footer() {
  const [email, setEmail] = useState('')

  function handleNewsletter(e) {
    e.preventDefault()
    if (!email || !email.includes('@')) return
    setEmail('')
    // Toast without context — simple DOM
    const t = document.createElement('div')
    t.className = 'toast'
    t.style.background = '#10b981'
    t.innerHTML = '<span class="material-icons-round">check_circle</span>Вы успешно подписались!'
    document.body.appendChild(t)
    setTimeout(() => {
      t.style.transition = 'opacity 0.5s, transform 0.5s'
      t.style.opacity = '0'
      t.style.transform = 'translateX(110%)'
      setTimeout(() => t.remove(), 500)
    }, 3000)
  }

  return (
    <footer className="bg-white dark:bg-dark-card border-t border-slate-100 dark:border-white/5 pt-16 pb-32 md:pb-16">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">

          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-5">
              <svg width="32" height="32" viewBox="0 0 100 100" className="drop-shadow-sm flex-shrink-0 text-primary dark:text-primary">
                <path d="M50 15 L62 40 L90 30 L75 65 L25 65 L10 30 L38 40 Z" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx="50" cy="15" r="5" fill="currentColor" />
                <circle cx="90" cy="30" r="4" fill="currentColor" />
                <circle cx="10" cy="30" r="4" fill="currentColor" />
                <path d="M30 80 Q50 90 70 80" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
              </svg>
              <span className="text-lg font-extrabold">
                Queen<span className="text-primary">Beauty</span>
              </span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-5">
              Переосмысляем стандарты красоты через профессиональный уход и каплю элегантности с 2018 года.
            </p>
            <div className="flex gap-3">
              {['facebook', 'camera_alt', 'send'].map(icon => (
                <a key={icon} href="#"
                  className="w-9 h-9 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-500 hover:bg-primary hover:text-white transition-all">
                  <span className="material-icons-round text-lg">{icon}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-bold mb-5">Услуги</h4>
            <ul className="space-y-3 text-sm text-slate-500 dark:text-slate-400">
              {['Укладка волос', 'Уход за лицом', 'Маникюр и педикюр', 'Массаж тела', 'Оформление бровей'].map(s => (
                <li key={s}><Link to="/services" className="hover:text-primary transition-colors no-underline">{s}</Link></li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-bold mb-5">Компания</h4>
            <ul className="space-y-3 text-sm text-slate-500 dark:text-slate-400">
              <li><a href="#" className="hover:text-primary transition-colors no-underline">О нас</a></li>
              <li><Link to="/specialists" className="hover:text-primary transition-colors no-underline">Наши мастера</Link></li>
              <li><Link to="/gallery" className="hover:text-primary transition-colors no-underline">Галерея</Link></li>
              <li><Link to="/contacts" className="hover:text-primary transition-colors no-underline">Контакты</Link></li>
              <li><a href="#" className="hover:text-primary transition-colors no-underline">Вакансии</a></li>
            </ul>
          </div>

          {/* Contact + Newsletter */}
          <div>
            <h4 className="font-bold mb-5">Контакты</h4>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">
              ул. Красоты 12, Алматы,<br />Казахстан, 050000
            </p>
            <p className="text-sm font-bold text-primary mb-1">+7 (747) 864-9235</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">info@queenbeauty.kz</p>

            <form onSubmit={handleNewsletter} className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Ваш email"
                className="flex-1 px-4 py-2.5 rounded-full bg-slate-50 dark:bg-bg-dark border-none focus:ring-2 focus:ring-primary outline-none text-sm"
              />
              <button type="submit" className="btn-primary py-2 px-4 text-xs">
                <span className="material-icons-round text-sm">send</span>
              </button>
            </form>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-slate-100 dark:border-white/5 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2026 Queen Beauty Studio. Все права защищены.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-primary transition-colors no-underline">Политика конфиденциальности</a>
            <a href="#" className="hover:text-primary transition-colors no-underline">Условия использования</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
