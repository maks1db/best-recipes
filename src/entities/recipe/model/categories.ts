import type { RecipeCategory } from './types'

export const categories: { id: RecipeCategory; label: string; shortLabel: string }[] = [
  { id: 'breakfast', label: 'Завтраки', shortLabel: 'Завтрак' },
  { id: 'soups', label: 'Супы', shortLabel: 'Суп' },
  { id: 'dinner', label: 'Ужин', shortLabel: 'Ужин' },
  { id: 'salads', label: 'Салаты', shortLabel: 'Салат' },
  { id: 'desserts', label: 'Десерты', shortLabel: 'Десерт' },
  { id: 'baking', label: 'Выпечка', shortLabel: 'Выпечка' },
]

export const getCategoryLabel = (category: RecipeCategory) =>
  categories.find((item) => item.id === category)?.label ?? category
