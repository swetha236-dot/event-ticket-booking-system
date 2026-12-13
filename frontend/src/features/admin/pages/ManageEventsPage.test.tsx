import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { useAuth } from '../../auth/context/useAuth'
import type { AuthContextValue } from '../../auth/context/AuthContext'
import type { PublicUser } from '../../auth/types/auth'
import {
  cancelEvent,
  fetchEventById,
  fetchUpcomingEvents,
  updateEvent,
} from '../../events/services/eventApi'
import type { PublicEvent, UpcomingEventsPage } from '../../events/types/event'
import { AdminRoute } from '../../../routes/RouteGuards'
import { ManageEventsPage } from './ManageEventsPage'

vi.mock('../../auth/context/useAuth', () => ({
  useAuth: vi.fn(),
}))

vi.mock('../../events/services/eventApi', () => ({
  cancelEvent: vi.fn(),
  fetchEventById: vi.fn(),
  fetchUpcomingEvents: vi.fn(),
  updateEvent: vi.fn(),
}))

const admin: PublicUser = {
  id: '67a1b2c3d4e5f60718293a00',
  name: 'Alex Admin',
  email: 'alex@example.com',
  role: 'admin',
}
const customer: PublicUser = { ...admin, role: 'user' }
const logout = vi.fn()
const authContext: AuthContextValue = {
  user: admin,
  isAuthenticated: true,
  isLoading: false,
  initializationError: null,
  login: vi.fn(),
  logout,
  retryInitialization: vi.fn(),
}

const firstEvent: PublicEvent = {
  id: '67a1b2c3d4e5f60718293a4b',
  title: 'Tech Summit',
  description: 'A summit for technology teams.',
  date: '2035-09-10T18:30:00.000Z',
  location: 'North Hall',
  ticketPrice: 499,
  totalSeats: 120,
  availableSeats: 80,
  status: 'upcoming',
  createdBy: admin.id,
  createdAt: '2035-01-01T10:00:00.000Z',
  updatedAt: '2035-01-01T10:00:00.000Z',
}

const secondEvent: PublicEvent = {
  ...firstEvent,
  id: '67a1b2c3d4e5f60718293a5c',
  title: 'Design Forum',
  location: 'East Theatre',
}

const queryClients: QueryClient[] = []

function eventsPage(
  events: PublicEvent[],
  page = 1,
  totalPages = 1,
  total = events.length,
): UpcomingEventsPage {
  return {
    events,
    pagination: { page, limit: 9, total, totalPages },
  }
}

function renderManageEvents() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })
  queryClients.push(queryClient)

  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/admin/events']}>
        <Routes>
          <Route element={<AdminRoute />}>
            <Route
              element={<ManageEventsPage />}
              path="/admin/events"
            />
          </Route>
          <Route element={<p>Customer events page</p>} path="/events" />
          <Route element={<p>Login page</p>} path="/login" />
          <Route element={<p>Create Event destination</p>} path="/admin/events/create" />
          <Route
            element={<p>Event details destination</p>}
            path="/events/:eventId"
          />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )

  return queryClient
}

beforeEach(() => {
  vi.mocked(useAuth).mockReturnValue(authContext)
  vi.mocked(fetchUpcomingEvents).mockResolvedValue(eventsPage([firstEvent]))
})

afterEach(() => {
  cleanup()
  queryClients.splice(0).forEach((client) => client.clear())
  vi.restoreAllMocks()
  vi.clearAllMocks()
})

