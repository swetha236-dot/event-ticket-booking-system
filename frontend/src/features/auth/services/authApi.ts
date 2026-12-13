import axios from 'axios'
import {
  apiClient,
  clearAccessToken,
  setAccessToken,
} from '../../../lib/apiClient'
import type {
  ApiEnvelope,
  AuthCredentials,
  AuthResult,
  PublicUser,
  RegistrationDetails,
} from '../types/auth'

export async function loginUser(
  credentials: AuthCredentials,
): Promise<PublicUser> {
  const response = await apiClient.post<ApiEnvelope<AuthResult>>(
    '/auth/login',
    credentials,
  )

  setAccessToken(response.data.data.token)
  return response.data.data.user
}

export async function registerUser(
  details: RegistrationDetails,
): Promise<PublicUser> {
  const response = await apiClient.post<ApiEnvelope<AuthResult>>(
    '/auth/register',
    {
      name: details.name,
      email: details.email,
      password: details.password,
    },
  )

  return response.data.data.user
}

export async function fetchCurrentUser(): Promise<PublicUser | null> {
  try {
    const response = await apiClient.get<ApiEnvelope<{ user: PublicUser }>>(
      '/auth/me',
    )

    return response.data.data.user
  } catch (error) {
    if (
      axios.isAxiosError(error) &&
      [401, 404].includes(error.response?.status ?? 0)
    ) {
      clearAccessToken()
      return null
    }

    throw error
  }
}
