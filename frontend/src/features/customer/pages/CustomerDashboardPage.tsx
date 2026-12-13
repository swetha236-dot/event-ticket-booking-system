import axios from 'axios'
import { useQuery } from '@tanstack/react-query'
import { useContext, useState } from 'react'
import { useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { fetchMyBookings } from '../../bookings/services/bookingApi'
import { fetchUpcomingEvents } from '../../events/services/eventApi'
import { FavoritesContext } from '../../events/context/FavoritesContext'
import { useAuth } from '../../auth/context/useAuth'
import { getApiErrorMessage } from '../../../lib/apiErrors'
import './CustomerDashboardPage.css'

export function CustomerDashboardPage() {
  const { logout, user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const { favoriteIds } = useContext(FavoritesContext)
  const bookingsQuery = useQuery({
    queryKey: ['bookings', 'mine', 1, 100],
    queryFn: () => fetchMyBookings(1, 100),
    retry: false,
  })
  const eventsQuery = useQuery({
    queryKey: ['events', 'upcoming', 1],
    queryFn: () => fetchUpcomingEvents(1),
    retry: false,
  })

  useEffect(() => {
    const unauthorized = [bookingsQuery.error, eventsQuery.error].some(
      (error) =>
        axios.isAxiosError(error) && error.response?.status === 401,
    )
    if (unauthorized) {
      logout()
      navigate('/login', {
        replace: true,
        state: {
          from: {
            pathname: location.pathname,
            search: location.search,
            hash: location.hash,
          },
        },
      })
    }
  }, [
    bookingsQuery.error,
    eventsQuery.error,
    location,
    logout,
    navigate,
  ])

  const [now] = useState(() => Date.now())
  const upcomingBookings = (bookingsQuery.data?.bookings ?? []).filter(
    (booking) =>
      booking.status === 'confirmed' &&
      booking.event !== null &&
      booking.event.status === 'upcoming' &&
      Date.parse(booking.event.date) > now,
  )
  const recentBookings = (bookingsQuery.data?.bookings ?? []).slice(0, 3)

  return (
    <section aria-labelledby="customer-dashboard-title" className="customer-dashboard">
      <header className="customer-dashboard__welcome">
        <div>
          <p className="customer-dashboard__eyebrow">YOUR EVENTBOOK</p>
          <h1 id="customer-dashboard-title">
            Welcome back{user?.name ? `, ${user.name.split(' ')[0]}` : ''}.
          </h1>
          <p>Your plans and bookings, all in one place.</p>
        </div>
        <div className="customer-dashboard__actions">
          <Link className="button button--secondary" to="/profile">
            Account settings
          </Link>
          <Link className="button button--primary" to="/events">
            Discover events
          </Link>
        </div>
      </header>

      {(bookingsQuery.isError || eventsQuery.isError) && (
        <div className="customer-dashboard__error" role="alert">
          <p>
            {getApiErrorMessage(
              bookingsQuery.error ?? eventsQuery.error,
              'Some dashboard information could not be loaded.',
            )}
          </p>
          {bookingsQuery.isError && (
            <button onClick={() => void bookingsQuery.refetch()} type="button">
              Retry bookings
            </button>
          )}
          {eventsQuery.isError && (
            <button onClick={() => void eventsQuery.refetch()} type="button">
              Retry events
            </button>
          )}
        </div>
      )}

      <div aria-label="Booking overview" className="customer-dashboard__stats">
        <article>
          <span>Total bookings</span>
          <strong>
            {bookingsQuery.isPending ? '—' : bookingsQuery.data?.pagination.total ?? 0}
          </strong>
          <small>From your booking history.</small>
        </article>
        <article>
          <span>Upcoming bookings</span>
          <strong>{bookingsQuery.isPending ? '—' : upcomingBookings.length}</strong>
          <small>Among the latest 100 bookings loaded.</small>
        </article>
        <article>
          <span>Saved events</span>
          <strong>{favoriteIds.length}</strong>
          <small>Saved on this device only.</small>
        </article>
      </div>

      <section aria-labelledby="customer-dashboard-bookings" className="customer-dashboard__section">
        <div className="customer-dashboard__section-heading">
          <div>
            <p className="customer-dashboard__eyebrow">YOUR RECENT ACTIVITY</p>
            <h2 id="customer-dashboard-bookings">Recent bookings</h2>
          </div>
          <Link to="/my-bookings">See My Tickets <span aria-hidden="true">→</span></Link>
        </div>
        {bookingsQuery.isPending && (
          <p aria-live="polite" className="customer-dashboard__state" role="status">
            Loading your bookings…
          </p>
        )}
        {!bookingsQuery.isPending && !bookingsQuery.isError && recentBookings.length === 0 && (
          <div className="customer-dashboard__empty">
            <h3>No bookings yet</h3>
            <p>Explore upcoming events when you’re ready to make a plan.</p>
          </div>
        )}
        {recentBookings.length > 0 && (
          <div className="customer-dashboard__booking-list">
            {recentBookings.map((booking) => (
              <Link key={booking.id} to={`/my-bookings/${booking.id}`}>
                <span>
                  <strong>{booking.event?.title ?? 'Event details unavailable'}</strong>
                  <small>
                    {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'} · {booking.status}
                  </small>
                </span>
                <span aria-hidden="true">→</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="customer-dashboard-events" className="customer-dashboard__section">
        <div className="customer-dashboard__section-heading">
          <div>
            <p className="customer-dashboard__eyebrow">FROM THE LIVE EVENT LIST</p>
            <h2 id="customer-dashboard-events">Upcoming events</h2>
          </div>
          <Link to="/events">Explore all <span aria-hidden="true">→</span></Link>
        </div>
        {eventsQuery.isPending && (
          <p aria-live="polite" className="customer-dashboard__state" role="status">
            Loading upcoming events…
          </p>
        )}
        {!eventsQuery.isPending && !eventsQuery.isError && (
          <div className="customer-dashboard__event-list">
            {eventsQuery.data?.events.slice(0, 3).map((event) => (
              <Link key={event.id} to={`/events/${event.id}`}>
                <span>
                  <strong>{event.title}</strong>
                  <small>{event.location} · {event.availableSeats} seats available</small>
                </span>
                <span aria-hidden="true">→</span>
              </Link>
            ))}
            {eventsQuery.data?.events.length === 0 && (
              <p className="customer-dashboard__state">No upcoming events are listed right now.</p>
            )}
          </div>
        )}
      </section>
    </section>
  )
}
