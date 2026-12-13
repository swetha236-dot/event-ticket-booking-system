import axios from 'axios'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Badge } from '../../../components/ui/Badge'
import { getApiErrorMessage } from '../../../lib/apiErrors'
import { fetchEventById } from '../services/eventApi'
import './EventDetailsPage.css'

const objectIdPattern = /^[a-f\d]{24}$/i

const eventDateFormatter = new Intl.DateTimeFormat(undefined, {
  day: 'numeric',
  month: 'long',
  weekday: 'long',
  year: 'numeric',
})

const eventTimeFormatter = new Intl.DateTimeFormat(undefined, {
  hour: 'numeric',
  minute: '2-digit',
})

function BackToEvents() {
  return (
    <Link className="event-details__back" to="/events">
      <svg aria-hidden="true" fill="none" viewBox="0 0 20 20">
        <path
          d="m12.5 4.5-6 5.5 6 5.5"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.7"
        />
      </svg>
      Back to events
    </Link>
  )
}

function EventBanner() {
  return (
    <div aria-hidden="true" className="event-details__banner">
      <span className="event-details__banner-grid" />
      <span className="event-details__banner-orbit event-details__banner-orbit--one" />
      <span className="event-details__banner-orbit event-details__banner-orbit--two" />
      <span className="event-details__banner-label">EVENTBOOK EXPERIENCE</span>
      <svg className="event-details__banner-ticket" fill="none" viewBox="0 0 80 80">
        <path
          d="M17 28a7 7 0 0 0 7-7h32a7 7 0 0 0 0 14v10a7 7 0 0 0 0 14H24a7 7 0 0 0-7-7V42a7 7 0 0 0 0-14Z"
          fill="currentColor"
          fillOpacity=".13"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path
          d="M40 27v5m0 6v5m0 6v5"
          stroke="currentColor"
          strokeDasharray="1 1"
          strokeLinecap="round"
          strokeWidth="2"
        />
      </svg>
      <span className="event-details__banner-caption">
        Discover something worth remembering
      </span>
    </div>
  )
}

function EventDetailsState({
  title,
  message,
  retry,
}: {
  title: string
  message: string
  retry?: () => void
}) {
  return (
    <section
      aria-labelledby="event-details-state-title"
      className="event-details-state"
      role="alert"
    >
      <span aria-hidden="true" className="event-details-state__symbol">
        !
      </span>
      <h1 id="event-details-state-title">{title}</h1>
      <p>{message}</p>
      {retry && (
        <button
          className="event-details-state__retry"
          onClick={retry}
          type="button"
        >
          Try again
        </button>
      )}
    </section>
  )
}

