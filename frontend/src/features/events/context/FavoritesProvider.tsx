import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react'

import { FavoritesContext } from './FavoritesContext'

const favoritesStorageKey = 'eventbook.saved-event-ids'

function readFavoriteIds(): string[] {
  const stored = window.localStorage.getItem(favoritesStorageKey)
  if (!stored) {
    return []
  }

  try {
    const parsed: unknown = JSON.parse(stored)
    return Array.isArray(parsed)
      ? parsed.filter((value): value is string => typeof value === 'string')
      : []
  } catch {
    window.localStorage.removeItem(favoritesStorageKey)
    return []
  }
}

export function FavoritesProvider({ children }: PropsWithChildren) {
  const [favoriteIds, setFavoriteIds] = useState(readFavoriteIds)

  useEffect(() => {
    window.localStorage.setItem(
      favoritesStorageKey,
      JSON.stringify(favoriteIds),
    )
  }, [favoriteIds])

  const toggleFavorite = useCallback((eventId: string) => {
    setFavoriteIds((current) =>
      current.includes(eventId)
        ? current.filter((id) => id !== eventId)
        : [...current, eventId],
    )
  }, [])

  const value = useMemo(
    () => ({ favoriteIds, toggleFavorite }),
    [favoriteIds, toggleFavorite],
  )

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  )
}
