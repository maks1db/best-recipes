import type { RecipeAdapter } from '../types'
import { imagesFromSelectors, textFromSelectors } from './html'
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
}
