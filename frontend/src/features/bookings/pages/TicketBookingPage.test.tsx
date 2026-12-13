import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuth } from '../../auth/context/useAuth'
import type { AuthContextValue } from '../../auth/context/AuthContext'
import type { PublicUser } from '../../auth/types/auth'
import { fetchEventById } from '../../events/services/eventApi'
import type { PublicEvent } from '../../events/types/event'
import { bookEventTickets } from '../services/bookingApi'
import type { BookTicketsResult } from '../types/booking'
import { TicketBookingPage } from './TicketBookingPage'

vi.mock('../../auth/context/useAuth', () => ({
  useAuth: vi.fn(),
}))

vi.mock('../../events/services/eventApi', () => ({
  fetchEventById: vi.fn(),
}))

vi.mock('../services/bookingApi', () => ({
  bookEventTickets: vi.fn(),
}))

const eventId = '67a1b2c3d4e5f60718293a4b'
const bookingId = '67a1b2c3d4e5f60718293a99'
const event: PublicEvent = {
  id: eventId,
  title: 'Tech Summit 2035',
  description: 'A day of talks, ideas, and shared learning.',
  date: '2035-09-10T18:30:00.000Z',
  location: 'North Hall, Bengaluru',
  ticketPrice: 499,
  totalSeats: 100,
  availableSeats: 3,
  status: 'upcoming',
  createdBy: '67a1b2c3d4e5f60718293a00',
  createdAt: '2035-01-01T10:00:00.000Z',
  updatedAt: '2035-01-01T10:00:00.000Z',
}

const confirmedBooking: BookTicketsResult = {
  booking: {
    id: bookingId,
    user: '67a1b2c3d4e5f60718293a01',
    event: eventId,
    tickets: 2,
    ticketPrice: 499,
    totalPrice: 998,
    status: 'confirmed',
    createdAt: '2035-01-02T10:00:00.000Z',
    updatedAt: '2035-01-02T10:00:00.000Z',
  },
  availableSeats: 1,
}

const customer: PublicUser = {
  id: '67a1b2c3d4e5f60718293a01',
  name: 'Taylor Guest',
  email: 'taylor@example.com',
  role: 'user',
}

const authContext: AuthContextValue = {
  user: customer,
  isAuthenticated: true,
  isLoading: false,
  initializationError: null,
  login: vi.fn(),
  logout: vi.fn(),
  retryInitialization: vi.fn(),
}

function renderBookingPage(path = `/events/${eventId}/book`) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return {
    queryClient,
    ...render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route
              element={<TicketBookingPage />}
              path="/events/:eventId/book"
            />
            <Route element={<p>Event details destination</p>} path="/events/:eventId" />
            <Route element={<p>My bookings destination</p>} path="/my-bookings" />
            <Route
              element={<p>Ticket details destination</p>}
              path="/my-bookings/:bookingId"
            />
            <Route element={<p>Login destination</p>} path="/login" />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    ),
  }
}

