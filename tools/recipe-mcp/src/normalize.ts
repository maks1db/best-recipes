import type {
  IngredientSection,
  RawRecipe,
  RecipeAdapter,
  RecipeCategory,
  ImportedRecipe,
} from './types'

const amountPattern = '(?:\\d+(?:[.,]\\d+)?|\\d+\\s+\\d+/\\d+|\\d+/\\d+|[½¼¾⅓⅔])'
const unitPattern =
  'кг|гр\\.?|грамм[а-я]*|г|мл|литр(?:а|ов)?|л|шт\\.?|штук[аи]?|зубчика?|ст(?:ол)?\\.\\s?л(?:\\.|ож(?:ка|ки|ек))?|ч(?:айн)?\\.\\s?л(?:\\.|ож(?:ка|ки|ек))?|столов(?:ые|ых|ая|ой)\\s+лож(?:ки|ка|ек)|чайн(?:ые|ых|ая|ой)\\s+лож(?:ки|ка|ек)|стак(?:ан)?(?:а|ов)?\\.?|пучка?|пучков|веточки?|веточек|щепотки?|щепоток|по вкусу'

const unitNames: Record<string, string> = {
  'столовая ложка': 'ст. л.',
  'столовые ложки': 'ст. л.',
  'столовых ложек': 'ст. л.',
  'чайная ложка': 'ч. л.',
  'чайные ложки': 'ч. л.',
  'чайных ложек': 'ч. л.',
  'ст. ложка': 'ст. л.',
  'ст. ложки': 'ст. л.',
  'ст. ложек': 'ст. л.',
  'ч. ложка': 'ч. л.',
  'ч. ложки': 'ч. л.',
  'ч. ложек': 'ч. л.',
  штука: 'шт.',
  штуки: 'шт.',
  стакан: 'стакан',
  стакана: 'стакан',
  'стак.': 'стакан',
  гр: 'г',
  'гр.': 'г',
  литр: 'л',
  литра: 'л',
  литров: 'л',
  пучков: 'пучок',
}

function parseAmount(value: string) {
  const fractions: Record<string, number> = {
    '½': 0.5,
    '¼': 0.25,
    '¾': 0.75,
    '⅓': 1 / 3,
    '⅔': 2 / 3,
  }
  if (fractions[value]) return fractions[value]
  const mixed = value.match(/^(\d+)\s+(\d+)\/(\d+)$/)
  if (mixed) return Number(mixed[1]) + Number(mixed[2]) / Number(mixed[3])
  const fraction = value.match(/^(\d+)\/(\d+)$/)
  if (fraction) return Number(fraction[1]) / Number(fraction[2])
  return Number(value.replace(',', '.'))
}

function normalizeUnit(value: string | undefined) {
  if (!value) return 'шт.'
  const cleaned = value.replace(/\s+/g, ' ').trim().toLocaleLowerCase('ru')
  if (['ст. л', 'ст.л.', 'стол.л.'].includes(cleaned)) return 'ст. л.'
  if (['ч. л', 'ч.л.', 'чайн.л.'].includes(cleaned)) return 'ч. л.'
  return unitNames[cleaned] ?? cleaned
}

function ingredientSection(name: string): IngredientSection {
  const value = name.toLocaleLowerCase('ru')
  if (/куриц|говядин|свинин|фарш|рыб|лосось|тунец|кревет|бекон|ветчин/.test(value)) return 'meat'
  if (/молок|сливк|сметан|творог|сыр|масло сливоч|йогурт|яйц|фета|пармезан/.test(value))
    return 'dairy'
  if (/яблок|груш|банан|лимон|апельсин|авокадо|ягод|клубник|вишн|изюм/.test(value)) return 'fruits'
  if (
    /картоф|лук|чеснок|морков|томат|помидор|огур|перец|тыкв|капуст|зелень|базилик|петруш|салат|шпинат|имбир|гриб/.test(
      value,
    )
  )
    return 'vegetables'
  if (
    /мука|сахар|соль|масло|крупа|овсян|рис|гречк|паста|спагетти|макарон|специ|перец|кориц|орех|семеч|разрыхл|бульон|мёд|мед/.test(
      value,
    )
  )
    return 'pantry'
  return 'other'
}

