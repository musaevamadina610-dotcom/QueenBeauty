import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const AuthContext = createContext(null)
const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'
const TOKEN_KEY = 'qb_token'

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)

  // Verify stored token on mount
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) { setLoading(false); return }

    fetch(`${API}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(json => { if (json.ok) setUser(json.user) })
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false))
  }, [])

  // ── Phone OTP flow ────────────────────────────────────────────────────────

  /** Step 1: Request OTP for a phone number */
  const sendOtp = useCallback(async (phone) => {
    const res  = await fetch(`${API}/api/auth/send-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone }),
    })
    const json = await res.json()
    if (!json.ok) throw new Error(json.error)
    return json // { isNewUser, __dev_code, message }
  }, [])

  const checkOtp = useCallback(async (phone, code) => {
    const res = await fetch(`${API}/api/auth/check-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, code }),
    })
    const json = await res.json()
    if (!json.ok) throw new Error(json.error)
    return json
  }, [])

  /** Step 2: Verify OTP code (+ profile data if new user) */
  const verifyOtp = useCallback(async (phone, code, profileData = {}) => {
    const res  = await fetch(`${API}/api/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone, code, ...profileData }),
    })
    const json = await res.json()
    if (!json.ok) throw new Error(json.error)
    localStorage.setItem(TOKEN_KEY, json.token)
    setUser(json.user)
    return json.user
  }, [])

  // ── Legacy email/password (kept for admin panel) ──────────────────────────

  const login = useCallback(async (email, password) => {
    const res  = await fetch(`${API}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    const json = await res.json()
    if (!json.ok) throw new Error(json.error)
    localStorage.setItem(TOKEN_KEY, json.token)
    setUser(json.user)
    return json.user
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }, [])

  const getToken = useCallback(() => localStorage.getItem(TOKEN_KEY), [])

  const updateUser = useCallback(async (data) => {
    const token = localStorage.getItem(TOKEN_KEY)
    const res = await fetch(`${API}/api/auth/me`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(data),
    })
    const json = await res.json()
    if (!json.ok) throw new Error(json.error)
    setUser(json.user)
    return json.user
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, sendOtp, checkOtp, verifyOtp, login, logout, getToken, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
