import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
      {/* Decorative blob */}
      <div className="relative mb-8">
        <div className="w-32 h-32 bg-primary/20 rounded-full flex items-center justify-center mx-auto">
          <span className="material-icons-round text-primary" style={{ fontSize: '4rem' }}>
            search_off
          </span>
        </div>
      </div>

      <h1 className="text-8xl font-extrabold gradient-text mb-4">404</h1>
      <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-3">
        Страница не найдена
      </h2>
      <p className="text-slate-500 dark:text-slate-400 mb-8 max-w-md">
        Запрашиваемая страница не существует или была перемещена. Вернитесь на главную страницу.
      </p>

      <div className="flex flex-wrap gap-4 justify-center">
        <Link to="/" className="btn-primary">
          <span className="material-icons-round">home</span>
          На главную
        </Link>
        <Link to="/booking" className="btn-outline">
          <span className="material-icons-round">calendar_today</span>
          Записаться
        </Link>
      </div>
    </div>
  )
}
