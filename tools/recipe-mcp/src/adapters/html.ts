import type { CheerioAPI } from 'cheerio'
import type { RawRecipe, RecipeSearchCandidate } from '../types'

export const cleanText = (value: string | undefined | null) =>
  (value ?? '').replace(/\s+/g, ' ').trim()

function parseDuration(value: string | undefined) {
  const match = value?.match(/P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/i)
  if (!match) return 0
  return Number(match[1] ?? 0) * 1440 + Number(match[2] ?? 0) * 60 + Number(match[3] ?? 0)
}

export function absoluteUrl(value: string | undefined, base: URL): string | undefined {
  if (!value || value.startsWith('data:')) return undefined
  try {
    return new URL(value, base).toString()
  } catch {
    return undefined
  }
}

export function microdataRecipe($: CheerioAPI, url: URL): RawRecipe {
  const ingredients = $('[itemprop="recipeIngredient"]')
    .map((_, element) => cleanText($(element).attr('content') ?? $(element).text()))
    .get()
    .filter(Boolean)

  let steps: NonNullable<RawRecipe['steps']> = $(
    '[itemprop="recipeInstructions"] [itemprop="text"]',
  )
    .map((_, element) => ({
      text: cleanText($(element).text()),
      image: absoluteUrl($(element).find('img').first().attr('src'), url),
    }))
    .get()
    .filter((step) => step.text)

  if (steps.length === 0) {
    steps = $('[itemprop="recipeInstructions"] li')
      .map((_, element) => ({ text: cleanText($(element).text()) }))
      .get()
      .filter((step) => step.text)
  }

  const images = [
    $('meta[property="og:image"]').attr('content'),
    $('[itemprop="image"]').first().attr('content'),
    $('[itemprop="image"]').first().attr('src'),
  ]
    .map((image) => absoluteUrl(image, url))
    .filter((image): image is string => Boolean(image))

  const totalTime = parseDuration($('[itemprop="totalTime"]').first().attr('content'))
  const cookingTime =
    parseDuration($('[itemprop="cookTime"]').first().attr('content')) +
    parseDuration($('[itemprop="prepTime"]').first().attr('content'))
  const yieldElement = $('[itemprop="recipeYield"]').first()
  const servings = Number.parseInt(
    yieldElement.attr('content') ?? cleanText(yieldElement.text()),
    10,
  )

  return {
    title: cleanText($('h1').first().text() || $('[itemprop="name"]').first().text()),
    description: cleanText($('meta[name="description"]').attr('content')),
    ingredients: [...new Set(ingredients)],
    steps,
    images: [...new Set(images)],
    time: totalTime || cookingTime,
    servings: Number.isFinite(servings) ? servings : undefined,
  }
}

export function textFromSelectors($: CheerioAPI, selectors: string[]) {
  for (const selector of selectors) {
    const values = $(selector)
      .map((_, element) => cleanText($(element).text()))
      .get()
      .filter((text) => text.length > 2)
    if (values.length > 0) return [...new Set(values)]
  }
  return []
}

export function recipeLinks(
  $: CheerioAPI,
  url: URL,
  pathname: RegExp,
  baseUrl = url,
): RecipeSearchCandidate[] {
  const recipes = new Map<string, RecipeSearchCandidate>()
  $('a[href]').each((_, element) => {
    const href = $(element).attr('href')
    const title = cleanText($(element).text())
    if (!href || title.length < 3) return
    try {
      const recipeUrl = new URL(href, baseUrl)
      if (!pathname.test(recipeUrl.pathname) || recipes.has(recipeUrl.pathname)) return
      recipes.set(recipeUrl.pathname, { title, url: recipeUrl.toString() })
    } catch {
      return
    }
  })
  return [...recipes.values()]
}

export function imagesFromSelectors($: CheerioAPI, selectors: string[], url: URL) {
  const images = $(selectors.join(','))
    .map((_, element) => {
      const image = $(element).is('img') ? $(element) : $(element).find('img').first()
      return absoluteUrl(
        image.attr('data-src') ??
          image.attr('data-original') ??
          image.attr('src') ??
          image.attr('content'),
        url,
      )
    })
    .get()
    .filter((image): image is string => Boolean(image))
  return [...new Set(images)]
}
