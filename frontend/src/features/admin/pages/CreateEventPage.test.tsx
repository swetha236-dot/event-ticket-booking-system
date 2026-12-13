import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { useAuth } from '../../auth/context/useAuth'
import type { AuthContextValue } from '../../auth/context/AuthContext'
import type { PublicUser } from '../../auth/types/auth'
import type { PublicEvent } from '../../events/types/event'
import { createEvent } from '../../events/services/eventApi'
import { AdminRoute } from '../../../routes/RouteGuards'
import { CreateEventPage } from './CreateEventPage'

vi.mock('../../auth/context/useAuth', () => ({
  useAuth: vi.fn(),
}))

vi.mock('../../events/services/eventApi', () => ({
  createEvent: vi.fn(),
}))

const admin: PublicUser = {
  id: '67a1b2c3d4e5f60718293a00',
  name: 'Alex Admin',
  email: 'alex@example.com',
  role: 'admin',
}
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

const createdEvent: PublicEvent = {
  id: '67a1b2c3d4e5f60718293a4b',
  title: 'Product Design Summit',
  description: 'A day for product teams.',
  date: '2099-12-31T18:30:00.000Z',
  location: 'North Hall',
  ticketPrice: 499,
  totalSeats: 120,
  availableSeats: 120,
  status: 'upcoming',
  createdBy: admin.id,
  createdAt: '2099-01-01T10:00:00.000Z',
  updatedAt: '2099-01-01T10:00:00.000Z',
}

const queryClients: QueryClient[] = []

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })
  queryClients.push(queryClient)

  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/admin/events/create']}>
        <Routes>
          <Route element={<AdminRoute />}>
            <Route
              element={<CreateEventPage />}
              path="/admin/events/create"
            />
          </Route>
          <Route
            element={<p>Manage Events destination</p>}
            path="/admin/events"
          />
          <Route element={<p>Customer events destination</p>} path="/events" />
          <Route
            element={<p>Dashboard destination</p>}
            path="/admin/dashboard"
          />
          <Route element={<p>Login destination</p>} path="/login" />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )

  return queryClient
}

async function fillValidForm(
  user: ReturnType<typeof userEvent.setup>,
  title = '  Product Design Summit  ',
) {
  await user.type(screen.getByLabelText('Event title'), title)
  await user.type(
    screen.getByLabelText('Description'),
    '  A day for product teams.  ',
  )
  fireEvent.change(screen.getByLabelText('Event date'), {
    target: { value: '2099-12-31' },
  })
  fireEvent.change(screen.getByLabelText('Event time'), {
    target: { value: '18:30' },
  })
  await user.type(screen.getByLabelText('Venue / location'), '  North Hall  ')
  await user.type(screen.getByLabelText('Ticket price'), '499')
  await user.type(screen.getByLabelText('Total seats'), '120')
}

beforeEach(() => {
  vi.mocked(useAuth).mockReturnValue(authContext)
  vi.mocked(createEvent).mockResolvedValue(createdEvent)
})

afterEach(() => {
  cleanup()
  queryClients.splice(0).forEach((client) => client.clear())
  vi.clearAllMocks()
})

