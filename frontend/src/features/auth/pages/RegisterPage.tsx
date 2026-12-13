import { useState, type FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../../../components/ui/Button'
import { TextField } from '../../../components/ui/TextField'
import { getApiErrorMessage } from '../../../lib/apiErrors'
import { AuthPageLayout } from '../components/AuthPageLayout'
import { PasswordField } from '../components/PasswordField'
import { registerUser } from '../services/authApi'
import {
  toRegistrationDetails,
  validateRegistration,
  type FormErrors,
  type RegistrationFormValues,
} from '../utils/authValidation'

export function RegisterPage() {
  const navigate = useNavigate()
  const mutation = useMutation({ mutationFn: registerUser })
  const [values, setValues] = useState<RegistrationFormValues>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [fieldErrors, setFieldErrors] = useState<
    FormErrors<RegistrationFormValues>
  >({})
  const [formError, setFormError] = useState<string | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const errors = validateRegistration(values)
    setFieldErrors(errors)

    if (Object.keys(errors).length > 0) {
      return
    }

    setFormError(null)

    try {
      const registeredUser = await mutation.mutateAsync(
        toRegistrationDetails(values),
      )
      navigate('/login', {
        replace: true,
        state: {
          registrationSuccess: true,
          registeredEmail: registeredUser.email,
        },
      })
    } catch (error) {
      setFormError(
        getApiErrorMessage(
          error,
          'We could not create your account. Please try again.',
        ),
      )
    }
  }

  return (
    <AuthPageLayout
      description="Create an account to find events and book tickets."
      eyebrow="JOIN THE EXPERIENCE"
      footer={
        <>
          Already have an account? <Link to="/login">Sign in</Link>
        </>
      }
      title="Create your account"
    >
      <form className="auth-form" noValidate onSubmit={handleSubmit}>
        {formError && (
          <p className="auth-form__error" role="alert">
            {formError}
          </p>
        )}
        <TextField
          autoComplete="name"
          error={fieldErrors.name}
          id="register-name"
          label="Full name"
          maxLength={80}
          minLength={2}
          name="name"
          onChange={(event) => {
            setValues((current) => ({ ...current, name: event.target.value }))
            setFieldErrors((current) => ({ ...current, name: undefined }))
            setFormError(null)
          }}
          required
          value={values.name}
        />
        <TextField
          autoComplete="email"
          error={fieldErrors.email}
          id="register-email"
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
          autoComplete="new-password"
          error={fieldErrors.password}
          hint="Use 8–72 characters. Passwords are also limited to 72 UTF-8 bytes."
          id="register-password"
          label="Password"
          maxLength={72}
          minLength={8}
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
        <PasswordField
          autoComplete="new-password"
          error={fieldErrors.confirmPassword}
          id="register-confirm-password"
          label="Confirm password"
          maxLength={72}
          name="confirmPassword"
          onChange={(event) => {
            setValues((current) => ({
              ...current,
              confirmPassword: event.target.value,
            }))
            setFieldErrors((current) => ({
              ...current,
              confirmPassword: undefined,
            }))
            setFormError(null)
          }}
          required
          value={values.confirmPassword}
        />
        <Button
          className="auth-form__submit"
          disabled={mutation.isPending}
          type="submit"
        >
          {mutation.isPending ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
    </AuthPageLayout>
  )
}
