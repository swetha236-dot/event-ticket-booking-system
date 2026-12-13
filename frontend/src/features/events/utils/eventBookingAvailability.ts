import type { PublicEvent } from '../types/event'

export function getEventBookingUnavailableReason(
  event: Pick<PublicEvent, 'status' | 'date' | 'availableSeats'>,
  currentTime: number,
): string | null {
  if (event.status === 'cancelled') {
    return 'This event has been cancelled and cannot be booked.'
  }

  if (new Date(event.date).getTime() <= currentTime) {
    return 'This event has already started and is no longer available to book.'
  }

  if (event.availableSeats <= 0) {
    return 'This event is sold out.'
  }

  return null
}
