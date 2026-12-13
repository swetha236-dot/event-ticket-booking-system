import { z } from 'zod'
import {
  fetchUpcomingEvents,
  publicEventSchema,
} from '../../events/services/eventApi'
import type { UpcomingEventsPage } from '../../events/types/event'

const dashboardEventsSchema = z.object({
  events: z.array(publicEventSchema.extend({ status: z.literal('upcoming') })),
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
