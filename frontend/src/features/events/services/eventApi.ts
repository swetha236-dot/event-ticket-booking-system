import { apiClient } from '../../../lib/apiClient'
import {
  EVENTS_PAGE_SIZE,
  type UpcomingEventsEnvelope,
  type UpcomingEventsPage,
} from '../types/event'

export async function fetchUpcomingEvents(
  page: number,
): Promise<UpcomingEventsPage> {
  const response = await apiClient.get<UpcomingEventsEnvelope>('/events', {
    params: {
      page,
      limit: EVENTS_PAGE_SIZE,
    },
  })

  return response.data.data
}
