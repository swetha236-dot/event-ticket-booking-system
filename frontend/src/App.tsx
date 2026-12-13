import { Link, Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import { EventsPage } from './features/events/pages/EventsPage'
import { MyBookingsPage } from './features/bookings/pages/MyBookingsPage'

function NotFoundPage() {
  return (
    <section className="page-section">
      <p className="eyebrow">PAGE NOT FOUND</p>
      <h1 className="page-title">We could not find that page.</h1>
      <p className="page-description">
        Check the address, or return to upcoming events.
      </p>
      <Link className="button button--primary mt-6" to="/events">
        Browse events
      </Link>
    </section>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/events" replace />} />
      <Route element={<AppLayout />}>
        <Route path="/events" element={<EventsPage />} />
        <Route path="/my-bookings" element={<MyBookingsPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App
