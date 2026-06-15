import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import ServicesPage from './pages/ServicesPage'
import SpecialistsPage from './pages/SpecialistsPage'
import GalleryPage from './pages/GalleryPage'
import BookingPage from './pages/BookingPage'
import ProfilePage from './pages/ProfilePage'
import AuthPage from './pages/AuthPage'
import NotFoundPage from './pages/NotFoundPage'
import AdminPage from './pages/AdminPage'
import ContactsPage from './pages/ContactsPage'
import ServiceDetailPage from './pages/ServiceDetailPage'

export default function App() {
  return (
    <Routes>
      {/* Auth page — outside layout (no Navbar) */}
      <Route path="/login" element={<AuthPage />} />

      <Route path="/" element={<Layout />}>
        <Route index            element={<HomePage />} />
        <Route path="services"    element={<ServicesPage />} />
        <Route path="services/:id" element={<ServiceDetailPage />} />
        <Route path="specialists" element={<SpecialistsPage />} />
        <Route path="gallery"     element={<GalleryPage />} />
        <Route path="booking"     element={<BookingPage />} />
        <Route path="profile"     element={<ProfilePage />} />
        <Route path="contacts"    element={<ContactsPage />} />
        <Route path="admin"       element={<AdminPage />} />
        <Route path="*"           element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
