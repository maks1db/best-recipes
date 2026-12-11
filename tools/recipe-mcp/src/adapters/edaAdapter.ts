import type { RecipeCategory, RecipeAdapter } from '../types'
import { imagesFromSelectors, textFromSelectors } from './html'
import { schemaOrgRecipe } from './schemaOrg'

function categoryFromUrl(url: URL): RecipeCategory | undefined {
  if (url.pathname.includes('/zavtraki/')) return 'breakfast'
  if (url.pathname.includes('/supy/')) return 'soups'
  if (url.pathname.includes('/salaty/')) return 'salads'
  if (url.pathname.includes('/vypechka-deserty/')) return 'baking'
  if (url.pathname.includes('/deserty/')) return 'desserts'
  return undefined
}

export const edaAdapter: RecipeAdapter = {
  name: 'Еда.ру',
  domains: ['eda.ru', 'www.eda.ru'],
  extract: ($, url) => {
    const base = schemaOrgRecipe($, url)
    const ingredients = textFromSelectors($, [
      '[itemprop="recipeIngredient"]',
      '[data-test="ingredient"]',
      '.ingredient-list__item',
    ])
    const steps = textFromSelectors($, [
      '[itemprop="recipeInstructions"] [itemprop="text"]',
      '[data-test="recipe-step-description"]',
      '.recipe-step__description',
      '.instruction__text',
    ])
    const gallery = imagesFromSelectors(
      $,
      ['[itemprop="recipeInstructions"] img', '[data-test="recipe-step"] img', '.recipe-step img'],
      url,
    )

    return {
      ...base,
      category: categoryFromUrl(url),
      ingredients: base.ingredients?.length ? base.ingredients : ingredients,
      steps: base.steps?.length ? base.steps : steps.map((text) => ({ text })),
      images: [...(base.images ?? []), ...gallery],
    }
  },
}
