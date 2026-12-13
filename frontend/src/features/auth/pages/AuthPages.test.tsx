import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuth } from '../context/useAuth'
import type { AuthContextValue } from '../context/AuthContext'
import type { PublicUser } from '../types/auth'
import { registerUser } from '../services/authApi'
import { LoginPage } from './LoginPage'
import { RegisterPage } from './RegisterPage'

vi.mock('../context/useAuth', () => ({
  useAuth: vi.fn(),
}))

vi.mock('../services/authApi', () => ({
  registerUser: vi.fn(),
}))

const customer: PublicUser = {
  id: 'customer-1',
  name: 'Taylor Guest',
  email: 'taylor@example.com',
  role: 'user',
}

const authContext: AuthContextValue = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  initializationError: null,
  login: vi.fn(),
  logout: vi.fn(),
  retryInitialization: vi.fn(),
}

function renderAuthPages(initialPath: string) {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

beforeEach(() => {
  vi.mocked(authContext.login).mockReset()
  vi.mocked(registerUser).mockReset()
  vi.mocked(useAuth).mockReturnValue(authContext)
})

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe('LoginPage', () => {
  it('shows field validation and prevents submitting invalid credentials', async () => {
    const user = userEvent.setup()
    renderAuthPages('/login')

    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(screen.getByLabelText('Email address')).toHaveAttribute(
      'aria-invalid',
      'true',
    )
    expect(screen.getByLabelText('Password')).toHaveAttribute(
      'aria-invalid',
      'true',
    )
    expect(authContext.login).not.toHaveBeenCalled()
  })

  it('trims the email before submitting login credentials', async () => {
    const user = userEvent.setup()
    vi.mocked(authContext.login).mockResolvedValue(customer)
    renderAuthPages('/login')

    await user.type(
      screen.getByLabelText('Email address'),
      '  Taylor@Example.com  ',
    )
    await user.type(screen.getByLabelText('Password'), 'securepass')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    await waitFor(() => {
      expect(authContext.login).toHaveBeenCalledWith(
        {
          email: 'Taylor@Example.com',
          password: 'securepass',
        },
        expect.any(Object),
      )
    })
  })

  it('provides an accessible password visibility toggle', async () => {
    const user = userEvent.setup()
    renderAuthPages('/login')

    const password = screen.getByLabelText('Password')
    expect(password).toHaveAttribute('type', 'password')

    await user.click(screen.getByRole('button', { name: 'Show password' }))

    expect(password).toHaveAttribute('type', 'text')
    expect(
      screen.getByRole('button', { name: 'Hide password' }),
    ).toHaveAttribute('aria-pressed', 'true')
  })

  it('shows the backend login error after submission', async () => {
    const user = userEvent.setup()
    vi.mocked(authContext.login).mockRejectedValue({
      isAxiosError: true,
      response: {
        data: {
          success: false,
          message: 'Invalid email or password.',
        },
      },
    })
    renderAuthPages('/login')

    await user.type(screen.getByLabelText('Email address'), 'taylor@example.com')
    await user.type(screen.getByLabelText('Password'), 'not-the-password')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Invalid email or password.',
    )
  })
})

describe('RegisterPage', () => {
  it('enforces field validation before making a registration request', async () => {
    const user = userEvent.setup()
    renderAuthPages('/register')

    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(screen.getByLabelText('Full name')).toHaveAttribute(
      'aria-invalid',
      'true',
    )
    expect(screen.getByLabelText('Confirm password')).toHaveAttribute(
      'aria-invalid',
      'true',
    )
    expect(registerUser).not.toHaveBeenCalled()
  })

  it('registers customers and returns them to login with a success message', async () => {
    const user = userEvent.setup()
    vi.mocked(registerUser).mockResolvedValue(customer)
    renderAuthPages('/register')

    await user.type(screen.getByLabelText('Full name'), 'Taylor Guest')
    await user.type(
      screen.getByLabelText('Email address'),
      'taylor@example.com',
    )
    await user.type(screen.getByLabelText('Password'), 'securepass')
    await user.type(
      screen.getByLabelText('Confirm password'),
      'securepass',
    )
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    await waitFor(() => {
      expect(registerUser).toHaveBeenCalledWith(
        {
          name: 'Taylor Guest',
          email: 'taylor@example.com',
          password: 'securepass',
        },
        expect.any(Object),
      )
    })
    expect(
      await screen.findByRole('status'),
    ).toHaveTextContent('Your account is ready. Sign in to continue.')
    expect(await screen.findByLabelText('Email address')).toHaveValue(
      customer.email,
    )
  })
})
