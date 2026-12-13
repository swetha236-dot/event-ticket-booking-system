import { Link, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import { EventDetailsPage } from './features/events/pages/EventDetailsPage'
import { EventsPage } from './features/events/pages/EventsPage'
import { MyBookingsPage } from './features/bookings/pages/MyBookingsPage'
import { TicketBookingPage } from './features/bookings/pages/TicketBookingPage'
import { LoginPage } from './features/auth/pages/LoginPage'
import { RegisterPage } from './features/auth/pages/RegisterPage'
import {
  AdminRoute,
  HomeRoute,
  ProtectedRoute,
  PublicRoute,
} from './routes/RouteGuards'

function AdminPlaceholderPage({
  title,
  message,
}: {
  title: string
  message: string
}) {
  return (
    <section aria-labelledby="admin-placeholder-title" className="page-section">
      <p className="eyebrow">ADMINISTRATION</p>
      <h1 className="page-title" id="admin-placeholder-title">
        {title}
      </h1>
      <p className="page-description">{message}</p>
    </section>
  )
}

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
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout theme="dark" />}>
          <Route path="/events" element={<EventsPage />} />
          <Route path="/events/:eventId" element={<EventDetailsPage />} />
          <Route
            path="/events/:eventId/book"
            element={<TicketBookingPage />}
          />
        </Route>
        <Route element={<AppLayout theme="dark" />}>
          <Route path="/my-bookings" element={<MyBookingsPage />} />
        </Route>
        <Route element={<AdminRoute />}>
          <Route element={<AppLayout variant="admin" />}>
            <Route
              path="/admin/dashboard"
              element={
                <AdminPlaceholderPage
                  message="Dashboard data will be shown when supported admin statistics are available."
                  title="Dashboard"
                />
              }
            />
            <Route
              path="/admin/events"
              element={
                <AdminPlaceholderPage
                  message="Event management is coming next. The existing API currently lists upcoming events only."
                  title="Manage events"
                />
              }
            />
            <Route
              path="/admin/bookings"
              element={
                <AdminPlaceholderPage
                  message="The backend does not currently expose an administrator bookings endpoint."
                  title="Manage bookings"
                />
              }
            />
          </Route>
        </Route>
      </Route>
      <Route path="/" element={<HomeRoute />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App
