import { cleanup, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchMyBookingById } from '../services/bookingApi'
import type { MyBooking } from '../types/booking'
import { TicketDetailsPage } from './TicketDetailsPage'

vi.mock('../services/bookingApi', () => ({
  fetchMyBookingById: vi.fn(),
}))

vi.mock('../../auth/context/useAuth', () => ({
  useAuth: () => ({ logout: vi.fn() }),
}))

const booking: MyBooking = {
  id: 'booking-123',
  eventId: 'event-123',
  event: {
    id: 'event-123',
    title: 'Community Music Night',
    date: '2035-09-10T18:30:00.000Z',
    location: 'North Hall',
    status: 'upcoming',
  },
  tickets: 2,
  ticketPrice: 40,
  totalPrice: 80,
  status: 'confirmed',
  createdAt: '2035-01-02T10:00:00.000Z',
  updatedAt: '2035-01-02T10:00:00.000Z',
}

function renderTicketDetails() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/my-bookings/booking-123']}>
        <Routes>
          <Route
            element={<TicketDetailsPage />}
            path="/my-bookings/:bookingId"
          />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe('TicketDetailsPage', () => {
  it('shows the booking details without presenting them as a scannable ticket', async () => {
    vi.mocked(fetchMyBookingById).mockResolvedValue(booking)
    renderTicketDetails()

    expect(
      await screen.findByRole('heading', { name: 'Community Music Night' }),
    ).toBeInTheDocument()
    expect(screen.getByText('North Hall')).toBeInTheDocument()
    expect(screen.getByText('booking-123')).toBeInTheDocument()
    expect(screen.getByText('Reservation total')).toBeInTheDocument()
    expect(screen.getByText(/not a scannable ticket/)).toBeInTheDocument()
  })

  it('shows an honest not-found state for a booking outside the account history', async () => {
    vi.mocked(fetchMyBookingById).mockResolvedValue(null)
    renderTicketDetails()

    expect(
      await screen.findByRole('heading', { name: 'Ticket not found' }),
    ).toBeInTheDocument()
  })
})
