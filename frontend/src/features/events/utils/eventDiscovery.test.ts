import { describe, expect, it } from 'vitest'
import type { PublicEvent } from '../types/event'
import { filterAndSortEvents, type EventDiscoveryFilters } from './eventDiscovery'

const referenceTime = new Date('2035-09-10T12:00:00')
const filters: EventDiscoveryFilters = {
  query: '',
  date: 'any',
  customDate: '',
  location: '',
  minimumPrice: '',
  maximumPrice: '',
  sort: 'soonest',
}

const events: PublicEvent[] = [
  {
    id: 'later',
    title: 'Later Music Night',
    description: 'Live music at the north hall.',
    date: '2035-09-12T18:00:00.000Z',
    location: 'North Hall',
    ticketPrice: 40,
    totalSeats: 10,
    availableSeats: 8,
    status: 'upcoming',
    createdBy: 'admin',
    createdAt: '2035-01-02T00:00:00.000Z',
    updatedAt: '2035-01-02T00:00:00.000Z',
  },
  {
    id: 'soon',
    title: 'Contemporary Dance',
    description: 'An evening of new performance.',
    date: '2035-09-11T18:00:00.000Z',
    location: 'East Theatre',
    ticketPrice: 20,
    totalSeats: 10,
    availableSeats: 5,
    status: 'upcoming',
    createdBy: 'admin',
    createdAt: '2035-01-03T00:00:00.000Z',
    updatedAt: '2035-01-03T00:00:00.000Z',
  },
]

describe('filterAndSortEvents', () => {
  it('searches title, description, and venue and combines location and price filters', () => {
    const result = filterAndSortEvents(
      events,
      {
        ...filters,
        query: 'performance',
        location: 'east',
        minimumPrice: '15',
        maximumPrice: '25',
      },
      referenceTime,
    )

    expect(result.map((event) => event.id)).toEqual(['soon'])
  })

  it('sorts by newest and price without mutating the API result array', () => {
    const originalOrder = events.map((event) => event.id)
    const newest = filterAndSortEvents(
      events,
      { ...filters, sort: 'newest' },
      referenceTime,
    )
    const highestPrice = filterAndSortEvents(
      events,
      { ...filters, sort: 'price-high-low' },
      referenceTime,
    )

    expect(newest.map((event) => event.id)).toEqual(['soon', 'later'])
    expect(highestPrice.map((event) => event.id)).toEqual(['later', 'soon'])
    expect(events.map((event) => event.id)).toEqual(originalOrder)
  })

  it('matches date presets against local calendar dates', () => {
    const todayEvent = { ...events[0], date: '2035-09-10T18:00:00.000Z' }
    const tomorrowEvent = { ...events[1], date: '2035-09-11T18:00:00.000Z' }

    expect(
      filterAndSortEvents(
        [todayEvent, tomorrowEvent],
        { ...filters, date: 'today' },
        referenceTime,
      ).map((event) => event.id),
    ).toEqual([todayEvent.id])
    expect(
      filterAndSortEvents(
        [todayEvent, tomorrowEvent],
        { ...filters, date: 'tomorrow' },
        referenceTime,
      ).map((event) => event.id),
    ).toEqual([tomorrowEvent.id])
  })
})
