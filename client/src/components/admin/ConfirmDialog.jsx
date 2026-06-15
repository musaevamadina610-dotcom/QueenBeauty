/**
 * ConfirmDialog — inline modal to replace window.confirm().
 * Props:
 *   open     — boolean, show the dialog
 *   title    — string
 *   message  — string
 *   loading  — boolean, shows spinner on confirm button
 *   onConfirm — () => void
 *   onCancel  — () => void
 */
export default function ConfirmDialog({ open, title, message, loading, onConfirm, onCancel }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-dark-card rounded-2xl shadow-2xl p-6 w-full max-w-xs">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center flex-shrink-0">
            <span className="material-icons-round text-red-500">warning</span>
          </div>
          <div>
            <div className="font-black text-slate-900 dark:text-white text-sm">{title}</div>
            {message && <div className="text-xs text-slate-500 mt-0.5">{message}</div>}
          </div>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="flex-1 py-2.5 rounded-xl font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 transition-colors text-sm disabled:opacity-60"
          >
            Отмена
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 py-2.5 rounded-xl font-bold text-white bg-red-500 hover:bg-red-600 transition-colors text-sm disabled:opacity-60 flex items-center justify-center gap-1.5"
          >
            {loading
              ? <><span className="material-icons-round animate-spin text-sm">autorenew</span>Удаление...</>
              : <><span className="material-icons-round text-sm">delete</span>Удалить</>
            }
          </button>
        </div>
      </div>
    </div>
  )
}
