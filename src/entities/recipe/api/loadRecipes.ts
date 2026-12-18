import type { Recipe } from '../model/types'

interface CatalogIndex {
  version: number
  recipes: string[]
}

async function fetchJson(path: string, signal: AbortSignal): Promise<unknown> {
  const response = await fetch(path, { signal, cache: 'no-cache' })
  if (!response.ok) throw new Error(`Не удалось загрузить ${path}: HTTP ${response.status}`)
  return response.json() as Promise<unknown>
}

function parseRecipe(value: unknown, path: string): Recipe {
  if (typeof value !== 'object' || value === null)
    throw new Error(`${path}: ожидался объект рецепта`)
  const recipe = value as Partial<Recipe>
  if (typeof recipe.slug !== 'string' || typeof recipe.title !== 'string' || !recipe.title.trim()) {
    throw new Error(`${path}: проверьте slug и title`)
  }
  if (
    typeof recipe.cover !== 'string' ||
    !Array.isArray(recipe.gallery) ||
    !Array.isArray(recipe.ingredients) ||
    !Array.isArray(recipe.steps) ||
    !Array.isArray(recipe.tags)
  ) {
    throw new Error(`${path}: проверьте обязательные поля по схеме каталога`)
  }
  return recipe as Recipe
}

export async function loadRecipes(signal: AbortSignal): Promise<Recipe[]> {
  const value = await fetchJson(`${import.meta.env.BASE_URL}recipes/index.json`, signal)
  if (
    typeof value !== 'object' ||
    value === null ||
    !('version' in value) ||
    value.version !== 1 ||
    !('recipes' in value) ||
    !Array.isArray(value.recipes)
  ) {
    throw new Error('recipes/index.json имеет некорректный формат')
  }

  const index = value as CatalogIndex
  const recipes = await Promise.all(
    index.recipes.map(async (path) => {
      if (typeof path !== 'string' || !/^[a-z0-9-]+\/recipe\.json$/.test(path)) {
        throw new Error(`index.json: некорректный путь ${String(path)}`)
      }
      return parseRecipe(
        await fetchJson(`${import.meta.env.BASE_URL}recipes/${path}`, signal),
        path,
      )
    }),
  )
  return recipes.reverse()
}
