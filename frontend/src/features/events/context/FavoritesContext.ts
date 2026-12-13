import { createContext } from 'react'

interface FavoritesContextValue {
  favoriteIds: string[]
  toggleFavorite: (eventId: string) => void
}

export const FavoritesContext = createContext<FavoritesContextValue>({
  favoriteIds: [],
  toggleFavorite: () => undefined,
})
