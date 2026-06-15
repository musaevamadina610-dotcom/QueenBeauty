import { useState, useEffect, useCallback } from 'react'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export default function AdminMessages({ headers }) {
  const [messages, setMessages] = useState([])
  const [loading, setLoading]   = useState(true)
  const [filter, setFilter]     = useState('new') // new | read | all

  const loadData = useCallback(() => {
    setLoading(true)
    const params = filter === 'all' ? '' : `?status=${filter}`
    fetch(`${API}/api/messages${params}`, { headers: headers() })
      .then(r => r.json())
      .then(j => { if (j.ok) setMessages(j.data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [filter, headers])

  useEffect(() => { loadData() }, [loadData])

  async function markRead(id) {
    await fetch(`${API}/api/messages/${id}/status`, {
      method: 'PATCH',
      headers: headers(),
      body: JSON.stringify({ status: 'read' })
    })
    loadData()
  }

  return (
    <div className="bg-white dark:bg-dark-card rounded-3xl shadow-sm p-6 overflow-hidden relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-1">Сообщения</h2>
          <p className="text-sm text-slate-500 font-medium">Заявки и вопросы от клиентов с формы контактов</p>
        </div>
        <div className="flex gap-2 bg-slate-100 dark:bg-white/5 p-1.5 rounded-2xl">
          {[['new','Новые'],['read','Прочитанные'],['all','Все']].map(([k,l]) => (
            <button key={k} onClick={() => setFilter(k)}
              className={`px-4 py-2 rounded-[14px] text-sm font-bold transition-all ${filter === k ? 'bg-white dark:bg-white/10 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>
              {l}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="animate-pulse space-y-4">
          <div className="h-40 bg-slate-100 dark:bg-white/5 rounded-3xl"></div>
          <div className="h-40 bg-slate-100 dark:bg-white/5 rounded-3xl"></div>
        </div>
      ) : messages.length === 0 ? (
        <div className="py-20 flex flex-col items-center justify-center text-center opacity-70">
          <div className="w-20 h-20 bg-slate-100 dark:bg-white/5 rounded-full flex items-center justify-center mb-4">
            <span className="material-icons-round text-4xl text-slate-400">mark_email_read</span>
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Нет сообщений</h3>
          <p className="text-slate-500 max-w-sm">У вас пока нет {filter === 'new' ? 'новых ' : ''}сообщений в этой категории. Как только клиент заполнит форму, оно появится здесь.</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {messages.map(m => (
            <div key={m.id} className={`p-6 rounded-[2rem] border transition-all hover:shadow-lg ${m.status === 'new' ? 'border-primary/40 bg-gradient-to-br from-primary/5 to-transparent dark:from-primary/10 dark:to-transparent' : 'border-slate-100 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02]'}`}>
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-5">
                <div className="flex gap-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm ${m.status === 'new' ? 'bg-primary/20 text-primary' : 'bg-white dark:bg-white/10 text-slate-400'}`}>
                    <span className="material-icons-round">{m.status === 'new' ? 'mark_email_unread' : 'drafts'}</span>
                  </div>
                  <div>
                    <div className="font-bold text-lg text-slate-900 dark:text-white">{m.name}</div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1.5"><span className="material-icons-round text-[14px] opacity-70">email</span> {m.email}</span>
                      {m.phone && <span className="flex items-center gap-1.5"><span className="material-icons-round text-[14px] opacity-70">phone</span> {m.phone}</span>}
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 sm:ml-auto">
                  <div className="text-xs font-bold text-slate-400 bg-slate-100 dark:bg-white/5 px-2.5 py-1 rounded-lg flex items-center gap-1.5">
                    <span className="material-icons-round text-[12px]">schedule</span>
                    {new Date(m.created_at).toLocaleString('ru-RU')}
                  </div>
                  {m.status === 'new' && (
                    <button onClick={() => markRead(m.id)} className="text-xs font-bold text-emerald-600 bg-emerald-100/50 hover:bg-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:hover:bg-emerald-500/20 px-3 py-1.5 rounded-xl transition-colors flex items-center gap-1 border border-emerald-200 dark:border-emerald-500/20 shadow-sm">
                      <span className="material-icons-round text-[14px]">done_all</span> Прочитано
                    </button>
                  )}
                </div>
              </div>
              <div className="relative">
                <div className="absolute left-6 -top-2 w-4 h-4 bg-white dark:bg-dark-card border-l border-t border-slate-100 dark:border-white/5 transform rotate-45"></div>
                <p className="relative text-slate-700 dark:text-slate-300 whitespace-pre-wrap text-[15px] leading-relaxed p-5 bg-white dark:bg-dark-card border border-slate-100 dark:border-white/5 rounded-2xl shadow-sm">
                  {m.message}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
