import type { CreateEventInput } from '../../events/types/event'

export interface CreateEventFormValues {
  title: string
  description: string
  date: string
  time: string
  location: string
  ticketPrice: string
  totalSeats: string
  category?: import('../../events/types/event').EventCategory
  city?: string
  state?: string
  coverImage?: string
  eventType?: 'real' | 'sample'
  dateStatus?: 'confirmed' | 'tentative'
  sourceUrl?: string
  sourceName?: string
  verifiedAt?: string
  featured?: boolean
  published?: boolean
}

export type CreateEventFormErrors = Partial<
  Record<keyof CreateEventFormValues, string>
>

export interface CreateEventFormValidation {
  errors: CreateEventFormErrors
  input?: CreateEventInput
}

function parseLocalDateTime(date: string, time: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) {
    return null
  }

  const parsedDate = new Date(`${date}T${time}`)
  if (Number.isNaN(parsedDate.getTime())) {
    return null
  }

  const [year, month, day] = date.split('-').map(Number)
  const [hour, minute] = time.split(':').map(Number)
  if (
    parsedDate.getFullYear() !== year ||
    parsedDate.getMonth() !== month - 1 ||
    parsedDate.getDate() !== day ||
    parsedDate.getHours() !== hour ||
    parsedDate.getMinutes() !== minute
  ) {
    return null
  }

  return parsedDate
}

export function prepareCreateEventInput(
  values: CreateEventFormValues,
  now = Date.now(),
): CreateEventFormValidation {
  const errors: CreateEventFormErrors = {}
  const title = values.title.trim()
  const description = values.description.trim()
  const location = values.location.trim()
  const ticketPriceText = values.ticketPrice.trim()
  const totalSeatsText = values.totalSeats.trim()

  if (!title) {
    errors.title = 'Enter an event title.'
  }
  if (!description) {
    errors.description = 'Enter an event description.'
  }
  if (!location) {
    errors.location = 'Enter a venue or location.'
  }

  let eventDate: Date | null = null
  if (!values.date) {
    errors.date = 'Choose an event date.'
  }
  if (!values.time) {
    errors.time = 'Choose an event time.'
  }
  if (values.date && values.time) {
    eventDate = parseLocalDateTime(values.date, values.time)
    if (!eventDate) {
      errors.date = 'Enter a valid event date and time.'
    } else if (eventDate.getTime() <= now) {
      errors.date = 'Choose a date and time in the future.'
    }
  }

  const ticketPrice = Number(ticketPriceText)
  if (!ticketPriceText) {
    errors.ticketPrice = 'Enter a ticket price.'
  } else if (!Number.isFinite(ticketPrice) || ticketPrice < 0) {
    errors.ticketPrice = 'Ticket price must be zero or more.'
  }

  const totalSeats = Number(totalSeatsText)
  if (!totalSeatsText) {
    errors.totalSeats = 'Enter the total seat capacity.'
  } else if (!Number.isInteger(totalSeats) || totalSeats < 1) {
    errors.totalSeats = 'Total seats must be a positive whole number.'
  }

  if (values.eventType === 'real') {
    if (!values.sourceName?.trim()) {
      errors.sourceName = 'Enter the official source name.'
    }
    if (!values.sourceUrl?.trim()) {
      errors.sourceUrl = 'Enter the official source URL.'
    } else if (!/^https?:\/\//i.test(values.sourceUrl.trim())) {
      errors.sourceUrl = 'Source URL must start with http:// or https://.'
    }
    if (!values.verifiedAt?.trim()) {
      errors.verifiedAt = 'Choose the verification date.'
    }
  }

  if (Object.keys(errors).length > 0 || !eventDate) {
    return { errors }
  }

  return {
    errors,
    input: {
      title,
      description,
      date: eventDate.toISOString(),
      location,
      ticketPrice,
      totalSeats,
      ...(values.category ? { category: values.category } : {}),
      ...(values.city?.trim() ? { city: values.city.trim() } : {}),
      ...(values.state?.trim() ? { state: values.state.trim() } : {}),
      ...(values.coverImage?.trim()
        ? { coverImage: values.coverImage.trim() }
        : {}),
      ...(values.eventType ? { eventType: values.eventType } : {}),
      ...(values.dateStatus ? { dateStatus: values.dateStatus } : {}),
      ...(values.sourceUrl?.trim()
        ? { sourceUrl: values.sourceUrl.trim() }
        : {}),
      ...(values.sourceName?.trim()
        ? { sourceName: values.sourceName.trim() }
        : {}),
      ...(values.verifiedAt?.trim()
        ? { verifiedAt: values.verifiedAt.trim() }
        : {}),
      ...(typeof values.featured === 'boolean'
        ? { featured: values.featured }
        : {}),
      ...(typeof values.published === 'boolean'
        ? { published: values.published }
        : {}),
    },
  }
}
