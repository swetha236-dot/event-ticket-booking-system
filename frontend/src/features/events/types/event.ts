export type EventStatus = 'upcoming' | 'cancelled'

export interface PublicEvent {
  id: string
  title: string
  description: string
  date: string
  location: string
  ticketPrice: number
  totalSeats: number
  availableSeats: number
  status: EventStatus
  createdBy: string
  createdAt: string
  updatedAt: string
}

export interface CreateEventInput {
  title: string
  description: string
  date: string
  location: string
  ticketPrice: number
  totalSeats: number
}

export interface CreateEventEnvelope {
  success: true
  data: {
    event: PublicEvent
  }
}

export interface EventPagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface UpcomingEventsPage {
  events: PublicEvent[]
  pagination: EventPagination
}

export interface UpcomingEventsEnvelope {
  success: boolean
  data: UpcomingEventsPage
}

export interface EventDetailsEnvelope {
  success: boolean
  data: {
    event: PublicEvent
  }
}

export const EVENTS_PAGE_SIZE = 9
