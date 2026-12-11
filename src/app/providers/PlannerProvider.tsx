import { useMemo, useState, type ReactNode } from 'react'
import type { DayId, MenuItem } from '@/entities/menu/model/types'
import { PlannerContext } from './planner-context'

const initialItems: MenuItem[] = [
  { id: 'draft-1', day: 'mon', recipeId: 'oatmeal', servings: 2 },
  { id: 'draft-2', day: 'tue', recipeId: 'tomato-pasta', servings: 2 },
  { id: 'draft-3', day: 'wed', recipeId: 'pumpkin-soup', servings: 4 },
  { id: 'draft-4', day: 'thu', recipeId: 'lemon-chicken', servings: 2 },
  { id: 'draft-5', day: 'sat', recipeId: 'syrniki', servings: 2 },
]

export function PlannerProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<MenuItem[]>(initialItems)

  const value = useMemo(
    () => ({
      items,
      addRecipe: (recipeId: string, day: DayId, servings: number) => {
        setItems((current) => [...current, { id: crypto.randomUUID(), recipeId, day, servings }])
      },
      removeRecipe: (id: string) => {
        setItems((current) => current.filter((item) => item.id !== id))
      },
      updateServings: (id: string, servings: number) => {
        setItems((current) =>
          current.map((item) =>
            item.id === id ? { ...item, servings: Math.max(1, Math.min(24, servings)) } : item,
          ),
        )
      },
      clearMenu: () => setItems([]),
    }),
    [items],
  )

  return <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>
}
