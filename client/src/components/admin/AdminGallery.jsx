import { useState, useEffect, useCallback } from 'react'
import ImageUploader from './ImageUploader'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const CATEGORIES = [
  { value: 'hair',   label: 'Волосы' },
  { value: 'nails',  label: 'Маникюр / Педикюр' },
  { value: 'makeup', label: 'Макияж' },
  { value: 'spa',    label: 'Спа / Массаж' },
  { value: 'brows',  label: 'Брови / Ресницы' },
]

const CAT_COLORS = {
  hair:   'bg-amber-100 text-amber-700',
  nails:  'bg-rose-100 text-rose-700',
  makeup: 'bg-fuchsia-100 text-fuchsia-700',
  spa:    'bg-teal-100 text-teal-700',
  brows:  'bg-orange-100 text-orange-700',
}

const FALLBACK = 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400'

export default function AdminGallery({ headers }) {
  const [items,      setItems]      = useState([])
  const [loading,    setLoading]    = useState(true)
  const [form,       setForm]       = useState(null)   // null | { id?, url, category, alt }
  const [filter,     setFilter]     = useState('all')
  const [saving,     setSaving]     = useState(false)
  const [error,      setError]      = useState('')
  // Inline confirm dialog state
  const [confirmId,  setConfirmId]  = useState(null)  // id to delete, or null
  const [deleting,   setDeleting]   = useState(false)

  const loadData = useCallback(() => {
    setLoading(true)
    fetch(`${API}/api/gallery`)
      .then(r => r.json())
      .then(j => { if (j.ok) setItems(j.data) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { loadData() }, [loadData])

  // ── Save (create or edit) ──────────────────────────────────────────────────
  async function saveItem(e) {
    e.preventDefault()
    if (!form.url) { setError('Загрузите изображение'); return }
    setSaving(true); setError('')
    try {
      const isEdit = Boolean(form.id)
      const reqUrl = isEdit ? `${API}/api/gallery/${form.id}` : `${API}/api/gallery`
      const method = isEdit ? 'PUT' : 'POST'
      // POST requires alt; use empty string if blank to avoid 400
      const body = { url: form.url, category: form.category, alt: form.alt || '' }
      const res  = await fetch(reqUrl, {
        method,
        headers: headers(),
        body: JSON.stringify(body),
      })
      const json = await res.json()
      if (!json.ok) throw new Error(json.error || `HTTP ${res.status}`)
      setForm(null)
      loadData()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  // ── Delete (confirmed via inline dialog) ──────────────────────────────────
  async function confirmDelete() {
    if (!confirmId) return
    setDeleting(true)
    try {
      const res  = await fetch(`${API}/api/gallery/${confirmId}`, {
        method: 'DELETE',
        headers: headers(),
      })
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

  const displayed = filter === 'all' ? items : items.filter(i => i.category === filter)

  return (
    <div>
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-xl font-black text-slate-900 dark:text-white">Галерея</h2>
          <p className="text-sm text-slate-500 mt-0.5">{items.length} фотографий</p>
        </div>
        <button
          onClick={() => { setForm({ url: '', category: 'hair', alt: '' }); setError('') }}
          className="btn-primary py-2.5 px-5 text-sm rounded-xl"
        >
          <span className="material-icons-round text-lg">add_photo_alternate</span>
          Добавить фото
        </button>
      </div>

      {/* ── Category filter ── */}
      <div className="flex gap-2 flex-wrap mb-5">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all
            ${filter === 'all'
              ? 'bg-primary text-white shadow-sm'
              : 'bg-slate-100 dark:bg-white/10 text-slate-500 hover:text-primary'}`}
        >Все ({items.length})</button>
        {CATEGORIES.map(c => (
          <button
            key={c.value}
            onClick={() => setFilter(c.value)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all
              ${filter === c.value
                ? 'bg-primary text-white shadow-sm'
                : 'bg-slate-100 dark:bg-white/10 text-slate-500 hover:text-primary'}`}
          >{c.label} ({items.filter(i => i.category === c.value).length})</button>
        ))}
      </div>

      {/* ── Global error ── */}
      {error && !form && (
        <div className="flex items-center gap-2 mb-4 px-4 py-3 bg-red-50 dark:bg-red-900/20 rounded-xl text-red-500 text-sm font-semibold">
          <span className="material-icons-round text-base">error</span>{error}
          <button onClick={() => setError('')} className="ml-auto text-red-400 hover:text-red-600">
            <span className="material-icons-round text-sm">close</span>
          </button>
        </div>
      )}

      {/* ── Grid ── */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {Array(8).fill(0).map((_, i) => (
            <div key={i} className="aspect-square rounded-2xl bg-slate-100 dark:bg-white/5 animate-pulse" />
          ))}
        </div>
      ) : displayed.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          <span className="material-icons-round text-5xl mb-3 block opacity-30">photo_library</span>
          <p className="font-semibold">
            {filter === 'all' ? 'Галерея пуста' : 'Нет фотографий в этой категории'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {displayed.map(item => (
            <div key={item.id} className="group relative rounded-2xl overflow-hidden aspect-square bg-slate-100 dark:bg-white/5">
              <img
                src={item.url}
                alt={item.alt || ''}
                onError={e => { e.currentTarget.src = FALLBACK }}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />

              {/* Hover overlay — always in DOM, toggled via opacity */}
              <div
                className="absolute inset-0 flex flex-col justify-between p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.15) 60%, transparent 100%)' }}
              >
                {/* top: category badge */}
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full self-start ${CAT_COLORS[item.category] || 'bg-white/20 text-white'}`}>
                  {CATEGORIES.find(c => c.value === item.category)?.label || item.category}
                </span>

                {/* bottom: alt text + action buttons */}
                <div className="flex items-end gap-2">
                  <span className="text-white text-xs font-medium truncate flex-1">{item.alt}</span>
                  <div className="flex gap-1.5 flex-shrink-0">
                    <button
                      type="button"
                      onClick={e => {
                        e.stopPropagation()
                        setForm({ id: item.id, url: item.url, category: item.category, alt: item.alt || '' })
                        setError('')
                      }}
                      className="w-8 h-8 bg-blue-500 hover:bg-blue-600 rounded-xl flex items-center justify-center text-white transition-colors shadow-lg"
                    >
                      <span className="material-icons-round text-sm">edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={e => {
                        e.stopPropagation()
                        setConfirmId(item.id)
                      }}
                      className="w-8 h-8 bg-red-500 hover:bg-red-600 rounded-xl flex items-center justify-center text-white transition-colors shadow-lg"
                    >
                      <span className="material-icons-round text-sm">delete</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Inline confirm dialog (replaces window.confirm) ── */}
      {confirmId !== null && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-dark-card rounded-2xl shadow-2xl p-6 w-full max-w-xs">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center flex-shrink-0">
                <span className="material-icons-round text-red-500">delete</span>
              </div>
              <div>
                <div className="font-black text-slate-900 dark:text-white text-sm">Удалить фото?</div>
                <div className="text-xs text-slate-500 mt-0.5">Это действие необратимо</div>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmId(null)}
                disabled={deleting}
                className="flex-1 py-2.5 rounded-xl font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 transition-colors text-sm"
              >
                Отмена
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleting}
                className="flex-1 py-2.5 rounded-xl font-bold text-white bg-red-500 hover:bg-red-600 transition-colors text-sm disabled:opacity-60 flex items-center justify-center gap-1.5"
              >
                {deleting
                  ? <><span className="material-icons-round animate-spin text-sm">autorenew</span>Удаление...</>
                  : <><span className="material-icons-round text-sm">delete</span>Удалить</>
                }
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Add / Edit Modal ── */}
      {form && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-dark-card w-full max-w-lg rounded-3xl shadow-2xl flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between px-7 py-5 border-b border-slate-100 dark:border-white/5">
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                {form.id ? 'Редактировать фото' : 'Добавить фотографию'}
              </h3>
              <button
                type="button"
                onClick={() => { setForm(null); setError('') }}
                className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 flex items-center justify-center text-slate-400 transition-colors"
              >
                <span className="material-icons-round">close</span>
              </button>
            </div>

            <form onSubmit={saveItem} className="p-7 overflow-y-auto space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  {form.id ? 'Заменить фотографию' : 'Фотография *'}
                </label>
                <ImageUploader
                  value={form.url}
                  onChange={url => setForm(f => ({ ...f, url }))}
                  headers={headers}
                  shape="rect"
                  placeholder="Перетащите или выберите фото с компьютера"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Категория *</label>
                  <div className="relative">
                    <select
                      value={form.category}
                      onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                      className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm outline-none dark:text-white appearance-none pr-9 focus:ring-2 focus:ring-primary"
                    >
                      {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                    </select>
                    <span className="material-icons-round absolute right-3 top-3 text-slate-400 pointer-events-none text-sm">expand_more</span>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Описание (ALT)</label>
                  <input
                    value={form.alt}
                    onChange={e => setForm(f => ({ ...f, alt: e.target.value }))}
                    placeholder="Стрижка боб"
                    className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm outline-none dark:text-white focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 px-4 py-3 bg-red-50 dark:bg-red-900/20 rounded-xl text-red-500 text-sm font-semibold">
                  <span className="material-icons-round text-base">error</span>{error}
                </div>
              )}

              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => { setForm(null); setError('') }}
                  className="px-5 py-2.5 rounded-xl font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors text-sm"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  disabled={saving || !form.url}
                  className="px-5 py-2.5 rounded-xl bg-primary text-white font-bold text-sm hover:bg-rose-400 transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  {saving
                    ? <><span className="material-icons-round animate-spin text-sm">autorenew</span>Сохранение...</>
                    : <><span className="material-icons-round text-sm">{form.id ? 'save' : 'cloud_upload'}</span>{form.id ? 'Сохранить' : 'Добавить'}</>
                  }
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
