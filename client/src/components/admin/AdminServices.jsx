import { useState, useEffect, useCallback } from 'react'
import ImageUploader from './ImageUploader'
import ConfirmDialog from './ConfirmDialog'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const CATEGORIES = [
  { value: 'hair',   label: 'Волосы' },
  { value: 'nails',  label: 'Маникюр / Педикюр' },
  { value: 'makeup', label: 'Макияж' },
  { value: 'spa',    label: 'Спа / Массаж' },
  { value: 'brows',  label: 'Брови / Ресницы' },
]

const FALLBACK = 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=150'

const EMPTY_FORM = { title: '', category: 'hair', icon: '', duration: '60 мин', price: 'от 5 000 ₸', gradient: 'from-rose-200 to-pink-200' }

export default function AdminServices({ headers }) {
  const [items,    setItems]    = useState([])
  const [loading,  setLoading]  = useState(true)
  const [form,     setForm]     = useState(null)
  const [confirmId, setConfirmId] = useState(null)
  const [deleting,  setDeleting]  = useState(false)
  const [saving,  setSaving]  = useState(false)
  const [error,   setError]   = useState('')

  const loadData = useCallback(() => {
    setLoading(true)
    fetch(`${API}/api/services`)
      .then(r => r.json())
      .then(j => { if (j.ok) setItems(j.data) })
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { loadData() }, [loadData])

  async function saveItem(e) {
    e.preventDefault()
    if (!form.title.trim()) { setError('Введите название услуги'); return }
    setSaving(true); setError('')
    try {
      const method = form.id ? 'PUT' : 'POST'
      const url    = form.id ? `${API}/api/admin/services/${form.id}` : `${API}/api/admin/services`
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
      const res  = await fetch(`${API}/api/admin/services/${confirmId}`, { method: 'DELETE', headers: headers() })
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
          <h2 className="text-xl font-black text-slate-900 dark:text-white">Услуги</h2>
          <p className="text-sm text-slate-500 mt-0.5">{items.length} услуг в каталоге</p>
        </div>
        <button onClick={() => { setForm(EMPTY_FORM); setError('') }} className="btn-primary py-2.5 px-5 text-sm rounded-xl">
          <span className="material-icons-round text-lg">add</span>Добавить услугу
        </button>
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-3">
          {Array(5).fill(0).map((_, i) => (
            <div key={i} className="h-20 rounded-2xl bg-slate-100 dark:bg-white/5 animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 text-slate-400">
          <span className="material-icons-round text-5xl mb-3 block opacity-30">content_paste</span>
          <p className="font-semibold">Нет услуг</p>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-100 dark:border-white/5 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-white/5">
              <tr className="text-left text-slate-500 text-xs uppercase tracking-wider">
                <th className="px-5 py-3.5 font-bold">Услуга</th>
                <th className="px-5 py-3.5 font-bold hidden sm:table-cell">Категория</th>
                <th className="px-5 py-3.5 font-bold hidden md:table-cell">Стоимость / Время</th>
                <th className="px-5 py-3.5 font-bold text-right">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {items.map(s => (
                <tr key={s.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors group">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      {/* Image or icon */}
                      <div className="w-11 h-11 rounded-xl overflow-hidden flex-shrink-0 bg-slate-100 dark:bg-white/10">
                        {s.icon?.startsWith('http') || s.icon?.startsWith('/') ? (
                          <img src={s.icon} onError={e => e.target.src = FALLBACK} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-primary/10">
                            <span className="material-icons-round text-primary text-lg">{s.icon || 'spa'}</span>
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">{s.title}</div>
                        <div className="text-xs text-slate-400">ID #{s.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 hidden sm:table-cell">
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 uppercase tracking-wide">
                      {CATEGORIES.find(c => c.value === s.category)?.label || s.category}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 hidden md:table-cell">
                    <div className="font-semibold text-slate-700 dark:text-slate-200">{s.price}</div>
                    <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                      <span className="material-icons-round text-[11px]">schedule</span>{s.duration}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => { setForm({ ...s }); setError('') }}
                        className="w-8 h-8 rounded-xl flex items-center justify-center bg-blue-50 hover:bg-blue-600 text-blue-600 hover:text-white dark:bg-blue-900/20 dark:text-blue-400 transition-all"
                      >
                        <span className="material-icons-round text-sm">edit</span>
                      </button>
                      <button
                        onClick={() => setConfirmId(s.id)}
                        className="w-8 h-8 rounded-xl flex items-center justify-center bg-red-50 hover:bg-red-600 text-red-500 hover:text-white dark:bg-red-900/20 dark:text-red-400 transition-all"
                      >
                        <span className="material-icons-round text-sm">delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {form && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-dark-card w-full max-w-2xl rounded-3xl shadow-2xl flex flex-col max-h-[92vh]">
            <div className="flex items-center justify-between px-7 py-5 border-b border-slate-100 dark:border-white/5">
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                {form.id ? 'Редактировать услугу' : 'Новая услуга'}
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
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Название *</label>
                    <input
                      required value={form.title}
                      onChange={e => setForm({ ...form, title: e.target.value })}
                      placeholder="Стрижка и укладка"
                      className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm outline-none dark:text-white focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Категория</label>
                    <div className="relative">
                      <select
                        value={form.category}
                        onChange={e => setForm({ ...form, category: e.target.value })}
                        className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm outline-none dark:text-white appearance-none pr-9 focus:ring-2 focus:ring-primary"
                      >
                        {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                      </select>
                      <span className="material-icons-round absolute right-3 top-3 text-slate-400 pointer-events-none text-sm">expand_more</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Длительность</label>
                      <input
                        placeholder="60 мин" value={form.duration}
                        onChange={e => setForm({ ...form, duration: e.target.value })}
                        className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm outline-none dark:text-white focus:ring-2 focus:ring-primary"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Цена</label>
                      <input
                        placeholder="от 5 000 ₸" value={form.price}
                        onChange={e => setForm({ ...form, price: e.target.value })}
                        className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm outline-none dark:text-white focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  </div>
                </div>

                {/* Right — image upload */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Фото услуги</label>
                    <ImageUploader
                      value={form.icon?.startsWith('http') || form.icon?.startsWith('/') ? form.icon : ''}
                      onChange={url => setForm({ ...form, icon: url })}
                      headers={headers}
                      shape="rect"
                      placeholder="Выберите фото услуги"
                    />
                    {/* Fallback: material icon name field */}
                    {(!form.icon || (!form.icon.startsWith('http') && !form.icon.startsWith('/'))) && (
                      <div className="mt-3">
                        <label className="block text-xs text-slate-400 mb-1">Или укажите иконку (Material Icon name)</label>
                        <input
                          placeholder="spa, content_cut, brush..."
                          value={form.icon?.startsWith('http') || form.icon?.startsWith('/') ? '' : (form.icon || '')}
                          onChange={e => setForm({ ...form, icon: e.target.value })}
                          className="w-full bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2.5 text-sm outline-none dark:text-white focus:ring-2 focus:ring-primary font-mono"
                        />
                      </div>
                    )}
                  </div>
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
        title="Удалить услугу?"
        message="Это действие необратимо"
        loading={deleting}
        onConfirm={doDelete}
        onCancel={() => setConfirmId(null)}
      />
    </div>
  )
}
