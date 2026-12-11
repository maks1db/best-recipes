import type { RecipeAdapter } from '../types'
import { imagesFromSelectors, textFromSelectors } from './html'
import { schemaOrgRecipe } from './schemaOrg'

export const menu1000Adapter: RecipeAdapter = {
  name: '1000.menu',
  domains: ['1000.menu', 'www.1000.menu'],
  extract: ($, url) => {
    const base = schemaOrgRecipe($, url)
    const ingredients = textFromSelectors($, [
      '[itemprop="recipeIngredient"]',
      '.ingredient-list__item',
      '.ingredients li',
    ])
    const steps = textFromSelectors($, [
      '[itemprop="recipeInstructions"] [itemprop="text"]',
      '.cooking-step__description',
      '.recipe-instructions li',
    ])
    const gallery = imagesFromSelectors(
      $,
      ['[itemprop="recipeInstructions"] img', '.cooking-step img', '.recipe-gallery img'],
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