export function EventDetailsPage() {
  const { eventId } = useParams()
  const isValidEventId = Boolean(eventId && objectIdPattern.test(eventId))
  const {
    data: event,
    error,
    isError,
    isPending,
    refetch,
    dataUpdatedAt,
  } = useQuery({
    queryKey: ['events', 'detail', eventId],
    queryFn: () => fetchEventById(eventId ?? ''),
    enabled: isValidEventId,
    retry: false,
  })
  const [currentTime, setCurrentTime] = useState<number | null>(null)
  const eventDateValue = event?.date

  useEffect(() => {
    if (!eventDateValue) {
      return
    }

    const updateCurrentTime = () => setCurrentTime(Date.now())
    updateCurrentTime()
    const intervalId = window.setInterval(updateCurrentTime, 60_000)

    return () => window.clearInterval(intervalId)
  }, [eventDateValue])

  if (!isValidEventId) {
    return (
      <div className="event-details-page">
        <BackToEvents />
        <EventDetailsState
          message="The event link is not valid. Choose an event from the listing to view its details."
          title="Invalid event link"
        />
      </div>
    )
  }

  if (isPending) {
    return (
      <div className="event-details-page">
        <BackToEvents />
        <div aria-live="polite" className="event-details-state" role="status">
          <span aria-hidden="true" className="event-details-state__spinner" />
          <p>Loading event details…</p>
        </div>
      </div>
    )
  }

  if (isError) {
    const isNotFound = axios.isAxiosError(error) && error.response?.status === 404

    return (
      <div className="event-details-page">
        <BackToEvents />
        <EventDetailsState
          message={
            isNotFound
              ? 'This event may have been removed or is no longer available.'
              : getApiErrorMessage(
                  error,
                  'Something went wrong while loading this event. Please try again.',
                )
          }
          retry={isNotFound ? undefined : () => void refetch()}
          title={isNotFound ? 'Event not found' : 'Event details unavailable'}
        />
      </div>
    )
  }

  if (!event) {
    return (
      <div className="event-details-page">
        <BackToEvents />
        <EventDetailsState
          message="The server returned no event details. Please try again."
          title="Event details unavailable"
        />
      </div>
    )
  }

  const eventDate = new Date(event.date)
  const hasStarted = eventDate.getTime() <= (currentTime ?? dataUpdatedAt)
  const bookingUnavailableReason =
    event.status === 'cancelled'
      ? 'This event has been cancelled and cannot be booked.'
      : hasStarted
        ? 'This event has already started and is no longer available to book.'
        : event.availableSeats <= 0
          ? 'This event is sold out.'
          : null

  return (
    <div className="event-details-page">
      <BackToEvents />
      <div className="event-details-layout">
        <article aria-labelledby="event-details-title" className="event-details">
          <EventBanner />
          <div className="event-details__body">
            <p className="event-details__eyebrow">EVENT DETAILS</p>
            <div className="event-details__title-row">
              <h1 id="event-details-title">{event.title}</h1>
              <Badge tone={event.status === 'upcoming' ? 'success' : 'danger'}>
                {event.status === 'upcoming' ? 'Upcoming' : 'Cancelled'}
              </Badge>
            </div>
            <p className="event-details__description">{event.description}</p>

            <dl className="event-details__facts">
              <div className="event-details__fact">
                <dt>
                  <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
                    <path
                      d="M7 3.75v3m10-3v3M4.75 9.25h14.5m-13-4h11.5a1.5 1.5 0 0 1 1.5 1.5v11.5a1.5 1.5 0 0 1-1.5 1.5H6.25a1.5 1.5 0 0 1-1.5-1.5V6.75a1.5 1.5 0 0 1 1.5-1.5Z"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.6"
                    />
                    <path
                      d="M8 13h3m2 0h3m-8 3h3"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeWidth="1.6"
                    />
                  </svg>
                  <span>Date and time</span>
                </dt>
                <dd>
                  <time dateTime={event.date}>
                    {eventDateFormatter.format(eventDate)}
                  </time>
                  <time dateTime={event.date}>
                    {eventTimeFormatter.format(eventDate)}
                  </time>
                </dd>
              </div>
              <div className="event-details__fact">
                <dt>
                  <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
                    <path
                      d="M19 10.25c0 5-7 10-7 10s-7-5-7-10a7 7 0 1 1 14 0Z"
                      stroke="currentColor"
                      strokeLinejoin="round"
                      strokeWidth="1.6"
                    />
                    <circle
                      cx="12"
                      cy="10"
                      r="2.25"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    />
                  </svg>
                  <span>Venue</span>
                </dt>
                <dd>{event.location}</dd>
              </div>
            </dl>
          </div>
        </article>

        <aside
          aria-labelledby="ticket-availability-title"
          className="ticket-availability"
        >
          <p className="ticket-availability__eyebrow">YOUR NEXT EXPERIENCE</p>
          <h2 id="ticket-availability-title">Ticket availability</h2>
          <p className="ticket-availability__intro">
            Check the remaining seats and continue when you’re ready.
          </p>
          <dl className="ticket-availability__counts">
            <div>
              <dt>Total seats</dt>
              <dd>{event.totalSeats}</dd>
            </div>
            <div className="ticket-availability__available">
              <dt>Available seats</dt>
              <dd>{event.availableSeats}</dd>
            </div>
          </dl>
          {bookingUnavailableReason ? (
            <>
              <button
                aria-describedby="booking-unavailable-reason"
                className="ticket-availability__action"
                disabled
                type="button"
              >
                Book Tickets
                <span aria-hidden="true">→</span>
              </button>
              <p
                className="ticket-availability__reason"
                id="booking-unavailable-reason"
                role="status"
              >
                {bookingUnavailableReason}
              </p>
            </>
          ) : (
            <Link
              className="ticket-availability__action"
              to={`/events/${event.id}/book`}
            >
              Book Tickets
              <span aria-hidden="true">→</span>
            </Link>
          )}
        </aside>
      </div>
    </div>
  )
}
