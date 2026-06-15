import { useRef, useState } from 'react'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'

/**
 * ImageUploader — компонент выбора и загрузки изображения с рабочего стола.
 * Props:
 *   value      — текущий URL (строка)
 *   onChange   — callback(url: string)
 *   headers    — функция, возвращающая заголовки авторизации
 *   shape      — 'square' | 'rect' (aspect ratio preview)
 *   placeholder — текст заглушки
 */
export default function ImageUploader({ value, onChange, headers, shape = 'rect', placeholder = 'Перетащите или выберите изображение' }) {
  const inputRef  = useRef(null)
  const [dragging, setDragging]   = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError]         = useState('')

  async function uploadFile(file) {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Разрешены только изображения'); return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Размер файла не должен превышать 10 МБ'); return
    }
    setError('')
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('image', file)
      const hdrs = headers()
      // Remove Content-Type so browser sets multipart boundary correctly
      delete hdrs['Content-Type']
      const res  = await fetch(`${API}/api/upload`, { method: 'POST', headers: hdrs, body: fd })
      const json = await res.json()
      if (!json.ok) throw new Error(json.error)
      onChange(`${API}${json.url}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
    }
  }

  function handleDrop(e) {
    e.preventDefault(); setDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) uploadFile(file)
  }

  const aspectClass = shape === 'square' ? 'aspect-square' : 'aspect-video'

  return (
    <div className="space-y-2">
      {/* Drop Zone / Preview */}
      <div
        className={`relative w-full ${aspectClass} rounded-2xl border-2 border-dashed transition-all duration-200 overflow-hidden cursor-pointer
          ${dragging ? 'border-primary bg-primary/5 scale-[1.01]' : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 hover:border-primary/50'}
        `}
        onClick={() => !uploading && inputRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        {value ? (
          <>
            <img
              src={value}
              alt="Preview"
              className="w-full h-full object-cover"
              onError={e => { e.target.style.display = 'none' }}
            />
            {/* Overlay on hover */}
            <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
              <span className="material-icons-round text-white text-3xl">edit</span>
              <span className="text-white text-xs font-bold">Изменить фото</span>
            </div>
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-slate-400 select-none">
            {uploading ? (
              <>
                <span className="material-icons-round animate-spin text-primary text-3xl">autorenew</span>
                <span className="text-xs font-semibold text-primary">Загрузка...</span>
              </>
            ) : (
              <>
                <span className="material-icons-round text-4xl opacity-40">add_photo_alternate</span>
                <span className="text-xs font-semibold text-center px-4">{placeholder}</span>
                <span className="text-[10px] text-slate-300 dark:text-slate-600">JPG, PNG, WEBP · до 10 МБ</span>
              </>
            )}
          </div>
        )}

        {/* Loading overlay when re-uploading */}
        {uploading && value && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="material-icons-round animate-spin text-white text-3xl">autorenew</span>
          </div>
        )}
      </div>

      {/* Buttons row */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => !uploading && inputRef.current?.click()}
          disabled={uploading}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 px-4 rounded-xl bg-primary/10 hover:bg-primary/20 text-primary text-xs font-bold transition-colors disabled:opacity-50"
        >
          <span className="material-icons-round text-sm">upload_file</span>
          {uploading ? 'Загрузка...' : 'Выбрать с компьютера'}
        </button>
        {value && (
          <button
            type="button"
            onClick={() => { onChange(''); setError('') }}
            disabled={uploading}
            className="py-2 px-3 rounded-xl bg-red-50 hover:bg-red-100 text-red-500 text-xs font-bold transition-colors dark:bg-red-900/20 dark:hover:bg-red-900/40"
          >
            <span className="material-icons-round text-sm">delete</span>
          </button>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-1.5 text-red-500 text-xs font-semibold">
          <span className="material-icons-round text-sm">error</span>{error}
        </div>
      )}

      {/* Hidden file input */}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        className="hidden"
        onChange={e => { if (e.target.files?.[0]) uploadFile(e.target.files[0]); e.target.value = '' }}
      />
    </div>
  )
}
