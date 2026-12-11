import * as cheerio from 'cheerio'
import { getAdapter } from './adapters'
import { normalizeRecipe } from './normalize'
import type { RecipeCategory } from './types'

export async function parseRecipe(input: string, category?: RecipeCategory) {
  const url = new URL(input)
  if (!['http:', 'https:'].includes(url.protocol))
    throw new Error('Поддерживаются только HTTP и HTTPS ссылки')

  const adapter = getAdapter(url.hostname)
  if (!adapter) {
    throw new Error(
      `Домен ${url.hostname} пока не поддерживается. Добавьте адаптер в tools/recipe-mcp/src/adapters и зарегистрируйте его в index.ts.`,
    )
  }

  const $ = await fetchHtml(url)
  return normalizeRecipe(adapter.extract($, url), adapter, url, category)
}

export async function fetchHtml(url: URL) {
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; BestRecipesBot/1.0; recipe collection importer)',
      Accept: 'text/html,application/xhtml+xml',
      'Accept-Language': 'ru-RU,ru;q=0.9,en;q=0.5',
    },
    redirect: 'follow',
    signal: AbortSignal.timeout(30000),
  })

  if (!response.ok)
    throw new Error(`Сайт ответил с ошибкой ${response.status} ${response.statusText}`)
  const contentType = response.headers.get('content-type') ?? ''
  if (!contentType.includes('text/html'))
    throw new Error(`Ожидался HTML, получен ${contentType || 'неизвестный тип'}`)

  const buffer = await response.arrayBuffer()
  const charset = contentType.match(/charset=([^;\s]+)/i)?.[1] ?? 'utf-8'
  const html = new TextDecoder(charset).decode(buffer)
  return cheerio.load(html)
}
