import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { MenuItem } from '@/entities/menu/model/types'
import { PlannerContext } from './planner-context'

const storageKey = 'weekly-menu'

const initialItems: MenuItem[] = [
  { id: 'draft-1', recipeId: 'oatmeal', servings: 2 },
  { id: 'draft-2', recipeId: 'tomato-pasta', servings: 2 },
  { id: 'draft-3', recipeId: 'pumpkin-soup', servings: 4 },
  { id: 'draft-4', recipeId: 'lemon-chicken', servings: 2 },
  { id: 'draft-5', recipeId: 'syrniki', servings: 2 },
]

function loadItems(): MenuItem[] {
  try {
    const stored = window.localStorage.getItem(storageKey)
    if (stored === null) return initialItems
    const parsed: unknown = JSON.parse(stored)
    if (!Array.isArray(parsed)) return initialItems

    return parsed.flatMap((item, index) => {
      if (typeof item !== 'object' || item === null) return []
      const { id, recipeId, servings } = item as Record<string, unknown>
      if (
        typeof recipeId !== 'string' ||
        !/^[a-z0-9-]+$/.test(recipeId) ||
        typeof servings !== 'number' ||
        !Number.isFinite(servings)
      ) {
        return []
      }
      return [
        {
          id: typeof id === 'string' && id ? id : `saved-${index + 1}`,
          recipeId,
          servings: Math.max(1, Math.min(24, Math.round(servings))),
        },
      ]
    })
  } catch {
    return initialItems
  }
}

function saveItems(items: MenuItem[]) {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(items))
  } catch {
    return
  }
}

export function PlannerProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<MenuItem[]>(loadItems)

  useEffect(() => {
    saveItems(items)
  }, [items])

  const value = useMemo(
    () => ({
      items,
      addRecipe: (recipeId: string, servings: number) => {
        setItems((current) =>
          current.some((item) => item.recipeId === recipeId)
            ? current
            : [...current, { id: crypto.randomUUID(), recipeId, servings }],
        )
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
