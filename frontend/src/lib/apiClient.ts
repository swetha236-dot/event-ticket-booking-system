import axios from 'axios'

const accessTokenKey = 'event-ticket-booking.access-token'
const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim()

if (import.meta.env.PROD && !configuredBaseUrl) {
  throw new Error('VITE_API_BASE_URL must be configured for production.')
}

export const getAccessToken = (): string | null =>
  window.sessionStorage.getItem(accessTokenKey)

export const setAccessToken = (token: string): void => {
  window.sessionStorage.setItem(accessTokenKey, token)
}

export const clearAccessToken = (): void => {
  window.sessionStorage.removeItem(accessTokenKey)
}

export const apiClient = axios.create({
  baseURL: configuredBaseUrl || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken()

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      clearAccessToken()
    }

    return Promise.reject(error)
  },
)
