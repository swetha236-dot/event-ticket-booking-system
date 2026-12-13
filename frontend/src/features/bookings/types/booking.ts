export type BookingStatus = 'confirmed' | 'cancelled'

export interface PublicBooking {
  id: string
  user: string
  event: string
  tickets: number
  ticketPrice: number
  totalPrice: number
  status: BookingStatus
  createdAt: string
  updatedAt: string
}

export interface BookTicketsResult {
  booking: PublicBooking
  availableSeats: number
}

export interface BookTicketsEnvelope {
  success: boolean
  data: BookTicketsResult
}

export interface BookTicketsInput {
  tickets: number
}

export interface BookingEventDetails {
  id: string
  title: string
  date: string
  location: string
  status: 'upcoming' | 'cancelled'
}

export interface MyBooking {
  id: string
  eventId: string
  event: BookingEventDetails | null
  tickets: number
  ticketPrice: number
  totalPrice: number
  status: BookingStatus
  createdAt: string
  updatedAt: string
}

export interface BookingPagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface MyBookingsPage {
  bookings: MyBooking[]
  pagination: BookingPagination
}

export interface MyBookingsEnvelope {
  success: boolean
  data: MyBookingsPage
}

export interface CancelBookingResult {
  booking: PublicBooking
  availableSeats: number
}

export interface CancelBookingEnvelope {
  success: boolean
  data: CancelBookingResult
}
