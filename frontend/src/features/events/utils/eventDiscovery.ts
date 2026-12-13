import type { PublicEvent } from '../types/event'

export type EventDateFilter =
  | 'any'
  | 'today'
  | 'tomorrow'
  | 'this-weekend'
  | 'this-week'
  | 'this-month'
  | 'custom'

export type EventSort =
  | 'soonest'
  | 'newest'
  | 'price-low-high'
  | 'price-high-low'

export interface EventDiscoveryFilters {
  query: string
  date: EventDateFilter
  customDate: string
  location: string
  minimumPrice: string
  maximumPrice: string
  sort: EventSort
}

const startOfDay = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate())

function isSameDay(left: Date, right: Date): boolean {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  )
}

function isInDateFilter(
  eventDate: Date,
  filter: EventDateFilter,
  customDate: string,
  now: Date,
): boolean {
  if (filter === 'any') {
    return true
  }

  if (filter === 'today') {
    return isSameDay(eventDate, now)
  }

  if (filter === 'tomorrow') {
    const tomorrow = startOfDay(now)
    tomorrow.setDate(tomorrow.getDate() + 1)
    return isSameDay(eventDate, tomorrow)
  }

  if (filter === 'custom') {
    return customDate
      ? isSameDay(eventDate, new Date(`${customDate}T00:00:00`))
      : true
  }

  if (filter === 'this-month') {
    return (
      eventDate.getFullYear() === now.getFullYear() &&
      eventDate.getMonth() === now.getMonth()
    )
  }

  const monday = startOfDay(now)
  const daysSinceMonday = (monday.getDay() + 6) % 7
  monday.setDate(monday.getDate() - daysSinceMonday)
  const endOfWeek = new Date(monday)
  endOfWeek.setDate(monday.getDate() + 6)
  endOfWeek.setHours(23, 59, 59, 999)

  if (filter === 'this-week') {
    return eventDate >= monday && eventDate <= endOfWeek
  }

  const saturday = new Date(monday)
  saturday.setDate(monday.getDate() + 5)
  const sunday = new Date(saturday)
  sunday.setDate(saturday.getDate() + 1)
  sunday.setHours(23, 59, 59, 999)

  return eventDate >= saturday && eventDate <= sunday
}

export function filterAndSortEvents(
  events: PublicEvent[],
  filters: EventDiscoveryFilters,
  now = new Date(),
): PublicEvent[] {
  const query = filters.query.trim().toLocaleLowerCase()
  const location = filters.location.trim().toLocaleLowerCase()
  const minimumPrice = filters.minimumPrice === '' ? null : Number(filters.minimumPrice)
  const maximumPrice = filters.maximumPrice === '' ? null : Number(filters.maximumPrice)

  return events
    .filter((event) => {
      const eventDate = new Date(event.date)
      const textMatches =
        !query ||
        [event.title, event.description, event.location].some((value) =>
          value.toLocaleLowerCase().includes(query),
        )
      const locationMatches =
        !location || event.location.toLocaleLowerCase().includes(location)
      const minimumMatches =
        minimumPrice === null || event.ticketPrice >= minimumPrice
      const maximumMatches =
        maximumPrice === null || event.ticketPrice <= maximumPrice

      return (
        textMatches &&
        locationMatches &&
        minimumMatches &&
        maximumMatches &&
        isInDateFilter(eventDate, filters.date, filters.customDate, now)
      )
    })
    .sort((left, right) => {
      if (filters.sort === 'newest') {
        return Date.parse(right.createdAt) - Date.parse(left.createdAt)
      }
      if (filters.sort === 'price-low-high') {
        return left.ticketPrice - right.ticketPrice
      }
      if (filters.sort === 'price-high-low') {
        return right.ticketPrice - left.ticketPrice
      }
      return Date.parse(left.date) - Date.parse(right.date)
    })
}
