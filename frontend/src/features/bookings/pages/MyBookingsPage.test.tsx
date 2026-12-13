import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuth } from '../../auth/context/useAuth'
import type { AuthContextValue } from '../../auth/context/AuthContext'
import type { PublicUser } from '../../auth/types/auth'
import {
  cancelBooking,
  fetchMyBookings,
} from '../services/bookingApi'
import type {
  CancelBookingResult,
  MyBooking,
  MyBookingsPage as MyBookingsData,
} from '../types/booking'
import { MyBookingsPage } from './MyBookingsPage'

vi.mock('../../auth/context/useAuth', () => ({
  useAuth: vi.fn(),
}))

vi.mock('../services/bookingApi', () => ({
  cancelBooking: vi.fn(),
  fetchMyBookings: vi.fn(),
}))

const eventId = '67a1b2c3d4e5f60718293a4b'
const bookingId = '67a1b2c3d4e5f60718293a99'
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

const confirmedBooking: MyBooking = {
  id: bookingId,
  eventId,
  event: {
    id: eventId,
    title: 'Tech Summit 2035',
    date: '2035-09-10T18:30:00.000Z',
    location: 'North Hall, Bengaluru',
    status: 'upcoming',
  },
  tickets: 2,
  ticketPrice: 499,
  totalPrice: 998,
  status: 'confirmed',
  createdAt: '2026-12-13T00:00:00.000Z',
  updatedAt: '2026-12-13T00:00:00.000Z',
}

const cancelledBooking: MyBooking = {
  ...confirmedBooking,
  status: 'cancelled',
}

const bookingsPage: MyBookingsData = {
  bookings: [confirmedBooking],
  pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
}

const cancellationResult: CancelBookingResult = {
  booking: {
    id: bookingId,
    user: customer.id,
    event: eventId,
    tickets: 2,
    ticketPrice: 499,
    totalPrice: 998,
    status: 'cancelled',
    createdAt: confirmedBooking.createdAt,
    updatedAt: '2026-12-13T00:05:00.000Z',
  },
  availableSeats: 100,
}