function normalizeIngredient(raw: string, index: number) {
  const value = raw.replace(/\s+/g, ' ').trim()
  const trailing = new RegExp(
    `^(.+?)\\s*[-–—:,]\\s*(${amountPattern})\\s*(${unitPattern})?(.*)$`,
    'i',
  ).exec(value)
  const leading = new RegExp(`^(${amountPattern})\\s*(${unitPattern})?\\s+(.+)$`, 'i').exec(value)
  let name = value
  let amount: number | null = null
  let unit = 'по вкусу'
  let note = ''

  if (trailing) {
    name = trailing[1].trim()
    amount = parseAmount(trailing[2])
    unit = normalizeUnit(trailing[3])
    note = trailing[4].replace(/^[-–—,\s.]+/, '').trim()
  } else if (leading) {
    amount = parseAmount(leading[1])
    unit = normalizeUnit(leading[2])
    name = leading[3].trim()
  } else if (/по вкусу/i.test(value)) {
    name = value.replace(/[-–—,:]?\s*по вкусу/i, '').trim()
    unit = 'по вкусу'
  }

  const parenthetical = name.match(/\(([^)]+)\)/)
  if (parenthetical && !note) note = parenthetical[1]
  name = name.replace(/\s+/g, ' ').trim()

  return {
    id: `ingredient-${index + 1}`,
    name,
    amount,
    unit,
    ...(note ? { note } : {}),
    section: ingredientSection(name),
  }
}

function inferCategory(title: string, tags: string[]): RecipeCategory {
  const value = [title, ...tags].join(' ').toLocaleLowerCase('ru')
  if (/суп|борщ|щи|бульон/.test(value)) return 'soups'
  if (/завтрак|каша|овсян|сырник|блины|панкейк|омлет/.test(value)) return 'breakfast'
  if (/салат/.test(value)) return 'salads'
  if (/пирог|булоч|хлеб|кекс|печень|выпечк/.test(value)) return 'baking'
  if (/десерт|торт|морожен|пуддинг/.test(value)) return 'desserts'
  return 'dinner'
}

const transliteration: Record<string, string> = {
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'g',
  д: 'd',
  е: 'e',
  ё: 'e',
  ж: 'zh',
  з: 'z',
  и: 'i',
  й: 'j',
  к: 'k',
  л: 'l',
  м: 'm',
  н: 'n',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  у: 'u',
  ф: 'f',
  х: 'h',
  ц: 'c',
  ч: 'ch',
  ш: 'sh',
  щ: 'sch',
  ъ: '',
  ы: 'y',
  ь: '',
  э: 'e',
  ю: 'yu',
  я: 'ya',
}

function slugify(title: string) {
  return title
    .toLocaleLowerCase('ru')
    .split('')
    .map((letter) => transliteration[letter] ?? letter)
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function normalizeRecipe(
  raw: RawRecipe,
  adapter: RecipeAdapter,
  url: URL,
  category?: RecipeCategory,
): ImportedRecipe {
  if (!raw.title) throw new Error(`Парсер ${adapter.name} не нашёл заголовок рецепта`)
  if (!raw.ingredients?.length) throw new Error(`Парсер ${adapter.name} не нашёл ингредиенты`)
  if (!raw.steps?.length) throw new Error(`Парсер ${adapter.name} не нашёл шаги приготовления`)
  if (!raw.images?.length) throw new Error(`Парсер ${adapter.name} не нашёл изображения`)

  const slug = slugify(raw.title)
  const gallery = [...new Set(raw.images)]
  const steps = raw.steps.map((step, index) => ({
    id: `step-${index + 1}`,
    text: step.text,
    ...(step.image ? { image: step.image } : {}),
  }))

  return {
    id: slug,
    slug,
    title: raw.title,
    description: raw.description || `${raw.title} — рецепт от ${adapter.name}.`,
    category: category ?? raw.category ?? inferCategory(raw.title, raw.tags ?? []),
    cover: gallery[0],
    gallery,
    time: raw.time || 30,
    servings: raw.servings || 2,
    difficulty: raw.steps.length > 8 ? 'Средне' : 'Легко',
    ingredients: raw.ingredients.map(normalizeIngredient),
    steps,
    tags: raw.tags?.length ? raw.tags : [raw.title.toLocaleLowerCase('ru')],
    source: { name: adapter.name, url: url.toString() },
  }
}
