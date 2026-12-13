import axios from 'axios'

interface ApiValidationError {
  field?: string
  message?: string
}

interface ApiErrorBody {
  message?: string
  errors?: ApiValidationError[]
}

export function getApiErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (!axios.isAxiosError<ApiErrorBody>(error)) {
    return fallback
  }

  if (!error.response) {
    return 'Could not reach the server. Check your connection and try again.'
  }

  const validationErrors = error.response.data?.errors
    ?.map(({ field, message }) =>
      field && message ? `${field}: ${message}` : message,
    )
    .filter((message): message is string => Boolean(message))

  if (validationErrors?.length) {
    return validationErrors.join(' ')
  }

  return error.response.data?.message || fallback
}
