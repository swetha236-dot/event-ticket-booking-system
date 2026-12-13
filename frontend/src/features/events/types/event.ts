export type EventStatus = 'upcoming' | 'cancelled'

export const EVENT_CATEGORIES = [
  'music',
  'festivals',
  'technology',
  'workshops',
  'sports',
  'art',
  'food',
  'business',
  'education',
  'comedy',
  'travel',
  'community',
] as const

export type EventCategory = (typeof EVENT_CATEGORIES)[number]
export type EventType = 'real' | 'sample'
export type EventDateStatus = 'confirmed' | 'tentative'

export interface EventGalleryImage {
  url: string
  alt: string
  source?: string
}

export interface PublicEvent {
  id: string
  slug?: string
  title: string
  shortDescription?: string
  description: string
  date: string
  startDate?: string
  endDate?: string
  startTime?: string
  endTime?: string
  location: string
  venue?: string
  address?: string
  city?: string
  state?: string
  country?: string
  timezone?: string
  ticketPrice: number
  currency?: string
  totalSeats: number
  availableSeats: number
  status: EventStatus
  category?: EventCategory
  categoryIcon?: string
  coverImage?: string
  imageAlt?: string
  imageSource?: string
  galleryImages?: EventGalleryImage[]
  organizer?: string
  organizerWebsite?: string
  officialEventUrl?: string
  sourceUrl?: string
  sourceName?: string
  verifiedAt?: string
  dateStatus?: EventDateStatus
  eventType?: EventType
  tags?: string[]
  featured?: boolean
  published?: boolean
  bookingCount?: number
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
  slug?: string
  shortDescription?: string
  category?: EventCategory
  city?: string
  state?: string
  country?: string
  venue?: string
  address?: string
  endDate?: string
  startTime?: string
  endTime?: string
  timezone?: 'Asia/Kolkata'
  currency?: 'INR'
  coverImage?: string
  imageAlt?: string
  imageSource?: string
  galleryImages?: EventGalleryImage[]
  organizer?: string
  organizerWebsite?: string
  officialEventUrl?: string
  sourceUrl?: string
  sourceName?: string
  verifiedAt?: string
  dateStatus?: EventDateStatus
  eventType?: EventType
  tags?: string[]
  featured?: boolean
  published?: boolean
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

export const EVENTS_PAGE_SIZE = 100
