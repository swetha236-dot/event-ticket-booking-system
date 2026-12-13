import { AxiosHeaders, type AxiosResponse } from 'axios'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from '../../../lib/apiClient'
import {
  type CreateEventEnvelope,
  type CreateEventInput,
  EVENTS_PAGE_SIZE,
  type EventDetailsEnvelope,
  type PublicEvent,
  type UpcomingEventsEnvelope,
} from '../types/event'
import {
  createEvent,
  cancelEvent,
  fetchEventById,
  fetchUpcomingEvents,
  updateEvent,
} from './eventApi'

vi.mock('../../../lib/apiClient', () => ({
  apiClient: {
    delete: vi.fn(),
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
  },
}))

const createEventInput: CreateEventInput = {
  title: 'Tech Summit',
  description: 'A day for technology teams.',
  date: '2035-09-10T18:30:00.000Z',
  location: 'North Hall',
  ticketPrice: 499,
  totalSeats: 200,
}

const createdEvent: PublicEvent = {
  id: '67a1b2c3d4e5f60718293a4b',
  ...createEventInput,
  availableSeats: 200,
  status: 'upcoming',
  createdBy: '67a1b2c3d4e5f60718293a00',
  createdAt: '2035-01-01T10:00:00.000Z',
  updatedAt: '2035-01-01T10:00:00.000Z',
}

afterEach(() => {
  vi.clearAllMocks()
})

describe('createEvent', () => {
  it('posts the exact create-event payload and returns the confirmed event', async () => {
    const data: CreateEventEnvelope = {
      success: true,
      data: { event: createdEvent },
    }
    const apiResponse: AxiosResponse<CreateEventEnvelope> = {
      config: { headers: new AxiosHeaders() },
      data,
      headers: new AxiosHeaders(),
      status: 201,
      statusText: 'Created',
    }
    vi.mocked(apiClient.post).mockResolvedValue(apiResponse)

    await expect(createEvent(createEventInput)).resolves.toEqual(createdEvent)
    expect(apiClient.post).toHaveBeenCalledOnce()
    expect(apiClient.post).toHaveBeenCalledWith('/events', createEventInput)
  })

  it('rejects a malformed or unsuccessful response instead of reporting success', async () => {
    const apiResponse: AxiosResponse<unknown> = {
      config: { headers: new AxiosHeaders() },
      data: { success: true, data: { event: { id: createdEvent.id } } },
      headers: new AxiosHeaders(),
      status: 201,
      statusText: 'Created',
    }
    vi.mocked(apiClient.post).mockResolvedValue(apiResponse)

    await expect(createEvent(createEventInput)).rejects.toThrow(
      'The event service returned an invalid response.',
    )
  })
})

describe('updateEvent', () => {
  it('sends the editable event fields to the admin update endpoint', async () => {
    const data: EventDetailsEnvelope = {
      success: true,
      data: { event: createdEvent },
    }
    const apiResponse: AxiosResponse<EventDetailsEnvelope> = {
      config: { headers: new AxiosHeaders() },
      data,
      headers: new AxiosHeaders(),
      status: 200,
      statusText: 'OK',
    }
    vi.mocked(apiClient.put).mockResolvedValue(apiResponse)

    await expect(updateEvent(createdEvent.id, createEventInput)).resolves.toEqual(
      createdEvent,
    )
    expect(apiClient.put).toHaveBeenCalledWith(
      `/events/${createdEvent.id}`,
      createEventInput,
    )
  })

  it('rejects malformed update response data', async () => {
    const apiResponse: AxiosResponse<unknown> = {
      config: { headers: new AxiosHeaders() },
      data: { success: true, data: { event: { id: createdEvent.id } } },
      headers: new AxiosHeaders(),
      status: 200,
      statusText: 'OK',
    }
    vi.mocked(apiClient.put).mockResolvedValue(apiResponse)

    await expect(updateEvent(createdEvent.id, createEventInput)).rejects.toThrow(
      'The event service returned an invalid response.',
    )
  })
})

describe('cancelEvent', () => {
  it('uses the soft-cancellation endpoint and requires cancelled status', async () => {
    const cancelledEvent: PublicEvent = {
      ...createdEvent,
      status: 'cancelled',
      updatedAt: '2035-09-11T12:00:00.000Z',
    }
    const data: EventDetailsEnvelope = {
      success: true,
      data: { event: cancelledEvent },
    }
    const apiResponse: AxiosResponse<EventDetailsEnvelope> = {
      config: { headers: new AxiosHeaders() },
      data,
      headers: new AxiosHeaders(),
      status: 200,
      statusText: 'OK',
    }
    vi.mocked(apiClient.delete).mockResolvedValue(apiResponse)

    await expect(cancelEvent(createdEvent.id)).resolves.toEqual(cancelledEvent)
    expect(apiClient.delete).toHaveBeenCalledWith(
      `/events/${createdEvent.id}`,
    )
  })

  it('does not report cancellation if the server response is not cancelled', async () => {
    const data: EventDetailsEnvelope = {
      success: true,
      data: { event: createdEvent },
    }
    const apiResponse: AxiosResponse<EventDetailsEnvelope> = {
      config: { headers: new AxiosHeaders() },
      data,
      headers: new AxiosHeaders(),
      status: 200,
      statusText: 'OK',
    }
    vi.mocked(apiClient.delete).mockResolvedValue(apiResponse)

    await expect(cancelEvent(createdEvent.id)).rejects.toThrow(
      'The event service returned an invalid cancellation response.',
    )
  })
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
