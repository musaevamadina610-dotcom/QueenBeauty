import { useState, useEffect, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

// ── Phone input mask ──────────────────────────────────────────────────────────
function formatPhone(raw) {
  let digits = raw.replace(/\D/g, '')
  if (digits.length > 11) digits = digits.slice(0, 11)
  if (digits.length === 0) return ''
  if (digits[0] === '8') digits = '7' + digits.slice(1)
  else if (digits[0] !== '7') digits = '7' + digits

  let out = '+7'
  if (digits.length > 1) out += ' (' + digits.substring(1, 4)
  if (digits.length >= 5) out += ') ' + digits.substring(4, 7)
  if (digits.length >= 8) out += '-' + digits.substring(7, 9)
  if (digits.length >= 10) out += '-' + digits.substring(9, 11)
  return out
}

// ── OTP Digit Input ───────────────────────────────────────────────────────────
function OtpInput({ value, onChange }) {
  const inputs = useRef([])

  function handleKey(i, e) {
    if (e.key === 'Backspace' && !e.target.value && i > 0) {
      inputs.current[i - 1]?.focus()
    }
  }

  function handleChange(i, e) {
    const v = e.target.value.replace(/\D/g, '').slice(-1)
    const arr = value.split('')
    arr[i] = v
    const next = arr.join('')
    onChange(next)
    if (v && i < 3) inputs.current[i + 1]?.focus()
  }

  function handlePaste(e) {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4)
    onChange(pasted.padEnd(4, '').slice(0, 4))
    inputs.current[Math.min(pasted.length, 3)]?.focus()
    e.preventDefault()
  }

  return (
    <div className="flex gap-3 justify-center my-6">
      {[0, 1, 2, 3].map(i => (
        <input
          key={i}
          ref={el => inputs.current[i] = el}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={value[i] || ''}
          onChange={e => handleChange(i, e)}
          onKeyDown={e => handleKey(i, e)}
          onPaste={handlePaste}
          className="w-14 h-16 text-center text-2xl font-black rounded-2xl border-2 border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 dark:text-white focus:border-primary outline-none transition-all duration-200 focus:scale-110 focus:shadow-lg focus:shadow-primary/20"
        />
      ))}
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────
const GENDERS = [
  { value: 'female', label: 'Женский', icon: 'female' },
  { value: 'male',   label: 'Мужской', icon: 'male' },
]

export default function AuthPage() {
  const navigate          = useNavigate()
  const { login, sendOtp, verifyOtp, checkOtp } = useAuth()
  const { dark, toggle } = useTheme()

  // Admin panel login
  const [adminMode, setAdminMode] = useState(false)
  const [adminForm, setAdminForm] = useState({ email: '', password: '' })

  async function handleAdminLogin(e) {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      await login(adminForm.email, adminForm.password)
      navigate('/admin')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // step: 'phone' | 'otp' | 'profile'
  const [step,      setStep]      = useState('phone')
  const [phone,     setPhone]     = useState('')
  const [otp,       setOtp]       = useState('')
  const [isNewUser, setIsNewUser] = useState(false)
  const [error,     setError]     = useState('')
  const [loading,   setLoading]   = useState(false)
  const [timer,     setTimer]     = useState(0)

  // Registration profile
  const [profile, setProfile] = useState({
    full_name: '',
    gender: '',
    birth_date: '',
  })

  const [mockSms, setMockSms] = useState(null) // { code: '1234' }

  /* OTP countdown */
  useEffect(() => {
    if (timer <= 0) return
    const id = setTimeout(() => setTimer(t => t - 1), 1000)
    return () => clearTimeout(id)
  }, [timer])

  function setP(k, v) { setProfile(p => ({ ...p, [k]: v })); setError('') }

  // ── Step 1: Send OTP ───────────────────────────────────────────────────────
  async function handleSendOtp(e) {
    e.preventDefault()
    const digits = phone.replace(/\D/g, '')
    if (digits.length < 11) {
      setError('Введите полный номер телефона'); return
    }
    setLoading(true); setError('')
    try {
      const result = await sendOtp(phone)
      setIsNewUser(result.isNewUser)
      setOtp('')
      setStep('otp')
      setTimer(60)

      // Simulate push notification delay
      setTimeout(() => {
        setMockSms({ code: result.__dev_code })
        setTimeout(() => setMockSms(null), 8000) // Hide after 8s
      }, 1500)
      
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // ── Step 2: Verify OTP ─────────────────────────────────────────────────────
  async function handleVerifyOtp(e) {
    e?.preventDefault()
    if (otp.length < 4) { setError('Введите 4-значный код'); return }
    setLoading(true); setError('')
    try {
      if (isNewUser) {
        // Validate OTP with backend before moving to profile step
        await checkOtp(phone, otp)
        setStep('profile')
        return
      }
      // Existing user — complete login immediately
      await verifyOtp(phone, otp)
      navigate('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // ── Step 3: Submit profile (new users only) ────────────────────────────────
  async function handleProfileSubmit(e) {
    e.preventDefault()
    if (!profile.full_name.trim()) { setError('Введите ваше полное ФИО'); return }
    if (!profile.gender) { setError('Выберите пол'); return }
    if (!profile.birth_date) { setError('Укажите дату рождения'); return }
    setLoading(true); setError('')
    try {
      await verifyOtp(phone, otp, profile)
      navigate('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // ── Logo block (shared) ────────────────────────────────────────────────────
  const Logo = () => (
    <div className="flex flex-col items-center mb-8">
      <svg width="60" height="60" viewBox="0 0 100 100" className="text-primary mb-3 drop-shadow-sm">
        <path d="M50 15 L62 40 L90 30 L75 65 L25 65 L10 30 L38 40 Z" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="50" cy="15" r="5" fill="currentColor" />
        <circle cx="90" cy="30" r="4" fill="currentColor" />
        <circle cx="10" cy="30" r="4" fill="currentColor" />
        <path d="M30 80 Q50 90 70 80" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
      </svg>
      <h1 className="text-3xl font-black tracking-tighter uppercase">
        <span className="text-slate-900 dark:text-white">Queen</span><span className="text-primary font-light">Beauty</span>
      </h1>
      <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm font-medium">Личный кабинет</p>
    </div>
  )

  // ── Steps indicator ────────────────────────────────────────────────────────
  const StepDots = () => {
    const steps = isNewUser ? ['phone', 'otp', 'profile'] : ['phone', 'otp']
    return (
      <div className="flex items-center justify-center gap-2 mb-6">
        {steps.map((s, i) => (
          <div key={s} className={`h-2 rounded-full transition-all duration-300 ${
            s === step ? 'w-8 bg-primary' : steps.indexOf(step) > i ? 'w-2 bg-primary/50' : 'w-2 bg-slate-200 dark:bg-white/10'
          }`} />
        ))}
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-bg-light dark:bg-bg-dark text-slate-800 dark:text-slate-100 font-sans relative transition-colors duration-300">
      {/* ── Theme toggle & Home button ── */}
      <div className="absolute top-6 left-6 right-6 flex justify-between items-center z-20">
        <Link to="/" className="flex items-center gap-2 text-slate-500 hover:text-primary transition-colors font-bold text-sm no-underline bg-white/50 dark:bg-black/20 px-4 py-2 rounded-full backdrop-blur-md border border-slate-200 dark:border-white/5">
          <span className="material-icons-round text-lg">arrow_back</span>
          На главную
        </Link>
        <button onClick={toggle} className="w-10 h-10 rounded-full flex items-center justify-center bg-white/50 dark:bg-black/20 backdrop-blur-md border border-slate-200 dark:border-white/5 hover:border-primary transition-all text-slate-600 dark:text-amber-400">
          <span className="material-icons-round">
            {dark ? 'light_mode' : 'dark_mode'}
          </span>
        </button>
      </div>

      {/* Simulated SMS Push Notification */}
      {mockSms && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-[360px] animate-slide-down">
          <div className="bg-white/80 dark:bg-slate-800/90 backdrop-blur-xl shadow-2xl rounded-3xl p-4 flex gap-4 items-start border border-white/50 dark:border-white/10 relative overflow-hidden">
            <div className="w-10 h-10 bg-[#34C759] rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm">
              <span className="material-icons-round text-white text-xl">chat_bubble</span>
            </div>
            <div className="flex-1 mt-0.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800 dark:text-white text-[15px]">Сообщения</span>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">только что</span>
              </div>
              <p className="text-[14px] text-slate-600 dark:text-slate-300 mt-0.5 font-medium leading-snug">
                QueenBeauty: Ваш код доступа <span className="font-bold text-slate-900 dark:text-white">{mockSms.code}</span>
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="blob blob-1" />
      <div className="blob blob-2" />

      <div className="w-full max-w-md relative z-10">
        <Logo />

        {!adminMode && (
          <div className="bg-white dark:bg-dark-card rounded-3xl p-8 shadow-2xl mt-4">
            <StepDots />

          {/* ── STEP 1: Phone ── */}
          {step === 'phone' && (
            <form onSubmit={handleSendOtp} className="space-y-5">
              <div className="text-center mb-6">
                <span className="material-icons-round text-primary text-4xl">smartphone</span>
                <h2 className="text-xl font-black text-slate-800 dark:text-white mt-2">Введите номер телефона</h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                  Мы отправим вам SMS с кодом подтверждения
                </p>
              </div>

              <div className="relative">
                <span className="material-icons-round absolute left-4 top-1/2 -translate-y-1/2 text-primary text-xl">phone</span>
                <input
                  id="auth-phone"
                  type="tel"
                  placeholder="+7 (777) 000-00-00"
                  value={phone}
                  onChange={e => { setPhone(formatPhone(e.target.value)); setError('') }}
                  className="w-full pl-12 pr-4 py-4 rounded-2xl bg-slate-50 dark:bg-white/5 border-2 border-transparent dark:border-white/10 dark:text-white focus:border-primary outline-none font-semibold text-lg tracking-wider transition-colors"
                  autoFocus
                />
              </div>

              {error && (
                <div className="flex items-center gap-2 px-4 py-3 bg-red-50 dark:bg-red-900/20 rounded-2xl text-red-500 text-sm font-semibold">
                  <span className="material-icons-round text-base">error</span>{error}
                </div>
              )}

              <button type="submit" disabled={loading} id="btn-send-otp"
                className="w-full btn-primary justify-center text-base py-4 disabled:opacity-60 disabled:cursor-not-allowed">
                {loading
                  ? <><span className="material-icons-round animate-spin">autorenew</span>Отправка...</>
                  : <><span className="material-icons-round">send</span>Получить код</>
                }
              </button>
            </form>
          )}

          {/* ── STEP 2: OTP code ── */}
          {step === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div className="text-center mb-2">
                <span className="material-icons-round text-primary text-4xl">mark_email_read</span>
                <h2 className="text-xl font-black text-slate-800 dark:text-white mt-2">Введите код из SMS</h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                  Код отправлен на <span className="font-bold text-slate-700 dark:text-slate-200">{phone}</span>
                </p>
              </div>

              {/* Dev demo code display removed for production realism */}

              <OtpInput value={otp} onChange={v => { setOtp(v); setError('') }} />

              {error && (
                <div className="flex items-center gap-2 px-4 py-3 bg-red-50 dark:bg-red-900/20 rounded-2xl text-red-500 text-sm font-semibold">
                  <span className="material-icons-round text-base">error</span>{error}
                </div>
              )}

              <button type="submit" disabled={loading || otp.length < 4} id="btn-verify-otp"
                className="w-full btn-primary justify-center text-base py-4 disabled:opacity-60 disabled:cursor-not-allowed">
                {loading
                  ? <><span className="material-icons-round animate-spin">autorenew</span>Проверка...</>
                  : <><span className="material-icons-round">check_circle</span>Подтвердить</>
                }
              </button>

              <div className="flex items-center justify-between text-sm">
                <button type="button" onClick={() => { setStep('phone'); setError('') }}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 flex items-center gap-1 transition-colors">
                  <span className="material-icons-round text-base">arrow_back</span>Изменить номер
                </button>
                {timer > 0
                  ? <span className="text-slate-400">Повтор через {timer} сек</span>
                  : <button type="button" onClick={handleSendOtp}
                      className="text-primary font-bold hover:underline">Отправить снова</button>
                }
              </div>
            </form>
          )}

          {/* ── STEP 3: Profile (new users) ── */}
          {step === 'profile' && (
            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div className="text-center mb-6">
                <span className="material-icons-round text-primary text-4xl">person_add</span>
                <h2 className="text-xl font-black text-slate-800 dark:text-white mt-2">Расскажите о себе</h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                  Заполните профиль, чтобы мы могли лучше вас обслуживать
                </p>
              </div>

              {/* Full name */}
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1.5">Полное ФИО <span className="text-red-400">*</span></label>
                <div className="relative">
                  <span className="material-icons-round absolute left-4 top-1/2 -translate-y-1/2 text-primary text-lg">badge</span>
                  <input
                    id="auth-full-name"
                    type="text"
                    placeholder="Иванов Иван Иванович"
                    value={profile.full_name}
                    onChange={e => setP('full_name', e.target.value)}
                    className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-slate-50 dark:bg-white/5 border-2 border-transparent dark:border-white/10 dark:text-white focus:border-primary outline-none font-medium transition-colors"
                    required
                  />
                </div>
              </div>

              {/* Gender */}
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-2">Пол <span className="text-red-400">*</span></label>
                <div className="grid grid-cols-2 gap-3">
                  {GENDERS.map(g => (
                    <button
                      key={g.value}
                      type="button"
                      id={`gender-${g.value}`}
                      onClick={() => setP('gender', g.value)}
                      className={`flex items-center justify-center gap-2 py-3.5 rounded-2xl border-2 font-bold text-sm transition-all duration-200
                        ${profile.gender === g.value
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-slate-200 dark:border-white/10 text-slate-500 dark:text-slate-400 hover:border-primary/50'
                        }`}
                    >
                      <span className="material-icons-round text-lg">{g.icon}</span>
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Birth date */}
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wide block mb-1.5">Дата рождения <span className="text-red-400">*</span></label>
                <div className="relative">
                  <span className="material-icons-round absolute left-4 top-1/2 -translate-y-1/2 text-primary text-lg">cake</span>
                  <input
                    id="auth-birth-date"
                    type="date"
                    value={profile.birth_date}
                    onChange={e => setP('birth_date', e.target.value)}
                    max={new Date().toISOString().split('T')[0]}
                    className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-slate-50 dark:bg-white/5 border-2 border-transparent dark:border-white/10 dark:text-white focus:border-primary outline-none font-medium transition-colors"
                    required
                  />
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 px-4 py-3 bg-red-50 dark:bg-red-900/20 rounded-2xl text-red-500 text-sm font-semibold">
                  <span className="material-icons-round text-base">error</span>{error}
                </div>
              )}

              <button type="submit" disabled={loading} id="btn-register"
                className="w-full btn-primary justify-center text-base py-4 disabled:opacity-60 disabled:cursor-not-allowed mt-2">
                {loading
                  ? <><span className="material-icons-round animate-spin">autorenew</span>Создание аккаунта...</>
                  : <><span className="material-icons-round">rocket_launch</span>Создать аккаунт</>
                }
              </button>

              <button type="button" onClick={() => { setStep('otp'); setError('') }}
                className="w-full text-center text-sm text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors mt-1">
                ← Назад
              </button>
            </form>
          )}
        </div>
        )}

        {/* Admin login card */}
        {adminMode && (
          <div className="bg-white dark:bg-dark-card rounded-3xl p-6 shadow-2xl mt-4 border-2 border-amber-300 dark:border-amber-700/50">
            <div className="flex items-center gap-2 mb-4">
              <span className="material-icons-round text-amber-500">admin_panel_settings</span>
              <h3 className="font-black text-slate-800 dark:text-white text-base">Вход для администратора</h3>
            </div>
            <form onSubmit={handleAdminLogin} className="space-y-3">
              <div className="relative">
                <span className="material-icons-round absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-lg">email</span>
                <input
                  id="admin-email"
                  type="email" placeholder="admin@queenbeauty.kz"
                  value={adminForm.email}
                  onChange={e => { setAdminForm(f => ({...f, email: e.target.value})); setError('') }}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-white/5 border-2 border-transparent dark:border-white/10 dark:text-white focus:border-amber-400 outline-none text-sm font-medium transition-colors"
                  required
                />
              </div>
              <div className="relative">
                <span className="material-icons-round absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-lg">lock</span>
                <input
                  id="admin-password"
                  type="password" placeholder="Пароль"
                  value={adminForm.password}
                  onChange={e => { setAdminForm(f => ({...f, password: e.target.value})); setError('') }}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-white/5 border-2 border-transparent dark:border-white/10 dark:text-white focus:border-amber-400 outline-none text-sm font-medium transition-colors"
                  required
                />
              </div>
              {error && (
                <div className="flex items-center gap-2 px-3 py-2 bg-red-50 dark:bg-red-900/20 rounded-xl text-red-500 text-xs font-semibold">
                  <span className="material-icons-round text-sm">error</span>{error}
                </div>
              )}
              <button type="submit" disabled={loading} id="btn-admin-login"
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm transition-colors disabled:opacity-60">
                {loading
                  ? <><span className="material-icons-round animate-spin text-base">autorenew</span>Вход...</>
                  : <><span className="material-icons-round text-base">login</span>Войти в панель</>}
              </button>
            </form>
          </div>
        )}

        {/* Back to site */}
        <div className="flex items-center justify-between mt-5 px-1">
          <button onClick={() => navigate('/')}
            className="text-slate-400 text-sm hover:text-primary transition-colors flex items-center gap-1">
            <span className="material-icons-round text-base">arrow_back</span>
            На сайт
          </button>
          <button onClick={() => { setAdminMode(v => !v); setError('') }}
            className="text-slate-300 dark:text-slate-600 text-xs hover:text-amber-500 dark:hover:text-amber-400 transition-colors flex items-center gap-1">
            <span className="material-icons-round text-sm">{adminMode ? 'person' : 'admin_panel_settings'}</span>
            {adminMode ? 'Вход для клиента' : 'Администратор'}
          </button>
        </div>
      </div>
    </div>
  )
}
