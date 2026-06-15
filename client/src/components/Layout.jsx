import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import BottomNav from './BottomNav'

export default function Layout() {
  const { pathname } = useLocation()

  // Scroll to top on route change
  useEffect(() => window.scrollTo(0, 0), [pathname])

  return (
    <div className="bg-bg-light dark:bg-bg-dark text-slate-800 dark:text-slate-100 min-h-screen font-sans relative">
      {/* Blob backgrounds */}
      <div className="blob blob-1" />
      <div className="blob blob-2" />

      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-10 pb-32 md:pb-16 relative">
        <Outlet />
      </main>

      <Footer />
      <BottomNav />
    </div>
  )
}
