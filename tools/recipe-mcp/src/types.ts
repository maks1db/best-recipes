import type { CheerioAPI } from 'cheerio'

export const recipeCategories = [
  'breakfast',
  'soups',
  'dinner',
  'salads',
  'desserts',
  'baking',
] as const
export type RecipeCategory = (typeof recipeCategories)[number]
export const cookingMethods = ['aerogril', 'multivarka'] as const
export type CookingMethod = (typeof cookingMethods)[number]
export const cookingMethodLabels: Record<CookingMethod, string> = {
  aerogril: 'аэрогриль',
  multivarka: 'мультиварка',
}
export type IngredientSection = 'vegetables' | 'fruits' | 'dairy' | 'meat' | 'pantry' | 'other'

export interface ImportedIngredient {
  id: string
  name: string
  amount: number | null
  unit: string
  note?: string
  section: IngredientSection
}

export interface ImportedStep {
  id: string
  text: string
  image?: string
}

export interface ImportedRecipe {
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
  ingredients: ImportedIngredient[]
  steps: ImportedStep[]
  tags: string[]
  source: {
    name: string
    url: string
  }
}

export interface RawRecipe {
  title?: string
  description?: string
  category?: RecipeCategory
  images?: string[]
  time?: number
  servings?: number
  ingredients?: string[]
  steps?: { text: string; image?: string }[]
  tags?: string[]
}

export interface RecipeSearchCandidate {
  title: string
  url: string
}

export interface RecipeSearchDefinition {
  buildUrl: (ingredients: string[], method?: CookingMethod) => URL
  extract: ($: CheerioAPI, url: URL) => RecipeSearchCandidate[]
}

export interface RecipeAdapter {
  name: string
  domains: string[]
  extract: ($: CheerioAPI, url: URL) => RawRecipe
  search?: RecipeSearchDefinition
}
