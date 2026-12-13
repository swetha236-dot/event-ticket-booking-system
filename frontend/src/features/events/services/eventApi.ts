import { apiClient } from '../../../lib/apiClient'
import {
  EVENTS_PAGE_SIZE,
  type EventDetailsEnvelope,
  type UpcomingEventsEnvelope,
  type UpcomingEventsPage,
  type PublicEvent,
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

export async function fetchEventById(eventId: string): Promise<PublicEvent> {
  const response = await apiClient.get<EventDetailsEnvelope>(
    `/events/${encodeURIComponent(eventId)}`,
  )

  return response.data.data.event
}
