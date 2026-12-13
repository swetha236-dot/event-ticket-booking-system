import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { getApiErrorMessage } from '../lib/apiErrors'
import { useAuth } from '../features/auth/context/useAuth'
import type { PublicUser } from '../features/auth/types/auth'

interface RedirectLocation {
  pathname: string
  search?: string
  hash?: string
}

interface RedirectState {
  from?: Partial<RedirectLocation>
}

function getRequestedLocation(state: unknown): RedirectLocation | null {
  if (!state || typeof state !== 'object' || !('from' in state)) {
    return null
  }

  const from = (state as RedirectState).from

  if (!from || typeof from.pathname !== 'string') {
    return null
  }

  return {
    pathname: from.pathname,
    search: typeof from.search === 'string' ? from.search : undefined,
    hash: typeof from.hash === 'string' ? from.hash : undefined,
  }
}

function getHomeLocation(user: PublicUser): string {
  return user.role === 'admin' ? '/admin/dashboard' : '/events'
}

function getDestination(user: PublicUser, requested: RedirectLocation | null) {
  if (!requested) {
    return getHomeLocation(user)
  }

  if (user.role === 'user' && requested.pathname.startsWith('/admin')) {
    return getHomeLocation(user)
  }

  return requested
}

function SessionLoading() {
  return (
    <main aria-live="polite" className="auth-route-state" role="status">
      Checking your session…
    </main>
  )
}

function SessionError({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  return (
    <main className="auth-route-state" role="alert">
      <p>
        {getApiErrorMessage(
          error,
          'We could not verify your session. Check your connection and try again.',
        )}
      </p>
      <Button onClick={retry} variant="secondary">
        Try again
      </Button>
    </main>
  )
}

export function PublicRoute() {
  const { isAuthenticated, isLoading, initializationError, retryInitialization, user } =
    useAuth()
  const location = useLocation()

  if (isLoading) {
    return <SessionLoading />
  }

  if (initializationError) {
    return (
      <SessionError error={initializationError} retry={retryInitialization} />
    )
  }

  if (isAuthenticated && user) {
    return (
      <Navigate
        replace
        to={getDestination(user, getRequestedLocation(location.state))}
      />
    )
  }

  return <Outlet />
}

export function ProtectedRoute() {
  const { isAuthenticated, isLoading, initializationError, retryInitialization } =
    useAuth()
  const location = useLocation()

  if (isLoading) {
    return <SessionLoading />
  }

  if (initializationError) {
    return (
      <SessionError error={initializationError} retry={retryInitialization} />
    )
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        replace
        to="/login"
        state={{
          from: {
            pathname: location.pathname,
            search: location.search,
            hash: location.hash,
          },
        }}
      />
    )
  }

  return <Outlet />
}

export function CustomerRoute() {
  const { user } = useAuth()

  if (user?.role !== 'user') {
    return <Navigate replace to="/admin/dashboard" />
  }

  return <Outlet />
}

export function AdminRoute() {
  const { isAuthenticated, isLoading, initializationError, retryInitialization, user } =
    useAuth()

  if (isLoading) {
    return <SessionLoading />
  }

  if (initializationError) {
    return (
      <SessionError error={initializationError} retry={retryInitialization} />
    )
  }

  if (!isAuthenticated) {
    return <Navigate replace to="/login" />
  }

  if (user?.role !== 'admin') {
    return <Navigate replace to="/events" />
  }

  return <Outlet />
}

export function HomeRoute() {
  const { isAuthenticated, isLoading, initializationError, retryInitialization, user } =
    useAuth()

  if (isLoading) {
    return <SessionLoading />
  }

  if (initializationError) {
    return (
      <SessionError error={initializationError} retry={retryInitialization} />
    )
  }

  return (
    <Navigate
      replace
      to={isAuthenticated && user ? getHomeLocation(user) : '/login'}
    />
  )
}
