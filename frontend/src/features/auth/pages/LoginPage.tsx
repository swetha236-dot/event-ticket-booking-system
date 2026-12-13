import { useState, type FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Link, useLocation } from 'react-router-dom'
import { Button } from '../../../components/ui/Button'
import { TextField } from '../../../components/ui/TextField'
import { useAuth } from '../context/useAuth'
import { AuthPageLayout } from '../components/AuthPageLayout'
import { PasswordField } from '../components/PasswordField'
import { getApiErrorMessage } from '../../../lib/apiErrors'
import {
  toLoginCredentials,
  validateLogin,
  type FormErrors,
  type LoginFormValues,
} from '../utils/authValidation'

interface LoginLocationState {
  registrationSuccess?: boolean
  registeredEmail?: string
}

function wasJustRegistered(state: unknown): boolean {
  return (
    typeof state === 'object' &&
    state !== null &&
    'registrationSuccess' in state &&
    (state as LoginLocationState).registrationSuccess === true
  )
}

function getRegisteredEmail(state: unknown): string {
  if (!wasJustRegistered(state)) {
    return ''
  }

  const email = (state as LoginLocationState).registeredEmail
  return typeof email === 'string' ? email : ''
}

export function LoginPage() {
  const { login } = useAuth()
  const location = useLocation()
  const mutation = useMutation({ mutationFn: login })
  const [values, setValues] = useState<LoginFormValues>(() => ({
    email: getRegisteredEmail(location.state),
    password: '',
  }))
  const [fieldErrors, setFieldErrors] = useState<
    FormErrors<LoginFormValues>
  >({})
  const [formError, setFormError] = useState<string | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const errors = validateLogin(values)
    setFieldErrors(errors)

    if (Object.keys(errors).length > 0) {
      return
    }

    setFormError(null)

    try {
      await mutation.mutateAsync(toLoginCredentials(values))
    } catch (error) {
      setFormError(
        getApiErrorMessage(error, 'We could not sign you in. Please try again.'),
      )
    }
  }

  return (
    <AuthPageLayout
      description="Sign in to discover events and manage your tickets."
      eyebrow="YOUR NEXT EXPERIENCE AWAITS"
      footer={
        <>
          New to Event Ticket Booking?{' '}
          <Link to="/register">Create an account</Link>
        </>
      }
      title="Welcome back"
    >
      {wasJustRegistered(location.state) && (
        <p className="auth-form__notice" role="status">
          Your account is ready. Sign in to continue.
        </p>
      )}
      <form className="auth-form" noValidate onSubmit={handleSubmit}>
        {formError && (
          <p className="auth-form__error" role="alert">
            {formError}
          </p>
        )}
        <TextField
          autoComplete="email"
          error={fieldErrors.email}
          id="login-email"
          label="Email address"
          maxLength={254}
          name="email"
          onChange={(event) => {
            setValues((current) => ({ ...current, email: event.target.value }))
            setFieldErrors((current) => ({ ...current, email: undefined }))
            setFormError(null)
          }}
          required
          type="email"
          value={values.email}
        />
        <PasswordField
          autoComplete="current-password"
          error={fieldErrors.password}
          id="login-password"
          label="Password"
          maxLength={72}
          name="password"
          onChange={(event) => {
            setValues((current) => ({
              ...current,
              password: event.target.value,
            }))
            setFieldErrors((current) => ({ ...current, password: undefined }))
            setFormError(null)
          }}
          required
          value={values.password}
        />
        <Button
          className="auth-form__submit"
          disabled={mutation.isPending}
          type="submit"
        >
          {mutation.isPending ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
    </AuthPageLayout>
  )
}
