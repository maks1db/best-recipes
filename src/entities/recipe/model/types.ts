export type RecipeCategory = 'breakfast' | 'soups' | 'dinner' | 'salads' | 'desserts' | 'baking'

export type IngredientSection = 'vegetables' | 'fruits' | 'dairy' | 'meat' | 'pantry' | 'other'

export interface Ingredient {
  id: string
  name: string
  amount: number | null
  unit: string
  note?: string
  section: IngredientSection
}

export interface RecipeStep {
  id: string
  text: string
  image?: string
}

export interface Recipe {
  id: string
  slug: string
  title: string
  description: string
  category: RecipeCategory
  cover: string
  gallery: string[]
  time: number
  servings: number
  difficulty: 'Легко' | 'Средне'
  ingredients: Ingredient[]
  steps: RecipeStep[]
  tags: string[]
  source?: {
    name: string
    url: string
  }
}
