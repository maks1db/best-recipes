import type { Recipe } from './types'

export const getRecipeAssetUrl = (path: string) => `${import.meta.env.BASE_URL}recipes/${path}`
export const getRecipeById = (recipes: Recipe[], id: string) =>
  recipes.find((recipe) => recipe.id === id)
export const getRecipeBySlug = (recipes: Recipe[], slug: string) =>
  recipes.find((recipe) => recipe.slug === slug)
