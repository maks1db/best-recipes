import { adapters } from './adapters'
import { fetchHtml, parseRecipe } from './parser'
import { cookingMethodLabels, type CookingMethod, type RecipeAdapter } from './types'

const methodPatterns: Record<CookingMethod, RegExp> = {
  aerogril: /аэрогрил/i,
  multivarka: /мультивар/i,
}

function normalize(value: string) {
  return value.toLocaleLowerCase('ru').replaceAll('ё', 'е')
}

function ingredientRoots(value: string) {
  const normalized = normalize(value)
  if (/картоф|картош/.test(normalized)) return ['карто']
  if (/куриц|курин/.test(normalized)) return ['кур']
  if (/помидор|томат/.test(normalized)) return ['помидор', 'томат']
  const firstWord = normalized.split(/\s+/)[0]
  return [firstWord.length <= 4 ? firstWord : firstWord.slice(0, Math.max(4, firstWord.length - 3))]
}

function hasIngredient(ingredient: string, recipeIngredients: string[]) {
  const haystack = normalize(recipeIngredients.join(' '))
  return ingredientRoots(ingredient).some((root) => {
    const escaped = root.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return new RegExp(`(^|[^а-я])${escaped}`, 'i').test(haystack)
  })
}

async function searchAdapter(
  adapter: RecipeAdapter,
  ingredients: string[],
  method: CookingMethod | undefined,
  limit: number,
  searchIngredients = ingredients,
) {
  if (!adapter.search) return { results: [], searchUrl: '' }
  const searchUrl = adapter.search.buildUrl(searchIngredients, method)
  const $ = await fetchHtml(searchUrl)
  const candidates = adapter.search.extract($, searchUrl).slice(0, 15)
  const results: {
    title: string
    url: string
    source: string
    description: string
    cover: string
    time: number
    servings: number
    ingredients: string[]
  }[] = []
  let cursor = 0

  const worker = async () => {
    while (cursor < candidates.length && results.length < limit) {
      const candidate = candidates[cursor++]
      try {
        const recipe = await parseRecipe(candidate.url)
        const recipeIngredients = recipe.ingredients.map((ingredient) => ingredient.name)
        const methodText = [recipe.title, ...recipe.steps.map((step) => step.text)].join(' ')
        if (method && !methodPatterns[method].test(methodText)) continue
        if (!ingredients.every((ingredient) => hasIngredient(ingredient, recipeIngredients)))
          continue
        if (results.length >= limit) continue
        results.push({
          title: recipe.title,
          url: recipe.source.url,
          source: adapter.name,
          description: recipe.description,
          cover: recipe.cover,
          time: recipe.time,
          servings: recipe.servings,
          ingredients: recipeIngredients,
        })
      } catch {
        continue
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(3, candidates.length) }, () => worker()))
  return { results, searchUrl: searchUrl.toString() }
}

async function searchWithFallback(
  adapter: RecipeAdapter,
  ingredients: string[],
  method: CookingMethod | undefined,
  limit: number,
) {
  const search = await searchAdapter(adapter, ingredients, method, limit)
  if (search.results.length > 0 || !method || !ingredients.length) return search.results
  const fallbackUrl = adapter.search?.buildUrl([], method).toString()
  if (!fallbackUrl || fallbackUrl === search.searchUrl) return search.results
  const fallback = await searchAdapter(adapter, ingredients, method, limit, [])
  return fallback.results
}

export async function searchRecipes(ingredients: string[], method?: CookingMethod, limit = 6) {
  const cleanedIngredients = [
    ...new Set(ingredients.map((ingredient) => ingredient.trim()).filter(Boolean)),
  ]
  if (cleanedIngredients.length === 0) throw new Error('Укажите хотя бы один ингредиент')
  const searchableAdapters = adapters.filter((adapter) => adapter.search)
  const perDomainLimit = Math.max(1, Math.ceil(limit / searchableAdapters.length))
  const searches = await Promise.all(
    searchableAdapters.map(async (adapter) => {
      try {
        return {
          results: await searchWithFallback(adapter, cleanedIngredients, method, perDomainLimit),
          error: null,
        }
      } catch (error) {
        return {
          results: [],
          error: `${adapter.name}: ${error instanceof Error ? error.message : 'ошибка поиска'}`,
        }
      }
    }),
  )

  return {
    query: {
      ingredients: cleanedIngredients,
      method: method ? cookingMethodLabels[method] : null,
    },
    results: searches.flatMap((search) => search.results).slice(0, limit),
    errors: searches.flatMap((search) => (search.error ? [search.error] : [])),
  }
}
