import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useAuth } from '../../features/auth/context/useAuth'
import type { AuthContextValue } from '../../features/auth/context/AuthContext'
import type { PublicUser } from '../../features/auth/types/auth'
import { AppLayout } from './AppLayout'

vi.mock('../../features/auth/context/useAuth', () => ({
  useAuth: vi.fn(),
}))

const user: PublicUser = {
  id: 'customer-1',
  name: 'Taylor Guest',
  email: 'taylor@example.com',
  role: 'user',
}

const authContext: AuthContextValue = {
  user,
  isAuthenticated: true,
  isLoading: false,
  initializationError: null,
  login: vi.fn(),
  logout: vi.fn(),
  retryInitialization: vi.fn(),
}

function renderLayout() {
  return render(
    <MemoryRouter initialEntries={['/events']}>
      <Routes>
        <Route element={<AppLayout theme="dark" />} path="/events">
          <Route element={<p>Event listing page</p>} index />
        </Route>
        <Route element={<p>Login page</p>} path="/login" />
      </Routes>
    </MemoryRouter>,
  )
}

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe('AppLayout', () => {
  it('shows customer navigation and signs the user out from the account menu', async () => {
    const userEventInstance = userEvent.setup()
    vi.mocked(useAuth).mockReturnValue(authContext)
    renderLayout()

    expect(screen.getByRole('link', { name: 'EVENTBOOK home' })).toBeVisible()
    const navigation = within(
      screen.getByRole('navigation', { name: 'Customer navigation' }),
    )
    expect(navigation.getByRole('link', { name: 'Events' })).toBeInTheDocument()
    expect(
      navigation.getByRole('link', { name: 'My Bookings' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Event listing page')).toBeInTheDocument()

    await userEventInstance.click(screen.getAllByText('Taylor Guest')[0])
    expect(screen.getByText('taylor@example.com')).toBeVisible()
    await userEventInstance.click(
      screen.getAllByRole('button', { name: 'Sign out' })[0],
    )

    expect(authContext.logout).toHaveBeenCalledOnce()
    expect(await screen.findByText('Login page')).toBeInTheDocument()
  })
})
