import { cookingMethodLabels, type CookingMethod, type RecipeAdapter } from '../types'
import { imagesFromSelectors, recipeLinks, textFromSelectors } from './html'

function encodeWindows1251(value: string) {
  return [...value]
    .flatMap((char) => {
      if (char === ' ') return ['+']
      if (/^[a-zA-Z0-9_.-]$/.test(char)) return [char]
      const code = char.codePointAt(0) ?? 0
      const byte =
        code === 1025
          ? 168
          : code === 1105
            ? 184
            : code >= 1040 && code <= 1071
              ? 192 + code - 1040
              : code >= 1072 && code <= 1103
                ? 224 + code - 1072
                : code
      return [`%${byte.toString(16).padStart(2, '0').toUpperCase()}`]
    })
    .join('')
}

function searchUrl(ingredients: string[], method?: CookingMethod) {
  const query = ingredients.length
    ? `ing=${encodeWindows1251(ingredients.join(','))}`
    : `name=${encodeWindows1251(method ? cookingMethodLabels[method] : '')}`
  return new URL(`https://www.povarenok.ru/recipes/search/?${query}`)
}
import { schemaOrgRecipe } from './schemaOrg'

export const povarenokAdapter: RecipeAdapter = {
  name: 'Поварёнок',
  domains: ['povarenok.ru', 'www.povarenok.ru'],
  extract: ($, url) => {
    const base = schemaOrgRecipe($, url)
    const ingredients = textFromSelectors($, [
      '[itemprop="recipeIngredient"]',
      '.ingredients-bl li',
      '.ingredient-list li',
    ])
    const steps = textFromSelectors($, [
      '[itemprop="recipeInstructions"] [itemprop="text"]',
      '.cooking-instructions .cooking-bl',
      '.cooking-instructions li',
    ])
    const gallery = imagesFromSelectors(
      $,
      ['[itemprop="recipeInstructions"] img', '.cooking-instructions img', '.recipe-photos img'],
      url,
    )

    return {
      ...base,
      ingredients: base.ingredients?.length ? base.ingredients : ingredients,
      steps: base.steps?.length ? base.steps : steps.map((text) => ({ text })),
      images: [...(base.images ?? []), ...gallery],
    }
  },
  search: {
    buildUrl: searchUrl,
    extract: ($, url) => recipeLinks($, url, /^\/recipes\/show\/\d+\/$/),
  },
}
