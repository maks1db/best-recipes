import { createContext } from 'react'

export interface FavoritesContextValue {
  favoriteIds: string[]
  isFavorite: (recipeId: string) => boolean
  toggleFavorite: (recipeId: string) => void
}

export const FavoritesContext = createContext<FavoritesContextValue | null>(null)
