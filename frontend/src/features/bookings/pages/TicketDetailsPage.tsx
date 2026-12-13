import axios from 'axios'
import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { Badge } from '../../../components/ui/Badge'
import { getApiErrorMessage } from '../../../lib/apiErrors'
import { useAuth } from '../../auth/context/useAuth'
import { fetchMyBookingById } from '../services/bookingApi'
import './TicketDetailsPage.css'

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'full',
  timeStyle: 'short',
})

export function TicketDetailsPage() {
  const { bookingId = '' } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { logout } = useAuth()
  const query = useQuery({
    queryKey: ['bookings', 'detail', bookingId],
    queryFn: () => fetchMyBookingById(bookingId),
    enabled: Boolean(bookingId),
    retry: false,
  })

  useEffect(() => {
    if (
      query.isError &&
      axios.isAxiosError(query.error) &&
      query.error.response?.status === 401
    ) {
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
  }, [location, logout, navigate, query.error, query.isError])

  if (query.isPending) {
    return (
      <section aria-live="polite" className="ticket-detail-state" role="status">
        Loading your ticket details…
      </section>
    )
  }

  if (
    query.isError &&
    !(axios.isAxiosError(query.error) && query.error.response?.status === 401)
  ) {
    return (
      <section className="ticket-detail-state" role="alert">
        <h1>Ticket details are unavailable</h1>
        <p>{getApiErrorMessage(query.error, 'Please try again.')}</p>
        <button className="button button--secondary" onClick={() => void query.refetch()} type="button">
          Try again
        </button>
      </section>
    )
  }

  const booking = query.data
  if (!booking) {
    return (
      <section className="ticket-detail-state" role="status">
        <h1>Ticket not found</h1>
        <p>This booking is not in your account’s booking history.</p>
        <Link className="button button--secondary" to="/my-bookings">
          Back to My Tickets
        </Link>
      </section>
    )
  }

  return (
    <article aria-labelledby="ticket-detail-title" className="ticket-detail-page">
      <Link className="ticket-detail-page__back" to="/my-bookings">
        <span aria-hidden="true">←</span> Back to My Tickets
      </Link>
      <header className="ticket-detail-page__header">
        <p className="ticket-detail-page__eyebrow">BOOKING DETAILS</p>
        <div>
          <h1 id="ticket-detail-title">
            {booking.event?.title ?? 'Event details unavailable'}
          </h1>
          <Badge tone={booking.status === 'confirmed' ? 'success' : 'neutral'}>
            {booking.status === 'confirmed' ? 'Confirmed' : 'Cancelled'}
          </Badge>
        </div>
      </header>

      <section aria-label="Ticket information" className="ticket-detail-card">
        <dl>
          <div>
            <dt>Event date</dt>
            <dd>
              {booking.event
                ? dateFormatter.format(new Date(booking.event.date))
                : 'Not available'}
            </dd>
          </div>
          <div>
            <dt>Venue</dt>
            <dd>{booking.event?.location ?? 'Not available'}</dd>
          </div>
          <div>
            <dt>Ticket quantity</dt>
            <dd>{booking.tickets}</dd>
          </div>
          <div>
            <dt>Price per ticket</dt>
            <dd>{booking.ticketPrice === 0 ? 'Free' : booking.ticketPrice}</dd>
          </div>
          <div>
            <dt>Reservation total</dt>
            <dd>{booking.totalPrice === 0 ? 'Free' : booking.totalPrice}</dd>
          </div>
          <div>
            <dt>Booked on</dt>
            <dd>{dateFormatter.format(new Date(booking.createdAt))}</dd>
          </div>
          <div className="ticket-detail-card__reference">
            <dt>Booking reference</dt>
            <dd>{booking.id}</dd>
          </div>
        </dl>
      </section>
      <p className="ticket-detail-page__notice">
        This booking record is not a scannable ticket. The backend does not
        provide QR codes or ticket activation.
      </p>
      <Link className="button button--primary" to="/my-bookings">
        View all My Tickets
      </Link>
    </article>
  )
}
