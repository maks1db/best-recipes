import type { CheerioAPI } from 'cheerio'
import type { RawRecipe } from '../types'
import { absoluteUrl, cleanText, microdataRecipe } from './html'

type JsonRecord = Record<string, unknown>

const isRecord = (value: unknown): value is JsonRecord =>
  typeof value === 'object' && value !== null

function findRecipes(value: unknown, result: JsonRecord[] = []): JsonRecord[] {
  if (Array.isArray(value)) {
    value.forEach((item) => findRecipes(item, result))
  } else if (isRecord(value)) {
    const type = value['@type']
    const types = Array.isArray(type) ? type : [type]
    if (types.includes('Recipe')) result.push(value)
    Object.values(value).forEach((item) => findRecipes(item, result))
  }
  return result
}

function parseDuration(value: unknown) {
  if (typeof value !== 'string') return 0
  const match = value.match(/P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/i)
  if (!match) return 0
  return Number(match[1] ?? 0) * 1440 + Number(match[2] ?? 0) * 60 + Number(match[3] ?? 0)
}

function parseServings(value: unknown) {
  const raw = Array.isArray(value) ? value[0] : value
  if (typeof raw === 'number') return raw
  if (typeof raw !== 'string') return undefined
  const amount = Number.parseInt(raw.replace(',', '.'), 10)
  return Number.isFinite(amount) ? amount : undefined
}

function extractImages(value: unknown, url: URL): string[] {
  if (typeof value === 'string') {
    const image = absoluteUrl(value, url)
    return image ? [image] : []
  }
  if (Array.isArray(value)) return value.flatMap((item) => extractImages(item, url))
  if (isRecord(value)) return extractImages(value.url ?? value.contentUrl, url)
  return []
}

function extractSteps(value: unknown, url: URL): { text: string; image?: string }[] {
  if (typeof value === 'string') {
    const text = cleanText(value)
    return text ? [{ text }] : []
  }
  if (Array.isArray(value)) return value.flatMap((item) => extractSteps(item, url))
  if (!isRecord(value)) return []
  if (value.itemListElement) return extractSteps(value.itemListElement, url)
  const text = cleanText(typeof value.text === 'string' ? value.text : '')
  if (!text) return []
  const image = extractImages(value.image, url)[0]
  return [{ text, ...(image ? { image } : {}) }]
}

export function schemaOrgRecipe($: CheerioAPI, url: URL): RawRecipe {
  const recipes = $('script[type="application/ld+json"]')
    .map((_, element) => {
      try {
        const content = $(element)
          .contents()
          .text()
          .replace(/^\s*\/\/.*$/gm, '')
          .trim()
        return findRecipes(JSON.parse(content))
      } catch {
        return []
      }
    })
    .get()
    .flat()

  const recipe = recipes[0]
  if (!recipe) return microdataRecipe($, url)

  const keywords = Array.isArray(recipe.keywords)
    ? recipe.keywords
    : String(recipe.keywords ?? '').split(',')
  const microdata = microdataRecipe($, url)
  const images = extractImages(recipe.image, url)

  return {
    title: cleanText(String(recipe.name ?? microdata.title ?? '')),
    description: cleanText(String(recipe.description ?? microdata.description ?? '')),
    ingredients: Array.isArray(recipe.recipeIngredient)
      ? recipe.recipeIngredient.map(String).map(cleanText).filter(Boolean)
      : microdata.ingredients,
    steps: recipe.recipeInstructions
      ? extractSteps(recipe.recipeInstructions, url)
      : microdata.steps,
    images: images.length > 0 ? images : microdata.images,
    time:
      parseDuration(recipe.totalTime) ||
      parseDuration(recipe.cookTime) + parseDuration(recipe.prepTime),
    servings: parseServings(recipe.recipeYield),
    tags: keywords.map(String).map(cleanText).filter(Boolean),
  }
}
