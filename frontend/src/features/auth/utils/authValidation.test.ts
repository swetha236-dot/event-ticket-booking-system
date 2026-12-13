import { describe, expect, it } from 'vitest'
import {
  toRegistrationDetails,
  validateLogin,
  validateRegistration,
  type RegistrationFormValues,
} from './authValidation'

const validRegistration: RegistrationFormValues = {
  name: 'Taylor Guest',
  email: 'taylor@example.com',
  password: 'securepass',
  confirmPassword: 'securepass',
}

describe('validateLogin', () => {
  it('requires a valid email address and a non-empty password', () => {
    expect(validateLogin({ email: '', password: '' })).toMatchObject({
      email: expect.any(String),
      password: expect.any(String),
    })
  })

  it('accepts a valid email and password', () => {
    expect(
      validateLogin({ email: '  taylor@example.com ', password: 'secret' }),
    ).toEqual({})
  })
})

describe('validateRegistration', () => {
  it('requires a confirmation password', () => {
    expect(
      validateRegistration({
        ...validRegistration,
        password: '',
        confirmPassword: '',
      }).confirmPassword,
    ).toBe('Confirm your password.')
  })

  it('enforces backend name, password, and confirmation rules', () => {
    expect(
      validateRegistration({
        ...validRegistration,
        name: ' A ',
        password: 'short',
        confirmPassword: 'different',
      }),
    ).toMatchObject({
      name: expect.any(String),
      password: expect.any(String),
      confirmPassword: 'Passwords do not match.',
    })
  })

  it('rejects passwords that exceed the backend UTF-8 byte limit', () => {
    const password = 'é'.repeat(37)
    expect(
      validateRegistration({
        ...validRegistration,
        password,
        confirmPassword: password,
      }).password,
    ).toBe('Password must be no more than 72 bytes.')
  })

  it('sends only backend-supported fields after successful validation', () => {
    expect(toRegistrationDetails(validRegistration)).toEqual({
      name: 'Taylor Guest',
      email: 'taylor@example.com',
      password: 'securepass',
    })
  })
})
