import { apiClient } from '../../../lib/apiClient'
import type {
  BookTicketsEnvelope,
  BookTicketsInput,
  BookTicketsResult,
} from '../types/booking'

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
