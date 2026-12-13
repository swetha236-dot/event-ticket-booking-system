import { useContext, useState, type FormEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router-dom'
import { EventCard } from '../components/EventCard'
import { FavoritesContext } from '../context/FavoritesContext'
import { fetchUpcomingEvents } from '../services/eventApi'
import {
  filterAndSortEvents,
  type EventDateFilter,
  type EventDiscoveryFilters,
  type EventSort,
} from '../utils/eventDiscovery'
import { getApiErrorMessage } from '../../../lib/apiErrors'
import './EventsPage.css'

const initialFilters = (
  query: string,
): EventDiscoveryFilters => ({
  query,
  date: 'any',
  customDate: '',
  location: '',
  minimumPrice: '',
  maximumPrice: '',
  sort: 'soonest',
  category: '',
  city: '',
})

export function EventsPage() {
  const [page, setPage] = useState(1)
  const [searchParams, setSearchParams] = useSearchParams()
  const { favoriteIds } = useContext(FavoritesContext)
  const savedOnly = searchParams.get('saved') === '1'
  const initialSearch = searchParams.get('q') ?? ''
  const [searchInput, setSearchInput] = useState(initialSearch)
  const [filters, setFilters] = useState(() => initialFilters(initialSearch))
  const [view, setView] = useState<'grid' | 'list'>('grid')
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
    const query = searchInput.trim()
    setFilters((current) => ({ ...current, query }))
    setSearchParams({
      ...(query ? { q: query } : {}),
      ...(savedOnly ? { saved: '1' } : {}),
    })
  }

  const filteredEvents = data
    ? filterAndSortEvents(data.events, filters).filter(
        (event) => !savedOnly || favoriteIds.includes(event.id),
      )
    : []
  const activeFilters = [
    ...(filters.query ? [{ key: 'query' as const, label: `Search: ${filters.query}` }] : []),
    ...(filters.date !== 'any'
      ? [{
          key: 'date' as const,
          label: filters.date === 'custom' && filters.customDate
            ? `Date: ${filters.customDate}`
            : `Date: ${filters.date.replaceAll('-', ' ')}`,
        }]
      : []),
    ...(filters.location ? [{ key: 'location' as const, label: `Location: ${filters.location}` }] : []),
    ...(filters.category ? [{ key: 'category' as const, label: `Category: ${filters.category}` }] : []),
    ...(filters.city ? [{ key: 'city' as const, label: `City: ${filters.city}` }] : []),
    ...(filters.minimumPrice ? [{ key: 'minimumPrice' as const, label: `From ${filters.minimumPrice}` }] : []),
    ...(filters.maximumPrice ? [{ key: 'maximumPrice' as const, label: `Up to ${filters.maximumPrice}` }] : []),
    ...(savedOnly ? [{ key: 'saved' as const, label: 'Saved events' }] : []),
  ]

  const clearFilters = () => {
    setSearchInput('')
    setFilters(initialFilters(''))
    setSearchParams({})
  }

  const removeFilter = (key: 'query' | 'date' | 'location' | 'category' | 'city' | 'minimumPrice' | 'maximumPrice' | 'saved') => {
    setFilters((current) => ({
      ...current,
      [key]: key === 'date' ? 'any' : '',
      ...(key === 'date' ? { customDate: '' } : {}),
    }))
    if (key === 'query' || key === 'saved') {
      if (key === 'query') {
        setSearchInput('')
      }

      setSearchParams({
        ...(key === 'query' && savedOnly ? { saved: '1' } : {}),
        ...(key === 'saved' && filters.query ? { q: filters.query } : {}),
      })
    }
  }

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
        Search and filters apply to the currently loaded results page. Use the
        page controls to explore more events.
      </p>

      {data && data.events.length > 0 && (
        <section aria-label="Event discovery highlights" className="events-discovery">
          <article>
            <p>FEATURED</p>
            <h2>Editor’s picks</h2>
            <div>
              {data.events.filter((event) => event.featured).slice(0, 3).map((event) => (
                <Link key={event.id} to={`/events/${event.id}`}>
                  <span>{event.category}</span>
                  <strong>{event.title}</strong>
                  <small>{event.city || event.location}</small>
                </Link>
              ))}
            </div>
          </article>
          <article>
            <p>TRENDING</p>
            <h2>Popular around India</h2>
            <div>
              {[...data.events]
                .sort((left, right) => (right.bookingCount ?? 0) - (left.bookingCount ?? 0))
                .slice(0, 3)
                .map((event) => (
                  <Link key={event.id} to={`/events/${event.id}`}>
                    <span>{event.category}</span>
                    <strong>{event.title}</strong>
                    <small>{event.availableSeats} seats available</small>
                  </Link>
                ))}
            </div>
          </article>
        </section>
      )}

      <section aria-labelledby="events-results-title" className="events-results">
        <div className="events-results__heading">
          <div>
            <h2 id="events-results-title">Explore events</h2>
            <p>
              {data
                ? `${filteredEvents.length} shown on this page · ${data.pagination.total} upcoming in total`
                : 'Browse upcoming experiences'}
            </p>
          </div>
          <div className="events-view-tools">
            <label>
              <span className="sr-only">Sort events</span>
              <select
                aria-label="Sort events"
                onChange={(event) =>
                  setFilters((current) => ({
                    ...current,
                    sort: event.target.value as EventSort,
                  }))
                }
                value={filters.sort}
              >
                <option value="soonest">Soonest</option>
                <option value="newest">Recently added</option>
                <option value="price-low-high">Price: low to high</option>
                <option value="price-high-low">Price: high to low</option>
                <option value="popularity">Popularity</option>
              </select>
            </label>
            <div aria-label="Event display mode" className="events-view-toggle" role="group">
              <button
                aria-pressed={view === 'grid'}
                onClick={() => setView('grid')}
                type="button"
              >
                Grid
              </button>
              <button
                aria-pressed={view === 'list'}
                onClick={() => setView('list')}
                type="button"
              >
                List
              </button>
            </div>
            <Link className="events-map-link" to="/events/map">
              Explore locations
            </Link>
            <Link className="events-map-link" to="/events/calendar">
              Event calendar
            </Link>
          </div>
        </div>

        <section aria-label="Filter events" className="events-filters">
          <label className="events-filters__saved">
            <span>Saved events</span>
            <input
              checked={savedOnly}
              onChange={(event) =>
                setSearchParams({
                  ...(filters.query ? { q: filters.query } : {}),
                  ...(event.target.checked ? { saved: '1' } : {}),
                })
              }
              type="checkbox"
            />
          </label>
          <label>
            <span>Date</span>
            <select
              aria-label="Filter by date"
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  date: event.target.value as EventDateFilter,
                }))
              }
              value={filters.date}
            >
              <option value="any">Any date</option>
              <option value="today">Today</option>
              <option value="tomorrow">Tomorrow</option>
              <option value="this-weekend">This weekend</option>
              <option value="this-week">This week</option>
              <option value="this-month">This month</option>
              <option value="custom">Choose a date</option>
            </select>
          </label>
          {filters.date === 'custom' && (
            <label>
              <span>Choose date</span>
              <input
                aria-label="Choose a date"
                onChange={(event) =>
                  setFilters((current) => ({
                    ...current,
                    customDate: event.target.value,
                  }))
                }
                type="date"
                value={filters.customDate}
              />
            </label>
          )}
          <label>
            <span>Location</span>
            <input
              aria-label="Filter by location"
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  location: event.target.value,
                }))
              }
              placeholder="Any venue"
              type="search"
              value={filters.location}
            />
          </label>
          <label>
            <span>Category</span>
            <select
              aria-label="Filter by category"
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  category: event.target.value,
                }))
              }
              value={filters.category ?? ''}
            >
              <option value="">All categories</option>
              {['music','festivals','technology','workshops','sports','art','food','business','education','comedy','travel','community'].map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </label>
          <label>
            <span>City</span>
            <input
              aria-label="Filter by city"
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  city: event.target.value,
                }))
              }
              placeholder="Any Indian city"
              type="search"
              value={filters.city ?? ''}
            />
          </label>
          <label>
            <span>Min price</span>
            <input
              aria-label="Minimum ticket price"
              min="0"
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  minimumPrice: event.target.value,
                }))
              }
              placeholder="No minimum"
              type="number"
              value={filters.minimumPrice}
            />
          </label>
          <label>
            <span>Max price</span>
            <input
              aria-label="Maximum ticket price"
              min="0"
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  maximumPrice: event.target.value,
                }))
              }
              placeholder="No maximum"
              type="number"
              value={filters.maximumPrice}
            />
          </label>
        </section>

        {activeFilters.length > 0 && (
          <div aria-label="Active event filters" className="events-filter-chips">
            {activeFilters.map(({ key, label }) => (
              <button
                aria-label={`Remove filter ${label}`}
                key={key}
                onClick={() => removeFilter(key)}
                type="button"
              >
                {label} <span aria-hidden="true">×</span>
              </button>
            ))}
            <button className="events-filter-chips__clear" onClick={clearFilters} type="button">
              Clear all
            </button>
          </div>
        )}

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
            <div
              aria-live="polite"
              className={`events-grid${view === 'list' ? ' events-grid--list' : ''}`}
            >
              {filteredEvents.map((event) => (
                <EventCard event={event} key={event.id} />
              ))}
            </div>
          ) : (
            <div className="events-state">
              <span aria-hidden="true" className="events-state__symbol">
                ⌕
              </span>
              <h3>
                {savedOnly ? 'No saved events on this page' : 'No matching events on this page'}
              </h3>
              <p>
                {savedOnly
                  ? 'Saved events and filters apply to this page of the live event list.'
                  : 'Try another search, or move to a different results page.'}
              </p>
            </div>
          )
        )}

        {data && data.pagination.totalPages > 0 && (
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
