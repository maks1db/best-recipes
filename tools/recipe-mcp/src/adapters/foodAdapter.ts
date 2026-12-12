import type { CheerioAPI } from 'cheerio'
import {
  cookingMethodLabels,
  type RecipeAdapter,
  type RecipeCategory,
  type RecipeSearchCandidate,
} from '../types'
import { cleanText } from './html'
import { schemaOrgRecipe } from './schemaOrg'

function categoryFromBreadcrumbs($: CheerioAPI): RecipeCategory | undefined {
  const category = cleanText($('nav[class*="breadcrumbs"] li').eq(1).text()).toLocaleLowerCase('ru')
  if (/завтрак/.test(category)) return 'breakfast'
  if (/суп|первые блюда/.test(category)) return 'soups'
  if (/салат/.test(category)) return 'salads'
  if (/десерт/.test(category)) return 'desserts'
  if (/выпечка|хлеб/.test(category)) return 'baking'
  if (/вторые|основные блюда/.test(category)) return 'dinner'
  return undefined
}

function ingredientsFromTable($: CheerioAPI) {
  return $('tr.ingredient')
    .map((_, row) => {
      const cells = $(row).find('td')
      const name = cleanText(cells.eq(0).text())
      const amount = cleanText(cells.eq(1).text()).replace(/\s*=\s*/, ', ')
      if (!name) return ''
      return amount ? `${name} - ${amount}` : name
    })
    .get()
    .filter(Boolean)
}

function searchResults($: CheerioAPI, url: URL): RecipeSearchCandidate[] {
  const recipes = new Map<string, RecipeSearchCandidate>()
  $('a[href]').each((_, element) => {
    const href = $(element).attr('href')
    const title = cleanText($(element).find('h3').first().text())
    if (!href || !title) return
    try {
      const recipeUrl = new URL(href, url)
      if (!/^\/recipes\/\d+-/.test(recipeUrl.pathname) || recipes.has(recipeUrl.pathname)) return
      recipes.set(recipeUrl.pathname, { title, url: recipeUrl.toString() })
    } catch {
      return
    }
  })
  return [...recipes.values()]
}

export const foodAdapter: RecipeAdapter = {
  name: 'Food.ru',
  domains: ['food.ru', 'www.food.ru'],
  extract: ($, url) => {
    const base = schemaOrgRecipe($, url)
    const ingredients = ingredientsFromTable($)

    return {
      ...base,
      category: categoryFromBreadcrumbs($),
      ingredients: ingredients.length ? ingredients : base.ingredients,
    }
  },
  search: {
    buildUrl: (ingredients, method) => {
      const url = new URL('https://food.ru/search')
      const query = ingredients.slice(0, 1)
      if (method) query.push(cookingMethodLabels[method])
      url.searchParams.set('material', 'recipe')
      url.searchParams.set('query', query.join(' '))
      return url
    },
    extract: searchResults,
  },
}
