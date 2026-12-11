import { cookingMethodLabels, type RecipeAdapter } from '../types'
import { absoluteUrl, cleanText, imagesFromSelectors, recipeLinks, textFromSelectors } from './html'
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
    const steps = $('[itemprop="recipeInstructions"] li')
      .not('.as-ad-step, .as-video-step')
      .map((_, element) => {
        const item = $(element).clone()
        item.find('script, style, noscript').remove()
        const image = item.find('img').first()
        return {
          text: cleanText(item.text()),
          image: absoluteUrl(
            image.attr('data-src') ?? image.attr('data-original') ?? image.attr('src'),
            url,
          ),
        }
      })
      .get()
      .filter((step) => /^Шаг\s+\d+[:.]/.test(step.text))
    const fallbackSteps = textFromSelectors($, [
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
      steps: steps.length ? steps : fallbackSteps.map((text) => ({ text })),
      images: [...(base.images ?? []), ...gallery],
    }
  },
  search: {
    buildUrl: (ingredients, method) => {
      const url = new URL('https://1000.menu/cooking/search')
      url.searchParams.set('ms', '1')
      const query = ingredients.slice(0, 1)
      if (method) query.push(cookingMethodLabels[method])
      url.searchParams.set('str', query.join(' '))
      return url
    },
    extract: ($, url) => recipeLinks($, url, /^\/cooking\/\d+-/),
  },
}
