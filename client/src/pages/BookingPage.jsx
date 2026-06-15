import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useApi } from '../hooks/useApi'
import { saveBooking } from '../utils/bookingStorage'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const DAYS_RU    = ['Вс','Пн','Вт','Ср','Чт','Пт','Сб']
const MONTHS_RU  = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь']
const MONTHS_GEN = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря']

const CATEGORIES = ['Волосы','Маникюр','Макияж','Спа','Брови']
const MORNING   = ['09:00','09:30','10:00','10:30','11:00','11:30']
const AFTERNOON = ['12:00','12:30','13:00','13:30','14:00','14:30','15:00','15:30']
const EVENING   = ['16:00','16:30','17:00','17:30','18:00','18:30']

export default function BookingPage() {
  const { user, getToken }           = useAuth()
  const { state: routeState }        = useLocation()

  const { data: dbSpecialists, loading: specsLoading } = useApi('/api/specialists', [])

  const initSvc  = CATEGORIES.includes(routeState?.service) ? routeState.service : 'Волосы'
  const initSpecId = routeState?.specialistId || null

  const [viewYear, setViewYear]      = useState(new Date().getFullYear())
  const [viewMonth, setViewMonth]    = useState(new Date().getMonth())
  const [selDate, setSelDate]        = useState(null)
  const [selTime, setSelTime]        = useState(null)
  const [selSvc, setSelSvc]          = useState(initSvc)
  const [selSpec, setSelSpec]        = useState(null)
  const [confirmed, setConfirmed]    = useState(false)
  const [loading, setLoading]        = useState(false)
  const [error, setError]            = useState('')
  const [occupiedSlots, setOccupied] = useState([])
  const [paymentState, setPaymentState] = useState('deposit') 
  const [mockKaspiPush, setMockKaspiPush] = useState(false)
  const [kaspiCode, setKaspiCode] = useState('')
  const [expectedKaspiCode, setExpectedKaspiCode] = useState('')

  function simulateKaspiFlow() {
    setPaymentState('code_request')
    
    // Generate a random 6 digit code
    const generated = Math.floor(100000 + Math.random() * 900000).toString()
    setExpectedKaspiCode(generated)
    
    // Simulate Kaspi app push notification
    setTimeout(() => {
      setMockKaspiPush(true)
      setPaymentState('code_input')
      
      setTimeout(() => {
        setMockKaspiPush(false)
      }, 9000)
    }, 1500)
  }

  function submitKaspiCode() {
    if (!kaspiCode) return
    if (kaspiCode !== expectedKaspiCode) {
       alert('Неверный код от Kaspi. Попробуйте еще раз.')
       return
    }
    setPaymentState('verifying')
    setMockKaspiPush(false) // hide push if still visible
    setTimeout(() => {
      setPaymentState('success')
    }, 1500)
  }

  const summaryDate = selDate
    ? `${selDate.getDate()} ${MONTHS_GEN[selDate.getMonth()]} ${selDate.getFullYear()}`
    : '—'

  // Load priority state if provided
  useEffect(() => {
    if (initSpecId && dbSpecialists.length > 0 && !selSpec) {
      const spec = dbSpecialists.find(s => s.id === initSpecId)
      if (spec) setSelSpec(spec)
    }
  }, [initSpecId, dbSpecialists])

  // Deselect spec if category logic drops them out
  useEffect(() => {
    if (selSpec && selSpec.tags && !selSpec.tags.includes(selSvc)) {
      setSelSpec(null) // Master does not provide the newly selected service!
    }
  }, [selSvc, selSpec])

  // Fetch real occupied slots when date or specialist changes
  useEffect(() => {
    if (!selDate || !selSpec?.id) { setOccupied([]); return }
    const dateStr = `${selDate.getFullYear()}-${String(selDate.getMonth()+1).padStart(2,'0')}-${String(selDate.getDate()).padStart(2,'0')}`
    fetch(`${API_URL}/api/bookings/slots?date=${dateStr}&specialist_id=${selSpec.id}`)
      .then(r => r.json())
      .then(json => { if (json.ok) setOccupied(json.data.map(s => s.time)) })
      .catch(() => setOccupied([]))
  }, [selDate, selSpec])

  // Dates for current view month
  const today = new Date(); today.setHours(0,0,0,0)
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
  const dates = Array.from({ length: daysInMonth }, (_, i) => new Date(viewYear, viewMonth, i + 1))
    .filter(d => d >= today)

  function changeMonth(dir) {
    let m = viewMonth + dir, y = viewYear
    if (m > 11) { m = 0; y++ }
    if (m < 0)  { m = 11; y-- }
    setViewMonth(m); setViewYear(y); setSelDate(null); setSelTime(null)
  }

  async function book() {
    if (!selDate) { setError('Выберите дату'); return }
    if (!selTime) { setError('Выберите время'); return }
    setError('')
    setLoading(true)
    const token = getToken()
    const payload = {
      service:         selSvc,
      specialist_id:   selSpec?.id,
      specialist_name: selSpec?.name,
      date:            `${selDate.getFullYear()}-${String(selDate.getMonth()+1).padStart(2,'0')}-${String(selDate.getDate()).padStart(2,'0')}`,
      time:            selTime,
      client_name:     user?.name || 'Гость',
    }
    try {
      const headers = { 'Content-Type': 'application/json' }
      if (token) headers['Authorization'] = `Bearer ${token}`
      const res = await fetch(`${API_URL}/api/bookings`, {
        method: 'POST', headers, body: JSON.stringify(payload),
      })
      const json = await res.json()
      if (!json.ok) throw new Error(json.error || 'Ошибка сервера')
      setOccupied(prev => [...prev, selTime]) // mark slot immediately

      // ── Save to localStorage so ProfilePage can display immediately ──
      const localBooking = {
        id:              json.data?.id || Date.now(),
        service:         selSvc,
        specialist_id:   selSpec?.id   || null,
        specialist_name: selSpec?.name || 'Любой мастер',
        date:            `${selDate.getFullYear()}-${String(selDate.getMonth()+1).padStart(2,'0')}-${String(selDate.getDate()).padStart(2,'0')}`,
        time:            selTime,
        client_name:     user?.name || 'Гость',
        status:          'confirmed',
        created_at:      new Date().toISOString(),
      }
      saveBooking(user?.id || 'guest', localBooking)

      setConfirmed(true)
    } catch (err) {
      if (err.message === 'Failed to fetch') {
        // Server offline — save locally anyway
        const localBooking = {
          id:              Date.now(),
          service:         selSvc,
          specialist_id:   selSpec?.id   || null,
          specialist_name: selSpec?.name || 'Любой мастер',
          date:            selDate.toISOString().split('T')[0],
          time:            selTime,
          client_name:     user?.name || 'Гость',
          status:          'confirmed',
          created_at:      new Date().toISOString(),
        }
        saveBooking(user?.id || 'guest', localBooking)
        setConfirmed(true)
      } else {
        setError(err.message)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      {/* Simulated Kaspi Push Notification */}
      {mockKaspiPush && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] w-[90%] max-w-[360px] animate-slide-down">
          <div className="bg-white/95 dark:bg-slate-800/95 backdrop-blur-xl shadow-2xl rounded-[24px] p-4 flex gap-4 items-start border border-black/5 dark:border-white/10 relative overflow-hidden">
            <div className="w-10 h-10 bg-[#F14635] rounded-[16px] flex items-center justify-center flex-shrink-0 shadow-sm">
              <span className="font-extrabold text-white text-[10px] tracking-wider">KASPI</span>
            </div>
            <div className="flex-1 mt-0.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800 dark:text-white text-[15px]">Kaspi.kz</span>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">только что</span>
              </div>
              <p className="text-[13px] text-slate-600 dark:text-slate-300 mt-0.5 font-medium leading-snug">
                Код подтверждения: <span className="font-bold text-slate-900 dark:text-white">{expectedKaspiCode}</span> (QueenBeauty, 2 000 ₸)
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="mb-10">
        <h1 className="text-4xl md:text-5xl font-extrabold mb-2">Запись на приём</h1>
        <p className="text-slate-500 dark:text-slate-400 text-lg">Выберите дату, время и мастера.</p>
        {!user && (
          <div className="mt-3 px-4 py-2.5 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 rounded-2xl text-sm font-semibold inline-flex items-center gap-2">
            <span className="material-icons-round text-base">info</span>
            Войдите в аккаунт, чтобы запись сохранилась в профиле
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* LEFT */}
        <div className="lg:col-span-7 space-y-10">

          {/* Step 1: Service */}
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-8 h-8 bg-primary rounded-xl flex items-center justify-center text-white font-bold text-sm">1</div>
              <h2 className="text-xl font-bold">Выберите услугу</h2>
            </div>
            <div className="flex flex-wrap gap-3">
              {CATEGORIES.map(c => (
                <button key={c} onClick={() => setSelSvc(c)}
                  className={`filter-tab ${selSvc === c ? 'active' : ''}`}>{c}</button>
              ))}
            </div>
          </div>

          {/* Step 2: Date */}
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-8 h-8 bg-primary rounded-xl flex items-center justify-center text-white font-bold text-sm">2</div>
              <h2 className="text-xl font-bold">{MONTHS_RU[viewMonth]} {viewYear}</h2>
              <div className="flex gap-2 ml-auto">
                {[-1,1].map(dir => (
                  <button key={dir} onClick={() => changeMonth(dir)}
                    className="p-2 rounded-full border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors">
                    <span className="material-icons-round text-sm">{dir < 0 ? 'chevron_left' : 'chevron_right'}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-3" style={{scrollbarWidth:'none'}}>
              {dates.map(d => {
                const sel = selDate?.getTime() === d.getTime()
                return (
                  <div key={d.getTime()} onClick={() => { setSelDate(d); setSelTime(null) }}
                    className={`date-card ${sel ? 'selected' : ''}`}>
                    <span className={`text-xs font-medium ${sel ? 'text-white/80' : 'text-slate-500'}`}>
                      {DAYS_RU[d.getDay()]}
                    </span>
                    <span className="text-xl font-bold">{d.getDate()}</span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Step 3: Time */}
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-8 h-8 bg-primary rounded-xl flex items-center justify-center text-white font-bold text-sm">3</div>
              <h2 className="text-xl font-bold">Выберите время</h2>
            
            </div>
            {[['☀️ Утро', MORNING], ['🌤 День', AFTERNOON], ['🌙 Вечер', EVENING]].map(([label, slots]) => (
              <div key={label} className="mb-6">
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mb-3">{label}</p>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {slots.map((t) => {
                    const occ = Array.isArray(occupiedSlots) && occupiedSlots.includes(t)
                    
                    // Client-side past-time validation
                    let past = false
                    if (selDate && new Date().toDateString() === selDate.toDateString()) {
                      const [h, m] = t.split(':').map(Number)
                      const slotTime = new Date()
                      slotTime.setHours(h, m, 0, 0)
                      if (slotTime < new Date()) past = true
                    }

                    const disabled = occ || past
                    
                    return (
                      <button key={t} disabled={disabled}
                        title={past ? 'Время истекло' : occ ? 'Занято' : ''}
                        onClick={() => setSelTime(t)}
                        className={`time-slot ${disabled ? 'opacity-30 cursor-not-allowed line-through' : ''} ${selTime === t ? 'selected' : ''}`}>
                        {t}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28 space-y-8">

            {/* Step 4: Specialist */}
            <div>
              <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-8 bg-primary rounded-xl flex items-center justify-center text-white font-bold text-sm">4</div>
                <h2 className="text-xl font-bold">Выберите мастера</h2>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {specsLoading ? (
                  <p className="col-span-3 text-slate-400 text-sm">Загрузка мастеров...</p>
                ) : dbSpecialists.filter(s => s.tags?.includes(selSvc)).length === 0 ? (
                  <p className="col-span-3 text-slate-400 text-sm">Нет свободных мастеров в этой категории.</p>
                ) : (
                  dbSpecialists.filter(s => s.tags?.includes(selSvc)).map(s => (
                    <div key={s.id} onClick={() => setSelSpec(s)}
                      className={`specialist-pick p-3 bg-white dark:bg-dark-card shadow-sm ${selSpec?.id === s.id ? 'selected filter brightness-110' : ''}`}>
                      <div className="relative w-full aspect-square mb-2 overflow-hidden rounded-2xl">
                        <img src={s.img} alt={s.name} 
                          onError={e=>e.target.src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400"}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform bg-slate-100 dark:bg-dark-card" />
                        {selSpec?.id === s.id && (
                          <div className="absolute top-1.5 right-1.5 w-6 h-6 bg-primary rounded-full flex items-center justify-center shadow">
                            <span className="material-icons-round text-white text-xs">check</span>
                          </div>
                        )}
                      </div>
                      <div className="text-center">
                        <p className="font-bold text-xs">{s.name.split(' ')[0]}</p>
                        <p className="text-[10px] text-slate-500 truncate">{s.role}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Summary card */}
            <div className="bg-white dark:bg-dark-card rounded-3xl p-6 shadow-lg border border-slate-100 dark:border-white/5">
              <h3 className="font-bold text-lg mb-5">Ваша запись</h3>
              {error && (
                <div className="mb-4 px-4 py-2.5 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-2xl text-sm font-semibold flex items-center gap-2">
                  <span className="material-icons-round text-base">error</span>{error}
                </div>
              )}
              <div className="space-y-3 text-sm mb-6">
                {[
                  ['Услуга', selSvc],
                  ['Мастер', selSpec?.name || '—'],
                  ['Дата', summaryDate],
                  ['Время', selTime || '—'],
                  ['Клиент', user?.name || 'Гость'],
                ].map(([k,v]) => (
                  <div key={k} className="flex justify-between">
                    <span className="text-slate-500">{k}</span>
                    <span className="font-semibold">{v}</span>
                  </div>
                ))}
                <div className="border-t border-slate-100 dark:border-white/5 pt-3 flex justify-between">
                  <span className="text-slate-500">Стоимость от</span>
                  <span className="font-extrabold text-primary text-base">3 500 ₸</span>
                </div>
              </div>
              <button onClick={book} disabled={loading}
                className="w-full bg-dark-card dark:bg-primary text-white font-bold py-4 rounded-2xl
                           flex items-center justify-center gap-2 hover:opacity-90 transition-opacity text-base
                           disabled:opacity-60 disabled:cursor-not-allowed">
                {loading
                  ? <><span className="material-icons-round animate-spin">autorenew</span>Отправка...</>
                  : <><span className="material-icons-round">calendar_month</span>Записаться</>}
              </button>
              <p className="text-xs text-center text-slate-400 mt-3">
                Нажимая кнопку, вы соглашаетесь с <a href="#" className="underline hover:text-primary">условиями</a>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation modal */}
      {confirmed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-dark-card rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl animate-fade-up">
            <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-5">
              <span className="material-icons-round text-green-500" style={{fontSize:'3rem'}}>check_circle</span>
            </div>
            <h2 className="text-2xl font-extrabold mb-2">Запись подтверждена!</h2>
            <p className="text-slate-500 dark:text-slate-400 mb-1">Мастер: <strong>{selSpec?.name}</strong></p>
            <p className="text-slate-500 dark:text-slate-400 mb-4">{summaryDate}, {selTime}</p>
            
            <div className="bg-slate-50 dark:bg-white/5 border border-[#F14635]/20 dark:border-[#F14635]/10 rounded-2xl p-5 mb-6 text-left relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#F14635]/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
              
              {paymentState === 'success' ? (
                <div className="text-center py-2 relative z-10 animate-fade-up">
                  <div className="w-12 h-12 bg-[#F14635]/10 rounded-full flex items-center justify-center mx-auto mb-2 text-[#F14635]">
                    <span className="material-icons-round text-2xl">check</span>
                  </div>
                  <h3 className="font-bold text-sm text-[#F14635] mb-1">Депозит оплачен</h3>
                  <p className="text-xs text-slate-500">Спасибо! Бронь надежно зафиксирована.</p>
                </div>
              ) : paymentState === 'code_request' ? (
                <div className="text-center py-4 relative z-10 animate-fade-up">
                  <span className="material-icons-round text-[#F14635] text-4xl animate-spin mb-3">autorenew</span>
                  <p className="text-sm font-bold text-slate-800 dark:text-white">Отправка запроса...</p>
                  <p className="text-xs text-slate-500 mt-1">Ожидайте SMS от Kaspi.kz</p>
                </div>
              ) : paymentState === 'code_input' || paymentState === 'verifying' ? (
                <div className="text-center relative z-10 animate-fade-up">
                  <div className="flex items-center justify-center gap-2 mb-3">
                    <div className="w-8 h-8 bg-[#F14635]/10 rounded-xl flex items-center justify-center text-[#F14635]">
                      <span className="material-icons-round text-base">chat</span>
                    </div>
                    <p className="text-sm font-bold text-slate-800 dark:text-white">Введите код из SMS Kaspi.kz</p>
                  </div>
                  <div className="flex items-center gap-2 max-w-[200px] mx-auto mb-4">
                    <input type="text" value={kaspiCode} onChange={(e) => setKaspiCode(e.target.value.replace(/\D/g, ''))} maxLength={6}
                       disabled={paymentState === 'verifying'} autoFocus
                       className="w-full text-center text-2xl tracking-[0.3em] font-black py-2 rounded-xl border-2 border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 outline-none focus:border-[#F14635] text-slate-800 dark:text-white" placeholder="000000" />
                  </div>
                  <button onClick={submitKaspiCode} disabled={paymentState === 'verifying' || kaspiCode.length < 4}
                     className="bg-[#F14635] hover:bg-[#d93b2a] text-white font-bold py-3 px-6 rounded-xl transition-colors text-sm shadow-sm disabled:opacity-60 disabled:cursor-not-allowed w-full max-w-[200px] mx-auto flex items-center justify-center gap-2">
                     {paymentState === 'verifying' ? <><span className="material-icons-round text-base animate-spin">autorenew</span>Проверка...</> : 'Подтвердить оплату'}
                  </button>
                </div>
              ) : (
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-2 w-full text-left">
                    <div className="bg-[#F14635] text-white text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded">Kaspi</div>
                    <span className="font-bold text-sm text-slate-800 dark:text-white">Гарантия брони</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight mb-4 text-left">
                    Салон работает по предоплате для новых клиентов. Депозит войдет в стоимость услуги.
                  </p>
                  
                  <div className="flex bg-white dark:bg-[#1a1a1a] rounded-xl p-3 border border-slate-200 dark:border-white/5 items-center justify-between shadow-sm">
                    <div className="text-left">
                      <p className="text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-0.5">депозит</p>
                      <p className="text-xl font-black text-slate-800 dark:text-white leading-none">2 000 ₸</p>
                    </div>
                    <button onClick={simulateKaspiFlow}
                      className="bg-[#F14635] hover:bg-[#d93b2a] text-white font-bold py-2.5 px-4 rounded-xl transition-all shadow-md shadow-[#F14635]/20 flex items-center gap-2 flex-shrink-0 whitespace-nowrap text-sm">
                       <span className="material-icons-round text-sm">account_balance_wallet</span>Оплатить
                    </button>
                  </div>
                </div>
              )}

            </div>

            {user
              ? <p className="text-xs text-slate-400 mb-6">Запись сохранена в вашем профиле.</p>
              : <p className="text-xs text-slate-400 mb-6">Войдите в аккаунт, чтобы видеть историю записей.</p>
            }
            <button onClick={() => { setConfirmed(false); setPaymentState('idle') }} className="btn-primary w-full justify-center">Вернуться на главную</button>
          </div>
        </div>
      )}
    </div>
  )
}
