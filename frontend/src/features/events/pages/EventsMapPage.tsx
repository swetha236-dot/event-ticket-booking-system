import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { fetchUpcomingEvents } from '../services/eventApi'
import { getApiErrorMessage } from '../../../lib/apiErrors'
import './EventsMapPage.css'

export function EventsMapPage() {
  const [locationQuery, setLocationQuery] = useState('')
  const { data, error, isError, isPending, refetch } = useQuery({
    queryKey: ['events', 'upcoming', 1],
    queryFn: () => fetchUpcomingEvents(1),
  })

  const matchingEvents = useMemo(() => {
    const query = locationQuery.trim().toLocaleLowerCase()
    return (data?.events ?? []).filter((event) =>
      event.location.toLocaleLowerCase().includes(query),
    )
  }, [data?.events, locationQuery])
  const locations = useMemo(
    () => [...new Set(matchingEvents.map((event) => event.location))],
    [matchingEvents],
  )

  return (
    <section aria-labelledby="events-map-title" className="events-map-page">
      <header className="events-map-page__header">
        <p className="events-map-page__eyebrow">FIND A PLACE TO GO</p>
        <h1 id="events-map-title">Explore event locations</h1>
        <p>
          Search venue names and locations from the current upcoming-events
          page.
        </p>
      </header>

      <div className="events-map-layout">
        <div className="events-map-unavailable" role="note">
          <span aria-hidden="true">⌖</span>
          <h2>Map view is not available yet</h2>
          <p>
            Event data includes venue text but no geographic coordinates. We
            won’t guess locations or show fabricated map markers.
          </p>
        </div>

        <div className="events-location-browser">
          <label htmlFor="event-location-search">Search event locations</label>
          <input
            id="event-location-search"
            onChange={(event) => setLocationQuery(event.target.value)}
            placeholder="Search a venue or city"
            type="search"
            value={locationQuery}
          />

          {isPending && (
            <p aria-live="polite" className="events-location-browser__state" role="status">
              Loading locations…
            </p>
          )}
          {isError && (
            <div className="events-location-browser__state" role="alert">
              <p>{getApiErrorMessage(error, 'Locations could not be loaded.')}</p>
              <button onClick={() => void refetch()} type="button">Try again</button>
            </div>
          )}
          {!isPending && !isError && locations.length === 0 && (
            <p className="events-location-browser__state">
              No matching locations on this page.
            </p>
          )}
          {!isPending && !isError && locations.length > 0 && (
            <ul className="events-location-browser__list">
              {locations.map((location) => (
                <li key={location}>
                  <h3>{location}</h3>
                  {matchingEvents
                    .filter((event) => event.location === location)
                    .map((event) => (
                      <Link key={event.id} to={`/events/${event.id}`}>
                        <span>{event.title}</span>
                        <span aria-hidden="true">→</span>
                      </Link>
                    ))}
                </li>
              ))}
            </ul>
          )}
          <p className="events-location-browser__note">
            Showing venues from page 1 of {data?.pagination.totalPages ?? 0}.
            <Link to="/events">Browse all events</Link>
          </p>
        </div>
      </div>
    </section>
  )
}
