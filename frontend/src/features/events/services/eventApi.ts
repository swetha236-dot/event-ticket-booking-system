import { z } from 'zod'
import { apiClient } from '../../../lib/apiClient'
import {
  type CreateEventEnvelope,
  type CreateEventInput,
  EVENTS_PAGE_SIZE,
  type EventDetailsEnvelope,
  type UpcomingEventsEnvelope,
  type UpcomingEventsPage,
  type PublicEvent,
} from '../types/event'

export const publicEventSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string(),
  date: z.string().datetime(),
  location: z.string().min(1),
  ticketPrice: z.number().nonnegative(),
  totalSeats: z.number().int().positive(),
  availableSeats: z.number().int().nonnegative(),
  status: z.enum(['upcoming', 'cancelled']),
  createdBy: z.string().min(1),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})

const createEventResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    event: publicEventSchema.extend({ status: z.literal('upcoming') }),
  }),
})

const eventDetailsResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    event: publicEventSchema,
  }),
})

const upcomingEventsResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    events: z.array(publicEventSchema.extend({ status: z.literal('upcoming') })),
    pagination: z.object({
      page: z.number().int().positive(),
      limit: z.number().int().positive(),
      total: z.number().int().nonnegative(),
      totalPages: z.number().int().nonnegative(),
    }),
  }),
})

const cancelledEventResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    event: publicEventSchema.extend({ status: z.literal('cancelled') }),
  }),
})

export async function createEvent(
  input: CreateEventInput,
): Promise<PublicEvent> {
  const response = await apiClient.post<unknown>('/events', input)
  const parsed = createEventResponseSchema.safeParse(response.data)

  if (!parsed.success) {
    throw new Error('The event service returned an invalid response.')
  }

  return parsed.data.data.event satisfies CreateEventEnvelope['data']['event']
}

export async function updateEvent(
  eventId: string,
  input: CreateEventInput,
): Promise<PublicEvent> {
  const response = await apiClient.put<unknown>(
    `/events/${encodeURIComponent(eventId)}`,
    input,
  )
  const parsed = eventDetailsResponseSchema.safeParse(response.data)

  if (!parsed.success) {
    throw new Error('The event service returned an invalid response.')
  }

  return parsed.data.data.event
}

export async function cancelEvent(eventId: string): Promise<PublicEvent> {
  const response = await apiClient.delete<unknown>(
    `/events/${encodeURIComponent(eventId)}`,
  )
  const parsed = cancelledEventResponseSchema.safeParse(response.data)

  if (!parsed.success) {
    throw new Error('The event service returned an invalid cancellation response.')
  }

  return parsed.data.data.event
}

export async function fetchUpcomingEvents(
  page: number,
): Promise<UpcomingEventsPage> {
  const response = await apiClient.get<unknown>('/events', {
    params: {
      page,
      limit: EVENTS_PAGE_SIZE,
    },
  })
  const parsed = upcomingEventsResponseSchema.safeParse(response.data)

  if (!parsed.success) {
    throw new Error('The event service returned an invalid response.')
  }

  return parsed.data.data satisfies UpcomingEventsEnvelope['data']
}

export async function fetchEventById(eventId: string): Promise<PublicEvent> {
  const response = await apiClient.get<unknown>(
    `/events/${encodeURIComponent(eventId)}`,
  )
  const parsed = eventDetailsResponseSchema.safeParse(response.data)

  if (!parsed.success) {
    throw new Error('The event service returned an invalid response.')
  }

  return parsed.data.data.event satisfies EventDetailsEnvelope['data']['event']
}
