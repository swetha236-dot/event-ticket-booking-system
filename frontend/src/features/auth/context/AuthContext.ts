import { createContext } from 'react'
import type { AuthCredentials, PublicUser } from '../types/auth'

export interface AuthContextValue {
  user: PublicUser | null
  isAuthenticated: boolean
  isLoading: boolean
  initializationError: unknown
  login: (credentials: AuthCredentials) => Promise<PublicUser>
  logout: () => void
  retryInitialization: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
