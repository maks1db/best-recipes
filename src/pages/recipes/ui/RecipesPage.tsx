import { useFavorites } from '@/app/providers/useFavorites'
import { useRecipeCatalog } from '@/app/providers/useRecipeCatalog'
import { categories } from '@/entities/recipe/model/categories'
import { RecipeCard } from '@/entities/recipe/ui/RecipeCard'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { PageTransition } from '@/shared/ui/PageTransition'
import { SearchBar } from '@/shared/ui/SearchBar'
import { CatalogState } from '@/shared/ui/CatalogState'
import { AnimatePresence, motion } from 'motion/react'
import { Heart, SearchX } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import './RecipesPage.css'

export function RecipesPage({ favoritesOnly = false }: { favoritesOnly?: boolean }) {
  const { recipes, status, error, reload } = useRecipeCatalog()
  const { favoriteIds } = useFavorites()
  const [params, setParams] = useSearchParams()
  const query = params.get('q') ?? ''
  const category = params.get('category') ?? 'all'
  useDocumentTitle(favoritesOnly ? 'Избранное' : 'Коллекция рецептов')

  const sourceRecipes = favoritesOnly
    ? recipes.filter((recipe) => favoriteIds.includes(recipe.id))
    : recipes
  const normalizedQuery = query.trim().toLocaleLowerCase('ru')
  const filtered = sourceRecipes.filter((recipe) => {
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
        <h1>{favoritesOnly ? 'Избранное' : 'Кулинарные находки'}</h1>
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
          Все рецепты <span>{sourceRecipes.length}</span>
        </button>
        {categories.map((item) => (
          <button
            key={item.id}
            className={category === item.id ? 'is-active' : ''}
            type="button"
            onClick={() => updateParams('category', item.id)}
          >
            {item.label}
            <span>{sourceRecipes.filter((recipe) => recipe.category === item.id).length}</span>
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
      ) : favoritesOnly && sourceRecipes.length === 0 ? (
        <motion.div className="empty-state" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Heart size={42} strokeWidth={1.3} />
          <h2>В избранном пока пусто</h2>
          <p>Нажмите на сердце в карточке или на странице рецепта.</p>
          <Link className="button button--primary" to="/catalog">
            Перейти к рецептам
          </Link>
        </motion.div>
      ) : (
        <motion.div className="empty-state" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <SearchX size={42} strokeWidth={1.3} />
          <h2>{favoritesOnly ? 'Ничего не найдено' : 'Такого рецепта пока нет'}</h2>
          <p>Попробуйте другое название или измените категорию.</p>
          <button className="button button--primary" type="button" onClick={() => setParams({})}>
            Показать все рецепты
          </button>
        </motion.div>
      )}
    </PageTransition>
  )
}