beforeEach(() => {
  vi.mocked(useAuth).mockReturnValue(authContext)
})

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe('TicketBookingPage', () => {
  it('renders the selected event and booking summary without inventing currency', async () => {
    vi.mocked(fetchEventById).mockResolvedValue(event)
    renderBookingPage()

    expect(
      await screen.findByRole('heading', { name: 'Complete Your Booking' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Tech Summit 2035' }),
    ).toBeInTheDocument()
    expect(screen.getByText('North Hall, Bengaluru')).toBeInTheDocument()
    expect(screen.getAllByText('3', { selector: 'dd' })).toHaveLength(2)
    expect(screen.getByText('1 ticket')).toBeInTheDocument()
    expect(screen.queryByText('$499')).not.toBeInTheDocument()
    expect(screen.queryByText('$998')).not.toBeInTheDocument()
    expect(fetchEventById).toHaveBeenCalledWith(eventId)
  })

  it('shows loading while the event details are being fetched', () => {
    vi.mocked(fetchEventById).mockReturnValue(new Promise<PublicEvent>(() => {}))
    renderBookingPage()

    expect(screen.getByRole('status')).toHaveTextContent(
      'Loading event and checking availability',
    )
  })

  it('does not request an event for an invalid route ID', async () => {
    renderBookingPage('/events/not-a-mongo-id/book')

    expect(
      await screen.findByRole('heading', { name: 'Invalid event link' }),
    ).toBeInTheDocument()
    expect(fetchEventById).not.toHaveBeenCalled()
  })

  it('handles an event that no longer exists', async () => {
    vi.mocked(fetchEventById).mockRejectedValue({
      isAxiosError: true,
      response: {
        status: 404,
        data: { success: false, message: 'Event not found.' },
      },
    })
    renderBookingPage()

    expect(
      await screen.findByRole('heading', { name: 'Event not found' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Confirm Booking' }))
      .not.toBeInTheDocument()
  })

  it('increments and decrements quantity and updates the summary immediately', async () => {
    const user = userEvent.setup()
    vi.mocked(fetchEventById).mockResolvedValue(event)
    renderBookingPage()
    await screen.findByRole('heading', { name: 'Complete Your Booking' })

    await user.click(
      screen.getByRole('button', { name: 'Increase ticket quantity' }),
    )
    expect(screen.getByLabelText('Selected ticket quantity')).toHaveTextContent(
      '2',
    )
    expect(screen.getByText('2 tickets')).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', { name: 'Decrease ticket quantity' }),
    )
    expect(screen.getByLabelText('Selected ticket quantity')).toHaveTextContent(
      '1',
    )
    expect(screen.getByText('1 ticket')).toBeInTheDocument()
  })

  it('keeps the minimum at one and caps the maximum at available seats', async () => {
    const user = userEvent.setup()
    vi.mocked(fetchEventById).mockResolvedValue({ ...event, availableSeats: 2 })
    renderBookingPage()
    await screen.findByRole('heading', { name: 'Complete Your Booking' })

    const decrease = screen.getByRole('button', {
      name: 'Decrease ticket quantity',
    })
    const increase = screen.getByRole('button', {
      name: 'Increase ticket quantity',
    })
    expect(decrease).toBeDisabled()

    await user.click(increase)
    expect(screen.getByLabelText('Selected ticket quantity')).toHaveTextContent(
      '2',
    )
    expect(increase).toBeDisabled()
    expect(screen.getByText('2 tickets')).toBeInTheDocument()
  })

  it.each([
    {
      name: 'sold out',
      event: { ...event, availableSeats: 0 },
      reason: 'This event is sold out.',
    },
    {
      name: 'cancelled',
      event: { ...event, status: 'cancelled' as const },
      reason: 'This event has been cancelled and cannot be booked.',
    },
    {
      name: 'already started',
      event: { ...event, date: '2000-09-10T18:30:00.000Z' },
      reason: 'This event has already started and is no longer available to book.',
    },
  ])('disables confirmation when the event is $name', async ({ event: blockedEvent, reason }) => {
    vi.mocked(fetchEventById).mockResolvedValue(blockedEvent)
    renderBookingPage()

    expect(
      await screen.findByRole('button', { name: 'Confirm Booking' }),
    ).toBeDisabled()
    expect(screen.getByText(reason)).toBeInTheDocument()
  })

  it('submits the selected ticket quantity and shows the confirmed backend result', async () => {
    const user = userEvent.setup()
    vi.mocked(fetchEventById).mockResolvedValue(event)
    vi.mocked(bookEventTickets).mockResolvedValue(confirmedBooking)
    const { queryClient } = renderBookingPage()
    await screen.findByRole('heading', { name: 'Complete Your Booking' })

    await user.click(
      screen.getByRole('button', { name: 'Increase ticket quantity' }),
    )
    await user.click(screen.getByRole('button', { name: 'Confirm Booking' }))

    expect(bookEventTickets).toHaveBeenCalledWith(eventId, { tickets: 2 })
    expect(
      await screen.findByRole('heading', { name: 'Booking confirmed' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Booking reference')).toBeInTheDocument()
    expect(screen.getByText('998')).toBeInTheDocument()
    expect(screen.getByText(/No payment has been processed/)).toBeInTheDocument()
    expect(screen.getByText(bookingId)).toBeInTheDocument()
    expect(screen.getByText('Seats remaining')).toBeInTheDocument()
    expect(screen.getByText('1', { selector: 'dd' })).toBeInTheDocument()
    expect(screen.queryByText('$998')).not.toBeInTheDocument()
    expect(queryClient.getQueryData<PublicEvent>(['events', 'detail', eventId]))
      .toMatchObject({ availableSeats: 1 })
  })

  it('prevents a duplicate submission while the first request is pending', async () => {
    const user = userEvent.setup()
    let resolveBooking: (result: BookTicketsResult) => void = () => {}
    vi.mocked(fetchEventById).mockResolvedValue(event)
    vi.mocked(bookEventTickets).mockReturnValue(
      new Promise<BookTicketsResult>((resolve) => {
        resolveBooking = resolve
      }),
    )
    renderBookingPage()
    await screen.findByRole('heading', { name: 'Complete Your Booking' })
    const confirmButton = screen.getByRole('button', { name: 'Confirm Booking' })
    await waitFor(() => expect(confirmButton).toBeEnabled())

    await user.click(confirmButton)
    await user.click(confirmButton)

    expect(bookEventTickets).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: /Confirming/ })).toBeDisabled()
    resolveBooking(confirmedBooking)
    expect(await screen.findByRole('heading', { name: 'Booking confirmed' }))
      .toBeInTheDocument()
  })

  it('shows the backend conflict message when seats are no longer available', async () => {
    const user = userEvent.setup()
    vi.mocked(fetchEventById).mockResolvedValue(event)
    vi.mocked(bookEventTickets).mockRejectedValue({
      isAxiosError: true,
      response: {
        status: 409,
        data: {
          success: false,
          message: 'Not enough seats available.',
        },
      },
    })
    renderBookingPage()

    await user.click(
      await screen.findByRole('button', { name: 'Confirm Booking' }),
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Not enough seats available.',
    )
    await waitFor(() => {
      expect(fetchEventById).toHaveBeenCalledTimes(2)
    })
  })

  it.each([
    {
      label: 'invalid ticket quantity',
      response: {
        status: 400,
        data: {
          success: false,
          message: 'Request validation failed.',
          errors: [
            { field: 'tickets', message: 'Tickets must be a whole number.' },
          ],
        },
      },
      message: 'tickets: Tickets must be a whole number.',
    },
    {
      label: 'unexpected server failure',
      response: {
        status: 500,
        data: { success: false, message: 'Internal server error.' },
      },
      message: 'Internal server error.',
    },
  ])('displays the backend response for $label', async ({ response, message }) => {
    const user = userEvent.setup()
    vi.mocked(fetchEventById).mockResolvedValue(event)
    vi.mocked(bookEventTickets).mockRejectedValue({
      isAxiosError: true,
      response,
    })
    renderBookingPage()

    await user.click(
      await screen.findByRole('button', { name: 'Confirm Booking' }),
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(message)
  })

  it('redirects an unauthorized customer through the existing auth flow', async () => {
    const user = userEvent.setup()
    vi.mocked(fetchEventById).mockResolvedValue(event)
    vi.mocked(bookEventTickets).mockRejectedValue({
      isAxiosError: true,
      response: {
        status: 401,
        data: { success: false, message: 'A bearer token is required.' },
      },
    })
    renderBookingPage()

    await user.click(
      await screen.findByRole('button', { name: 'Confirm Booking' }),
    )

    expect(await screen.findByText('Login destination')).toBeInTheDocument()
    expect(authContext.logout).toHaveBeenCalledOnce()
  })

  it('navigates back to event details without submitting', async () => {
    const user = userEvent.setup()
    vi.mocked(fetchEventById).mockResolvedValue(event)
    renderBookingPage()

    await screen.findByRole('heading', { name: 'Complete Your Booking' })
    await user.click(
      await screen.findByRole('link', { name: 'Cancel / Back' }),
    )

    expect(
      await screen.findByText('Event details destination'),
    ).toBeInTheDocument()
    expect(bookEventTickets).not.toHaveBeenCalled()
  })

  it('navigates to the confirmed booking details', async () => {
    const user = userEvent.setup()
    vi.mocked(fetchEventById).mockResolvedValue(event)
    vi.mocked(bookEventTickets).mockResolvedValue(confirmedBooking)
    renderBookingPage()

    await user.click(
      await screen.findByRole('button', { name: 'Confirm Booking' }),
    )
    await user.click(
      await screen.findByRole('link', { name: 'View booking details' }),
    )

    expect(
      await screen.findByText('Ticket details destination'),
    ).toBeInTheDocument()
  })
})