describe('ManageEventsPage', () => {
  it('protects the Manage Events route from customers and signed-out visitors', () => {
    vi.mocked(useAuth).mockReturnValue({
      ...authContext,
      user: customer,
    })
    renderManageEvents()
    expect(screen.getByText('Customer events page')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Manage Events' }),
    ).not.toBeInTheDocument()

    cleanup()
    vi.mocked(useAuth).mockReturnValue({
      ...authContext,
      isAuthenticated: false,
      user: null,
    })
    renderManageEvents()
    expect(screen.getByText('Login page')).toBeInTheDocument()
  })

  it('renders actual event fields and states that only upcoming events are listed', async () => {
    renderManageEvents()

    expect(
      await screen.findByRole('heading', { name: 'Manage Events' }),
    ).toBeInTheDocument()
    expect(
      await screen.findByRole('heading', { name: 'Tech Summit' }),
    ).toBeInTheDocument()
    expect(screen.getByText('North Hall')).toBeInTheDocument()
    expect(screen.getByText('Upcoming')).toBeInTheDocument()
    expect(screen.getByText('80 available of 120')).toBeInTheDocument()
    expect(screen.getByText('499')).toBeInTheDocument()
    expect(screen.getByText(firstEvent.id)).toBeInTheDocument()
    expect(screen.getByText(/Past and cancelled events are not included/i)).toBeInTheDocument()
    expect(screen.queryByRole('search')).not.toBeInTheDocument()
    expect(fetchUpcomingEvents).toHaveBeenCalledWith(1)
  })

  it('shows a loading skeleton while the list request is pending', () => {
    vi.mocked(fetchUpcomingEvents).mockReturnValue(
      new Promise<UpcomingEventsPage>(() => {}),
    )
    renderManageEvents()

    expect(screen.getByRole('status')).toHaveTextContent('Loading events')
  })

  it('shows a real empty state and Create Event navigation', async () => {
    vi.mocked(fetchUpcomingEvents).mockResolvedValue(eventsPage([]))
    const user = userEvent.setup()
    renderManageEvents()

    expect(
      await screen.findByRole('heading', { name: 'No upcoming events' }),
    ).toBeInTheDocument()
    await user.click(
      screen.getAllByRole('link', { name: 'Create Event' })[1],
    )
    expect(screen.getByText('Create Event destination')).toBeInTheDocument()
  })

  it('shows errors and retries the event list request', async () => {
    const user = userEvent.setup()
    vi.mocked(fetchUpcomingEvents)
      .mockRejectedValueOnce({
        isAxiosError: true,
        message: 'Network Error',
      })
      .mockResolvedValueOnce(eventsPage([firstEvent]))
    renderManageEvents()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not reach the server. Check your connection and try again.',
    )
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('heading', { name: 'Tech Summit' })).toBeInTheDocument()
  })

  it('signs out and redirects to login after an unauthorized list response', async () => {
    vi.mocked(fetchUpcomingEvents).mockRejectedValue({
      isAxiosError: true,
      response: {
        status: 401,
        data: { success: false, message: 'The bearer token is invalid.' },
      },
    })
    renderManageEvents()

    expect(await screen.findByText('Login page')).toBeInTheDocument()
    expect(logout).toHaveBeenCalledOnce()
  })

  it('paginates using the backend page count', async () => {
    const user = userEvent.setup()
    vi.mocked(fetchUpcomingEvents).mockImplementation(async (page) =>
      page === 1
        ? eventsPage([firstEvent], 1, 2, 10)
        : eventsPage([secondEvent], 2, 2, 10),
    )
    renderManageEvents()
    await screen.findByRole('heading', { name: 'Tech Summit' })

    expect(screen.getByText('Page 1 of 2')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Next' }))

    expect(await screen.findByRole('heading', { name: 'Design Forum' })).toBeInTheDocument()
    expect(fetchUpcomingEvents).toHaveBeenLastCalledWith(2)
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
  })

  it('refreshes the current page on demand', async () => {
    const user = userEvent.setup()
    renderManageEvents()
    await screen.findByRole('heading', { name: 'Tech Summit' })

    await user.click(screen.getByRole('button', { name: 'Refresh' }))
    await waitFor(() => expect(fetchUpcomingEvents).toHaveBeenCalledTimes(2))
  })

  it('navigates to event details', async () => {
    const user = userEvent.setup()
    renderManageEvents()

    await user.click(
      await screen.findByRole('link', { name: 'View details for Tech Summit' }),
    )
    expect(screen.getByText('Event details destination')).toBeInTheDocument()
  })

  it('requires explicit cancellation confirmation and sends no request if declined', async () => {
    const user = userEvent.setup()
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
    renderManageEvents()
    await screen.findByRole('heading', { name: 'Tech Summit' })

    await user.click(screen.getByRole('button', { name: 'Cancel event' }))

    expect(confirm).toHaveBeenCalledWith(
      expect.stringContaining('Tech Summit'),
    )
    expect(confirm).toHaveBeenCalledWith(
      expect.stringContaining('Existing booking references are preserved.'),
    )
    expect(cancelEvent).not.toHaveBeenCalled()
  })

  it('cancels only after backend confirmation and invalidates affected queries', async () => {
    const user = userEvent.setup()
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true)
    let listRequests = 0
    vi.mocked(fetchUpcomingEvents).mockImplementation(async () => {
      listRequests += 1
      return listRequests === 1
        ? eventsPage([firstEvent])
        : eventsPage([])
    })
    const queryClient = renderManageEvents()
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries')
    vi.mocked(cancelEvent).mockResolvedValue({
      ...firstEvent,
      status: 'cancelled',
    })

    await screen.findByRole('heading', { name: 'Tech Summit' })
    await user.click(screen.getByRole('button', { name: 'Cancel event' }))

    expect(confirm).toHaveBeenCalledOnce()
    expect(vi.mocked(cancelEvent).mock.calls[0][0]).toBe(firstEvent.id)
    expect(await screen.findByRole('status')).toHaveTextContent(
      'Tech Summit" has been cancelled.',
    )
    await waitFor(() => {
      expect(
        screen.queryByRole('heading', { name: 'Tech Summit' }),
      ).not.toBeInTheDocument()
    })
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['events', 'upcoming'],
    })
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['events', 'detail', firstEvent.id],
    })
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['bookings'],
    })
    expect(fetchUpcomingEvents).toHaveBeenCalledTimes(2)
  })

  it('prevents a second cancellation while the request is pending', async () => {
    const user = userEvent.setup()
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    vi.mocked(cancelEvent).mockReturnValue(
      new Promise<PublicEvent>(() => {}),
    )
    renderManageEvents()
    await screen.findByRole('heading', { name: 'Tech Summit' })

    await user.click(screen.getByRole('button', { name: 'Cancel event' }))

    const cancellingButton = screen.getByRole('button', { name: 'Cancelling…' })
    expect(cancellingButton).toBeDisabled()
    await user.click(cancellingButton)
    expect(cancelEvent).toHaveBeenCalledOnce()
  })

  it('shows a conflict when an event can no longer be cancelled', async () => {
    const user = userEvent.setup()
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    vi.mocked(cancelEvent).mockRejectedValue({
      isAxiosError: true,
      response: {
        status: 409,
        data: { success: false, message: 'Event is already cancelled.' },
      },
    })
    renderManageEvents()
    await screen.findByRole('heading', { name: 'Tech Summit' })

    await user.click(screen.getByRole('button', { name: 'Cancel event' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Event is already cancelled.',
    )
    expect(screen.getByRole('heading', { name: 'Tech Summit' })).toBeInTheDocument()
  })

  it('loads the event detail endpoint before editing', async () => {
    const user = userEvent.setup()
    vi.mocked(fetchEventById).mockResolvedValue(firstEvent)
    renderManageEvents()
    await screen.findByRole('heading', { name: 'Tech Summit' })

    await user.click(screen.getByRole('button', { name: 'Edit' }))

    expect(
      await screen.findByRole('form', { name: 'Edit Tech Summit' }),
    ).toBeInTheDocument()
    expect(fetchEventById).toHaveBeenCalledWith(firstEvent.id)
    expect(screen.getByLabelText('Event title')).toHaveValue('Tech Summit')
    expect(
      screen.getByText('40 seats are already booked; capacity cannot be reduced below this.'),
    ).toBeInTheDocument()
  })

  it('prevents reducing capacity below already booked seats', async () => {
    const user = userEvent.setup()
    vi.mocked(fetchEventById).mockResolvedValue(firstEvent)
    renderManageEvents()
    await screen.findByRole('heading', { name: 'Tech Summit' })
    await user.click(screen.getByRole('button', { name: 'Edit' }))
    await screen.findByRole('form', { name: 'Edit Tech Summit' })

    fireEvent.change(screen.getByLabelText('Total seats'), {
      target: { value: '39' },
    })
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(
      screen.getByText(
        'Capacity cannot be less than the 40 seats already booked.',
      ),
    ).toBeInTheDocument()
    expect(updateEvent).not.toHaveBeenCalled()
  })

  it('updates from the real details and invalidates event and booking queries', async () => {
    const user = userEvent.setup()
    const queryClient = renderManageEvents()
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries')
    vi.mocked(fetchEventById).mockResolvedValue(firstEvent)
    const updatedEvent = {
      ...firstEvent,
      title: 'Updated Tech Summit',
      updatedAt: '2035-02-01T10:00:00.000Z',
    }
    vi.mocked(updateEvent).mockResolvedValue(updatedEvent)

    await screen.findByRole('heading', { name: 'Tech Summit' })
    await user.click(screen.getByRole('button', { name: 'Edit' }))
    await screen.findByRole('form', { name: 'Edit Tech Summit' })
    const title = screen.getByLabelText('Event title')
    await user.clear(title)
    await user.type(title, 'Updated Tech Summit')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Updated Tech Summit" has been updated.',
    )
    expect(updateEvent).toHaveBeenCalledOnce()
    expect(vi.mocked(updateEvent).mock.calls[0][0]).toBe(firstEvent.id)
    expect(vi.mocked(updateEvent).mock.calls[0][1]).toMatchObject({
      title: 'Updated Tech Summit',
      description: firstEvent.description,
      location: firstEvent.location,
      ticketPrice: firstEvent.ticketPrice,
      totalSeats: firstEvent.totalSeats,
    })
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['events', 'upcoming'],
    })
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['events', 'detail'],
    })
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['bookings'],
    })
  })

  it('prevents a second update while the request is pending', async () => {
    const user = userEvent.setup()
    vi.mocked(fetchEventById).mockResolvedValue(firstEvent)
    vi.mocked(updateEvent).mockReturnValue(
      new Promise<PublicEvent>(() => {}),
    )
    renderManageEvents()
    await screen.findByRole('heading', { name: 'Tech Summit' })
    await user.click(screen.getByRole('button', { name: 'Edit' }))
    await screen.findByRole('form', { name: 'Edit Tech Summit' })

    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    const savingButton = screen.getByRole('button', { name: 'Saving…' })
    expect(savingButton).toBeDisabled()
    await user.click(savingButton)
    expect(updateEvent).toHaveBeenCalledOnce()
  })

  it('preserves form values and displays update conflict errors', async () => {
    const user = userEvent.setup()
    vi.mocked(fetchEventById).mockResolvedValue(firstEvent)
    vi.mocked(updateEvent).mockRejectedValue({
      isAxiosError: true,
      response: {
        status: 409,
        data: {
          success: false,
          message: 'Total seats cannot be less than already booked seats.',
        },
      },
    })
    renderManageEvents()
    await screen.findByRole('heading', { name: 'Tech Summit' })
    await user.click(screen.getByRole('button', { name: 'Edit' }))
    await screen.findByRole('form', { name: 'Edit Tech Summit' })
    const title = screen.getByLabelText('Event title')
    await user.clear(title)
    await user.type(title, 'A revised summit')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Total seats cannot be less than already booked seats.',
    )
    expect(screen.getByLabelText('Event title')).toHaveValue('A revised summit')
  })
})
