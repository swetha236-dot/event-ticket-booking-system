import { z } from 'zod'
import { apiClient } from '../../../lib/apiClient'
import type {
  BookTicketsEnvelope,
  BookTicketsInput,
  BookTicketsResult,
  CancelBookingEnvelope,
  CancelBookingResult,
  MyBookingsEnvelope,
  MyBookingsPage,
} from '../types/booking'

const bookingStatusSchema = z.enum(['confirmed', 'cancelled'])

const bookingEventSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  date: z.string().datetime(),
  location: z.string().min(1),
  status: z.enum(['upcoming', 'cancelled']),
})

const myBookingSchema = z.object({
  id: z.string().min(1),
  eventId: z.string().min(1),
  event: bookingEventSchema.nullable(),
  tickets: z.number().int().positive(),
  ticketPrice: z.number().nonnegative(),
  totalPrice: z.number().nonnegative(),
  status: bookingStatusSchema,
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})

const myBookingsResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    bookings: z.array(myBookingSchema),
    pagination: z.object({
      page: z.number().int().positive(),
      limit: z.number().int().positive(),
      total: z.number().int().nonnegative(),
      totalPages: z.number().int().nonnegative(),
    }),
  }),
})

const cancelBookingResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    booking: z.object({
      id: z.string().min(1),
      user: z.string().min(1),
      event: z.string().min(1),
      tickets: z.number().int().positive(),
      ticketPrice: z.number().nonnegative(),
      totalPrice: z.number().nonnegative(),
      status: z.literal('cancelled'),
      createdAt: z.string().datetime(),
      updatedAt: z.string().datetime(),
    }),
    availableSeats: z.number().int().nonnegative(),
  }),
})

export async function bookEventTickets(
  eventId: string,
  input: BookTicketsInput,
): Promise<BookTicketsResult> {
  const response = await apiClient.post<BookTicketsEnvelope>(
    `/events/${encodeURIComponent(eventId)}/book`,
    input,
  )

  return response.data.data
}

export async function fetchMyBookings(
  page: number,
  limit = 10,
): Promise<MyBookingsPage> {
  const response = await apiClient.get<unknown>('/bookings/me', {
    params: { page, limit },
  })
  const parsed = myBookingsResponseSchema.safeParse(response.data)

  if (!parsed.success) {
    throw new Error('The bookings service returned an invalid response.')
  }

  return parsed.data.data satisfies MyBookingsEnvelope['data']
}

export async function fetchMyBookingById(
  bookingId: string,
): Promise<MyBookingsPage['bookings'][number] | null> {
  const firstPage = await fetchMyBookings(1, 100)
  const firstMatch = firstPage.bookings.find(
    (booking) => booking.id === bookingId,
  )
  if (firstMatch) {
    return firstMatch
  }

  for (let page = 2; page <= firstPage.pagination.totalPages; page += 1) {
    const result = await fetchMyBookings(page, 100)
    const match = result.bookings.find((booking) => booking.id === bookingId)
    if (match) {
      return match
    }
  }

  return null
}

export async function cancelBooking(
  bookingId: string,
): Promise<CancelBookingResult> {
  const response = await apiClient.post<unknown>(
    `/bookings/${encodeURIComponent(bookingId)}/cancel`,
  )
  const parsed = cancelBookingResponseSchema.safeParse(response.data)

  if (!parsed.success) {
    throw new Error('The cancellation service returned an invalid response.')
  }

  return parsed.data.data satisfies CancelBookingEnvelope['data']
}
