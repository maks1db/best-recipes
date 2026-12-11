import { createContext } from 'react'
import type { Recipe } from '@/entities/recipe/model/types'

export interface RecipeCatalogContextValue {
  recipes: Recipe[]
  randomRecipe: Recipe | null
  status: 'loading' | 'ready' | 'error'
  error: string | null
  reload: () => void
}

export const RecipeCatalogContext = createContext<RecipeCatalogContextValue | null>(null)
