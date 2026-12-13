import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchEventById } from '../services/eventApi'
import type { PublicEvent } from '../types/event'
import { EventDetailsPage } from './EventDetailsPage'

vi.mock('../services/eventApi', () => ({
  fetchEventById: vi.fn(),
}))

const eventId = '67a1b2c3d4e5f60718293a4b'
const event: PublicEvent = {
  id: eventId,
  title: 'Tech Summit 2035',
  description: 'A day of talks, ideas, and shared learning.',
  date: '2035-09-10T18:30:00.000Z',
  location: 'North Hall, Bengaluru',
  ticketPrice: 499,
  totalSeats: 200,
  availableSeats: 74,
  status: 'upcoming',
  createdBy: '67a1b2c3d4e5f60718293a00',
  createdAt: '2035-01-01T10:00:00.000Z',
  updatedAt: '2035-01-01T10:00:00.000Z',
}

function renderEventDetails(path = `/events/${eventId}`) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route element={<EventDetailsPage />} path="/events/:eventId" />
          <Route element={<p>Events listing destination</p>} path="/events" />
          <Route
            element={<p>Ticket booking destination</p>}
            path="/events/:eventId/book"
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

describe('EventDetailsPage', () => {
  it('shows a loading state while the event request is pending', () => {
    vi.mocked(fetchEventById).mockReturnValue(new Promise<PublicEvent>(() => {}))
    renderEventDetails()

    expect(screen.getByRole('status')).toHaveTextContent(
      'Loading event details',
    )
  })

  it('renders the selected event and its real availability values', async () => {
    vi.mocked(fetchEventById).mockResolvedValue(event)
    renderEventDetails()

    expect(
      await screen.findByRole('heading', { name: 'Tech Summit 2035' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('A day of talks, ideas, and shared learning.'),
    ).toBeInTheDocument()
    expect(screen.getByText('North Hall, Bengaluru')).toBeInTheDocument()
    expect(screen.getByText('200')).toBeInTheDocument()
    expect(screen.getByText('74')).toBeInTheDocument()
    expect(screen.getByText('499')).toBeInTheDocument()
    expect(
      document.querySelectorAll(`time[datetime="${event.date}"]`),
    ).toHaveLength(2)
    expect(screen.getByText('Upcoming')).toBeInTheDocument()
    expect(screen.queryByText('$499')).not.toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Book Tickets' }),
    ).toHaveAttribute('href', `/events/${eventId}/book`)
    expect(fetchEventById).toHaveBeenCalledWith(eventId)
  })

  it('returns to the events listing from the details page', async () => {
    const user = userEvent.setup()
    vi.mocked(fetchEventById).mockResolvedValue(event)
    renderEventDetails()

    await user.click(await screen.findByRole('link', { name: 'Back to events' }))

    expect(
      await screen.findByText('Events listing destination'),
    ).toBeInTheDocument()
  })

  it('navigates to ticket booking for an available event', async () => {
    const user = userEvent.setup()
    vi.mocked(fetchEventById).mockResolvedValue(event)
    renderEventDetails()

    await user.click(await screen.findByRole('link', { name: 'Book Tickets' }))

    expect(
      await screen.findByText('Ticket booking destination'),
    ).toBeInTheDocument()
  })

  it.each([
    {
      label: 'sold-out event',
      value: { ...event, availableSeats: 0 },
      reason: 'This event is sold out.',
    },
    {
      label: 'cancelled event',
      value: { ...event, status: 'cancelled' as const },
      reason: 'This event has been cancelled and cannot be booked.',
    },
    {
      label: 'event that has started',
      value: { ...event, date: '2000-09-10T18:30:00.000Z' },
      reason: 'This event has already started and is no longer available to book.',
    },
  ])('disables booking for a $label', async ({ value, reason }) => {
    vi.mocked(fetchEventById).mockResolvedValue(value)
    renderEventDetails()

    expect(
      await screen.findByRole('button', { name: 'Book Tickets' }),
    ).toBeDisabled()
    expect(screen.getByRole('status')).toHaveTextContent(reason)
  })

  it('handles an invalid event ID without making an API request', () => {
    renderEventDetails('/events/not-a-mongo-id')

    expect(
      screen.getByRole('heading', { name: 'Invalid event link' }),
    ).toBeInTheDocument()
    expect(fetchEventById).not.toHaveBeenCalled()
    expect(
      screen.getByRole('link', { name: 'Back to events' }),
    ).toHaveAttribute('href', '/events')
  })

  it('shows a not-found state when the event no longer exists', async () => {
    vi.mocked(fetchEventById).mockRejectedValue({
      isAxiosError: true,
      response: {
        status: 404,
        data: { success: false, message: 'Event not found.' },
      },
    })
    renderEventDetails()

    expect(
      await screen.findByRole('heading', { name: 'Event not found' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/may have been removed or is no longer available/),
    ).toBeInTheDocument()
  })

  it('shows an API error and retry action for other failures', async () => {
    vi.mocked(fetchEventById).mockRejectedValue({
      isAxiosError: true,
      response: {
        status: 500,
        data: { success: false, message: 'Internal server error.' },
      },
    })
    renderEventDetails()

    expect(
      await screen.findByRole('heading', {
        name: 'Event details unavailable',
      }),
    ).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Internal server error.',
    )
    expect(screen.getByRole('button', { name: 'Try again' })).toBeEnabled()
  })
})
