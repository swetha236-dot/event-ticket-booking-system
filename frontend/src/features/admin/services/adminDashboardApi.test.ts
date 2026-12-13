import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchUpcomingEvents } from '../../events/services/eventApi'
import type { UpcomingEventsPage } from '../../events/types/event'
import {
  fetchAdminDashboardEvents,
  parseDashboardEvents,
} from './adminDashboardApi'

vi.mock('../../events/services/eventApi', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('../../events/services/eventApi')>()
  return {
    ...actual,
    fetchUpcomingEvents: vi.fn(),
  }
})

const upcomingEvents: UpcomingEventsPage = {
  events: [
    {
      id: '67a1b2c3d4e5f60718293a4b',
      title: 'Tech Summit',
      description: 'A real event preview.',
      date: '2035-09-10T18:30:00.000Z',
      location: 'North Hall',
      ticketPrice: 499,
      totalSeats: 200,
      availableSeats: 74,
      status: 'upcoming',
      createdBy: '67a1b2c3d4e5f60718293a00',
      createdAt: '2035-01-01T10:00:00.000Z',
      updatedAt: '2035-01-01T10:00:00.000Z',
    },
  ],
  pagination: { page: 1, limit: 9, total: 1, totalPages: 1 },
}

afterEach(() => {
  vi.clearAllMocks()
})

describe('fetchAdminDashboardEvents', () => {
  it('uses the existing upcoming events service and returns its real data', async () => {
    vi.mocked(fetchUpcomingEvents).mockResolvedValue(upcomingEvents)

    await expect(fetchAdminDashboardEvents()).resolves.toEqual(upcomingEvents)
    expect(fetchUpcomingEvents).toHaveBeenCalledWith(1)
  })

  it('rejects malformed service data instead of treating it as dashboard data', () => {
    expect(() => parseDashboardEvents({ events: null, pagination: {} })).toThrow(
      'The event service returned an invalid response.',
    )
  })
})
