import { useRecipeCatalog } from '@/app/providers/useRecipeCatalog'
import { parseMenuShare } from '@/entities/menu/model/share'
import { buildShoppingList } from '@/entities/menu/model/shopping'
import { getRecipeAssetUrl, getRecipeById } from '@/entities/recipe/model/recipes'
import { pluralizePortions } from '@/shared/lib/format'
import { useCopy } from '@/shared/lib/useCopy'
import { useDocumentTitle } from '@/shared/lib/useDocumentTitle'
import { PageTransition } from '@/shared/ui/PageTransition'
import { ShoppingList } from '@/widgets/shopping-list/ui/ShoppingList'
import { motion } from 'motion/react'
import { ArrowRight, Check, Copy, ShoppingBasket } from 'lucide-react'
import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import './MenuPage.css'

export function MenuPage() {
  const [searchParams] = useSearchParams()
  const serializedItems = searchParams.get('recipes')
  const { recipes, status: recipesStatus, error: recipesError, reload } = useRecipeCatalog()
  const { copied, copy } = useCopy()
  const sharedItems = useMemo(() => parseMenuShare(serializedItems), [serializedItems])
  useDocumentTitle('Меню на неделю')

  if (recipesStatus === 'error') {
    return (
      <section className="empty-state container menu-not-found">
        <h1>Не удалось загрузить рецепты</h1>
        <p>{recipesError}</p>
        <button className="button button--primary" type="button" onClick={reload}>
          Попробовать снова
        </button>
      </section>
    )
  }

  if (sharedItems.length === 0) {
    return (
      <section className="empty-state container menu-not-found">
        <h1>Меню не найдено</h1>
        <p>Проверьте ссылку или соберите своё меню на неделю.</p>
        <Link className="button button--primary" to="/planner">
          Собрать меню
        </Link>
      </section>
    )
  }

  if (recipesStatus === 'loading') {
    return (
      <div className="menu-loading container">
        <span />
        <p>Собираем продукты…</p>
      </div>
    )
  }

  const menuItems = sharedItems.filter((item) => getRecipeById(recipes, item.recipeId))
  const shoppingItems = buildShoppingList(menuItems, recipes)
  const totalServings = menuItems.reduce((total, item) => total + item.servings, 0)

  return (
    <PageTransition className="menu-page">
      <header className="menu-hero">
        <div className="container">
          <span className="eyebrow">Меню на неделю</span>
          <h1>Меню на неделю</h1>
          <p>Выбранные рецепты и общий список покупок.</p>
          <div className="menu-hero__meta">
            <span>{menuItems.length} рецептов</span>
            <span>
              {totalServings} {pluralizePortions(totalServings)}
            </span>
            <span>{shoppingItems.length} продуктов</span>
          </div>
          <button
            className="button button--light no-print"
            type="button"
            onClick={() => void copy(window.location.href)}
          >
            {copied ? <Check size={17} /> : <Copy size={17} />}
            {copied ? 'Ссылка скопирована' : 'Скопировать ссылку'}
          </button>
        </div>
      </header>

      <div className="container menu-layout">
        <section className="menu-recipes" aria-labelledby="menu-recipes-title">
          <div className="section-heading">
            <span className="eyebrow">Еда на неделю</span>
            <h2 id="menu-recipes-title">Выбранные блюда</h2>
          </div>
          <div className="menu-recipes__list">
            {menuItems.map((item, index) => {
              const recipe = getRecipeById(recipes, item.recipeId)
              if (!recipe) return null
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.06 }}
                >
                  <Link className="menu-recipe" to={`/recipes/${recipe.slug}`}>
                    <img src={getRecipeAssetUrl(recipe.cover)} alt={recipe.title} />
                    <span>
                      <strong>{recipe.title}</strong>
                      <small>
                        {item.servings} {pluralizePortions(item.servings)} · {recipe.time} мин
                      </small>
                    </span>
                    <ArrowRight size={19} />
                  </Link>
                </motion.div>
              )
            })}
          </div>
        </section>
        <aside className="menu-shopping">
          <div className="menu-shopping__heading">
            <ShoppingBasket size={23} />
            <div>
              <span className="eyebrow">В магазин</span>
              <h2>Что купить</h2>
            </div>
          </div>
          <ShoppingList items={shoppingItems} />
        </aside>
      </div>
    </PageTransition>
  )
}
