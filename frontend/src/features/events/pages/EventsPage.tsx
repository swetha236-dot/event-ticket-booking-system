import { useState, type FormEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { EventCard } from '../components/EventCard'
import { fetchUpcomingEvents } from '../services/eventApi'
import { getApiErrorMessage } from '../../../lib/apiErrors'
import './EventsPage.css'

export function EventsPage() {
  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const {
    data,
    error,
    isError,
    isFetching,
    isPending,
    refetch,
  } = useQuery({
    queryKey: ['events', 'upcoming', page],
    queryFn: () => fetchUpcomingEvents(page),
  })

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSearchTerm(searchInput.trim())
  }

  const normalizedSearch = searchTerm.toLocaleLowerCase()
  const filteredEvents =
    data?.events.filter((event) =>
      [event.title, event.description, event.location].some((value) =>
        value.toLocaleLowerCase().includes(normalizedSearch),
      ),
    ) ?? []

  return (
    <section aria-labelledby="events-title" className="events-page">
      <header className="events-page__intro">
        <p className="events-page__eyebrow">FIND YOUR NEXT EXPERIENCE</p>
        <h1 id="events-title">Upcoming Events</h1>
        <p className="events-page__description">
          Discover what’s happening and find an event worth looking forward to.
        </p>
      </header>

      <form className="events-search" onSubmit={handleSearch} role="search">
        <label className="events-search__field">
          <span className="sr-only">Search events on this page</span>
          <svg aria-hidden="true" fill="none" viewBox="0 0 20 20">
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
          <input
            aria-describedby="events-search-hint"
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search events, venues, or descriptions"
            type="search"
            value={searchInput}
          />
        </label>
        <button className="events-search__submit" type="submit">
          Search
        </button>
      </form>
      <p className="events-search__hint" id="events-search-hint">
        Search matches events on this page only.
      </p>

      <section aria-labelledby="events-results-title" className="events-results">
        <div className="events-results__heading">
          <div>
            <h2 id="events-results-title">Explore events</h2>
            <p>
              {data
                ? `${data.pagination.total} upcoming ${data.pagination.total === 1 ? 'event' : 'events'}`
                : 'Browse upcoming experiences'}
            </p>
          </div>
          {data && data.pagination.totalPages > 1 && (
            <div
              aria-label="Event page controls"
              className="events-pagination"
              role="group"
            >
              <button
                aria-label="Previous events page"
                className="events-pagination__arrow"
                disabled={page <= 1 || isFetching}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                type="button"
              >
                <span aria-hidden="true">←</span>
                <span className="sr-only">Previous</span>
              </button>
              <span aria-live="polite" className="events-pagination__count">
                Page {data.pagination.page} of {data.pagination.totalPages}
              </span>
              <button
                aria-label="Next events page"
                className="events-pagination__arrow"
                disabled={
                  page >= data.pagination.totalPages || isFetching
                }
                onClick={() =>
                  setPage((current) =>
                    Math.min(data.pagination.totalPages, current + 1),
                  )
                }
                type="button"
              >
                <span aria-hidden="true">→</span>
                <span className="sr-only">Next</span>
              </button>
            </div>
          )}
        </div>

        {isPending && (
          <div aria-live="polite" className="events-state" role="status">
            <span aria-hidden="true" className="events-state__spinner" />
            <p>Loading upcoming events…</p>
          </div>
        )}

        {isError && (
          <div className="events-state events-state--error" role="alert">
            <span aria-hidden="true" className="events-state__symbol">
              !
            </span>
            <h3>Events couldn’t be loaded</h3>
            <p>
              {getApiErrorMessage(
                error,
                'Something went wrong while loading events. Please try again.',
              )}
            </p>
            <button
              className="events-state__retry"
              onClick={() => void refetch()}
              type="button"
            >
              Try again
            </button>
          </div>
        )}

        {!isPending && !isError && data?.events.length === 0 && (
          <div className="events-state">
            <span aria-hidden="true" className="events-state__symbol">
              ◷
            </span>
            <h3>No upcoming events yet</h3>
            <p>Check back soon to see what’s coming up.</p>
          </div>
        )}

        {!isPending && !isError && data && data.events.length > 0 && (
          filteredEvents.length > 0 ? (
            <div aria-live="polite" className="events-grid">
              {filteredEvents.map((event) => (
                <EventCard event={event} key={event.id} />
              ))}
            </div>
          ) : (
            <div className="events-state">
              <span aria-hidden="true" className="events-state__symbol">
                ⌕
              </span>
              <h3>No matching events on this page</h3>
              <p>
                Try another search, or move to a different results page.
              </p>
            </div>
          )
        )}

        {data && (
          <nav aria-label="Event pages" className="events-pagination events-pagination--bottom">
            <button
              aria-label="Previous events page"
              className="events-pagination__button"
              disabled={page <= 1 || isFetching}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              type="button"
            >
              Previous
            </button>
            <span aria-live="polite" className="events-pagination__count">
              Page {data.pagination.page} of {data.pagination.totalPages}
            </span>
            <button
              aria-label="Next events page"
              className="events-pagination__button"
              disabled={
                page >= data.pagination.totalPages || isFetching
              }
              onClick={() =>
                setPage((current) =>
                  Math.min(data.pagination.totalPages, current + 1),
                )
              }
              type="button"
            >
              Next
            </button>
          </nav>
        )}
      </section>
    </section>
  )
}
