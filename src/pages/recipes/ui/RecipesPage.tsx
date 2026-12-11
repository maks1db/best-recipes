import { useRecipeCatalog } from '@/app/providers/useRecipeCatalog'
import { categories } from '@/entities/recipe/model/categories'
import { RecipeCard } from '@/entities/recipe/ui/RecipeCard'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { PageTransition } from '@/shared/ui/PageTransition'
import { SearchBar } from '@/shared/ui/SearchBar'
import { CatalogState } from '@/shared/ui/CatalogState'
import { AnimatePresence, motion } from 'motion/react'
import { SearchX } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import './RecipesPage.css'

export function RecipesPage() {
  const { recipes, status, error, reload } = useRecipeCatalog()
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const category = params.get('category') ?? 'all'
  useDocumentTitle('Коллекция рецептов')

  const normalizedQuery = query.trim().toLocaleLowerCase('ru')
  const filtered = recipes.filter((recipe) => {
    const matchesCategory = category === 'all' || recipe.category === category
    const haystack = [
      recipe.title,
      recipe.description,
      ...recipe.tags,
      ...recipe.ingredients.map((item) => item.name),
    ]
      .join(' ')
      .toLocaleLowerCase('ru')
    return matchesCategory && (!normalizedQuery || haystack.includes(normalizedQuery))
  })

  const updateParams = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (!value || value === 'all') next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

  return (
    <PageTransition className="recipes-page container">
      <header className="recipes-page__header">
        <h1>Мои рецепты</h1>
        <SearchBar
          key={query}
          initialValue={query}
          onSearch={(value) => updateParams('q', value)}
        />
      </header>
      <div className="recipes-page__filters" aria-label="Фильтр по категориям">
        <button
          className={category === 'all' ? 'is-active' : ''}
          type="button"
          onClick={() => updateParams('category', 'all')}
        >
          Все рецепты <span>{recipes.length}</span>
        </button>
        {categories.map((item) => (
          <button
            key={item.id}
            className={category === item.id ? 'is-active' : ''}
            type="button"
            onClick={() => updateParams('category', item.id)}
          >
            {item.label}
            <span>{recipes.filter((recipe) => recipe.category === item.id).length}</span>
          </button>
        ))}
      </div>
      <div className="recipes-page__result-meta">
        <span>
          {filtered.length} {filtered.length === 1 ? 'рецепт' : 'рецептов'}
        </span>
        {query && <span>по запросу «{query}»</span>}
      </div>
      {status !== 'ready' ? (
        <CatalogState error={error} onRetry={reload} />
      ) : filtered.length > 0 ? (
        <motion.div className="recipe-grid" layout>
          <AnimatePresence mode="popLayout">
            {filtered.map((recipe, index) => (
              <RecipeCard key={recipe.id} recipe={recipe} index={index} />
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <motion.div className="empty-state" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <SearchX size={42} strokeWidth={1.3} />
          <h2>Такого рецепта пока нет</h2>
          <p>Попробуйте другое название или посмотрите всю коллекцию.</p>
          <button className="button button--primary" type="button" onClick={() => setParams({})}>
            Показать все рецепты
          </button>
        </motion.div>
      )}
    </PageTransition>
  )
}
