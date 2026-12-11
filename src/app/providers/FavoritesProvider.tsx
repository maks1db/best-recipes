import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { FavoritesContext } from './favorites-context'

const storageKey = 'favorite-recipes'

function loadFavoriteIds(): string[] {
  try {
    const stored = window.localStorage.getItem(storageKey)
    if (stored === null) return []
    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed)) return []
    return [
      ...new Set(
        parsed.filter(
          (item): item is string => typeof item === 'string' && /^[a-z0-9-]+$/.test(item),
        ),
      ),
    ]
  } catch {
    return []
  }
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favoriteIds, setFavoriteIds] = useState<string[]>(loadFavoriteIds)

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(favoriteIds))
    } catch {
      return
    }
  }, [favoriteIds])

  const value = useMemo(
    () => ({
      favoriteIds,
      isFavorite: (recipeId: string) => favoriteIds.includes(recipeId),
      toggleFavorite: (recipeId: string) => {
        setFavoriteIds((current) =>
          current.includes(recipeId)
            ? current.filter((id) => id !== recipeId)
            : [...current, recipeId],
        )
      },
    }),
    [favoriteIds],
  )

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}
