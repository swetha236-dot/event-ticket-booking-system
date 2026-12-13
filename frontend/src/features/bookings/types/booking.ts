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
