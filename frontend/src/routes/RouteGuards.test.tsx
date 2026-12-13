import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import type { ComponentType } from 'react'
import {
  AdminRoute,
  CustomerRoute,
  HomeRoute,
  ProtectedRoute,
  PublicRoute,
} from './RouteGuards'
import { useAuth } from '../features/auth/context/useAuth'
import type { AuthContextValue } from '../features/auth/context/AuthContext'
import type { PublicUser } from '../features/auth/types/auth'

vi.mock('../features/auth/context/useAuth', () => ({
  useAuth: vi.fn(),
}))

const customer: PublicUser = {
  id: 'customer-1',
  name: 'Taylor Guest',
  email: 'taylor@example.com',
  role: 'user',
}

const admin: PublicUser = {
  ...customer,
  id: 'admin-1',
  role: 'admin',
}

const unauthenticated: AuthContextValue = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  initializationError: null,
  login: vi.fn(),
  logout: vi.fn(),
  retryInitialization: vi.fn(),
}

function RouteProbe() {
  const location = useLocation()
  return <p>Current route: {location.pathname}</p>
}

function renderGuard(
  Guard: ComponentType,
  initialPath: string,
  state?: unknown,
  guardedPath = initialPath,
) {
  const alternativePaths = [
    '/events',
    '/my-bookings',
    '/admin/dashboard',
  ].filter((path) => path !== guardedPath)

  return render(
    <MemoryRouter initialEntries={[{ pathname: initialPath, state }]}>
      <Routes>
        <Route element={<Guard />}>
          <Route path={guardedPath} element={<RouteProbe />} />
        </Route>
        {guardedPath !== '/login' && (
          <Route path="/login" element={<p>Login page</p>} />
        )}
        {alternativePaths.map((path) => (
          <Route element={<RouteProbe />} key={path} path={path} />
        ))}
      </Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  vi.mocked(useAuth).mockReturnValue(unauthenticated)
})

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe('protected routes', () => {
  it('redirects signed-out visitors to login and remembers the requested path', () => {
    renderGuard(ProtectedRoute, '/my-bookings')
    expect(screen.getByText('Login page')).toBeInTheDocument()
  })

  it('allows an authenticated customer to access customer pages', () => {
    vi.mocked(useAuth).mockReturnValue({
      ...unauthenticated,
      user: customer,
      isAuthenticated: true,
    })

    renderGuard(ProtectedRoute, '/my-bookings')
    expect(screen.getByText('Current route: /my-bookings')).toBeInTheDocument()
  })
})

describe('admin routes', () => {
  it('redirects customers away from the admin area', () => {
    vi.mocked(useAuth).mockReturnValue({
      ...unauthenticated,
      user: customer,
      isAuthenticated: true,
    })

    renderGuard(AdminRoute, '/admin/dashboard')
    expect(screen.getByText('Current route: /events')).toBeInTheDocument()
  })

  it('allows administrators into the admin area', () => {
    vi.mocked(useAuth).mockReturnValue({
      ...unauthenticated,
      user: admin,
      isAuthenticated: true,
    })

    renderGuard(AdminRoute, '/admin/dashboard')
    expect(
      screen.getByText('Current route: /admin/dashboard'),
    ).toBeInTheDocument()
  })
})

describe('customer routes', () => {
  it('redirects administrators to their separate workspace', () => {
    vi.mocked(useAuth).mockReturnValue({
      ...unauthenticated,
      user: admin,
      isAuthenticated: true,
    })

    renderGuard(CustomerRoute, '/my-bookings')
    expect(
      screen.getByText('Current route: /admin/dashboard'),
    ).toBeInTheDocument()
  })

  it('allows customers to access their account pages', () => {
    vi.mocked(useAuth).mockReturnValue({
      ...unauthenticated,
      user: customer,
      isAuthenticated: true,
    })

    renderGuard(CustomerRoute, '/my-bookings')
    expect(
      screen.getByText('Current route: /my-bookings'),
    ).toBeInTheDocument()
  })
})

describe('public routes', () => {
  it('redirects authenticated users to their role home', () => {
    vi.mocked(useAuth).mockReturnValue({
      ...unauthenticated,
      user: admin,
      isAuthenticated: true,
    })

    renderGuard(PublicRoute, '/login')
    expect(
      screen.getByText('Current route: /admin/dashboard'),
    ).toBeInTheDocument()
  })

  it('returns an authenticated customer to the originally requested page', () => {
    vi.mocked(useAuth).mockReturnValue({
      ...unauthenticated,
      user: customer,
      isAuthenticated: true,
    })

    renderGuard(
      PublicRoute,
      '/login',
      { from: { pathname: '/my-bookings', search: '?page=2' } },
      '/login',
    )
    expect(
      screen.getByText('Current route: /my-bookings'),
    ).toBeInTheDocument()
  })

  it('sends an administrator from the home route to the admin dashboard', () => {
    vi.mocked(useAuth).mockReturnValue({
      ...unauthenticated,
      user: admin,
      isAuthenticated: true,
    })

    renderGuard(HomeRoute, '/')
    expect(
      screen.getByText('Current route: /admin/dashboard'),
    ).toBeInTheDocument()
  })

  it('does not return a customer to a requested admin path', () => {
    vi.mocked(useAuth).mockReturnValue({
      ...unauthenticated,
      user: customer,
      isAuthenticated: true,
    })

    renderGuard(
      PublicRoute,
      '/login',
      { from: { pathname: '/admin/dashboard' } },
      '/login',
    )
    expect(screen.getByText('Current route: /events')).toBeInTheDocument()
  })
})
