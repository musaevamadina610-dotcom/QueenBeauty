import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import AdminServices    from '../components/admin/AdminServices'
import AdminSpecialists from '../components/admin/AdminSpecialists'
import AdminGallery     from '../components/admin/AdminGallery'
import AdminMessages    from '../components/admin/AdminMessages'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const TABS = [
  { key: 'bookings',    label: 'Записи',    icon: 'calendar_today' },
  { key: 'clients',     label: 'Клиенты',   icon: 'group' },
  { key: 'services',    label: 'Услуги',    icon: 'content_cut' },
  { key: 'specialists', label: 'Мастера',   icon: 'face_retouching_natural' },
  { key: 'gallery',     label: 'Галерея',   icon: 'photo_library' },
  { key: 'messages',    label: 'Сообщения', icon: 'forum' },
]

const STATUS = {
  confirmed: { label: 'Подтверждена', cls: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20' },
  cancelled:  { label: 'Отменена',    cls: 'bg-red-50 text-red-500 dark:bg-red-900/20' },
  completed:  { label: 'Завершена',   cls: 'bg-blue-50 text-blue-600 dark:bg-blue-900/20' },
}

export default function AdminPage() {
  const { user, getToken } = useAuth()
  const navigate = useNavigate()
  const [tab,      setTab]      = useState('bookings')
  const [stats,    setStats]    = useState(null)
  const [bookings, setBookings] = useState([])
  const [clients,  setClients]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [bFilter,  setBFilter]  = useState('all')

  const headers = useCallback(() => ({
    'Content-Type': 'application/json',
    Authorization:  `Bearer ${getToken()}`,
  }), [getToken])

  // Auth guard
  useEffect(() => {
    if (!user) { navigate('/login'); return }
    if (user.role !== 'admin' && !user.is_admin) navigate('/')
  }, [user, navigate])

  // Load stats
  const loadStats = useCallback(() => {
    fetch(`${API}/api/admin/stats`, { headers: headers() })
      .then(r => r.json()).then(j => { if (j.ok) setStats(j.data) })
  }, [headers])

  // Load bookings
  const loadBookings = useCallback(() => {
    const q = bFilter !== 'all' ? `?status=${bFilter}` : ''
    setLoading(true)
    fetch(`${API}/api/admin/bookings${q}`, { headers: headers() })
      .then(r => r.json()).then(j => { if (j.ok) setBookings(j.data) })
      .finally(() => setLoading(false))
  }, [bFilter, headers])

  // Load clients
  const loadClients = useCallback(() => {
    fetch(`${API}/api/admin/users`, { headers: headers() })
      .then(r => r.json()).then(j => { if (j.ok) setClients(j.data) })
  }, [headers])

  useEffect(() => { if (user) { loadStats(); loadBookings(); loadClients() } }, [user, loadStats, loadBookings, loadClients])

  async function setBookingStatus(id, status) {
    await fetch(`${API}/api/admin/bookings/${id}`, {
      method: 'PATCH', headers: headers(), body: JSON.stringify({ status })
    })
    setBookings(prev => prev.map(b => b.id === id ? { ...b, status } : b))
    loadStats()
  }

  function fmt(d) {
    if (!d) return '—'
    return new Date(d + 'T00:00:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
  }

  if (!user) return null

  const displayed = bFilter === 'all' ? bookings : bookings.filter(b => b.status === bFilter)

  return (
    <div className="min-h-screen">
      {/* Top bar */}
      <div className="mb-6 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">Панель управления</h1>
          <p className="text-slate-500 text-sm mt-0.5">Queen Beauty · Администратор</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 dark:bg-amber-900/20 rounded-full border border-amber-200 dark:border-amber-700/40">
          <span className="material-icons-round text-amber-500 text-sm">admin_panel_settings</span>
          <span className="text-xs font-bold text-amber-700 dark:text-amber-400">{user.name}</span>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mb-6">
          {[
            { icon: 'calendar_today', label: 'Сегодня',      val: stats.today,     c: 'text-primary' },
            { icon: 'event_note',     label: 'Всего записей', val: stats.total,     c: 'text-slate-500' },
            { icon: 'check_circle',   label: 'Подтверждено', val: stats.confirmed, c: 'text-emerald-500' },
            { icon: 'cancel',         label: 'Отменено',     val: stats.cancelled, c: 'text-red-500' },
            { icon: 'task_alt',       label: 'Завершено',    val: stats.completed, c: 'text-blue-500' },
            { icon: 'group',          label: 'Клиенты',      val: stats.users,     c: 'text-fuchsia-500' },
          ].map(({ icon, label, val, c }) => (
            <div key={label} className="bg-white dark:bg-dark-card rounded-2xl p-4 shadow-sm text-center">
              <span className={`material-icons-round ${c} text-xl`}>{icon}</span>
              <div className="text-xl font-extrabold mt-1 text-slate-900 dark:text-white">{val ?? '—'}</div>
              <div className="text-[10px] text-slate-400 mt-0.5 font-medium leading-tight">{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="flex bg-slate-100 dark:bg-white/5 rounded-2xl p-1 mb-6 overflow-x-auto gap-1">
        {TABS.map(({ key, label, icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
              tab === key
                ? 'bg-white dark:bg-dark-card shadow text-slate-800 dark:text-white'
                : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            <span className="material-icons-round text-[16px]">{icon}</span>
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="bg-white dark:bg-dark-card rounded-3xl shadow-sm p-6">

        {/* ── BOOKINGS ── */}
        {tab === 'bookings' && (
          <>
            <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
              <h2 className="text-lg font-black text-slate-900 dark:text-white">Записи клиентов</h2>
              <div className="flex gap-2 flex-wrap">
                {[['all', 'Все'], ['confirmed', 'Активные'], ['completed', 'Завершённые'], ['cancelled', 'Отменённые']].map(([k, l]) => (
                  <button key={k} onClick={() => setBFilter(k)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${bFilter === k ? 'bg-primary text-white' : 'bg-slate-100 dark:bg-white/10 text-slate-500 hover:text-primary'}`}>
                    {l}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-100 dark:border-white/5">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 dark:bg-white/5">
                  <tr className="text-left text-xs uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3 font-bold">#</th>
                    <th className="px-4 py-3 font-bold">Клиент</th>
                    <th className="px-4 py-3 font-bold hidden md:table-cell">Услуга</th>
                    <th className="px-4 py-3 font-bold hidden lg:table-cell">Мастер</th>
                    <th className="px-4 py-3 font-bold">Дата / Время</th>
                    <th className="px-4 py-3 font-bold">Статус</th>
                    <th className="px-4 py-3 font-bold text-right">Действие</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {loading ? (
                    Array(5).fill(0).map((_, i) => (
                      <tr key={i}>
                        {Array(7).fill(0).map((_, j) => (
                          <td key={j} className="px-4 py-3"><div className="h-4 bg-slate-100 dark:bg-white/10 rounded animate-pulse" /></td>
                        ))}
                      </tr>
                    ))
                  ) : displayed.length === 0 ? (
                    <tr><td colSpan={7} className="text-center py-12 text-slate-400">Записей нет</td></tr>
                  ) : displayed.map(b => {
                    const s = STATUS[b.status] || STATUS.confirmed
                    return (
                      <tr key={b.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors">
                        <td className="px-4 py-3 text-slate-400 font-mono text-xs">#{b.id}</td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-900 dark:text-white">{b.user_name || b.client_name || 'Гость'}</div>
                          {b.client_phone && <div className="text-xs text-slate-400">{b.client_phone}</div>}
                        </td>
                        <td className="px-4 py-3 hidden md:table-cell text-slate-600 dark:text-slate-300 font-medium">{b.service}</td>
                        <td className="px-4 py-3 hidden lg:table-cell text-slate-500 text-xs">{b.spec_name_full || b.specialist_name || '—'}</td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-700 dark:text-slate-200">{fmt(b.date)}</div>
                          <div className="text-xs text-slate-400 font-mono">{b.time}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${s.cls}`}>{s.label}</span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            {b.status !== 'completed' && (
                              <button onClick={() => setBookingStatus(b.id, 'completed')} title="Завершить"
                                className="w-7 h-7 rounded-lg bg-blue-50 hover:bg-blue-600 text-blue-600 hover:text-white dark:bg-blue-900/20 dark:text-blue-400 flex items-center justify-center transition-all">
                                <span className="material-icons-round text-sm">check</span>
                              </button>
                            )}
                            {b.status !== 'confirmed' && (
                              <button onClick={() => setBookingStatus(b.id, 'confirmed')} title="Восстановить"
                                className="w-7 h-7 rounded-lg bg-emerald-50 hover:bg-emerald-600 text-emerald-600 hover:text-white dark:bg-emerald-900/20 dark:text-emerald-400 flex items-center justify-center transition-all">
                                <span className="material-icons-round text-sm">replay</span>
                              </button>
                            )}
                            {b.status !== 'cancelled' && (
                              <button onClick={() => setBookingStatus(b.id, 'cancelled')} title="Отменить"
                                className="w-7 h-7 rounded-lg bg-red-50 hover:bg-red-600 text-red-500 hover:text-white dark:bg-red-900/20 dark:text-red-400 flex items-center justify-center transition-all">
                                <span className="material-icons-round text-sm">close</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* ── CLIENTS ── */}
        {tab === 'clients' && (
          <>
            <h2 className="text-lg font-black text-slate-900 dark:text-white mb-4">Клиенты <span className="text-slate-400 font-normal text-sm">({clients.length})</span></h2>
            <div className="overflow-x-auto rounded-2xl border border-slate-100 dark:border-white/5">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 dark:bg-white/5">
                  <tr className="text-left text-xs uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3 font-bold">#</th>
                    <th className="px-4 py-3 font-bold">Имя</th>
                    <th className="px-4 py-3 font-bold hidden sm:table-cell">Телефон</th>
                    <th className="px-4 py-3 font-bold hidden md:table-cell">Email</th>
                    <th className="px-4 py-3 font-bold hidden lg:table-cell">Дата рождения / Пол</th>
                    <th className="px-4 py-3 font-bold">Роль</th>
                    <th className="px-4 py-3 font-bold hidden lg:table-cell">Регистрация</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {clients.length === 0 ? (
                    <tr><td colSpan={7} className="text-center py-12 text-slate-400">Клиентов нет</td></tr>
                  ) : clients.map(c => (
                    <tr key={c.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors">
                      <td className="px-4 py-3 text-slate-400 font-mono text-xs">#{c.id}</td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900 dark:text-white">{c.full_name || c.name}</div>
                        {c.full_name && c.full_name !== c.name && <div className="text-xs text-slate-400">{c.name}</div>}
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell font-medium text-slate-600 dark:text-slate-300">{c.phone || '—'}</td>
                      <td className="px-4 py-3 hidden md:table-cell text-slate-500 text-xs">{c.email?.startsWith('phone_') ? '—' : (c.email || '—')}</td>
                      <td className="px-4 py-3 hidden lg:table-cell text-slate-500 text-xs">
                        {c.birth_date ? new Date(c.birth_date).toLocaleDateString('ru-RU') : '—'}
                        {c.gender && <span className="ml-2 text-primary">{c.gender === 'female' ? '♀' : '♂'}</span>}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                          c.role === 'admin' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' : 'bg-slate-100 text-slate-500 dark:bg-white/10'
                        }`}>{c.role === 'admin' ? 'Админ' : 'Клиент'}</span>
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell text-slate-400 text-xs">
                        {new Date(c.created_at).toLocaleDateString('ru-RU')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* ── DELEGATED TABS ── */}
        {tab === 'services'    && <AdminServices    headers={headers} />}
        {tab === 'specialists' && <AdminSpecialists headers={headers} />}
        {tab === 'gallery'     && <AdminGallery     headers={headers} />}
        {tab === 'messages'    && <AdminMessages    headers={headers} />}
      </div>
    </div>
  )
}