function renderMyBookings(path = '/my-bookings') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return {
    queryClient,
    ...render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route element={<MyBookingsPage />} path="/my-bookings" />
            <Route
              element={<p>Event details destination</p>}
              path="/events/:eventId"
            />
            <Route element={<p>Events listing destination</p>} path="/events" />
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

describe('MyBookingsPage', () => {
  it('shows a loading state while the booking history is pending', () => {
    vi.mocked(fetchMyBookings).mockReturnValue(
      new Promise<MyBookingsData>(() => {}),
    )
    renderMyBookings()

    expect(screen.getByRole('status')).toHaveTextContent(
      'Loading your bookings',
    )
  })

  it('renders booking and event details from the API without inventing currency', async () => {
    vi.mocked(fetchMyBookings).mockResolvedValue(bookingsPage)
    renderMyBookings()

    expect(
      await screen.findByRole('heading', { name: 'Tech Summit 2035' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Confirmed')).toBeInTheDocument()
    expect(screen.getByText(bookingId)).toBeInTheDocument()
    expect(screen.getByText('2 tickets')).toBeInTheDocument()
    expect(screen.getByText('North Hall, Bengaluru')).toBeInTheDocument()
    expect(
      document.querySelector(
        'time[datetime="2026-12-13T00:00:00.000Z"]',
      ),
    ).toHaveTextContent(/\d/)
    expect(screen.queryByText('$998')).not.toBeInTheDocument()
    expect(fetchMyBookings).toHaveBeenCalledWith(1)
  })

  it('shows an empty state and event discovery action', async () => {
    vi.mocked(fetchMyBookings).mockResolvedValue({
      bookings: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
    })
    renderMyBookings()

    expect(
      await screen.findByRole('heading', {
        name: 'Your bookings will appear here',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Discover events' }),
    ).toHaveAttribute('href', '/events')
  })

  it('shows cancelled bookings distinctly and does not offer cancellation again', async () => {
    vi.mocked(fetchMyBookings).mockResolvedValue({
      ...bookingsPage,
      bookings: [cancelledBooking],
    })
    renderMyBookings()

    const card = await screen.findByRole('article')
    expect(within(card).getByText('Cancelled')).toBeInTheDocument()
    expect(
      within(card).queryByRole('button', { name: 'Cancel booking' }),
    ).not.toBeInTheDocument()
  })

  it('shows an error and retries a failed request', async () => {
    const user = userEvent.setup()
    vi.mocked(fetchMyBookings)
      .mockRejectedValueOnce({
        isAxiosError: true,
        response: {
          status: 500,
          data: { success: false, message: 'Internal server error.' },
        },
      })
      .mockResolvedValueOnce(bookingsPage)
    renderMyBookings()

    expect(
      await screen.findByRole('heading', {
        name: 'Your bookings couldn’t be loaded',
      }),
    ).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('Internal server error.')
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(
      await screen.findByRole('heading', { name: 'Tech Summit 2035' }),
    ).toBeInTheDocument()
  })

  it('redirects expired sessions through the existing auth flow', async () => {
    vi.mocked(fetchMyBookings).mockRejectedValue({
      isAxiosError: true,
      response: {
        status: 401,
        data: { success: false, message: 'The bearer token is invalid.' },
      },
    })
    renderMyBookings()

    expect(await screen.findByText('Login destination')).toBeInTheDocument()
    expect(authContext.logout).toHaveBeenCalledOnce()
  })

  it('loads the requested next page using server pagination', async () => {
    const user = userEvent.setup()
    vi.mocked(fetchMyBookings).mockImplementation(async (page) => ({
      ...bookingsPage,
      bookings:
        page === 2
          ? [{ ...confirmedBooking, id: 'booking-on-page-two' }]
          : [confirmedBooking],
      pagination: { page, limit: 10, total: 11, totalPages: 2 },
    }))
    renderMyBookings()

    await screen.findByRole('heading', { name: 'Tech Summit 2035' })
    await user.click(
      screen.getAllByRole('button', { name: 'Next bookings page' })[0],
    )

    expect(await screen.findByText('booking-on-page-two')).toBeInTheDocument()
    expect(fetchMyBookings).toHaveBeenCalledWith(2)
    expect(
      screen.getAllByRole('button', { name: 'Previous bookings page' })[0],
    ).toBeEnabled()
  })

  it('navigates to event details when event information is available', async () => {
    const user = userEvent.setup()
    vi.mocked(fetchMyBookings).mockResolvedValue(bookingsPage)
    renderMyBookings()

    await user.click(
      await screen.findByRole('link', { name: 'View event' }),
    )

    expect(await screen.findByText('Event details destination')).toBeInTheDocument()
  })

  it('does not offer cancellation when the event has started or is missing', async () => {
    vi.mocked(fetchMyBookings).mockResolvedValue({
      ...bookingsPage,
      bookings: [
        {
          ...confirmedBooking,
          event: {
            ...confirmedBooking.event!,
            date: '2000-09-10T18:30:00.000Z',
          },
        },
        {
          ...confirmedBooking,
          id: 'booking-without-event',
          event: null,
        },
      ],
      pagination: { page: 1, limit: 10, total: 2, totalPages: 1 },
    })
    renderMyBookings()

    expect(
      await screen.findByRole('heading', { name: 'Tech Summit 2035' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Cancel booking' }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByText('The event may have been removed. Your booking record is still available below.'),
    ).toBeInTheDocument()
  })

  it('allows cancellation for a future event cancelled by an administrator', async () => {
    vi.mocked(fetchMyBookings).mockResolvedValue({
      ...bookingsPage,
      bookings: [
        {
          ...confirmedBooking,
          event: { ...confirmedBooking.event!, status: 'cancelled' },
        },
      ],
    })
    renderMyBookings()

    expect(
      await screen.findByRole('button', { name: 'Cancel booking' }),
    ).toBeInTheDocument()
  })

  it('dismisses the confirmation dialog with Escape and restores focus', async () => {
    const user = userEvent.setup()
    vi.mocked(fetchMyBookings).mockResolvedValue(bookingsPage)
    renderMyBookings()

    const cancelButton = await screen.findByRole('button', {
      name: 'Cancel booking',
    })
    await user.click(cancelButton)
    const keepButton = screen.getByRole('button', { name: 'Keep booking' })
    await waitFor(() => expect(keepButton).toHaveFocus())
    await user.keyboard('{Escape}')

    await waitFor(() => expect(cancelButton).toHaveFocus())
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
  })

  it('requires confirmation, then updates the booking only after the backend confirms cancellation', async () => {
    const user = userEvent.setup()
    vi.mocked(fetchMyBookings)
      .mockResolvedValueOnce(bookingsPage)
      .mockResolvedValueOnce({
        ...bookingsPage,
        bookings: [cancelledBooking],
      })
    vi.mocked(cancelBooking).mockResolvedValue(cancellationResult)
    renderMyBookings()

    await user.click(
      await screen.findByRole('button', { name: 'Cancel booking' }),
    )
    expect(cancelBooking).not.toHaveBeenCalled()
    const dialog = screen.getByRole('alertdialog')
    expect(within(dialog).getByText(/Tech Summit 2035/)).toBeInTheDocument()
    await user.click(
      within(dialog).getByRole('button', { name: 'Yes, cancel booking' }),
    )

    expect(vi.mocked(cancelBooking).mock.calls[0]?.[0]).toBe(bookingId)
    expect(
      await screen.findByRole('status'),
    ).toHaveTextContent('Your booking was cancelled successfully.')
    expect(
      within(screen.getByRole('article')).getByText('Cancelled'),
    ).toBeInTheDocument()
  })

  it('shows cancellation errors without claiming success', async () => {
    const user = userEvent.setup()
    vi.mocked(fetchMyBookings).mockResolvedValue(bookingsPage)
    vi.mocked(cancelBooking).mockRejectedValue({
      isAxiosError: true,
      response: {
        status: 409,
        data: {
          success: false,
          message: 'Cannot cancel a booking after the event has started.',
        },
      },
    })
    renderMyBookings()

    await user.click(
      await screen.findByRole('button', { name: 'Cancel booking' }),
    )
    await user.click(
      screen.getByRole('button', { name: 'Yes, cancel booking' }),
    )

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent('Cannot cancel a booking after the event has started.')
    expect(
      screen.queryByText('Your booking was cancelled successfully.'),
    ).not.toBeInTheDocument()
  })

  it('prevents a repeated cancellation submission while the first is pending', async () => {
    const user = userEvent.setup()
    vi.mocked(fetchMyBookings).mockResolvedValue(bookingsPage)
    vi.mocked(cancelBooking).mockReturnValue(new Promise<CancelBookingResult>(() => {}))
    renderMyBookings()

    await user.click(
      await screen.findByRole('button', { name: 'Cancel booking' }),
    )
    const confirmButton = screen.getByRole('button', {
      name: 'Yes, cancel booking',
    })
    await user.click(confirmButton)
    expect(confirmButton).toBeDisabled()
    expect(cancelBooking).toHaveBeenCalledTimes(1)
  })

  it('redirects to login when cancellation receives an unauthorized response', async () => {
    const user = userEvent.setup()
    vi.mocked(fetchMyBookings).mockResolvedValue(bookingsPage)
    vi.mocked(cancelBooking).mockRejectedValue({
      isAxiosError: true,
      response: {
        status: 401,
        data: { success: false, message: 'The bearer token is invalid.' },
      },
    })
    renderMyBookings()

    await user.click(
      await screen.findByRole('button', { name: 'Cancel booking' }),
    )
    await user.click(
      screen.getByRole('button', { name: 'Yes, cancel booking' }),
    )

    await waitFor(() =>
      expect(screen.getByText('Login destination')).toBeInTheDocument(),
    )
    expect(authContext.logout).toHaveBeenCalledOnce()
  })
})
