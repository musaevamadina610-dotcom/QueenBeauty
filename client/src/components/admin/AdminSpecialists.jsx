import { useState, useEffect, useCallback } from 'react'
import ImageUploader from './ImageUploader'
import ConfirmDialog from './ConfirmDialog'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const FALLBACK = 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200'
const EMPTY_FORM = { name: '', role: '', experience: 1, img: '', tags: '' }

function yearsLabel(n) {
  const num = parseInt(n) || 0
  if (num === 1) return 'год'
  if (num < 5)  return 'года'
  return 'лет'
}

export default function AdminSpecialists({ headers }) {
  const [items,     setItems]     = useState([])
  const [loading,   setLoading]   = useState(true)
  const [form,      setForm]      = useState(null)
  const [saving,    setSaving]    = useState(false)
  const [error,     setError]     = useState('')
  const [confirmId, setConfirmId] = useState(null)
  const [deleting,  setDeleting]  = useState(false)

  const loadData = useCallback(() => {
    setLoading(true)
    fetch(`${API}/api/specialists`)
      .then(r => r.json())
      .then(j => { if (j.ok) setItems(j.data) })
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { loadData() }, [loadData])

  async function saveItem(e) {
    e.preventDefault()
    if (!form.name.trim() || !form.role.trim()) { setError('Имя и специализация обязательны'); return }
    setSaving(true); setError('')
    try {
      const method = form.id ? 'PUT' : 'POST'
      const url    = form.id ? `${API}/api/admin/specialists/${form.id}` : `${API}/api/admin/specialists`
      const res    = await fetch(url, { method, headers: headers(), body: JSON.stringify(form) })
      const json   = await res.json()
      if (!json.ok) throw new Error(json.error)
      setForm(null)
      loadData()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function doDelete() {
    if (!confirmId) return
    setDeleting(true)
    try {
      const res  = await fetch(`${API}/api/admin/specialists/${confirmId}`, { method: 'DELETE', headers: headers() })
      const json = await res.json()
      if (!json.ok) throw new Error(json.error || `HTTP ${res.status}`)
      setItems(prev => prev.filter(i => i.id !== confirmId))
    } catch (err) {
      setError(err.message)
    } finally {
      setDeleting(false)
      setConfirmId(null)
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white">Мастера</h2>
          <p className="text-sm text-slate-500 mt-0.5">{items.length} специалистов</p>
        </div>
        <button onClick={() => { setForm(EMPTY_FORM); setError('') }} className="btn-primary py-2.5 px-5 text-sm rounded-xl">
          <span className="material-icons-round text-lg">person_add</span>Добавить мастера
        </button>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6).fill(0).map((_, i) => (
            <div key={i} className="h-28 rounded-2xl bg-slate-100 dark:bg-white/5 animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          <span className="material-icons-round text-5xl mb-3 block opacity-30">group</span>
          <p className="font-semibold">Нет специалистов</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map(s => (
            <div key={s.id} className="group relative flex gap-4 p-4 rounded-2xl border border-slate-100 dark:border-white/5 bg-white dark:bg-white/5 hover:border-primary/30 transition-all hover:shadow-md">
              <img
                src={s.img || FALLBACK}
                onError={e => e.target.src = FALLBACK}
                alt={s.name}
                className="w-16 h-16 rounded-2xl object-cover flex-shrink-0 bg-slate-100 dark:bg-white/10"
              />
              <div className="flex-1 min-w-0">
                <div className="font-bold text-slate-900 dark:text-white truncate">{s.name}</div>
                <div className="text-xs font-semibold text-primary truncate mt-0.5">{s.role}</div>
                <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                  <span className="flex items-center gap-0.5">
                    <span className="material-icons-round text-amber-400 text-[11px]">star</span>
                    {s.rating}
                  </span>
                  <span>{s.experience} {yearsLabel(s.experience)}</span>
                </div>
              </div>
              {/* Actions */}
              <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => { setForm({ ...s }); setError('') }}
                  className="w-7 h-7 rounded-lg flex items-center justify-center bg-blue-50 hover:bg-blue-600 text-blue-600 hover:text-white dark:bg-blue-900/20 dark:text-blue-400 transition-all"
                >
                  <span className="material-icons-round text-sm">edit</span>
                </button>
                <button
                  onClick={() => setConfirmId(s.id)}
                  className="w-7 h-7 rounded-lg flex items-center justify-center bg-red-50 hover:bg-red-600 text-red-500 hover:text-white dark:bg-red-900/20 dark:text-red-400 transition-all"
                >
                  <span className="material-icons-round text-sm">delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {form && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-dark-card w-full max-w-2xl rounded-3xl shadow-2xl flex flex-col max-h-[92vh]">
            <div className="flex items-center justify-between px-7 py-5 border-b border-slate-100 dark:border-white/5">
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                {form.id ? 'Редактировать мастера' : 'Новый специалист'}
              </h3>
              <button onClick={() => setForm(null)} className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 flex items-center justify-center text-slate-400 transition-colors">
                <span className="material-icons-round">close</span>
              </button>
            </div>

            <form onSubmit={saveItem} className="p-7 overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">ФИО *</label>
                    <input
                      required value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                      placeholder="Айжан Маратова"
                      className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm outline-none dark:text-white focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Специализация *</label>
                    <input
                      required value={form.role}
                      onChange={e => setForm({ ...form, role: e.target.value })}
                      placeholder="Топ-Стилист по волосам"
                      className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm outline-none dark:text-white focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Опыт (лет)</label>
                      <input
                        type="number" min="0" max="50"
                        value={form.experience}
                        onChange={e => setForm({ ...form, experience: e.target.value })}
                        className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm outline-none dark:text-white focus:ring-2 focus:ring-primary"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Теги (через запятую)</label>
                      <input
                        placeholder="Волосы,Стрижка"
                        value={form.tags}
                        onChange={e => setForm({ ...form, tags: e.target.value })}
                        className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm outline-none dark:text-white focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  </div>
                </div>

                {/* Right — photo */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Фото мастера</label>
                  <ImageUploader
                    value={form.img}
                    onChange={url => setForm({ ...form, img: url })}
                    headers={headers}
                    shape="square"
                    placeholder="Выберите фото мастера"
                  />
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 mt-4 px-4 py-3 bg-red-50 dark:bg-red-900/20 rounded-xl text-red-500 text-sm font-semibold">
                  <span className="material-icons-round text-base">error</span>{error}
                </div>
              )}

              <div className="flex gap-3 justify-end mt-6 pt-5 border-t border-slate-100 dark:border-white/5">
                <button type="button" onClick={() => setForm(null)} className="px-5 py-2.5 rounded-xl font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors text-sm">
                  Отмена
                </button>
                <button type="submit" disabled={saving} className="px-5 py-2.5 rounded-xl bg-primary text-white font-bold text-sm hover:bg-rose-400 transition-colors disabled:opacity-50 flex items-center gap-2">
                  {saving ? <><span className="material-icons-round animate-spin text-sm">autorenew</span>Сохранение...</> : <><span className="material-icons-round text-sm">save</span>Сохранить</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmId !== null}
        title="Удалить мастера?"
        message="Связанные записи могут быть затронуты"
        loading={deleting}
        onConfirm={doDelete}
        onCancel={() => setConfirmId(null)}
      />
    </div>
  )
}
