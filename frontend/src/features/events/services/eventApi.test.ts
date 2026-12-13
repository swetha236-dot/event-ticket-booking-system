import { AxiosHeaders, type AxiosResponse } from 'axios'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from '../../../lib/apiClient'
import {
  EVENTS_PAGE_SIZE,
  type EventDetailsEnvelope,
  type PublicEvent,
  type UpcomingEventsEnvelope,
} from '../types/event'
import { fetchEventById, fetchUpcomingEvents } from './eventApi'

vi.mock('../../../lib/apiClient', () => ({
  apiClient: {
    get: vi.fn(),
  },
}))

afterEach(() => {
  vi.clearAllMocks()
})

describe('fetchUpcomingEvents', () => {
  it('uses the existing paginated events endpoint and returns its data envelope', async () => {
    const data: UpcomingEventsEnvelope = {
      success: true,
      data: {
        events: [],
        pagination: {
          page: 2,
          limit: EVENTS_PAGE_SIZE,
          total: 14,
          totalPages: 2,
        },
      },
    }
    const apiResponse: AxiosResponse<UpcomingEventsEnvelope> = {
      config: { headers: new AxiosHeaders() },
      data,
      headers: new AxiosHeaders(),
      status: 200,
      statusText: 'OK',
    }
    vi.mocked(apiClient.get).mockResolvedValue(apiResponse)

    await expect(fetchUpcomingEvents(2)).resolves.toEqual(data.data)
    expect(apiClient.get).toHaveBeenCalledWith('/events', {
      params: {
        page: 2,
        limit: EVENTS_PAGE_SIZE,
      },
    })
  })

  describe('fetchEventById', () => {
    it('uses the public details endpoint and returns the event envelope', async () => {
      const event: PublicEvent = {
        id: '67a1b2c3d4e5f60718293a4b',
        title: 'Tech Conference',
        description: 'A conference for technology teams.',
        date: '2027-01-15T10:00:00.000Z',
        location: 'Bengaluru',
        ticketPrice: 499,
        totalSeats: 100,
        availableSeats: 72,
        status: 'upcoming',
        createdBy: '67a1b2c3d4e5f60718293a00',
        createdAt: '2026-12-12T10:00:00.000Z',
        updatedAt: '2026-12-12T10:00:00.000Z',
      }
      const data: EventDetailsEnvelope = {
        success: true,
        data: { event },
      }
      const apiResponse: AxiosResponse<EventDetailsEnvelope> = {
        config: { headers: new AxiosHeaders() },
        data,
        headers: new AxiosHeaders(),
        status: 200,
        statusText: 'OK',
      }
      vi.mocked(apiClient.get).mockResolvedValue(apiResponse)

      await expect(fetchEventById(event.id)).resolves.toEqual(event)
      expect(apiClient.get).toHaveBeenCalledWith(
        `/events/${event.id}`,
      )
    })
  })
})
