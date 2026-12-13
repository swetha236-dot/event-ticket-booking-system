import { AxiosHeaders, type AxiosResponse } from 'axios'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from '../../../lib/apiClient'
import type {
  BookTicketsEnvelope,
  CancelBookingEnvelope,
  MyBookingsEnvelope,
} from '../types/booking'
import {
  bookEventTickets,
  cancelBooking,
  fetchMyBookings,
} from './bookingApi'

vi.mock('../../../lib/apiClient', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
  },
}))

const eventId = '67a1b2c3d4e5f60718293a4b'
const bookingId = '67a1b2c3d4e5f60718293a99'
const result: BookTicketsEnvelope['data'] = {
  booking: {
    id: bookingId,
    user: '67a1b2c3d4e5f60718293a01',
    event: eventId,
    tickets: 2,
    ticketPrice: 499,
    totalPrice: 998,
    status: 'confirmed',
    createdAt: '2026-12-13T00:00:00.000Z',
    updatedAt: '2026-12-13T00:00:00.000Z',
  },
  availableSeats: 98,
}

const bookingsResult: MyBookingsEnvelope['data'] = {
  bookings: [
    {
      id: bookingId,
      eventId,
      event: {
        id: eventId,
        title: 'Tech Summit',
        date: '2035-09-10T18:30:00.000Z',
        location: 'North Hall',
        status: 'upcoming',
      },
      tickets: 2,
      ticketPrice: 499,
      totalPrice: 998,
      status: 'confirmed',
      createdAt: '2026-12-13T00:00:00.000Z',
      updatedAt: '2026-12-13T00:00:00.000Z',
    },
  ],
  pagination: { page: 2, limit: 10, total: 11, totalPages: 2 },
}

function axiosResponse<T>(data: T): AxiosResponse<T> {
  return {
    config: { headers: new AxiosHeaders() },
    data,
    headers: new AxiosHeaders(),
    status: 200,
    statusText: 'OK',
  }
}

afterEach(() => {
  vi.clearAllMocks()
})

describe('bookEventTickets', () => {
  it('posts the validated ticket count and unwraps the confirmed booking response', async () => {
    const data: BookTicketsEnvelope = {
      success: true,
      data: result,
    }
    const apiResponse: AxiosResponse<BookTicketsEnvelope> = {
      config: { headers: new AxiosHeaders() },
      data,
      headers: new AxiosHeaders(),
      status: 201,
      statusText: 'Created',
    }
    vi.mocked(apiClient.post).mockResolvedValue(apiResponse)

    await expect(bookEventTickets(eventId, { tickets: 2 })).resolves.toEqual(
      result,
    )
    expect(apiClient.post).toHaveBeenCalledWith(
      `/events/${eventId}/book`,
      { tickets: 2 },
    )
  })
})

describe('fetchMyBookings', () => {
  it('requests the selected page and returns the validated booking history', async () => {
    vi.mocked(apiClient.get).mockResolvedValue(
      axiosResponse({ success: true, data: bookingsResult }),
    )

    await expect(fetchMyBookings(2)).resolves.toEqual(bookingsResult)
    expect(apiClient.get).toHaveBeenCalledWith('/bookings/me', {
      params: { page: 2, limit: 10 },
    })
  })

  it('rejects malformed or incomplete booking data', async () => {
    vi.mocked(apiClient.get).mockResolvedValue(
      axiosResponse({ success: true, data: { bookings: [] } }),
    )

    await expect(fetchMyBookings(1)).rejects.toThrow(
      'The bookings service returned an invalid response.',
    )
  })
})

describe('cancelBooking', () => {
  it('posts to the owner cancellation endpoint and requires cancelled status', async () => {
    const data: CancelBookingEnvelope = {
      success: true,
      data: {
        booking: {
          ...result.booking,
          status: 'cancelled',
          updatedAt: '2026-12-13T00:05:00.000Z',
        },
        availableSeats: 100,
      },
    }
    vi.mocked(apiClient.post).mockResolvedValue(axiosResponse(data))

    await expect(cancelBooking(bookingId)).resolves.toEqual(data.data)
    expect(apiClient.post).toHaveBeenCalledWith(`/bookings/${bookingId}/cancel`)
  })

  it('rejects a response that does not confirm cancellation', async () => {
    vi.mocked(apiClient.post).mockResolvedValue(
      axiosResponse({
        success: true,
        data: { booking: { ...result.booking }, availableSeats: 98 },
      }),
    )

    await expect(cancelBooking(bookingId)).rejects.toThrow(
      'The cancellation service returned an invalid response.',
    )
  })
})
