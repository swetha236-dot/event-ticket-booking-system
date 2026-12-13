import { AxiosHeaders, type AxiosResponse } from 'axios'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from '../../../lib/apiClient'
import type { BookTicketsEnvelope } from '../types/booking'
import { bookEventTickets } from './bookingApi'

vi.mock('../../../lib/apiClient', () => ({
  apiClient: {
    post: vi.fn(),
  },
}))

const eventId = '67a1b2c3d4e5f60718293a4b'
const result: BookTicketsEnvelope['data'] = {
  booking: {
    id: '67a1b2c3d4e5f60718293a99',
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
