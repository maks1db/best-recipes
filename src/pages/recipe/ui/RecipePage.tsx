import { useRecipeCatalog } from '@/app/providers/useRecipeCatalog'
import { buildShoppingList } from '@/entities/menu/model/shopping'
import { getCategoryLabel } from '@/entities/recipe/model/categories'
import { getRecipeAssetUrl, getRecipeBySlug } from '@/entities/recipe/model/recipes'
import type { Recipe } from '@/entities/recipe/model/types'
import { FavoriteButton } from '@/features/add-to-favorites/ui/FavoriteButton'
import { AddToMenuButton } from '@/features/add-to-menu/ui/AddToMenuButton'
import { WakeLockToggle } from '@/features/keep-screen-awake/ui/WakeLockToggle'
import { ShareShoppingList } from '@/features/share-shopping-list/ui/ShareShoppingList'
import { formatAmount, formatTime, pluralizePortions } from '@/shared/lib/format'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { PageTransition } from '@/shared/ui/PageTransition'
import { CatalogState } from '@/shared/ui/CatalogState'
import { motion } from 'motion/react'
import { ArrowLeft, Check, ChevronRight, Clock3, Minus, Plus, UsersRound } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import './RecipePage.css'

export function RecipePage() {
  const { slug = '' } = useParams()
  const { recipes, status, error, reload } = useRecipeCatalog()
  const recipe = getRecipeBySlug(recipes, slug)
  useDocumentTitle(recipe?.title ?? 'Рецепт не найден')

  if (status !== 'ready')
    return (
      <div className="container recipe-page">
        <CatalogState error={error} onRetry={reload} />
      </div>
    )
  if (!recipe) {
    return (
      <section className="empty-state container">
        <h1>Рецепт не найден</h1>
        <p>Возможно, ссылка устарела или в адресе есть опечатка.</p>
        <Link className="button button--primary" to="/catalog">
          Вернуться к рецептам
        </Link>
      </section>
    )
  }

  return <RecipeDetails key={recipe.id} recipe={recipe} />
}

function RecipeDetails({ recipe }: { recipe: Recipe }) {
  const [servings, setServings] = useState(recipe.servings)
  const [checkedIngredients, setCheckedIngredients] = useState<Set<string>>(new Set())
  const [checkedSteps, setCheckedSteps] = useState<Set<string>>(new Set())
  const ratio = servings / recipe.servings
  const shoppingItems = useMemo(
    () => buildShoppingList([{ id: recipe.id, recipeId: recipe.id, servings }], [recipe]),
    [recipe, servings],
  )
  const toggle = (id: string, values: Set<string>, setValues: (value: Set<string>) => void) => {
    const next = new Set(values)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setValues(next)
  }

  return (
    <PageTransition className="recipe-page">
      <div className="container">
        <nav className="breadcrumbs" aria-label="Хлебные крошки">
          <Link to="/catalog">
            <ArrowLeft size={14} /> Рецепты
          </Link>
          <ChevronRight size={13} />
          <Link to={`/catalog?category=${recipe.category}`}>
            {getCategoryLabel(recipe.category)}
          </Link>
        </nav>
        <header className="recipe-hero">
          <motion.div
            className="recipe-hero__content"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <span className="eyebrow">{getCategoryLabel(recipe.category)}</span>
            <h1>{recipe.title}</h1>
            <p>{recipe.description}</p>
            <div className="recipe-hero__meta">
              <span>
                <Clock3 size={18} />
                <strong>{formatTime(recipe.time)}</strong>время приготовления
              </span>
              <span>
                <UsersRound size={18} />
                <strong>
                  {recipe.servings} {pluralizePortions(recipe.servings)}
                </strong>
                в исходном рецепте
              </span>
            </div>
            <div className="recipe-hero__actions">
              <AddToMenuButton recipe={recipe} />
              <FavoriteButton recipe={recipe} />
            </div>
          </motion.div>
          <motion.div
            className="recipe-hero__image"
            initial={{ opacity: 0, clipPath: 'inset(10% 10% 10% 10% round 30px)' }}
            animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 24px)' }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          >
            <img src={getRecipeAssetUrl(recipe.cover)} alt={recipe.title} />
          </motion.div>
        </header>
      </div>

      <div className="container recipe-layout">
        <aside className="ingredients-panel">
          <WakeLockToggle />
          <div className="ingredients-panel__heading">
            <div>
              <span className="eyebrow">Подготовим</span>
              <h2>Ингредиенты</h2>
            </div>
            <div className="servings-stepper" aria-label="Количество порций">
              <button
                type="button"
                onClick={() => setServings((value) => Math.max(1, value - 1))}
                aria-label="Уменьшить порции"
              >
                <Minus size={15} />
              </button>
              <span>
                <strong>{servings}</strong>
                {pluralizePortions(servings)}
              </span>
              <button
                type="button"
                onClick={() => setServings((value) => Math.min(24, value + 1))}
                aria-label="Увеличить порции"
              >
                <Plus size={15} />
              </button>
            </div>
          </div>
          <ul className="ingredients-list">
            {recipe.ingredients.map((ingredient) => (
              <li
                key={ingredient.id}
                className={checkedIngredients.has(ingredient.id) ? 'is-checked' : ''}
              >
                <label>
                  <input
                    type="checkbox"
                    checked={checkedIngredients.has(ingredient.id)}
                    onChange={() =>
                      toggle(ingredient.id, checkedIngredients, setCheckedIngredients)
                    }
                  />
                  <span className="custom-checkbox">
                    <Check size={13} />
                  </span>
                  <span className="ingredient-name">
                    {ingredient.name}
                    {ingredient.note && <small>{ingredient.note}</small>}
                  </span>
                  <span className="ingredient-amount">
                    {ingredient.amount === null ? '' : formatAmount(ingredient.amount * ratio)}{' '}
                    {ingredient.unit}
                  </span>
                </label>
              </li>
            ))}
          </ul>
          <p className="ingredients-panel__hint">
            Нажимайте на продукты, чтобы отметить уже подготовленные.
          </p>
          <ShareShoppingList items={shoppingItems} title={`Что купить: ${recipe.title}`} />
        </aside>

        <section className="cooking-steps" aria-labelledby="steps-title">
          <span className="eyebrow">По шагам</span>
          <h2 id="steps-title">Приготовление</h2>
          <div className="cooking-steps__list">
            {recipe.steps.map((step, index) => (
              <motion.article
                key={step.id}
                className={checkedSteps.has(step.id) ? 'cooking-step is-checked' : 'cooking-step'}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
              >
                <button
                  className="cooking-step__number"
                  type="button"
                  onClick={() => toggle(step.id, checkedSteps, setCheckedSteps)}
                  aria-label={
                    checkedSteps.has(step.id)
                      ? `Отменить шаг ${index + 1}`
                      : `Завершить шаг ${index + 1}`
                  }
                >
                  {checkedSteps.has(step.id) ? (
                    <Check size={20} />
                  ) : (
                    String(index + 1).padStart(2, '0')
                  )}
                </button>
                <div>
                  <h3>Шаг {index + 1}</h3>
                  <p>{step.text}</p>
                  {step.image && (
                    <img
                      src={getRecipeAssetUrl(step.image)}
                      alt={`Шаг ${index + 1}`}
                      loading="lazy"
                    />
                  )}
                </div>
              </motion.article>
            ))}
          </div>
          {recipe.source && (
            <p className="recipe-source">
              Источник:{' '}
              <a href={recipe.source.url} target="_blank" rel="noreferrer">
                {recipe.source.name}
              </a>
            </p>
          )}
        </section>
      </div>
    </PageTransition>
  )
}
