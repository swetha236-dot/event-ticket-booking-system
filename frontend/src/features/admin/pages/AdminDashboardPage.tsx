import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { getApiErrorMessage } from '../../../lib/apiErrors'
import { fetchUpcomingEvents } from '../../events/services/eventApi'
import './AdminDashboardPage.css'

const eventDateFormatter = new Intl.DateTimeFormat(undefined, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

const eventTimeFormatter = new Intl.DateTimeFormat(undefined, {
  hour: 'numeric',
  minute: '2-digit',
})

export function AdminDashboardPage() {
  const {
    data,
    error,
    isError,
    isPending,
    refetch,
  } = useQuery({
    queryKey: ['events', 'upcoming', 1],
    queryFn: () => fetchUpcomingEvents(1),
    retry: false,
  })

  const upcomingEvents = data?.events.slice(0, 3) ?? []

  return (
    <section
      aria-labelledby="admin-dashboard-title"
      className="admin-dashboard"
    >
      <header className="admin-dashboard__intro">
        <p className="admin-dashboard__eyebrow">ADMINISTRATION</p>
        <h1 id="admin-dashboard-title">Dashboard</h1>
        <p>
          A clear view of upcoming events and the management tools available to
          your account.
        </p>
      </header>

      <section
        aria-label="Platform overview"
        className="admin-dashboard__overview"
      >
        <article
          aria-busy={isPending}
          className="admin-dashboard-metric admin-dashboard-metric--events"
        >
          <span aria-hidden="true" className="admin-dashboard-metric__icon">
            ◷
          </span>
          <div>
            <p className="admin-dashboard-metric__label">Upcoming events</p>
            {data ? (
              <p className="admin-dashboard-metric__value">
                {data.pagination.total}
              </p>
            ) : (
              <p
                aria-label={isPending ? 'Loading count' : 'Count unavailable'}
                className="admin-dashboard-metric__value admin-dashboard-metric__value--placeholder"
              >
                {isPending ? '…' : '—'}
              </p>
            )}
            <p className="admin-dashboard-metric__detail">
              {data
                ? 'From the public upcoming-events listing'
                : isError
                  ? 'Could not load the event count'
                  : 'Loading the current event count'}
            </p>
          </div>
        </article>

        <article className="admin-dashboard-metric admin-dashboard-metric--unavailable">
          <span aria-hidden="true" className="admin-dashboard-metric__icon">
            <svg fill="none" viewBox="0 0 24 24">
              <path
                d="M4.75 6.75A1.75 1.75 0 0 1 6.5 5h11a1.75 1.75 0 0 1 1.75 1.75v10.5A1.75 1.75 0 0 1 17.5 19h-11a1.75 1.75 0 0 1-1.75-1.75V6.75Z"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <path
                d="M8 9h8m-8 3h8m-8 3h4"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.6"
              />
            </svg>
          </span>
          <div>
            <p className="admin-dashboard-metric__label">Booking statistics</p>
            <p className="admin-dashboard-metric__unavailable">
              Not available
            </p>
            <p className="admin-dashboard-metric__detail">
              The backend does not provide an administrator-wide bookings
              endpoint.
            </p>
          </div>
        </article>
      </section>

      {isError && (
        <div className="admin-dashboard-state admin-dashboard-state--error" role="alert">
          <span aria-hidden="true" className="admin-dashboard-state__symbol">
            !
          </span>
          <div>
            <h2>Upcoming events couldn’t be loaded</h2>
            <p>
              {getApiErrorMessage(
                error,
                'The event service could not be reached. Please try again.',
              )}
            </p>
          </div>
          <button
            className="admin-dashboard-state__retry"
            onClick={() => void refetch()}
            type="button"
          >
            Try again
          </button>
        </div>
      )}

      <section
        aria-labelledby="admin-upcoming-events-title"
        className="admin-dashboard-upcoming"
      >
        <div className="admin-dashboard-upcoming__heading">
          <div>
            <p className="admin-dashboard__eyebrow">LIVE FROM EVENTS API</p>
            <h2 id="admin-upcoming-events-title">Coming up</h2>
          </div>
          {data && (
            <p className="admin-dashboard-upcoming__count">
              {data.pagination.total} upcoming{' '}
              {data.pagination.total === 1 ? 'event' : 'events'}
            </p>
          )}
        </div>

        {isPending && (
          <div
            aria-live="polite"
            className="admin-dashboard-state admin-dashboard-state--loading"
            role="status"
          >
            <span aria-hidden="true" className="admin-dashboard-state__spinner" />
            <p>Loading upcoming events…</p>
          </div>
        )}

        {!isPending && !isError && data && upcomingEvents.length === 0 && (
          <div className="admin-dashboard-state admin-dashboard-state--empty">
            <span aria-hidden="true" className="admin-dashboard-state__symbol">
              ◷
            </span>
            <h3>No upcoming events</h3>
            <p>
              The events API currently has no upcoming events to show. This
              state will update when events are available.
            </p>
          </div>
        )}

        {!isPending && !isError && upcomingEvents.length > 0 && (
          <div className="admin-dashboard-event-list">
            {upcomingEvents.map((event) => {
              const eventDate = new Date(event.date)

              return (
                <article className="admin-dashboard-event" key={event.id}>
                  <div className="admin-dashboard-event__date">
                    <time dateTime={event.date}>
                      {eventDateFormatter.format(eventDate)}
                    </time>
                    <time dateTime={event.date}>
                      {eventTimeFormatter.format(eventDate)}
                    </time>
                  </div>
                  <div className="admin-dashboard-event__details">
                    <h3>{event.title}</h3>
                    <p>{event.location}</p>
                  </div>
                  <div className="admin-dashboard-event__availability">
                    <span>Available seats</span>
                    <strong>{event.availableSeats}</strong>
                  </div>
                  <Link
                    className="admin-dashboard-event__link"
                    to={`/events/${event.id}`}
                  >
                    View details
                    <span aria-hidden="true">→</span>
                  </Link>
                </article>
              )
            })}
            {data.pagination.total > upcomingEvents.length && (
              <p className="admin-dashboard-event-list__note">
                Showing {upcomingEvents.length} of {data.pagination.total}{' '}
                upcoming events.
              </p>
            )}
          </div>
        )}
      </section>
    </section>
  )
}
