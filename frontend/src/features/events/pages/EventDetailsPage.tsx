import axios from 'axios'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Badge } from '../../../components/ui/Badge'
import { getApiErrorMessage } from '../../../lib/apiErrors'
import { fetchEventById } from '../services/eventApi'
import { getEventBookingUnavailableReason } from '../utils/eventBookingAvailability'
import { fetchUpcomingEvents } from '../services/eventApi'
import { EventCategoryIcon } from '../components/EventCategoryIcon'
import { EventImage } from '../components/EventImage'
import { downloadEventIcs } from '../utils/calendar'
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
  const relatedQuery = useQuery({
    queryKey: ['events', 'related', eventId],
    queryFn: () => fetchUpcomingEvents(1),
    enabled: isValidEventId,
    retry: false,
  })
  const [currentTime, setCurrentTime] = useState<number | null>(null)
  const [shareMessage, setShareMessage] = useState('')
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
  const bookingUnavailableReason = getEventBookingUnavailableReason(
    event,
    currentTime ?? dataUpdatedAt,
  )

  return (
    <div className="event-details-page">
      <BackToEvents />
      <div className="event-details-layout">
        <article aria-labelledby="event-details-title" className="event-details">
          <EventImage
            alt={event.imageAlt ?? `${event.title} event artwork`}
            category={event.category}
            className="event-details__banner"
            loading="eager"
            src={event.coverImage}
          />
          <div className="event-details__body">
            <p className="event-details__eyebrow">EVENT DETAILS</p>
            <div className="event-details__title-row">
              <h1 id="event-details-title">{event.title}</h1>
              <div className="event-details__badges">
                <Badge tone={event.eventType === 'real' ? 'success' : 'neutral'}>
                  {event.eventType === 'real' ? 'Verified real event' : 'Demo event'}
                </Badge>
                <Badge tone={event.status === 'upcoming' ? 'success' : 'danger'}>
                  {event.status === 'upcoming' ? 'Upcoming' : 'Cancelled'}
                </Badge>
              </div>
            </div>
            <div className="event-details__category">
              <EventCategoryIcon category={event.category} />
              <span>{event.category ?? 'community'} event</span>
              {event.dateStatus && (
                <Badge tone={event.dateStatus === 'confirmed' ? 'success' : 'neutral'}>
                  {event.dateStatus === 'confirmed' ? 'Confirmed date' : 'Tentative date'}
                </Badge>
              )}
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
              <dt>Ticket price</dt>
              <dd>{event.ticketPrice === 0 ? 'Free' : event.ticketPrice}</dd>
            </div>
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
          <button
            className="ticket-availability__secondary"
            onClick={() => downloadEventIcs(event)}
            type="button"
          >
            Add to Calendar (.ics)
          </button>
          <button
            className="ticket-availability__secondary"
            onClick={async () => {
              const url = window.location.href
              try {
                if (navigator.share) {
                  await navigator.share({ title: event.title, url })
                  setShareMessage('Event shared.')
                } else if (navigator.clipboard) {
                  await navigator.clipboard.writeText(url)
                  setShareMessage('Event link copied.')
                } else {
                  setShareMessage('Sharing is not available in this browser.')
                }
              } catch (error) {
                if (!(error instanceof DOMException && error.name === 'AbortError')) {
                  setShareMessage('The event link could not be shared.')
                }
              }
            }}
            type="button"
          >
            Share event
          </button>
          {shareMessage && (
            <p className="ticket-availability__share" role="status">
              {shareMessage}
            </p>
          )}
        </aside>
      </div>

      <section aria-labelledby="event-reference-title" className="event-details__reference">
        <p className="event-details__eyebrow">REFERENCE INFORMATION</p>
        <h2 id="event-reference-title">
          {event.eventType === 'real' ? 'Official reference' : 'Demo event notice'}
        </h2>
        {event.eventType === 'real' ? (
          <dl>
            <div><dt>Source</dt><dd>{event.sourceName ?? 'Verified organiser'}</dd></div>
            <div><dt>Verified</dt><dd>{event.verifiedAt ? new Date(event.verifiedAt).toLocaleDateString('en-IN') : 'Verification date unavailable'}</dd></div>
            <div><dt>Date status</dt><dd>{event.dateStatus === 'confirmed' ? 'Confirmed' : 'Tentative'}</dd></div>
            <div><dt>Reference</dt><dd><a href={event.officialEventUrl ?? event.sourceUrl} rel="noreferrer" target="_blank">{event.officialEventUrl ?? event.sourceUrl}</a></dd></div>
            {event.organizer && <div><dt>Organiser</dt><dd>{event.organizer}</dd></div>}
          </dl>
        ) : (
          <p>
            This is a fictional demo event created for EventBook. It has no
            official organiser, ticket source, or real-world reference.
          </p>
        )}
        {event.imageSource && (
          <p className="event-details__image-source">
            Visual source: {event.imageSource}
          </p>
        )}
      </section>

      {relatedQuery.data && (
        <section aria-labelledby="related-events-title" className="event-details__related">
          <p className="event-details__eyebrow">YOU MAY ALSO LIKE</p>
          <h2 id="related-events-title">Related events</h2>
          <div className="event-details__related-grid">
            {relatedQuery.data.events
              .filter((related) =>
                related.id !== event.id &&
                (related.category === event.category ||
                  related.city === event.city)
              )
              .slice(0, 3)
              .map((related) => (
                <Link key={related.id} to={`/events/${related.id}`}>
                  <EventCategoryIcon category={related.category} />
                  <span>
                    <strong>{related.title}</strong>
                    <small>{related.city || related.location}</small>
                  </span>
                </Link>
              ))}
          </div>
        </section>
      )}
    </div>
  )
}
