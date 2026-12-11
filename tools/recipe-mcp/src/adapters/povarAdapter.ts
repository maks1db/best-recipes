import { cookingMethodLabels, type RecipeAdapter } from '../types'
import { absoluteUrl, cleanText, imagesFromSelectors, recipeLinks } from './html'
import { schemaOrgRecipe } from './schemaOrg'

export const povarAdapter: RecipeAdapter = {
  name: 'Повар.ру',
  domains: ['povar.ru', 'www.povar.ru'],
  extract: ($, url) => {
    const base = schemaOrgRecipe($, url)
    const ingredients = $('[itemprop="recipeIngredient"]')
      .map((_, element) => {
        const name = cleanText($(element).find('.name').first().text())
        const amount = cleanText($(element).find('.value').first().text())
        const unit = cleanText($(element).find('.u-unit-name').first().text())
        return cleanText(`${name} - ${amount} ${unit}`)
      })
      .get()
      .filter(Boolean)
    const steps = $('.instructions .instruction')
      .map((_, element) => {
        const text = cleanText($(element).find('[itemprop="text"]').first().text())
        const image = $(element).find('img').first()
        return {
          text,
          image: absoluteUrl(
            image.attr('data-src') ?? image.attr('data-original') ?? image.attr('src'),
            url,
          ),
        }
      })
      .get()
      .filter((step) => step.text)
    const gallery = imagesFromSelectors($, ['.instructions .instruction img'], url)

    return {
      ...base,
      ingredients: ingredients.length ? ingredients : base.ingredients,
      steps: steps.length ? steps : base.steps,
      images: [...(base.images ?? []), ...gallery],
    }
  },
  search: {
    buildUrl: (ingredients, method) => {
      const url = new URL('https://povar.ru/xmlsearch')
      const query = ingredients.slice(0, 1)
      if (method) query.push(cookingMethodLabels[method])
      url.searchParams.set('query', query.join(' '))
      return url
    },
    extract: ($, url) =>
      recipeLinks($, url, /^\/recipes\/[^/]+-\d+\.html$/, new URL('https://povar.ru')),
  },
}
