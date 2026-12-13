import { z } from 'zod'
import { apiClient } from '../../../lib/apiClient'
import {
  type CreateEventEnvelope,
  type CreateEventInput,
  EVENT_CATEGORIES,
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
  slug: z.string().optional(),
  shortDescription: z.string().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  location: z.string().min(1),
  venue: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  timezone: z.string().optional(),
  ticketPrice: z.number().nonnegative(),
  currency: z.string().optional(),
  totalSeats: z.number().int().positive(),
  availableSeats: z.number().int().nonnegative(),
  status: z.enum(['upcoming', 'cancelled']),
  category: z.enum(EVENT_CATEGORIES).optional(),
  categoryIcon: z.string().optional(),
  coverImage: z.string().optional(),
  imageAlt: z.string().optional(),
  imageSource: z.string().optional(),
  galleryImages: z.array(z.object({
    url: z.string(),
    alt: z.string(),
    source: z.string().optional(),
  })).optional(),
  organizer: z.string().optional(),
  organizerWebsite: z.string().optional(),
  officialEventUrl: z.string().optional(),
  sourceUrl: z.string().optional(),
  sourceName: z.string().optional(),
  verifiedAt: z.string().datetime().optional(),
  dateStatus: z.enum(['confirmed', 'tentative']).optional(),
  eventType: z.enum(['real', 'sample']).optional(),
  tags: z.array(z.string()).optional(),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
  bookingCount: z.number().int().nonnegative().optional(),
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

const adminEventsResponseSchema = upcomingEventsResponseSchema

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

export async function fetchAdminUpcomingEvents(
  page = 1,
): Promise<UpcomingEventsPage> {
  const response = await apiClient.get<unknown>('/events/admin', {
    params: { page, limit: EVENTS_PAGE_SIZE },
  })
  const parsed = adminEventsResponseSchema.safeParse(response.data)

  if (!parsed.success) {
    throw new Error('The event service returned an invalid response.')
  }

  return parsed.data.data
}

export async function setEventPublished(
  eventId: string,
  published: boolean,
): Promise<PublicEvent> {
  const response = await apiClient.patch<unknown>(
    `/events/${encodeURIComponent(eventId)}/published`,
    { published },
  )
  const parsed = eventDetailsResponseSchema.safeParse(response.data)

  if (!parsed.success) {
    throw new Error('The event service returned an invalid response.')
  }

  return parsed.data.data.event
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

export async function fetchAdminEventById(
  eventId: string,
): Promise<PublicEvent> {
  const response = await apiClient.get<unknown>(
    `/events/admin/${encodeURIComponent(eventId)}`,
  )
  const parsed = eventDetailsResponseSchema.safeParse(response.data)

  if (!parsed.success) {
    throw new Error('The event service returned an invalid response.')
  }

  return parsed.data.data.event
}
