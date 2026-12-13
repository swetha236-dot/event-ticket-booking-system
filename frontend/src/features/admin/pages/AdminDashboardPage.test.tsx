import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchUpcomingEvents } from '../../events/services/eventApi'
import type { UpcomingEventsPage } from '../../events/types/event'
import { AdminDashboardPage } from './AdminDashboardPage'

vi.mock('../../events/services/eventApi', () => ({
  fetchUpcomingEvents: vi.fn(),
}))

const eventId = '67a1b2c3d4e5f60718293a4b'
const upcomingEvents: UpcomingEventsPage = {
  events: [
    {
      id: eventId,
      title: 'Tech Summit 2035',
      description: 'A day of talks and shared learning.',
      date: '2035-09-10T18:30:00.000Z',
      location: 'North Hall, Bengaluru',
      ticketPrice: 499,
      totalSeats: 200,
      availableSeats: 74,
      status: 'upcoming',
      createdBy: '67a1b2c3d4e5f60718293a00',
      createdAt: '2035-01-01T10:00:00.000Z',
      updatedAt: '2035-01-01T10:00:00.000Z',
    },
  ],
  pagination: { page: 1, limit: 9, total: 14, totalPages: 2 },
}

function renderDashboard() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <Routes>
          <Route
            element={<AdminDashboardPage />}
            path="/admin/dashboard"
          />
          <Route
            element={<p>Event details destination</p>}
            path="/events/:eventId"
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

describe('AdminDashboardPage', () => {
  it('shows a loading state without presenting placeholder statistics as zero', () => {
    vi.mocked(fetchUpcomingEvents).mockReturnValue(
      new Promise<UpcomingEventsPage>(() => {}),
    )
    renderDashboard()

    expect(screen.getByRole('status')).toHaveTextContent(
      'Loading upcoming events',
    )
    expect(screen.getByLabelText('Loading count')).toBeInTheDocument()
    expect(screen.getByText('Not available')).toBeInTheDocument()
  })

  it('uses the real upcoming event count and fields, and labels unavailable booking statistics', async () => {
    vi.mocked(fetchUpcomingEvents).mockResolvedValue(upcomingEvents)
    renderDashboard()

    expect(
      await screen.findByRole('heading', { name: 'Dashboard' }),
    ).toBeInTheDocument()
    const overview = screen.getByRole('region', {
      name: 'Platform overview',
    })
    expect(await within(overview).findByText('14')).toBeInTheDocument()
    expect(within(overview).getByText('Not available')).toBeInTheDocument()
    expect(
      within(overview).getByText(
        /does not provide an administrator-wide bookings endpoint/,
      ),
    ).toBeInTheDocument()

    expect(
      await screen.findByRole('heading', { name: 'Tech Summit 2035' }),
    ).toBeInTheDocument()
    expect(screen.getByText('North Hall, Bengaluru')).toBeInTheDocument()
    expect(screen.getByText('74')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'View details' }),
    ).toHaveAttribute('href', `/events/${eventId}`)
    expect(screen.getByText(/Showing 1 of 14 upcoming events/)).toBeInTheDocument()
    expect(fetchUpcomingEvents).toHaveBeenCalledWith(1)
  })

  it('shows a real zero and a specific empty state when no upcoming events exist', async () => {
    vi.mocked(fetchUpcomingEvents).mockResolvedValue({
      events: [],
      pagination: { page: 1, limit: 9, total: 0, totalPages: 0 },
    })
    renderDashboard()

    expect(
      await screen.findByRole('heading', { name: 'No upcoming events' }),
    ).toBeInTheDocument()
    expect(screen.getByText('0')).toBeInTheDocument()
  })

  it('shows the API error and retries the real endpoint', async () => {
    const user = userEvent.setup()
    vi.mocked(fetchUpcomingEvents)
      .mockRejectedValueOnce({
        isAxiosError: true,
        response: {
          status: 500,
          data: { success: false, message: 'Internal server error.' },
        },
      })
      .mockResolvedValueOnce(upcomingEvents)
    renderDashboard()

    expect(
      await screen.findByRole('heading', {
        name: 'Upcoming events couldn’t be loaded',
      }),
    ).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Internal server error.',
    )
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(
      await screen.findByRole('heading', { name: 'Tech Summit 2035' }),
    ).toBeInTheDocument()
  })
})
