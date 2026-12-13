import { useQuery } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { EventCard } from '../../events/components/EventCard'
import { fetchUpcomingEvents } from '../../events/services/eventApi'
import { getApiErrorMessage } from '../../../lib/apiErrors'
import './HomePage.css'

export function HomePage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const { data, error, isError, isPending, refetch } = useQuery({
    queryKey: ['events', 'upcoming', 1],
    queryFn: () => fetchUpcomingEvents(1),
  })

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const query = search.trim()
    navigate(query ? `/events?q=${encodeURIComponent(query)}` : '/events')
  }

  const events = data?.events ?? []
  const recentlyAdded = [...events]
    .sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt))
    .slice(0, 3)

  return (
    <div className="home-page">
      <section aria-labelledby="home-title" className="home-hero">
        <div className="home-hero__copy">
          <p className="home-eyebrow">EVENTS WORTH SHOWING UP FOR</p>
          <h1 id="home-title">Find your next moment.</h1>
          <p className="home-hero__description">
            Discover upcoming events, compare ticket availability, and make
            plans for something you’ll remember.
          </p>
          <form className="home-search" onSubmit={submitSearch} role="search">
            <label htmlFor="home-event-search">Search events and venues</label>
            <div className="home-search__controls">
              <span aria-hidden="true" className="home-search__icon">
                <svg fill="none" viewBox="0 0 20 20">
                  <circle
                    cx="8.75"
                    cy="8.75"
                    r="5.75"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <path
                    d="m13 13 4 4"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeWidth="1.6"
                  />
                </svg>
              </span>
              <input
                id="home-event-search"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Artist, event, or venue"
                type="search"
                value={search}
              />
              <button className="button button--primary" type="submit">
                Explore events
              </button>
            </div>
          </form>
          <div className="home-hero__links">
            <Link to="/events">Browse all events</Link>
            <Link to="/events/map">Explore event locations</Link>
          </div>
        </div>
        <div aria-hidden="true" className="home-hero__art">
          <span className="home-hero__orbit home-hero__orbit--one" />
          <span className="home-hero__orbit home-hero__orbit--two" />
          <svg fill="none" viewBox="0 0 240 200">
            <path
              d="M37 67a18 18 0 0 0 18-18h127a18 18 0 0 0 0 36v30a18 18 0 0 0 0 36H55a18 18 0 0 0-18-18v-30a18 18 0 0 0 0-36Z"
              fill="currentColor"
              fillOpacity=".14"
              stroke="currentColor"
              strokeWidth="3"
            />
            <path
              d="M121 61v13m0 14v13m0 14v13m0 14v13"
              stroke="currentColor"
              strokeDasharray="2 2"
              strokeLinecap="round"
              strokeWidth="3"
            />
            <circle cx="191" cy="48" r="13" fill="#22D3EE" />
            <circle cx="48" cy="153" r="9" fill="#8B5CF6" />
          </svg>
          <p>Make room for a great night out.</p>
        </div>
      </section>

      <section aria-labelledby="home-events-title" className="home-section">
        <div className="home-section__heading">
          <div>
            <p className="home-eyebrow">THE GOOD STUFF, COMING UP</p>
            <h2 id="home-events-title">Upcoming events</h2>
            <p>
              {data
                ? `${data.pagination.total} upcoming ${data.pagination.total === 1 ? 'event' : 'events'}`
                : 'Explore events from the live event service.'}
            </p>
          </div>
          <Link className="home-section__link" to="/events">
            View all events <span aria-hidden="true">→</span>
          </Link>
        </div>

        {isPending && (
          <div aria-live="polite" className="home-state" role="status">
            <span aria-hidden="true" className="home-state__spinner" />
            <p>Finding upcoming events…</p>
          </div>
        )}
        {isError && (
          <div className="home-state home-state--error" role="alert">
            <h3>Events are temporarily unavailable</h3>
            <p>
              {getApiErrorMessage(
                error,
                'We could not load upcoming events. Please try again.',
              )}
            </p>
            <button className="button button--secondary" onClick={() => void refetch()} type="button">
              Try again
            </button>
          </div>
        )}
        {!isPending && !isError && events.length === 0 && (
          <div className="home-state">
            <h3>Nothing on the calendar just yet</h3>
            <p>Check back soon for upcoming events.</p>
          </div>
        )}
        {!isPending && !isError && events.length > 0 && (
          <div className="home-events-grid">
            {events.slice(0, 3).map((event) => (
              <EventCard event={event} key={event.id} />
            ))}
          </div>
        )}
      </section>

      {!isPending && !isError && recentlyAdded.length > 0 && (
        <section aria-labelledby="home-recent-title" className="home-section home-section--recent">
          <div className="home-section__heading">
            <div>
              <p className="home-eyebrow">FRESH FROM THE EVENT LIST</p>
              <h2 id="home-recent-title">Recently added</h2>
              <p>Sorted by the creation time returned by the event service.</p>
            </div>
          </div>
          <div className="home-events-grid">
            {recentlyAdded.map((event) => (
              <EventCard event={event} key={event.id} />
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="home-how-title" className="home-how">
        <div>
          <p className="home-eyebrow">A SIMPLE WAY TO MAKE PLANS</p>
          <h2 id="home-how-title">From discovery to your next night out.</h2>
        </div>
        <ol className="home-how__steps">
          <li>
            <span>01</span>
            <div>
              <h3>Find an event</h3>
              <p>Explore the upcoming events published by organizers.</p>
            </div>
          </li>
          <li>
            <span>02</span>
            <div>
              <h3>Choose your tickets</h3>
              <p>Check availability and select a quantity that fits.</p>
            </div>
          </li>
          <li>
            <span>03</span>
            <div>
              <h3>Keep your booking close</h3>
              <p>Review your booking and eligible cancellation options.</p>
            </div>
          </li>
        </ol>
      </section>

      <section className="home-about">
        <div>
          <p className="home-eyebrow">GOOD PLANS START HERE</p>
          <h2>Make the ordinary calendar a little more interesting.</h2>
        </div>
        <Link className="button button--secondary" to="/about">
          About EventBook <span aria-hidden="true">→</span>
        </Link>
      </section>
    </div>
  )
}
