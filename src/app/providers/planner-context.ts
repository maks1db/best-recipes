import { createContext } from 'react'
import type { DayId, MenuItem } from '@/entities/menu/model/types'

export interface PlannerContextValue {
  items: MenuItem[]
  addRecipe: (recipeId: string, day: DayId, servings: number) => void
  removeRecipe: (id: string) => void
  updateServings: (id: string, servings: number) => void
  clearMenu: () => void
}

export const PlannerContext = createContext<PlannerContextValue | null>(null)
