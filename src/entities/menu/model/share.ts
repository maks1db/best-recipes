import type { MenuItem } from './types'

export function buildMenuShareUrl(items: MenuItem[], origin: string) {
  const url = new URL(`${import.meta.env.BASE_URL}menu`, origin)
  const recipes = items.map((item) => `${item.recipeId}:${item.servings}`).join(',')
  if (recipes) url.searchParams.set('recipes', recipes)
  return url.toString()
}

export function parseMenuShare(value: string | null): MenuItem[] {
  if (!value) return []
  const seen = new Set<string>()

  return value
    .split(',')
    .slice(0, 50)
    .flatMap((entry, index) => {
      const match = /^([a-z0-9-]+):(\d{1,2})$/.exec(entry)
      if (!match || seen.has(match[1])) return []
      const servings = Number(match[2])
      if (servings < 1 || servings > 24) return []
      seen.add(match[1])
      return [{ id: `shared-${index + 1}`, recipeId: match[1], servings }]
    })
}
