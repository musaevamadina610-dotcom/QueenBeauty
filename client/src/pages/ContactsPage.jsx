import { useState } from 'react'

export default function ContactsPage() {
  const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

  const contacts = [
    { icon: 'location_on', label: 'Адрес', val: 'г. Алматы, ул. Абая 52, ТЦ «Алатау», 3 этаж' },
    { icon: 'phone', label: 'Телефон', val: '+7 (747) 864-92-35', href: 'tel:+77478649235' },
    { icon: 'schedule', label: 'Режим', val: 'Пн-Пт: 09:00–20:00, Сб-Вс: 10:00–19:00' },
    { icon: 'email', label: 'Email', val: 'hello@queenbeauty.kz', href: 'mailto:hello@queenbeauty.kz' },
    { icon: 'chat', label: 'WhatsApp', val: '+7 (747) 864-92-35', href: 'https://wa.me/77478649235' },
    { icon: 'photo_camera', label: 'Instagram', val: '@queenbeauty.kz', href: 'https://instagram.com/queenbeauty.kz' },
  ]

  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch(`${API}/api/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      })
      const j = await res.json()
      if (j.ok) {
        setSuccess(true)
        setForm({ name: '', email: '', phone: '', message: '' })
        setTimeout(() => setSuccess(false), 5000)
      }
    } catch { }
    setLoading(false)
  }

  return (
    <div>
      <div className="mb-10">
        <h1 className="text-4xl md:text-5xl font-extrabold mb-2">Контакты</h1>
        <p className="text-slate-500 dark:text-slate-400 text-lg">Мы находимся в самом центре Алматы. Ждём вас!</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

        {/* Left Column: Info & Form */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-dark-card rounded-3xl p-8 shadow-lg">
            <h2 className="text-xl font-bold mb-6">Реквизиты</h2>
            <div className="space-y-5">
              {contacts.map(({ icon, label, val, href }) => (
                <div key={label} className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <span className="material-icons-round text-primary text-lg">{icon}</span>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wide">{label}</div>
                    {href ? (
                      <a href={href} target="_blank" rel="noreferrer" className="font-semibold text-sm mt-0.5 hover:text-primary transition-colors inline-block">{val}</a>
                    ) : (
                      <div className="font-semibold text-sm mt-0.5">{val}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-dark-card rounded-3xl p-8 shadow-lg">
            <h2 className="text-xl font-bold mb-2">Напишите нам</h2>
            <p className="text-sm text-slate-500 mb-6">Остались вопросы? Заполните форму, и мы свяжемся с вами.</p>
            {success ? (
              <div className="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 p-4 rounded-2xl flex items-center gap-3">
                <span className="material-icons-round">check_circle</span>
                <span className="font-semibold text-sm">Сообщение успешно отправлено! Мы скоро ответим.</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <input required placeholder="Имя *" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:bg-white dark:focus:bg-white/10 focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none dark:text-white placeholder-slate-400" />
                <input required type="email" placeholder="Email *" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:bg-white dark:focus:bg-white/10 focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none dark:text-white placeholder-slate-400" />
                <input placeholder="Телефон (необязательно)" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:bg-white dark:focus:bg-white/10 focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none dark:text-white placeholder-slate-400" />
                <textarea required placeholder="Ваше сообщение *" rows={4} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm focus:bg-white dark:focus:bg-white/10 focus:ring-2 focus:ring-primary focus:border-transparent transition-all outline-none dark:text-white placeholder-slate-400 resize-none h-auto" />
                <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
                  {loading ? 'Отправка...' : 'Отправить сообщение'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Right Column: Map & Hours */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-dark-card rounded-3xl overflow-hidden shadow-lg">
            <div className="h-72 bg-slate-100 dark:bg-dark-card relative flex items-center justify-center overflow-hidden">
              {/* Simulate 2GIS Widget since raw iframe requires specific api loader script */}
              <img src="https://images.unsplash.com/photo-1524661135-423995f22d0b?w=800&q=80" alt="Map" className="absolute w-full h-full object-cover opacity-60" />
              <div className="relative z-10 text-center bg-white/90 dark:bg-black/80 backdrop-blur-md p-6 rounded-3xl shadow-xl max-w-[80%] border border-slate-200 dark:border-white/10">
                <span className="material-icons-round text-3xl text-[#A1D214] mb-2 drop-shadow-md">map</span>
                <h3 className="font-extrabold text-lg mb-1">Смотреть в 2GIS</h3>
                <p className="text-xs text-slate-500 mb-4 font-semibold">Алматы, пр. Абая 52, ТЦ «Алатау»</p>
                <a href="https://2gis.kz/almaty/search/%D0%90%D0%B1%D0%B0%D1%8F%2052" target="_blank" rel="noreferrer"
                  className="bg-[#A1D214] hover:bg-[#8eb812] text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-colors inline-block shadow-lg shadow-[#A1D214]/30">
                  Открыть карту
                </a>
              </div>
            </div>
            <div className="p-5">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <span className="material-icons-round text-primary text-base">directions</span>
                <span>Ближайшее метро: <strong>Алатау</strong>, 3 мин пешком</span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-dark-card rounded-3xl p-6 shadow-sm">
            <h2 className="font-bold text-lg mb-4">Часы работы</h2>
            <div className="space-y-2">
              {[
                ['Понедельник', '09:00 – 20:00', false],
                ['Вторник', '09:00 – 20:00', false],
                ['Среда', '09:00 – 20:00', false],
                ['Четверг', '09:00 – 20:00', false],
                ['Пятница', '09:00 – 20:00', false],
                ['Суббота', '10:00 – 19:00', false],
                ['Воскресенье', '10:00 – 19:00', false],
              ].map(([day, hours, closed]) => {
                const today = new Date().getDay()
                const dayIdx = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'].indexOf(day)
                const isToday = dayIdx === today
                return (
                  <div key={day} className={`flex justify-between items-center py-1.5 ${isToday ? 'text-primary font-bold' : 'text-slate-700 dark:text-slate-300'}`}>
                    <span className="text-sm">{day} {isToday && <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full ml-1">сегодня</span>}</span>
                    <span className="text-sm font-semibold">{closed ? '—' : hours}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
