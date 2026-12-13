import {
  useCallback,
  useMemo,
  type PropsWithChildren,
} from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  clearAccessToken,
  getAccessToken,
} from '../../../lib/apiClient'
import {
  fetchCurrentUser,
  loginUser,
} from '../services/authApi'
import { AuthContext } from './AuthContext'
import type { AuthContextValue } from './AuthContext'
import type { AuthCredentials } from '../types/auth'

const authUserQueryKey = ['auth', 'current-user'] as const

export function AuthProvider({ children }: PropsWithChildren) {
  const queryClient = useQueryClient()
  const hasToken = Boolean(getAccessToken())
  const {
    data: currentUser,
    error,
    isError,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: authUserQueryKey,
    queryFn: fetchCurrentUser,
    enabled: hasToken,
    retry: false,
    staleTime: 5 * 60 * 1000,
  })

  const login = useCallback(
    async (credentials: AuthCredentials) => {
      const user = await loginUser(credentials)
      queryClient.setQueryData(authUserQueryKey, user)
      return user
    },
    [queryClient],
  )

  const logout = useCallback(() => {
    clearAccessToken()
    queryClient.removeQueries({
      predicate: (query) => query.queryKey[0] !== 'auth',
    })
    queryClient.setQueryData(authUserQueryKey, null)
  }, [queryClient])

  const retryInitialization = useCallback(() => {
    void refetch()
  }, [refetch])

  const user = hasToken ? currentUser ?? null : null
  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(hasToken && user),
      isLoading: hasToken && isLoading,
      initializationError: hasToken && isError ? error : null,
      login,
      logout,
      retryInitialization,
    }),
    [
      error,
      hasToken,
      isError,
      isLoading,
      login,
      logout,
      retryInitialization,
      user,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
