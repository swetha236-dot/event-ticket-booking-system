import { z } from 'zod'
import { fetchUpcomingEvents } from '../../events/services/eventApi'
import type { UpcomingEventsPage } from '../../events/types/event'

const publicEventSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string(),
  date: z.string().datetime(),
  location: z.string().min(1),
  ticketPrice: z.number().nonnegative(),
  totalSeats: z.number().int().positive(),
  availableSeats: z.number().int().nonnegative(),
  status: z.literal('upcoming'),
  createdBy: z.string().min(1),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})

const dashboardEventsSchema = z.object({
  events: z.array(publicEventSchema),
  pagination: z.object({
    page: z.number().int().positive(),
    limit: z.number().int().positive(),
    total: z.number().int().nonnegative(),
    totalPages: z.number().int().nonnegative(),
  }),
})

export function parseDashboardEvents(response: unknown): UpcomingEventsPage {
  const parsed = dashboardEventsSchema.safeParse(response)
  if (!parsed.success) {
    throw new Error('The event service returned an invalid response.')
  }

  return parsed.data satisfies UpcomingEventsPage
}

export async function fetchAdminDashboardEvents(): Promise<UpcomingEventsPage> {
  const response: unknown = await fetchUpcomingEvents(1)
  return parseDashboardEvents(response)
}
