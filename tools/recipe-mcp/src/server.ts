import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import { adapters } from './adapters'
import { parseRecipe } from './parser'
import { searchRecipes } from './search'
import { cookingMethods, recipeCategories } from './types'

const server = new McpServer({ name: 'best-recipes-parser', version: '1.1.0' })

server.registerTool(
  'parse_recipe',
  {
    title: 'Импортировать рецепт по ссылке',
    description:
      'Читает заголовок, продукты, шаги и изображения рецепта с поддерживаемого кулинарного сайта.',
    inputSchema: {
      url: z.string().url().describe('Полная ссылка на страницу рецепта'),
      category: z
        .enum(recipeCategories)
        .optional()
        .describe('Категория в коллекции; если не указана, определяется автоматически'),
    },
  },
  async ({ url, category }) => {
    try {
      const recipe = await parseRecipe(url, category)
      return { content: [{ type: 'text', text: JSON.stringify(recipe, null, 2) }] }
    } catch (error) {
      return {
        isError: true,
        content: [
          {
            type: 'text',
            text: error instanceof Error ? error.message : 'Не удалось прочитать рецепт',
          },
        ],
      }
    }
  },
)

server.registerTool(
  'search_recipes',
  {
    title: 'Найти рецепты по ингредиентам',
    description:
      'Ищет рецепты на поддерживаемых сайтах по ингредиентам и способу приготовления: аэрогриль или мультиварка.',
    inputSchema: {
      ingredients: z
        .array(z.string().min(1))
        .min(1)
        .max(8)
        .describe('Желаемые ингредиенты, например ["курица", "рис"]'),
      method: z
        .enum(cookingMethods)
        .optional()
        .describe('aerogril — аэрогриль, multivarka — мультиварка'),
      limit: z.number().int().min(1).max(10).optional().describe('Количество результатов, до 10'),
    },
  },
  async ({ ingredients, method, limit }) => {
    try {
      const result = await searchRecipes(ingredients, method, limit)
      return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] }
    } catch (error) {
      return {
        isError: true,
        content: [
          {
            type: 'text',
            text: error instanceof Error ? error.message : 'Не удалось найти рецепты',
          },
        ],
      }
    }
  },
)

server.registerTool(
  'list_supported_domains',
  {
    title: 'Список поддерживаемых сайтов',
    description: 'Показывает доменные адаптеры, доступные в парсере рецептов.',
    inputSchema: {},
  },
  async () => ({
    content: [
      {
        type: 'text',
        text: JSON.stringify(
          adapters.map((adapter) => ({ name: adapter.name, domains: adapter.domains })),
          null,
          2,
        ),
      },
    ],
  }),
)

await server.connect(new StdioServerTransport())
