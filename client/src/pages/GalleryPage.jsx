import { useState, useEffect } from 'react'

const TABS = [
  { key: 'all',    label: 'Все' },
  { key: 'hair',   label: 'Волосы' },
  { key: 'nails',  label: 'Маникюр' },
  { key: 'makeup', label: 'Макияж' },
  { key: 'spa',    label: 'Спа' },
  { key: 'brows',  label: 'Брови' },
]

export default function GalleryPage() {
  const [active, setActive]       = useState('all')
  const [lightbox, setLightbox]   = useState(null)
  const [images, setImages]       = useState([])
  const [loading, setLoading]     = useState(true)

  useEffect(() => {
    fetch('http://localhost:5000/api/gallery')
      .then(r => r.json())
      .then(j => {
        if (j.ok) setImages(j.data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const visible = active === 'all'
    ? images
    : images.filter(i => i.category === active)

  return (
    <div>
      <div className="mb-10">
        <h1 className="text-4xl md:text-5xl font-extrabold mb-2">Наши работы</h1>
        <p className="text-slate-500 dark:text-slate-400 text-lg">Реальные результаты наших мастеров.</p>
      </div>

      {/* Filter */}
      <div className="flex gap-3 flex-wrap mb-10">
        {TABS.map(({ key, label }) => (
          <button key={key} onClick={() => setActive(key)}
            className={`filter-tab ${active === key ? 'active' : ''}`}>
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <span className="material-icons-round animate-spin text-4xl text-slate-300">autorenew</span>
        </div>
      ) : images.length === 0 ? (
        <div className="text-center py-20 text-slate-400">Галерея пока пуста.</div>
      ) : (
        /* Masonry */
        <div className="gallery-grid">
          {visible.map(item => (
            <div key={item.id} onClick={() => setLightbox(item)} className="gallery-item cursor-pointer group relative overflow-hidden rounded-2xl bg-slate-100">
              <img
                src={item.url}
                alt={item.alt}
                loading="lazy"
                onError={e => {
                  e.target.style.display = 'none'
                  e.target.parentNode.style.background = 'linear-gradient(135deg,#FFB7C5,#F87171)'
                  e.target.parentNode.style.minHeight = '160px'
                }}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
              <div className="absolute bottom-0 left-0 right-0 p-3 text-white text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                {item.alt}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
        >
          <button
            onClick={() => setLightbox(null)}
            className="absolute top-5 right-5 w-11 h-11 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors"
          >
            <span className="material-icons-round">close</span>
          </button>
          <img
            src={lightbox.url}
            alt={lightbox.alt}
            onError={e=>e.target.src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=800"}
            className="max-h-[90vh] max-w-[90vw] rounded-2xl shadow-2xl object-contain bg-slate-800"
            onClick={e => e.stopPropagation()}
          />
          <p className="absolute bottom-6 text-white/80 text-sm font-semibold">{lightbox.alt}</p>
        </div>
      )}
    </div>
  )
}
