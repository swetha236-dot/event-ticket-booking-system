import { Link } from 'react-router-dom'
import { Badge } from '../../../components/ui/Badge'
import { Card } from '../../../components/ui/Card'
import type { PublicEvent } from '../types/event'
import './EventCard.css'

interface EventCardProps {
  event: PublicEvent
}

const eventDateFormatter = new Intl.DateTimeFormat(undefined, {
  day: 'numeric',
  month: 'short',
  weekday: 'short',
  year: 'numeric',
})

const eventTimeFormatter = new Intl.DateTimeFormat(undefined, {
  hour: 'numeric',
  minute: '2-digit',
})

function CalendarIcon() {
  return (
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
  )
}

function LocationIcon() {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
      <path
        d="M19 10.25c0 5-7 10-7 10s-7-5-7-10a7 7 0 1 1 14 0Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
      <circle cx="12" cy="10" r="2.25" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}

function SeatsIcon() {
  return (
    <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
      <path
        d="M5 11V7.25A2.25 2.25 0 0 1 7.25 5h9.5A2.25 2.25 0 0 1 19 7.25V11m-16 0h18v6H3v-6Zm2 6v2m14-2v2"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
    </svg>
  )
}

function EventVisual() {
  return (
    <div aria-hidden="true" className="event-card__visual">
      <span className="event-card__visual-label">EVENTBOOK</span>
      <span className="event-card__visual-orbit event-card__visual-orbit--one" />
      <span className="event-card__visual-orbit event-card__visual-orbit--two" />
      <svg className="event-card__ticket" fill="none" viewBox="0 0 72 72">
        <path
          d="M15 25.5A6.5 6.5 0 0 0 21.5 19h29a6.5 6.5 0 0 0 0 13v8a6.5 6.5 0 0 0 0 13h-29A6.5 6.5 0 0 0 15 46.5v-8a6.5 6.5 0 0 0 0-13Z"
          fill="currentColor"
          fillOpacity=".13"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path
          d="M36 25v4m0 5v4m0 5v4"
          stroke="currentColor"
          strokeDasharray="1 1"
          strokeLinecap="round"
          strokeWidth="2"
        />
      </svg>
    </div>
  )
}

export function EventCard({ event }: EventCardProps) {
  const date = new Date(event.date)

  return (
    <Card className="event-card">
      <EventVisual />
      <div className="event-card__body">
        <div className="event-card__heading">
          <h2 className="event-card__title" id={`event-title-${event.id}`}>
            {event.title}
          </h2>
          <Badge tone="neutral">Upcoming</Badge>
        </div>
        <p className="event-card__description">{event.description}</p>

        <dl className="event-card__details">
          <div className="event-card__detail">
            <dt>
              <CalendarIcon />
              <span className="sr-only">Date and time</span>
            </dt>
            <dd>
              <time dateTime={event.date}>{eventDateFormatter.format(date)}</time>
              <time
                className="event-card__detail-secondary"
                dateTime={event.date}
              >
                {eventTimeFormatter.format(date)}
              </time>
            </dd>
          </div>
          <div className="event-card__detail">
            <dt>
              <LocationIcon />
              <span className="sr-only">Location</span>
            </dt>
            <dd>{event.location}</dd>
          </div>
          <div className="event-card__detail event-card__detail--seats">
            <dt>
              <SeatsIcon />
              <span className="sr-only">Available seats</span>
            </dt>
            <dd>
              <span>{event.availableSeats} of {event.totalSeats} seats</span>
            </dd>
          </div>
        </dl>

        <Link
          aria-label={`View details for ${event.title}`}
          className="button button--primary event-card__action"
          to={`/events/${event.id}`}
        >
          View details
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </Card>
  )
}
