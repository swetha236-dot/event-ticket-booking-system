import { z } from 'zod'

const emailSchema = z.string().trim().email().max(254)

const loginSchema = z
  .object({
    email: emailSchema,
    password: z.string().min(1).max(72),
  })
  .strict()

const registrationSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    email: emailSchema,
    password: z
      .string()
      .min(8)
      .max(72)
      .refine((value) => new TextEncoder().encode(value).byteLength <= 72, {
        message: 'Password must be no more than 72 bytes.',
      }),
    confirmPassword: z.string().min(1, 'Confirm your password.'),
  })
  .strict()
  .superRefine(({ password, confirmPassword }, context) => {
    if (password !== confirmPassword) {
      context.addIssue({
        code: 'custom',
        message: 'Passwords do not match.',
        path: ['confirmPassword'],
      })
    }
  })

export interface LoginFormValues {
  email: string
  password: string
}

export interface RegistrationFormValues extends LoginFormValues {
  name: string
  confirmPassword: string
}

export type FormErrors<T> = Partial<Record<keyof T, string>>

function getFieldErrors<T extends object>(
  issues: z.core.$ZodIssue[],
): FormErrors<T> {
  const errors: FormErrors<T> = {}

  for (const issue of issues) {
    const field = issue.path[0]
    if (typeof field === 'string' && !(field in errors)) {
      Object.assign(errors, { [field]: issue.message })
    }
  }

  return errors
}

export function validateLogin(
  values: LoginFormValues,
): FormErrors<LoginFormValues> {
  const result = loginSchema.safeParse(values)
  return result.success ? {} : getFieldErrors<LoginFormValues>(result.error.issues)
}

export function toLoginCredentials(
  values: LoginFormValues,
): { email: string; password: string } {
  const { email, password } = loginSchema.parse(values)
  return { email, password }
}

export function validateRegistration(
  values: RegistrationFormValues,
): FormErrors<RegistrationFormValues> {
  const result = registrationSchema.safeParse(values)
  return result.success
    ? {}
    : getFieldErrors<RegistrationFormValues>(result.error.issues)
}

export function toRegistrationDetails(
  values: RegistrationFormValues,
): { name: string; email: string; password: string } {
  const { name, email, password } = registrationSchema.parse(values)
  return { name, email, password }
}
