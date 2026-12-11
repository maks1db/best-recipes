import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import { adapters } from './adapters'
import { parseRecipe } from './parser'
import { recipeCategories } from './types'

const server = new McpServer({ name: 'best-recipes-parser', version: '1.0.0' })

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
