import { cookingMethodLabels, type RecipeAdapter } from '../types'
import { absoluteUrl, cleanText, imagesFromSelectors } from './html'
import { schemaOrgRecipe } from './schemaOrg'

export const proMultivarkaAdapter: RecipeAdapter = {
  name: 'Pro Multivarka',
  domains: ['pro-multivarka.com', 'www.pro-multivarka.com'],
  extract: ($, url) => {
    const base = schemaOrgRecipe($, url)
    const ingredients = $('.ingredients-list li.ingredient')
      .map((_, element) => {
        const name = cleanText($(element).find('.ingredients__name').text())
        const amount = cleanText($(element).find('.ingredients__count').text())
        return cleanText(`${name} - ${amount}`)
      })
      .get()
      .filter((ingredient) => ingredient && !ingredient.startsWith('Для подачи:'))
    const steps = base.steps?.length
      ? base.steps
      : $('.p-single-content')
          .map((_, element) => ({ text: cleanText($(element).text()) }))
          .get()
          .filter((step) => step.text)
    const gallery = imagesFromSelectors($, ['article .wp-post-image'], url)

    return {
      ...base,
      title: cleanText($('h1').first().text()) || base.title,
      ingredients: ingredients.length ? ingredients : base.ingredients,
      steps,
      images: gallery.length ? gallery : base.images,
    }
  },
  search: {
    buildUrl: (ingredients, method) => {
      const url = new URL('https://pro-multivarka.com/')
      const query = ingredients.length ? ingredients[0] : method ? cookingMethodLabels[method] : ''
      url.searchParams.set('s', query)
      return url
    },
    extract: ($, url) =>
      $('.content-card')
        .map((_, card) => {
          const link = $(card).find('.content-card__title a').first()
          const href = link.attr('href')
          const title = cleanText(link.text())
          if (!href || !title) return null
          return { title, url: absoluteUrl(href, url) }
        })
        .get()
        .filter((candidate): candidate is { title: string; url: string } =>
          Boolean(candidate?.url),
        ),
  },
}
