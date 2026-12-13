import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FavoritesProvider } from '../context/FavoritesProvider'
import { fetchUpcomingEvents } from '../services/eventApi'
import type { PublicEvent, UpcomingEventsPage } from '../types/event'
import { EventsPage } from './EventsPage'

vi.mock('../services/eventApi', () => ({
  fetchUpcomingEvents: vi.fn(),
}))

const firstEvent: PublicEvent = {
  id: 'event-1',
  title: 'Indie Music Night',
  description: 'Live local music in a welcoming venue.',
  date: '2035-09-10T18:30:00.000Z',
  location: 'North Hall',
  ticketPrice: 42,
  totalSeats: 120,
  availableSeats: 84,
  status: 'upcoming',
  createdBy: 'admin-1',
  createdAt: '2035-01-01T10:00:00.000Z',
  updatedAt: '2035-01-01T10:00:00.000Z',
}

const secondEvent: PublicEvent = {
  ...firstEvent,
  id: 'event-2',
  title: 'Contemporary Dance',
  description: 'An evening of new performance.',
  location: 'East Theatre',
}

function eventsPage(
  events: PublicEvent[],
  page = 1,
  totalPages = 1,
  total = events.length,
): UpcomingEventsPage {
  return {
    events,
    pagination: {
      page,
      limit: 9,
      total,
      totalPages,
    },
  }
}

function renderEventsPage(path = '/events', historyEntries?: string[]) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter
        initialEntries={historyEntries ?? [path]}
        initialIndex={historyEntries ? historyEntries.length - 1 : 0}
      >
        <FavoritesProvider>
          <Routes>
            <Route element={<EventsPage />} path="/events" />
            <Route
              element={<p>Event details destination</p>}
              path="/events/:eventId"
            />
          </Routes>
        </FavoritesProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

beforeEach(() => {
  window.localStorage.clear()
})

