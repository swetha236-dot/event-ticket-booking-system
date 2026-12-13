import { AxiosHeaders, type AxiosResponse } from 'axios'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { apiClient } from '../../../lib/apiClient'
import { EVENTS_PAGE_SIZE, type UpcomingEventsEnvelope } from '../types/event'
import { fetchUpcomingEvents } from './eventApi'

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
})
