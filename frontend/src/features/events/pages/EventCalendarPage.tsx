import { useMemo, useState, type CSSProperties } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { fetchUpcomingEvents } from '../services/eventApi'
import { EventCategoryIcon } from '../components/EventCategoryIcon'
import type { EventCategory, PublicEvent } from '../types/event'
import './EventCalendarPage.css'

type CalendarView = 'month' | 'week' | 'list'

const categoryColors: Record<EventCategory, string> = {
  music: '#ec4899',
  festivals: '#f59e0b',
  technology: '#22d3ee',
  workshops: '#8b5cf6',
  sports: '#84cc16',
  art: '#e879f9',
  food: '#fb923c',
  business: '#38bdf8',
  education: '#60a5fa',
  comedy: '#f87171',
  travel: '#14b8a6',
  community: '#a78bfa',
}

const istDateKey = (value: string | Date): string =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(value))

const startOfWeek = (date: Date): Date => {
  const copy = new Date(date)
  const day = copy.getDay()
  copy.setDate(copy.getDate() - day)
  copy.setHours(0, 0, 0, 0)
  return copy
}

function eventOnDate(event: PublicEvent, date: Date): boolean {
  const start = new Date(event.startDate ?? event.date)
  const end = new Date(event.endDate ?? start)
  const dateKey = istDateKey(date)
  const startKey = istDateKey(start)
  const endKey = istDateKey(end)
  return dateKey >= startKey && dateKey <= endKey
}

export function EventCalendarPage() {
  const [view, setView] = useState<CalendarView>('month')
  const [anchor, setAnchor] = useState(() => new Date())
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['events', 'calendar', 1],
    queryFn: () => fetchUpcomingEvents(1),
  })
  const events = data?.events ?? []

  const monthDays = useMemo(() => {
    const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1)
    const gridStart = startOfWeek(first)
    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(gridStart)
      date.setDate(gridStart.getDate() + index)
      return date
    })
  }, [anchor])

  const weekDays = useMemo(() => {
    const start = startOfWeek(anchor)
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(start)
      date.setDate(start.getDate() + index)
      return date
    })
  }, [anchor])

  const move = (direction: number) => {
    setAnchor((current) => {
      const next = new Date(current)
      if (view === 'week') {
        next.setDate(next.getDate() + direction * 7)
      } else {
        next.setMonth(next.getMonth() + direction)
      }
      return next
    })
  }

  const renderEventLink = (event: PublicEvent) => (
    <Link
      className="event-calendar__entry"
      key={event.id}
      style={{ '--event-color': categoryColors[event.category ?? 'community'] } as CSSProperties}
      to={`/events/${event.id}`}
    >
      <EventCategoryIcon category={event.category} />
      <span>{event.title}</span>
    </Link>
  )

  return (
    <section aria-labelledby="event-calendar-title" className="event-calendar">
      <header className="event-calendar__header">
        <div>
          <p className="event-calendar__eyebrow">ASIA/KOLKATA CALENDAR</p>
          <h1 id="event-calendar-title">Event calendar</h1>
        </div>
        <div className="event-calendar__toolbar">
          <button onClick={() => setAnchor(new Date())} type="button">Today</button>
          <button aria-label="Previous calendar period" onClick={() => move(-1)} type="button">←</button>
          <strong>
            {anchor.toLocaleDateString('en-IN', {
              month: 'long',
              year: 'numeric',
              timeZone: 'Asia/Kolkata',
            })}
          </strong>
          <button aria-label="Next calendar period" onClick={() => move(1)} type="button">→</button>
          <div aria-label="Calendar view" className="event-calendar__views" role="group">
            {(['month', 'week', 'list'] as const).map((option) => (
              <button
                aria-pressed={view === option}
                key={option}
                onClick={() => setView(option)}
                type="button"
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      </header>

      {isPending && <p className="event-calendar__state" role="status">Loading calendar events…</p>}
      {isError && (
        <div className="event-calendar__state event-calendar__state--error" role="alert">
          <p>Calendar events could not be loaded.</p>
          <button onClick={() => void refetch()} type="button">Try again</button>
        </div>
      )}

      {!isPending && !isError && view === 'month' && (
        <div className="event-calendar__month">
          <div className="event-calendar__weekdays" aria-hidden="true">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>
          <div className="event-calendar__grid">
            {monthDays.map((date) => {
              const dayEvents = events.filter((event) => eventOnDate(event, date))
              const outside = date.getMonth() !== anchor.getMonth()
              return (
                <div
                  className={`event-calendar__day${outside ? ' event-calendar__day--outside' : ''}`}
                  key={istDateKey(date)}
                >
                  <time dateTime={istDateKey(date)}>{date.getDate()}</time>
                  <div>{dayEvents.slice(0, 3).map(renderEventLink)}</div>
                  {dayEvents.length > 3 && <small>+{dayEvents.length - 3} more</small>}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {!isPending && !isError && view === 'week' && (
        <div className="event-calendar__week">
          {weekDays.map((date) => {
            const dayEvents = events.filter((event) => eventOnDate(event, date))
            return (
              <section className="event-calendar__week-day" key={istDateKey(date)}>
                <h2>
                  {date.toLocaleDateString('en-IN', {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                    timeZone: 'Asia/Kolkata',
                  })}
                </h2>
                {dayEvents.length === 0 ? (
                  <p>No events</p>
                ) : (
                  dayEvents.map(renderEventLink)
                )}
              </section>
            )
          })}
        </div>
      )}

      {!isPending && !isError && view === 'list' && (
        <div className="event-calendar__list">
          {events.length === 0 ? (
            <p className="event-calendar__state">No upcoming events are scheduled.</p>
          ) : (
            events.map((event) => (
              <Link key={event.id} to={`/events/${event.id}`}>
                <time dateTime={event.startDate ?? event.date}>
                  {new Date(event.startDate ?? event.date).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    timeZone: 'Asia/Kolkata',
                  })}
                </time>
                <EventCategoryIcon category={event.category} />
                <span>
                  <strong>{event.title}</strong>
                  <small>{event.city || event.location} · {event.category}</small>
                </span>
                <b aria-hidden="true">→</b>
              </Link>
            ))
          )}
        </div>
      )}
    </section>
  )
}