describe('EventsPage', () => {
  it('renders the page heading and event information from the API', async () => {
    vi.mocked(fetchUpcomingEvents).mockResolvedValue(
      eventsPage([firstEvent]),
    )
    renderEventsPage()

    expect(
      await screen.findByRole('heading', { name: 'Upcoming Events' }),
    ).toBeInTheDocument()
    expect((await screen.findAllByText('Indie Music Night')).length).toBeGreaterThan(0)
    expect(screen.getAllByText('North Hall').length).toBeGreaterThan(0)
    expect(screen.getByText(/84\s*of\s*120\s*seats/)).toBeInTheDocument()
    expect(screen.queryByText('$42')).not.toBeInTheDocument()
    expect(screen.getByText('Page 1 of 1')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Previous events page' }),
    ).toBeDisabled()
    expect(
      screen.getByRole('button', { name: 'Next events page' }),
    ).toBeDisabled()
  })

  it('shows a loading state while the events request is pending', () => {
    vi.mocked(fetchUpcomingEvents).mockReturnValue(
      new Promise<UpcomingEventsPage>(() => {}),
    )
    renderEventsPage()

    expect(screen.getByRole('status')).toHaveTextContent(
      'Loading upcoming events',
    )
  })

  it('shows an error and retry action when the API fails', async () => {
    vi.mocked(fetchUpcomingEvents).mockRejectedValue({
      isAxiosError: true,
    })
    renderEventsPage()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not reach the server. Check your connection and try again.',
    )
    expect(screen.getByRole('button', { name: 'Try again' })).toBeEnabled()
  })

  it('shows an empty state when the API returns no events', async () => {
    vi.mocked(fetchUpcomingEvents).mockResolvedValue(eventsPage([], 1, 0, 0))
    renderEventsPage()

    expect(
      await screen.findByRole('heading', { name: 'No upcoming events yet' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('navigation', { name: 'Event pages' }),
    ).not.toBeInTheDocument()
  })

  it('preserves saved events when removing the search filter chip', async () => {
    const user = userEvent.setup()
    window.localStorage.setItem(
      'eventbook.saved-event-ids',
      JSON.stringify([firstEvent.id]),
    )
    vi.mocked(fetchUpcomingEvents).mockResolvedValue(
      eventsPage([firstEvent, secondEvent]),
    )
    renderEventsPage('/events?saved=1&q=music')

    await screen.findAllByText('Indie Music Night')
    await user.click(
      screen.getByRole('button', { name: 'Remove filter Search: music' }),
    )

    expect(screen.getByRole('checkbox', { name: /Saved events/ })).toBeChecked()
    expect(
      screen.getByRole('button', { name: 'Remove filter Saved events' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('searchbox', { name: 'Search events on this page' }),
    ).toHaveValue('')
  })

  it('preserves the search when removing the saved-events filter chip', async () => {
    const user = userEvent.setup()
    window.localStorage.setItem(
    'eventbook.saved-event-ids',
    JSON.stringify([firstEvent.id]),
    )
    vi.mocked(fetchUpcomingEvents).mockResolvedValue(
    eventsPage([firstEvent, secondEvent]),
    )
    renderEventsPage('/events?saved=1&q=local')

    await screen.findAllByText('Indie Music Night')
    await user.click(
    screen.getByRole('button', { name: 'Remove filter Saved events' }),
    )

    expect(screen.getByRole('checkbox', { name: /Saved events/ })).not.toBeChecked()
    expect(
    screen.getByRole('searchbox', { name: 'Search events on this page' }),
    ).toHaveValue('local')
    expect(
    screen.getByRole('button', { name: 'Remove filter Search: local' }),
    ).toBeInTheDocument()
  })

  it('filters only the current page by title, description, or venue', async () => {
    const user = userEvent.setup()
    vi.mocked(fetchUpcomingEvents).mockResolvedValue(
      eventsPage([firstEvent, secondEvent]),
    )
    renderEventsPage()
    await screen.findAllByText('Indie Music Night')

    await user.type(
      screen.getByRole('searchbox', { name: 'Search events on this page' }),
      'east theatre',
    )
    await user.click(screen.getByRole('button', { name: 'Search' }))

    const results = await screen.findByRole('region', { name: 'Explore events' })
    expect(within(results).getAllByText('Contemporary Dance').length).toBeGreaterThan(0)
    expect(within(results).queryAllByText('Indie Music Night')).toHaveLength(0)
    expect(fetchUpcomingEvents).toHaveBeenCalledTimes(1)
  })

  it('shows only locally saved events when opened from the saved events link', async () => {
    window.localStorage.setItem(
      'eventbook.saved-event-ids',
      JSON.stringify([secondEvent.id]),
    )
    vi.mocked(fetchUpcomingEvents).mockResolvedValue(
      eventsPage([firstEvent, secondEvent]),
    )
    renderEventsPage('/events?saved=1')

    const results = await screen.findByRole('region', { name: 'Explore events' })
    expect((await within(results).findAllByText('Contemporary Dance')).length).toBeGreaterThan(0)
    expect(within(results).queryAllByText('Indie Music Night')).toHaveLength(0)
    expect(
      screen.getByRole('checkbox', { name: /Saved events/ }),
    ).toBeChecked()
  })

  it('navigates to the selected event details route', async () => {
    const user = userEvent.setup()
    vi.mocked(fetchUpcomingEvents).mockResolvedValue(
      eventsPage([firstEvent]),
    )
    renderEventsPage()

    await user.click(
      await screen.findByRole('link', { name: 'View details for Indie Music Night' }),
    )

    expect(
      await screen.findByText('Event details destination'),
    ).toBeInTheDocument()
  })

  it('loads the next page and disables controls at pagination boundaries', async () => {
    const user = userEvent.setup()
    vi.mocked(fetchUpcomingEvents).mockImplementation(async (page) =>
      page === 1
        ? eventsPage([firstEvent], 1, 2, 10)
        : eventsPage([secondEvent], 2, 2, 10),
    )
    renderEventsPage()

    await screen.findAllByText('Indie Music Night')
    expect(
      screen.getAllByRole('button', { name: 'Previous events page' })[0],
    ).toBeDisabled()

    await user.click(
      screen.getAllByRole('button', { name: 'Next events page' })[0],
    )
    expect((await screen.findAllByText('Contemporary Dance')).length).toBeGreaterThan(0)
    expect(fetchUpcomingEvents).toHaveBeenLastCalledWith(2)
    expect(
      screen.getAllByRole('button', { name: 'Next events page' })[0],
    ).toBeDisabled()

    await user.click(
      screen.getAllByRole('button', { name: 'Previous events page' })[0],
    )
    await waitFor(() => {
      expect(fetchUpcomingEvents).toHaveBeenLastCalledWith(1)
    })
  })
})
