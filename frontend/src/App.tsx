import { Link, Route, Routes, useLocation } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import { AboutPage } from './features/about/pages/AboutPage'
import { TicketDetailsPage } from './features/bookings/pages/TicketDetailsPage'
import { EventDetailsPage } from './features/events/pages/EventDetailsPage'
import { EventsPage } from './features/events/pages/EventsPage'
import { MyBookingsPage } from './features/bookings/pages/MyBookingsPage'
import { TicketBookingPage } from './features/bookings/pages/TicketBookingPage'
import { HomePage } from './features/home/pages/HomePage'
import { EventsMapPage } from './features/events/pages/EventsMapPage'
import { EventCalendarPage } from './features/events/pages/EventCalendarPage'
import { CustomerDashboardPage } from './features/customer/pages/CustomerDashboardPage'
import { ProfilePage } from './features/profile/pages/ProfilePage'
import { NotificationSettingsPage } from './features/profile/pages/NotificationSettingsPage'
import { AdminDashboardPage } from './features/admin/pages/AdminDashboardPage'
import { CreateEventPage } from './features/admin/pages/CreateEventPage'
import { ManageEventsPage } from './features/admin/pages/ManageEventsPage'
import { LoginPage } from './features/auth/pages/LoginPage'
import { RegisterPage } from './features/auth/pages/RegisterPage'
import {
  AdminRoute,
  CustomerRoute,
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

function EventsRoutePage() {
  const location = useLocation()
  return <EventsPage key={location.key} />
}

function App() {
  return (
    <Routes>
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>
      <Route element={<AppLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/events" element={<EventsRoutePage />} />
        <Route path="/events/map" element={<EventsMapPage />} />
        <Route path="/events/calendar" element={<EventCalendarPage />} />
        <Route path="/events/:eventId" element={<EventDetailsPage />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<CustomerRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<CustomerDashboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route
              path="/profile/notifications"
              element={<NotificationSettingsPage />}
            />
            <Route path="/my-bookings" element={<MyBookingsPage />} />
            <Route
              path="/my-bookings/:bookingId"
              element={<TicketDetailsPage />}
            />
            <Route
              path="/events/:eventId/book"
              element={<TicketBookingPage />}
            />
          </Route>
        </Route>
        <Route element={<AdminRoute />}>
          <Route element={<AppLayout variant="admin" />}>
            <Route
              path="/admin/dashboard"
              element={<AdminDashboardPage />}
            />
            <Route path="/admin/events" element={<ManageEventsPage />} />
            <Route
              path="/admin/events/create"
              element={<CreateEventPage />}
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
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App
