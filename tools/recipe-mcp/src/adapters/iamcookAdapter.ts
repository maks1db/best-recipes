import type { RecipeAdapter } from '../types'
import { absoluteUrl, cleanText, imagesFromSelectors, textFromSelectors } from './html'
import { schemaOrgRecipe } from './schemaOrg'

export const iamcookAdapter: RecipeAdapter = {
  name: 'Аймкук',
  domains: ['iamcook.ru', 'www.iamcook.ru'],
  extract: ($, url) => {
    const base = schemaOrgRecipe($, url)
    const ingredients = textFromSelectors($, ['.ingredients .ilist p', '.ingredients p'])
    const steps = $('.instructions > p')
      .map((_, element) => {
        const text = cleanText($(element).text())
        let sibling = $(element).next()
        let image
        while (sibling.length) {
          if (sibling.is('p') && cleanText(sibling.text())) break
          const candidate = sibling.find('img').first()
          if (candidate.length) {
            image = candidate
            break
          }
          sibling = sibling.next()
        }
        return {
          text,
          image: absoluteUrl(
            image?.attr('data-src') ?? image?.attr('data-original') ?? image?.attr('src'),
            url,
          ),
        }
      })
      .get()
      .filter((step) => step.text && step.image && !/^Приятного аппетита/i.test(step.text))
    const gallery = imagesFromSelectors($, ['.instructions .primg img'], url)

    return {
      ...base,
      description: cleanText($('.recdescription').first().text()) || base.description,
      ingredients: ingredients.length ? ingredients : base.ingredients,
      steps: steps.length ? steps : base.steps,
      images: [...(base.images ?? []), ...gallery],
    }
  },
}
