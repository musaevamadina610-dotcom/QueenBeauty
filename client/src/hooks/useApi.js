import { useState, useEffect } from 'react'

const BASE = 'http://localhost:5000'

/**
 * Fetch API data with fallback to local data if server is unavailable.
 * @param {string} path - API path e.g. '/api/services'
 * @param {Array}  fallback - Local data to use if server is unreachable
 */
export function useApi(path, fallback = []) {
  const [data, setData]       = useState(fallback)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  useEffect(() => {
    let cancelled = false

    fetch(`${BASE}${path}`)
      .then(r => r.json())
      .then(json => {
        if (cancelled) return
        if (json.ok) setData(json.data)
        else setError(json.error || 'Ошибка сервера')
      })
      .catch(err => {
        if (cancelled) return
        // Silently fall back to local data when server is offline
        console.warn(`[API] ${path} unavailable — using local data`, err.message)
      })
      .finally(() => { if (!cancelled) setLoading(false) })

    return () => { cancelled = true }
  }, [path])

  return { data, loading, error }
}