describe('CreateEventPage', () => {
  it('keeps the Create Event route admin-only', () => {
    vi.mocked(useAuth).mockReturnValue({
      ...authContext,
      isAuthenticated: true,
      user: { ...admin, role: 'user' },
    })
    renderPage()

    expect(screen.getByText('Customer events destination')).toBeInTheDocument()
    expect(
      screen.queryByRole('heading', { name: 'Create Event' }),
    ).not.toBeInTheDocument()
  })

  it('redirects signed-out visitors through the login flow', () => {
    vi.mocked(useAuth).mockReturnValue({
      ...authContext,
      isAuthenticated: false,
      user: null,
    })
    renderPage()

    expect(screen.getByText('Login destination')).toBeInTheDocument()
  })

  it('renders every field supported by the event API', () => {
    renderPage()

    expect(
      screen.getByRole('heading', { name: 'Create Event' }),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Event title')).toBeRequired()
    expect(screen.getByLabelText('Description')).toBeRequired()
    expect(screen.getByLabelText('Event date')).toHaveAttribute('type', 'date')
    expect(screen.getByLabelText('Event time')).toHaveAttribute('type', 'time')
    expect(screen.getByLabelText('Venue / location')).toBeRequired()
    expect(screen.getByLabelText('Ticket price')).toHaveAttribute('min', '0')
    expect(screen.getByLabelText('Total seats')).toHaveAttribute('step', '1')
    expect(
      screen.getByText(/converted to ISO 8601 UTC/i),
    ).toBeInTheDocument()
  })

  it('shows required-field errors without sending an API request', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.click(screen.getByRole('button', { name: 'Create Event' }))

    expect(screen.getByText('Enter an event title.')).toBeInTheDocument()
    expect(screen.getByText('Enter an event description.')).toBeInTheDocument()
    expect(screen.getByText('Choose an event date.')).toBeInTheDocument()
    expect(screen.getByText('Choose an event time.')).toBeInTheDocument()
    expect(screen.getByText('Enter a venue or location.')).toBeInTheDocument()
    expect(screen.getByText('Enter a ticket price.')).toBeInTheDocument()
    expect(screen.getByText('Enter the total seat capacity.')).toBeInTheDocument()
    expect(createEvent).not.toHaveBeenCalled()
  })

  it('submits the trimmed fields, numeric values, and local date as UTC', async () => {
    const user = userEvent.setup()
    const queryClient = renderPage()
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries')

    await fillValidForm(user)
    await user.click(screen.getByRole('button', { name: 'Create Event' }))

    expect(
      await screen.findByRole('heading', { name: 'Your event is ready' }),
    ).toBeInTheDocument()
    expect(vi.mocked(createEvent).mock.calls[0][0]).toEqual({
      title: 'Product Design Summit',
      description: 'A day for product teams.',
      date: new Date('2099-12-31T18:30').toISOString(),
      location: 'North Hall',
      ticketPrice: 499,
      totalSeats: 120,
    })
    expect(screen.getByText(createdEvent.id)).toBeInTheDocument()
    expect(screen.getByText(createdEvent.description)).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /Manage Events/ }),
    ).toHaveAttribute('href', '/admin/events')
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['events', 'upcoming'],
    })
  })

  it('rejects a past date and invalid numeric values on the client', async () => {
    const user = userEvent.setup()
    renderPage()
    await fillValidForm(user)

    fireEvent.change(screen.getByLabelText('Event date'), {
      target: { value: '2000-01-01' },
    })
    fireEvent.change(screen.getByLabelText('Ticket price'), {
      target: { value: '-1' },
    })
    fireEvent.change(screen.getByLabelText('Total seats'), {
      target: { value: '1.5' },
    })
    await user.click(screen.getByRole('button', { name: 'Create Event' }))

    expect(
      screen.getByText('Choose a date and time in the future.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Ticket price must be zero or more.'),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Total seats must be a positive whole number.'),
    ).toBeInTheDocument()
    expect(createEvent).not.toHaveBeenCalled()
  })

  it('shows backend validation errors and retains entered values', async () => {
    const user = userEvent.setup()
    vi.mocked(createEvent).mockRejectedValue({
      isAxiosError: true,
      response: {
        status: 400,
        data: {
          success: false,
          message: 'Request validation failed.',
          errors: [{ field: 'title', message: 'Title is already invalid.' }],
        },
      },
    })
    renderPage()
    await fillValidForm(user)
    await user.click(screen.getByRole('button', { name: 'Create Event' }))

    expect(
      await screen.findByText('Title is already invalid.'),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Event title')).toHaveValue(
      '  Product Design Summit  ',
    )
    expect(screen.getByRole('alert')).toHaveTextContent(
      'title: Title is already invalid.',
    )
  })

  it('signs out and redirects to login after an unauthorized response', async () => {
    const user = userEvent.setup()
    vi.mocked(createEvent).mockRejectedValue({
      isAxiosError: true,
      response: {
        status: 401,
        data: { success: false, message: 'The bearer token is invalid.' },
      },
    })
    renderPage()
    await fillValidForm(user)
    await user.click(screen.getByRole('button', { name: 'Create Event' }))

    expect(await screen.findByText('Login destination')).toBeInTheDocument()
    expect(logout).toHaveBeenCalledOnce()
  })

  it('shows forbidden and conflict responses without losing the form', async () => {
    const user = userEvent.setup()
    vi.mocked(createEvent)
      .mockRejectedValueOnce({
        isAxiosError: true,
        response: {
          status: 403,
          data: {
            success: false,
            message: 'Administrator access is required.',
          },
        },
      })
      .mockRejectedValueOnce({
        isAxiosError: true,
        response: { status: 409, data: { success: false, message: 'Conflict.' } },
      })
    renderPage()
    await fillValidForm(user)

    await user.click(screen.getByRole('button', { name: 'Create Event' }))
    expect(
      await screen.findByText('Administrator access is required.'),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Event title')).toHaveValue(
      '  Product Design Summit  ',
    )

    await user.click(screen.getByRole('button', { name: 'Create Event' }))
    expect(
      await screen.findByText(/could not be created because of a conflict/i),
    ).toBeInTheDocument()
    expect(createEvent).toHaveBeenCalledTimes(2)
    expect(logout).not.toHaveBeenCalled()
  })

  it('shows network and server errors and keeps user input', async () => {
    const user = userEvent.setup()
    vi.mocked(createEvent)
      .mockRejectedValueOnce({
        isAxiosError: true,
        message: 'Network Error',
      })
      .mockRejectedValueOnce({
        isAxiosError: true,
        response: {
          status: 500,
          data: { success: false, message: 'Internal server error.' },
        },
      })
    renderPage()
    await fillValidForm(user)

    await user.click(screen.getByRole('button', { name: 'Create Event' }))
    expect(
      await screen.findByText(
        'Could not reach the server. Check your connection and try again.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Event title')).toHaveValue(
      '  Product Design Summit  ',
    )

    await user.click(screen.getByRole('button', { name: 'Create Event' }))
    expect(
      await screen.findByText('Internal server error.'),
    ).toBeInTheDocument()
  })

  it('disables submission and prevents duplicate requests while pending', async () => {
    const user = userEvent.setup()
    vi.mocked(createEvent).mockReturnValue(new Promise(() => {}))
    renderPage()
    await fillValidForm(user)

    const submitButton = screen.getByRole('button', { name: 'Create Event' })
    await user.click(submitButton)

    expect(
      await screen.findByRole('button', { name: /Creating event/ }),
    ).toBeDisabled()
    await user.click(screen.getByRole('button', { name: /Creating event/ }))
    expect(createEvent).toHaveBeenCalledOnce()
  })

  it('supports cancel and back navigation within the admin area', async () => {
    const user = userEvent.setup()
    renderPage()

    await user.click(screen.getByRole('link', { name: 'Cancel' }))
    expect(screen.getByText('Manage Events destination')).toBeInTheDocument()
  })

  it('allows creating another event after the API confirms success', async () => {
    const user = userEvent.setup()
    renderPage()
    await fillValidForm(user, 'First event')
    await user.click(screen.getByRole('button', { name: 'Create Event' }))
    expect(
      await screen.findByRole('heading', { name: 'Your event is ready' }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Create another event' }))
    expect(screen.getByRole('heading', { name: 'Create Event' })).toBeInTheDocument()
    expect(screen.getByLabelText('Event title')).toHaveValue('')
  })
})
