import { getRecipeById } from '@/entities/recipe/model/recipes'
import type { IngredientSection, Recipe } from '@/entities/recipe/model/types'
import { formatAmount } from '@/shared/lib/format'
import type { MenuItem } from './types'

export interface ShoppingItem {
  id: string
  name: string
  amount: number | null
  unit: string
  note?: string
  section: IngredientSection
}

export const sectionLabels: Record<IngredientSection, string> = {
  vegetables: 'Овощи и зелень',
  fruits: 'Фрукты',
  dairy: 'Молочные продукты и яйца',
  meat: 'Мясо и птица',
  pantry: 'Бакалея и специи',
  other: 'Остальное',
}

const unitConversions: Record<string, { unit: string; ratio: number }> = {
  кг: { unit: 'г', ratio: 1000 },
  г: { unit: 'г', ratio: 1 },
  л: { unit: 'мл', ratio: 1000 },
  мл: { unit: 'мл', ratio: 1 },
  шт: { unit: 'шт.', ratio: 1 },
  'шт.': { unit: 'шт.', ratio: 1 },
}

const normalizeName = (name: string) => name.trim().toLocaleLowerCase('ru').replace(/ё/g, 'е')

export function buildShoppingList(items: MenuItem[], recipes: Recipe[]): ShoppingItem[] {
  const result = new Map<string, ShoppingItem>()

  for (const menuItem of items) {
    const recipe = getRecipeById(recipes, menuItem.recipeId)
    if (!recipe) continue
    const ratio = menuItem.servings / recipe.servings

    for (const ingredient of recipe.ingredients) {
      const conversion = unitConversions[ingredient.unit.toLocaleLowerCase('ru')]
      const unit = conversion?.unit ?? ingredient.unit
      const amount =
        ingredient.amount === null ? null : ingredient.amount * ratio * (conversion?.ratio ?? 1)
      const id = `${normalizeName(ingredient.name)}:${unit}`
      const existing = result.get(id)

      if (existing) {
        if (existing.amount !== null && amount !== null) existing.amount += amount
        else if (existing.amount === null && amount !== null) existing.amount = amount
      } else {
        result.set(id, {
          id,
          name: ingredient.name,
          amount,
          unit,
          note: ingredient.note,
          section: ingredient.section,
        })
      }
    }
  }

  return [...result.values()].sort((a, b) => a.name.localeCompare(b.name, 'ru'))
}

export function formatShoppingAmount(item: ShoppingItem) {
  if (item.amount === null) return item.note ?? item.unit
  if (item.unit === 'г' && item.amount >= 1000) return `${formatAmount(item.amount / 1000)} кг`
  if (item.unit === 'мл' && item.amount >= 1000) return `${formatAmount(item.amount / 1000)} л`
  return `${formatAmount(item.amount)} ${item.unit}`
}

export function groupShoppingList(items: ShoppingItem[]) {
  return Object.entries(
    items.reduce<Partial<Record<IngredientSection, ShoppingItem[]>>>((groups, item) => {
      groups[item.section] = [...(groups[item.section] ?? []), item]
      return groups
    }, {}),
  ) as [IngredientSection, ShoppingItem[]][]
}
